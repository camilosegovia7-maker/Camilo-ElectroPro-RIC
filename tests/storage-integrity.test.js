"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");

function boot(file, storageKey, rawValue, globalName, elementIds) {
  const store = new Map([[storageKey, rawValue]]);
  const elements = Object.fromEntries(elementIds.map(id => [id, { innerHTML: "", value: "" }]));
  const localStorage = {
    getItem(key) { return store.has(key) ? store.get(key) : null; },
    setItem(key, value) { store.set(key, String(value)); },
    removeItem(key) { store.delete(key); }
  };
  const document = {
    readyState: "loading",
    addEventListener() {},
    getElementById(id) { return elements[id] || null; }
  };
  const window = {};
  const logger = { log() {}, warn() {}, error() {} };
  const code = fs.readFileSync(path.join(root, file), "utf8");
  vm.runInNewContext(code, { window, document, localStorage, console: logger, Date, Math, JSON, Array, String, Number });
  window[globalName].iniciar();
  return { api: window[globalName], store, elements };
}

test("proyectos conserva el JSON original si no puede interpretarlo", () => {
  const original = "{datos incompletos";
  const ctx = boot("proyectos.js", "electricpro_proyectos", original, "ProyectosElectricPro", ["listaProyectos"]);
  assert.equal(ctx.store.get("electricpro_proyectos"), original);
  assert.equal(ctx.api.obtenerEstadoAlmacenamiento().recuperacionNecesaria, true);
  assert.match(ctx.elements.listaProyectos.innerHTML, /No se han sobrescrito/);
  assert.equal(ctx.api.crear({ nombre: "Proyecto de prueba" }), null);
  assert.equal(ctx.store.get("electricpro_proyectos"), original);
});

test("materiales conserva el JSON original si no puede interpretarlo", () => {
  const original = "{lista rota";
  const ctx = boot("materiales.js", "electricpro_materiales", original, "MaterialesElectricPro", ["tablaMateriales", "contenidoMateriales"]);
  assert.equal(ctx.store.get("electricpro_materiales"), original);
  assert.equal(ctx.api.obtenerEstadoAlmacenamiento().recuperacionNecesaria, true);
  assert.match(ctx.elements.tablaMateriales.innerHTML, /No se han sobrescrito/);
  assert.equal(ctx.api.crearLista("No debe guardarse"), null);
  assert.equal(ctx.store.get("electricpro_materiales"), original);
});

test("proyectos carga normalmente un almacenamiento válido", () => {
  const data = JSON.stringify({ version: "5.1.0", proyectoActivo: "p1", proyectos: [{ id: "p1", nombre: "Casa", cliente: "Cliente" }] });
  const ctx = boot("proyectos.js", "electricpro_proyectos", data, "ProyectosElectricPro", ["listaProyectos"]);
  assert.equal(ctx.api.obtenerEstadoAlmacenamiento().recuperacionNecesaria, false);
  assert.equal(ctx.api.obtenerActivo().nombre, "Casa");
});

test("materiales carga normalmente una lista válida y conserva sus importes", () => {
  const data = JSON.stringify({ version: "5.2.0", listaActiva: "l1", listas: [{ id: "l1", nombre: "Obra", materiales: [{ id: "m1", nombre: "Cable", cantidad: 10, precio: 1200 }] }] });
  const ctx = boot("materiales.js", "electricpro_materiales", data, "MaterialesElectricPro", ["tablaMateriales", "contenidoMateriales"]);
  assert.equal(ctx.api.obtenerEstadoAlmacenamiento().recuperacionNecesaria, false);
  assert.equal(ctx.api.total(), 12000);
});
