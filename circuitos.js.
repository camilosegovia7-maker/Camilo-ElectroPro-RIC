"use strict";

// CAMILO ElectricPro RIC
// Módulo de diseño de circuitos eléctricos

const CircuitosElectricPro = {

  proyectos: [],

  crear(datos = {}) {
    const circuito = {
      id: crypto.randomUUID(),
      nombre: datos.nombre || "Nuevo circuito",
      tipo: datos.tipo || "Iluminación",
      sistema: datos.sistema || "Monofásico",
      tension: Number(datos.tension) || 220,
      potencia: Number(datos.potencia) || 0,
      corriente: 0,
      conductores: datos.conductores || "Por calcular",
      proteccion: datos.proteccion || "Por verificar",
      puntos: [],
      fecha: new Date().toISOString()
    };

    this.proyectos.push(circuito);
    return circuito;
  },

  agregarPunto(id, punto) {
    const circuito = this.buscar(id);
    if (!circuito) return false;

    circuito.puntos.push({
      id: crypto.randomUUID(),
      tipo: punto.tipo || "Punto eléctrico",
      ubicacion: punto.ubicacion || "",
      potencia: Number(punto.potencia) || 0
    });

    this.actualizarPotencia(circuito);
    return true;
  },

  actualizarPotencia(circuito) {
    circuito.potencia = circuito.puntos.reduce(
      (total, punto) => total + punto.potencia, 0
    );

    circuito.corriente =
      circuito.sistema === "Trifásico"
        ? circuito.potencia / (Math.sqrt(3) * circuito.tension)
        : circuito.potencia / circuito.tension;

    return circuito;
  },

  buscar(id) {
    return this.proyectos.find(c => c.id === id) || null;
  },

  listar() {
    return this.proyectos;
  },

  eliminar(id) {
    this.proyectos = this.proyectos.filter(c => c.id !== id);
  }

};

window.CircuitosElectricPro = CircuitosElectricPro;
