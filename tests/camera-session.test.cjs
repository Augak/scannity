const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");

function makeClassList() {
  const values = new Set();
  return {
    add: (...names) => names.forEach(name => values.add(name)),
    remove: (...names) => names.forEach(name => values.delete(name)),
    contains: name => values.has(name),
    toggle(name, force) {
      const enabled = force === undefined ? !values.has(name) : Boolean(force);
      if (enabled) values.add(name); else values.delete(name);
      return enabled;
    }
  };
}

function createHarness(getUserMedia) {
  const nodes = new Map();
  const listeners = new Map();
  const documentListeners = new Map();
  const element = key => {
    if (!nodes.has(key)) {
      const node = {
        id: key.startsWith("#") ? key.slice(1) : key,
        videoWidth: key === "#cameraVideo" ? 640 : 0,
        videoHeight: key === "#cameraVideo" ? 480 : 0,
        value: "",
        textContent: "",
        innerHTML: "",
        style: {},
        dataset: {},
        classList: makeClassList(),
        handlers: {},
        addEventListener(type, handler) {
          (this.handlers[type] ||= []).push(handler);
        },
        click() {},
        setAttribute() {},
        focus() {}
      };
      nodes.set(key, node);
    }
    return nodes.get(key);
  };
  const views = ["scansView", "searchView", "cameraView", "editorView", "settingsView"].map(id => {
    const view = element(`#${id}`);
    view.id = id;
    view.classList.add("view");
    return view;
  });
  views[0].classList.add("active");
  const navItems = ["scansView", "searchView", null].map(view => {
    const nav = element(`nav:${view || "scan"}`);
    nav.classList.add("nav-item");
    if (view) nav.dataset.view = view;
    return nav;
  });
  const document = {
    body: element("body"),
    documentElement: element("documentElement"),
    querySelector(selector) {
      if (selector === ".view.active") return views.find(view => view.classList.contains("active")) || null;
      if (selector === ".fab") return element(".fab");
      return element(selector);
    },
    querySelectorAll(selector) {
      if (selector === ".view") return views;
      if (selector === ".nav-item") return navItems;
      return [];
    },
    addEventListener(type, handler) {
      (documentListeners.get(type) || documentListeners.set(type, []).get(type)).push(handler);
    },
    createElement(type) {
      if (type === "canvas") {
        return {
          width: 0,
          height: 0,
          getContext: () => ({ drawImage() {}, fillRect() {}, fillText() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {} }),
          toDataURL: () => "data:image/jpeg;base64,captured"
        };
      }
      return element(`created:${type}`);
    }
  };
  const tracks = [];
  let requests = 0;
  const navigator = {
    onLine: true,
    mediaDevices: {
      getUserMedia(...args) {
        requests++;
        return getUserMedia ? getUserMedia(...args) : Promise.resolve(makeStream());
      }
    }
  };
  function makeStream() {
    const track = { stopped: 0, stop() { this.stopped++; } };
    tracks.push(track);
    return { getTracks: () => [track] };
  }
  const storage = new Map([["swiftscan-theme", "light"]]);
  const context = {
    document,
    navigator,
    location: { protocol: "https:" },
    localStorage: {
      getItem: key => storage.get(key) ?? "1",
      setItem: (key, value) => storage.set(key, String(value))
    },
    window: null,
    globalThis: null,
    setTimeout: () => 1,
    clearTimeout() {},
    console,
    confirm: () => true,
    matchMedia: () => ({ matches: false }),
    Promise,
    Date,
    Math,
    JSON,
    Array,
    Object,
    String,
    Error
  };
  context.window = context;
  context.globalThis = context;
  context.ScannityStorage = { load: async () => [], save: async () => ({ backend: "indexeddb" }) };
  context.addEventListener = () => {};
  context.open = () => {};
  vm.runInNewContext(source, context, { filename: "app.js" });

  const dispatch = (hits = {}) => {
    const target = {
      closest(selector) { return hits[selector] || null; }
    };
    for (const handler of documentListeners.get("click") || []) handler({ target, stopPropagation() {} });
  };
  const clickAction = action => dispatch({ "[data-action]": { dataset: { action } } });
  const clickView = view => dispatch({ "[data-view]": { dataset: { view } } });
  const clickElement = selector => {
    for (const handler of element(selector).handlers.click || []) handler({ target: element(selector) });
  };
  return { context, element, clickAction, clickView, clickElement, tracks, get requests() { return requests; }, makeStream };
}

const tick = () => new Promise(resolve => setImmediate(resolve));

(async () => {
  {
    const app = createHarness();
    await tick();
    app.clickAction("new-scan");
    await tick();
    assert.equal(app.requests, 1, "opening scan mode requests the camera once");
    assert.equal(app.element("#cameraStatus").textContent, "Camera ready · tap the shutter to capture");

    app.clickElement("#captureBtn");
    assert.equal(app.element("#pageCount").textContent, 1, "capture creates a pending page");
    app.clickAction("new-scan");
    await tick();
    assert.equal(app.requests, 1, "tapping Scan while already scanning does not request a second stream");
    assert.equal(app.element("#pageCount").textContent, 1, "repeated Scan action keeps captured pages");

    app.clickView("searchView");
    assert.equal(app.tracks[0].stopped, 1, "leaving camera view stops the active media track");
    assert.equal(app.element("#cameraStatus").textContent, "Camera not active");
    app.clickAction("new-scan");
    await tick();
    assert.equal(app.requests, 2, "returning to Scan opens a fresh camera stream");
    assert.equal(app.element("#pageCount").textContent, 1, "returning to Scan preserves the unfinished pages");
  }

  {
    let resolveRequest;
    const app = createHarness(() => new Promise(resolve => { resolveRequest = resolve; }));
    await tick();
    app.clickAction("new-scan");
    assert.equal(app.requests, 1);
    app.clickView("searchView");
    const lateStream = app.makeStream();
    resolveRequest(lateStream);
    await tick();
    await tick();
    assert.equal(app.tracks[0].stopped, 1, "a stream granted after navigation is immediately stopped");
    assert.equal(app.element("#cameraVideo").srcObject, null, "a stale stream is never attached to the hidden video");
    assert.equal(app.element("#cameraStatus").textContent, "Camera not active", "late permission result does not restore camera UI");
  }

  console.log("2 camera lifecycle tests passed");
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
