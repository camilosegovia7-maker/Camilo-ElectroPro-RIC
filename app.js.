"use strict";

// Camilo ElectricPro RIC.
// Aplicación principal

const ElectricPro = {
  nombre: "Camilo ElectricPro RIC.",
  version: "1.0.0",

  iniciar() {
    console.log("Camilo ElectricPro RIC iniciado.");

    const version = document.getElementById("version-app");
    if (version) {
      version.textContent = this.version;
    }

    this.registrarServiceWorker();
  },

  registrarServiceWorker() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./service-worker.js")
        .then(() => console.log("Service Worker registrado."))
        .catch(error => console.error("Error PWA:", error));
    }
  },

  mostrarModulo(nombre) {
    const modulos = document.querySelectorAll(".modulo");

    modulos.forEach(modulo => {
      modulo.hidden = modulo.id !== nombre;
    });

    const destino = document.getElementById(nombre);
    if (destino) {
      destino.hidden = false;
      destino.scrollIntoView({ behavior: "smooth" });
    }
  },

  calcularPotencia(volts, amperes, factor = 1) {
    return Number(volts) * Number(amperes) * Number(factor);
  },

  calcularCorriente(potencia, voltaje, trifasico = false) {
    if (voltaje <= 0) return null;

    return trifasico
      ? potencia / (Math.sqrt(3) * voltaje)
      : potencia / voltaje;
  },

  calcularPotenciaTrifasica(voltaje, corriente, factor = 1) {
    return Math.sqrt(3) *
      Number(voltaje) *
      Number(corriente) *
      Number(factor);
  }
}; 

document.addEventListener("DOMContentLoaded", () => {
  ElectricPro.iniciar();
});

window.ElectricPro = ElectricPro;
