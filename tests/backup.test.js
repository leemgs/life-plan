const assert = require("node:assert/strict");
const test = require("node:test");
const vm = require("node:vm");
const fs = require("node:fs");
const source = fs.readFileSync("docs/assets/backup.js", "utf8");

function fixture(failKey) {
  const store = new Map([["life-plan-existing", '"original"']]);
  const elements = new Map(), readers = [];
  function el(id) {
    if (!elements.has(id)) elements.set(id, {
      listeners: {}, addEventListener(name, callback) { this.listeners[name] = callback; }
    });
    return elements.get(id);
  }
  const localStorage = {
    get length() { return store.size; },
    key(i) { return [...store.keys()][i]; },
    getItem(k) { return store.has(k) ? store.get(k) : null; },
    setItem(k, v) { if (k === failKey) throw new Error("quota"); store.set(k, v); },
    removeItem(k) { store.delete(k); }
  };
  class FileReader {
    constructor() { readers.push(this); }
    readAsText() {}
  }
  vm.runInNewContext(source, {
    localStorage, FileReader, TextEncoder, TextDecoder, Blob, confirm: () => true,
    document: {getElementById: el}
  });
  function choose(items) {
    el("bk-file").listeners.change({target: {files: [{size: 100}]}});
    const reader = readers.at(-1);
    reader.result = JSON.stringify({app: "life-plan", version: 1, items});
    return reader;
  }
  return {store, el, choose};
}
test("a quota failure restores previous values and removes newly inserted items", () => {
  const f = fixture("life-plan-fail");
  f.choose({"life-plan-existing": '"changed"', "life-plan-new": '"new"', "life-plan-fail": '"fail"'}).onload();
  f.el("bk-apply").listeners.click();
  assert.deepEqual([...f.store], [["life-plan-existing", '"original"']]);
  assert.match(f.el("bk-preview").innerHTML, /기존 내용을 유지했습니다/);
});
test("a successful restore keeps unaffected items and applies selected ones", () => {
  const f = fixture();
  f.choose({"life-plan-new": '"new"'}).onload();
  f.el("bk-apply").listeners.click();
  assert.deepEqual([...f.store], [["life-plan-existing", '"original"'], ["life-plan-new", '"new"']]);
});
test("a late completion of an earlier file selection does not replace the active preview", () => {
  const f = fixture();
  const old = f.choose({"life-plan-old": '"old"'});
  const current = f.choose({"life-plan-new": '"new"'});
  current.onload();
  old.onload();
  f.el("bk-apply").listeners.click();
  assert.equal(f.store.get("life-plan-new"), '"new"');
  assert.equal(f.store.has("life-plan-old"), false);
});
