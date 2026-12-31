"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function cargarBiblioteca() {
  const archivo = path.join(__dirname, "..", "calculos.js");
  const codigo = fs.readFileSync(archivo, "utf8");
  const window = {};
  const document = {
    readyState: "loading",
    addEventListener() {},
    getElementById() { return null; }
  };

  vm.runInNewContext(codigo, {
    window,
    document,
    console,
    Intl,
    Math,
    Number,
    Date
  }, { filename: "calculos.js" });

  return window.CalculosElectricos;
}

const calculos = cargarBiblioteca();

test("potencia monofásica y trifásica", () => {
  assert.equal(calculos.potenciaMonofasica(220, 10, 0.9), 1980);
  assert.ok(Math.abs(calculos.potenciaTrifasica(400, 10, 0.9) - 6235.3829) < 0.001);
});

test("corriente monofásica y trifásica, considerando rendimiento", () => {
  assert.equal(calculos.corrienteMonofasica(1980, 220, 0.9, 1), 10);
  assert.ok(Math.abs(calculos.corrienteTrifasica(6235.3829, 400, 0.9, 1) - 10) < 0.00001);
  assert.equal(calculos.corrienteMonofasica(1980, 220, 0.9, 0.9), 11.11111111111111);
});

test("ley de Ohm y potencia resistiva", () => {
  assert.equal(calculos.resistencia(12, 2), 6);
  assert.equal(calculos.leyDeOhm(12, 6), 2);
  assert.equal(calculos.potenciaResistiva(12, 6), 24);
});

test("caída de tensión y porcentaje", () => {
  assert.equal(calculos.caidaTensionMonofasica(10, 20, 0.001), 0.4);
  assert.ok(Math.abs(calculos.caidaTensionTrifasica(10, 20, 0.001) - 0.3464101615) < 1e-9);
  assert.equal(calculos.porcentajeCaidaTension(4.4, 220), 2);
});

test("conversiones de unidades", () => {
  assert.equal(calculos.convertirWattsAKilowatts(1500), 1.5);
  assert.equal(calculos.convertirKilowattsAWatts(1.5), 1500);
  assert.equal(calculos.convertirAmperesAMiliamperes(2), 2000);
  assert.equal(calculos.convertirMiliamperesAAmperes(250), 0.25);
  assert.equal(calculos.convertirVoltsAKilovolts(2300), 2.3);
  assert.equal(calculos.convertirKilovoltsAVolts(2.3), 2300);
});

test("potencia aparente y reactiva", () => {
  assert.equal(calculos.potenciaAparente(900, 0.9), 1000);
  assert.ok(Math.abs(calculos.potenciaReactiva(900, 0.9) - 435.889894) < 0.001);
});

test("rechaza entradas fuera de rango o no finitas", () => {
  assert.equal(calculos.potenciaMonofasica(NaN, 10, 0.9), null);
  assert.equal(calculos.potenciaTrifasica(400, Infinity, 0.9), null);
  assert.equal(calculos.corrienteMonofasica(1000, 0, 0.9), null);
  assert.equal(calculos.corrienteTrifasica(1000, 400, 1.1), null);
  assert.equal(calculos.potenciaAparente(1000, 0), null);
  assert.equal(calculos.potenciaReactiva(-1, 0.9), null);
  assert.equal(calculos.porcentajeCaidaTension(5, 0), null);
});
