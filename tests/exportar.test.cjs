"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { URL } = require("node:url");

const CLAVES = [
  "electricpro_proyectos",
  "electricpro_instalacion_actual",
  "electricpro_tableros",
  "electricpro_circuitos",
  "electricpro_materiales",
  "electricpro_automatismos",
  "electricpro_motores"
];

function crearEntorno(iniciales = {}, opciones = {}) {
  const datos = new Map(Object.entries(iniciales));
  const alertas = [];
  const localStorage = {
    getItem(clave) {
      if (opciones.fallarLectura === clave) {
        throw new Error("Lectura bloqueada");
      }
      return datos.has(clave) ? datos.get(clave) : null;
    },
    setItem(clave, valor) { datos.set(clave, String(valor)); },
    removeItem(clave) { datos.delete(clave); }
  };
  const sandbox = {
    window: { open() { return null; } },
    document: { createElement() { return { click() {}, remove() {} }; }, body: { appendChild() {} } },
    localStorage,
    URL,
    Blob,
    alert(mensaje) { alertas.push(mensaje); },
    confirm() { return true; },
    console: { warn() {}, error() {} }
  };
  const source = fs.readFileSync(path.join(__dirname, "..", "exportar.js"), "utf8");
  vm.runInNewContext(source, sandbox, { filename: "exportar.js" });
  return { api: sandbox.window.ExportarElectricPro, datos, alertas };
}

test("respaldo: distingue secciones inexistentes sin tratarlas como errores", () => {
  const entorno = crearEntorno();
  const respaldo = entorno.api.obtenerDatos();
  for (const clave of CLAVES) assert.equal(respaldo[clave], null);
  assert.equal(respaldo.aplicacion, "Camilo ElectricPro RIC");
});

test("respaldo: rechaza datos JSON dañados y no exporta un archivo parcial", () => {
  const entorno = crearEntorno({
    electricpro_proyectos: "{json-incompleto"
  });
  assert.equal(entorno.api.exportarRespaldoJSON(), false);
  assert.equal(entorno.alertas.length, 1);
  assert.match(entorno.alertas[0], /datos dañados/);
});

test("respaldo: cancela si no puede leer una sección del almacenamiento", () => {
  const entorno = crearEntorno({}, {
    fallarLectura: "electricpro_materiales"
  });
  assert.equal(entorno.api.exportarRespaldoJSON(), false);
  assert.match(entorno.alertas[0], /No se pudo acceder/);
});
