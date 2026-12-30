(() => {
  "use strict";

  const MAX_IMPORT_BYTES = 25 * 1024 * 1024;
  function splitImportFiles(files) {
    const accepted = [], rejected = [];
    for (const file of Array.from(files || [])) {
      if (Number.isFinite(file?.size) && file.size > MAX_IMPORT_BYTES) rejected.push(file);
      else accepted.push(file);
    }
    return { accepted, rejected };
  }

  function showNotice(message) {
    const toast = document.querySelector("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showNotice.timer);
    showNotice.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  }

  if (typeof document !== "undefined") {
    document.addEventListener("change", event => {
      const input = event.target;
      if (!input || input.type !== "file") return;
      const { accepted, rejected } = splitImportFiles(input.files);
      if (!rejected.length) return;
      try {
        if (typeof DataTransfer !== "function") throw new Error("DataTransfer unavailable");
        const transfer = new DataTransfer();
        accepted.forEach(file => transfer.items.add(file));
        input.files = transfer.files;
        const noun = rejected.length === 1 ? "file" : "files";
        showNotice(`${rejected.length} ${noun} over 25 MB skipped.${accepted.length ? "" : " Choose a smaller file to import."}`);
      } catch {
        input.value = "";
        showNotice("File selection could not be filtered safely. Choose files under 25 MB.");
      }
    }, true);
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { MAX_IMPORT_BYTES, splitImportFiles };
  }
})();
