"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(
  path.join(__dirname, "..", "calculos.js"),
  "utf8"
);

const sandbox = {
  window: {},
  document: {
    readyState: "loading",
    addEventListener() {}
  }
};

vm.runInNewContext(source, sandbox, {
  filename: "calculos.js"
});

const calculos = sandbox.window.CalculosElectricos;

test("expone la biblioteca de cálculos eléctricos", () => {
  assert.ok(calculos);
  assert.equal(typeof calculos.corrienteMonofasica, "function");
});

test("calcula potencia activa monofásica y trifásica", () => {
  assert.equal(calculos.potenciaMonofasica(220, 10, 0.9), 1980);
  assert.ok(
    Math.abs(
      calculos.potenciaTrifasica(380, 10, 0.9) -
      (Math.sqrt(3) * 380 * 10 * 0.9)
    ) < 1e-9
  );
});

test("calcula corriente monofásica y trifásica", () => {
  assert.equal(calculos.corrienteMonofasica(1980, 220, 0.9, 1), 10);
  assert.ok(
    Math.abs(
      calculos.corrienteTrifasica(
        Math.sqrt(3) * 380 * 10 * 0.9,
        380,
        0.9,
        1
      ) - 10
    ) < 1e-9
  );
});

test("rechaza factores, tensiones y potencias fuera de rango", () => {
  assert.equal(calculos.potenciaMonofasica(220, 10, 0), null);
  assert.equal(calculos.potenciaTrifasica(380, 10, 1.1), null);
  assert.equal(calculos.corrienteMonofasica(1000, 0, 0.9, 1), null);
  assert.equal(calculos.corrienteTrifasica(-1000, 380, 0.9, 1), null);
  assert.equal(calculos.corrienteMonofasica(Infinity, 220, 0.9, 1), null);
});

test("calcula ley de Ohm y potencia resistiva", () => {
  assert.equal(calculos.resistencia(12, 2), 6);
  assert.equal(calculos.leyDeOhm(12, 6), 2);
  assert.equal(calculos.potenciaResistiva(12, 6), 24);
  assert.equal(calculos.resistencia(12, 0), null);
});

test("calcula caída y porcentaje de tensión", () => {
  assert.ok(Math.abs(calculos.caidaTensionMonofasica(10, 20, 0.0175) - 7) < 1e-9);
  assert.ok(
    Math.abs(
      calculos.caidaTensionTrifasica(10, 20, 0.0175) -
      (Math.sqrt(3) * 10 * 20 * 0.0175)
    ) < 1e-9
  );
  assert.equal(calculos.porcentajeCaidaTension(7, 220), (7 / 220) * 100);
  assert.equal(calculos.porcentajeCaidaTension(7, 0), null);
});

test("realiza conversiones de unidades", () => {
  assert.equal(calculos.convertirWattsAKilowatts(1500), 1.5);
  assert.equal(calculos.convertirKilowattsAWatts(1.5), 1500);
  assert.equal(calculos.convertirAmperesAMiliamperes(2), 2000);
  assert.equal(calculos.convertirMiliamperesAAmperes(2000), 2);
  assert.equal(calculos.convertirVoltsAKilovolts(2300), 2.3);
  assert.equal(calculos.convertirKilovoltsAVolts(2.3), 2300);
});

test("calcula potencia aparente y reactiva", () => {
  assert.equal(calculos.potenciaAparente(900, 0.9), 1000);
  assert.ok(
    Math.abs(
      calculos.potenciaReactiva(900, 0.9) -
      (900 * Math.tan(Math.acos(0.9)))
    ) < 1e-9
  );
  assert.equal(calculos.potenciaAparente(900, 0), null);
});
