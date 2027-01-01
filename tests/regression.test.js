"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function cargarModulo(nombre, almacenamientoInicial = {}) {
  const almacenamiento = new Map(Object.entries(almacenamientoInicial));
  const alertas = [];
  const contexto = {
    console,
    Intl,
    Date,
    Math,
    JSON,
    Number,
    String,
    Object,
    Array,
    RegExp,
    Error,
    URL,
    Blob,
    setTimeout,
    clearTimeout,
    confirm: () => true,
    prompt: () => "",
    alert: mensaje => alertas.push(String(mensaje)),
    localStorage: {
      getItem: clave => almacenamiento.has(clave) ? almacenamiento.get(clave) : null,
      setItem: (clave, valor) => almacenamiento.set(clave, String(valor)),
      removeItem: clave => almacenamiento.delete(clave)
    },
    document: {
      readyState: "loading",
      addEventListener() {},
      getElementById() { return null; },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      createElement() { return { click() {}, remove() {}, style: {}, setAttribute() {} }; },
      head: { appendChild() {} },
      body: { appendChild() {} }
    },
    window: null
  };
  contexto.window = contexto;
  contexto.window.addEventListener = () => {};
  contexto.window.open = () => {};
  contexto.window.scrollTo = () => {};
  contexto.window.matchMedia = () => ({ matches: false });
  vm.createContext(contexto);
  const archivo = path.join(__dirname, "..", nombre);
  vm.runInContext(fs.readFileSync(archivo, "utf8"), contexto, { filename: nombre });
  return { contexto, almacenamiento, alertas };
}

test("cálculos monofásicos y trifásicos entregan resultados esperados", () => {
  const { contexto } = cargarModulo("calculos.js");
  const c = contexto.CalculosElectricos;
  assert.equal(c.potenciaMonofasica(220, 10, 1), 2200);
  assert.ok(Math.abs(c.potenciaTrifasica(400, 10, 1) - Math.sqrt(3) * 4000) < 1e-9);
  assert.equal(c.corrienteMonofasica(2200, 220, 1), 10);
  assert.equal(c.potenciaMonofasica(220, 10, 0), null);
});

test("cálculos rechazan tensión cero y factores fuera de rango", () => {
  const { contexto } = cargarModulo("calculos.js");
  const c = contexto.CalculosElectricos;
  assert.equal(c.corrienteMonofasica(1000, 0), null);
  assert.equal(c.corrienteTrifasica(1000, 400, 1.2), null);
  assert.equal(c.resistencia(12, 0), null);
});

test("materiales calcula subtotal y total general en CLP", () => {
  const { contexto } = cargarModulo("materiales.js");
  const m = contexto.MaterialesElectricPro;
  const lista = m.obtenerListaActual();
  assert.ok(lista);
  assert.ok(m.agregar({ nombre: "Cable", cantidad: 10, precio: 1250 }));
  assert.ok(m.agregar({ nombre: "Automático", cantidad: 2, precio: 8500 }));
  const materiales = m.obtenerListaActual().materiales;
  assert.equal(m.subtotal(materiales[0]), 12500);
  assert.equal(m.total(), 29500);
});

test("materiales rechaza cantidades y precios inválidos sin alterar el total", () => {
  const { contexto } = cargarModulo("materiales.js");
  const m = contexto.MaterialesElectricPro;
  assert.equal(m.agregar({ nombre: "Cable", cantidad: 0, precio: 100 }), false);
  assert.equal(m.agregar({ nombre: "Cable", cantidad: 1, precio: -1 }), false);
  assert.equal(m.total(), 0);
});

test("materiales actualiza registros y persiste los cambios", () => {
  const { contexto, almacenamiento } = cargarModulo("materiales.js");
  const m = contexto.MaterialesElectricPro;
  const agregado = m.agregar({ nombre: "Diferencial", cantidad: 1, precio: 15000 });
  assert.ok(agregado);
  assert.equal(m.actualizar(agregado.id, { cantidad: 2, precio: 17500 }), true);
  assert.equal(m.total(), 35000);
  const guardado = JSON.parse(almacenamiento.get("electricpro_materiales"));
  assert.equal(guardado.listas[0].materiales[0].precio, 17500);
});

test("motores exige fabricante y modelo y valida enlaces de manual", () => {
  const { contexto } = cargarModulo("motores.js");
  const m = contexto.MotoresPortones;
  assert.equal(m.registrarMotor({ fabricante: "FAAC" }).correcto, false);
  assert.equal(m.registrarMotor({ fabricante: "FAAC", modelo: "C720", manual: "javascript:alert(1)" }).correcto, false);
});

test("motores registra, busca y actualiza un equipo conservando sus datos", () => {
  const { contexto, almacenamiento } = cargarModulo("motores.js");
  const m = contexto.MotoresPortones;
  const creado = m.registrarMotor({
    fabricante: "FAAC",
    modelo: "C720",
    tension: "230 V",
    central: "E721"
  });
  assert.equal(creado.correcto, true);
  assert.equal(m.consultarMotor(creado.motor.id).modelo, "C720");
  assert.equal(m.buscarMotor("e721").length, 1);
  assert.equal(m.actualizarMotor(creado.motor.id, { manual: "https://www.faac.example/manual.pdf" }), true);
  const guardado = JSON.parse(almacenamiento.get("electricpro_motores"));
  assert.equal(guardado[0].manual, "https://www.faac.example/manual.pdf");
});

test("motores no acepta actualización de manual con protocolo inseguro", () => {
  const { contexto } = cargarModulo("motores.js");
  const m = contexto.MotoresPortones;
  const creado = m.registrarMotor({ fabricante: "BFT", modelo: "Deimos" });
  assert.equal(m.actualizarMotor(creado.motor.id, { manual: "file:///etc/passwd" }), false);
  assert.equal(m.consultarMotor(creado.motor.id).manual, "");
});
