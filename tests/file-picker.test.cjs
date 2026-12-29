const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const expected = [
  "image/*", ".pdf", ".txt", ".md", ".html", ".htm", ".csv", ".docx",
  ".xlsx", ".xls", ".pptx", ".rtf", ".json", ".xml", ".sql", ".sqlite", ".db"
];
const pickers = [...html.matchAll(/<input\\b[^>]*type="file"[^>]*>/g)].map(match => match[0]);
assert.ok(pickers.length >= 3, "Expected camera, restore and general document file inputs");
for (const id of ["imagePicker", "documentPicker"]) {
  const picker = pickers.find(tag => tag.includes(`id="${id}"`));
  assert.ok(picker, `Missing ${id} file picker`);
  const accept = picker.match(/accept="([^"]+)"/)?.[1] || "";
  for (const extension of expected) {
    assert.ok(accept.split(",").includes(extension), `${id} does not accept ${extension}`);
  }
}
console.log("Scannity document picker coverage checks passed");
