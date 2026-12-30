const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { MAX_IMPORT_BYTES, splitImportFiles } = require("../import-size-guard.js");

assert.equal(MAX_IMPORT_BYTES, 25 * 1024 * 1024);
const acceptedFile = { name: "small.pdf", size: MAX_IMPORT_BYTES };
const rejectedFile = { name: "large.pdf", size: MAX_IMPORT_BYTES + 1 };
assert.deepEqual(splitImportFiles([acceptedFile, rejectedFile]).accepted, [acceptedFile]);
assert.deepEqual(splitImportFiles([acceptedFile, rejectedFile]).rejected, [rejectedFile]);
assert.equal(splitImportFiles([{ size: 1 }]).rejected.length, 0, "Files at or below 25 MB remain allowed");

const source = fs.readFileSync(path.join(__dirname, "..", "import-size-guard.js"), "utf8");
let changeHandler;
const toast = { textContent: "", classList: { add() {}, remove() {} } };
class FakeDataTransfer {
  constructor() { this.items = { add: file => this.filesList.push(file) }; this.filesList = []; }
  get files() { return this.filesList; }
}
const document = {
  addEventListener(type, handler, capture) {
    assert.equal(type, "change");
    assert.equal(capture, true, "The size check must run before import handlers");
    changeHandler = handler;
  },
  querySelector(selector) { return selector === "#toast" ? toast : null; }
};
vm.runInNewContext(source, {
  document,
  DataTransfer: FakeDataTransfer,
  window: { setTimeout: () => 1 },
  clearTimeout() {},
  module: { exports: {} }
});
const input = { type: "file", files: [acceptedFile, rejectedFile], value: "selected" };
changeHandler({ target: input });
assert.deepEqual(input.files, [acceptedFile], "Only permitted files reach the import handler");
assert.match(toast.textContent, /1 file over 25 MB skipped/);
console.log("Scannity import-size checks passed");
