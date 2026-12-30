"use strict";

// CAMILO ElectricPro RIC
// Módulo de cálculos eléctricos

const CalculosElectricos = {

  potenciaMonofasica(V, I, FP = 1) {
    return V * I * FP;
  },

  potenciaTrifasica(V, I, FP = 1) {
    return Math.sqrt(3) * V * I * FP;
  },

  corrienteMonofasica(P, V, FP = 1) {
    if (V <= 0 || FP <= 0) return null;
    return P / (V * FP);
  },

  corrienteTrifasica(P, V, FP = 1) {
    if (V <= 0 || FP <= 0) return null;
    return P / (Math.sqrt(3) * V * FP);
  },

  resistencia(V, I) {
    if (I <= 0) return null;
    return V / I;
  },

  leyDeOhm(V, R) {
    if (R <= 0) return null;
    return V / R;
  },

  caidaTensionMonofasica(I, L, R) {
    return 2 * L * I * R;
  },

  caidaTensionTrifasica(I, L, R) {
    return Math.sqrt(3) * L * I * R;
  },

  convertirWattsAKilowatts(W) {
    return W / 1000;
  },

  convertirAmperesAMiliamperes(A) {
    return A * 1000;
  },

  convertirVoltsAKilovolts(V) {
    return V / 1000;
  }

};

window.CalculosElectricos = CalculosElectricos;
