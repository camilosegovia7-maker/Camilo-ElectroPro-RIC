"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const raiz = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(raiz, "index.html"), "utf8");
const manifest = JSON.parse(fs.readFileSync(path.join(raiz, "manifest.json"), "utf8"));

test("viewport admite áreas seguras de pantallas modernas", () => {
  assert.match(html, /name="viewport"[^>]*viewport-fit=cover/i);
});

test("navegación principal se adapta y no obliga al desplazamiento horizontal", () => {
  assert.match(html, /nav\s*\{[^}]*flex-wrap\s*:\s*wrap/s);
  assert.match(html, /@media\s*\(max-width\s*:\s*700px\)/);
  assert.match(html, /grid-template-columns\s*:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.doesNotMatch(html, /nav\s*\{[^}]*overflow-x\s*:\s*auto/s);
});

test("manifiesto no bloquea la orientación vertical u horizontal", () => {
  assert.equal(Object.hasOwn(manifest, "orientation"), false);
  assert.equal(manifest.display, "standalone");
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length > 0);
});
