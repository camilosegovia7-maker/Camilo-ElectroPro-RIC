"use strict";

// CAMILO ElectricPro RIC
// Módulo de automatismos para portones

const AutomatismosElectricPro = {

  equipos: [],

  registrar(datos = {}) {
    const equipo = {
      id: crypto.randomUUID(),
      marca: datos.marca || "No identificada",
      modelo: datos.modelo || "Pendiente",
      tipo: datos.tipo || "Motor de portón",
      tension: datos.tension || "No identificada",
      placa: datos.placa || "",
      tarjeta: datos.tarjeta || "",
      controles: [],
      manual: datos.manual || "",
      procedimiento: [],
      verificado: false,
      fecha: new Date().toISOString()
    };

    this.equipos.push(equipo);
    return equipo;
  },

  agregarControl(id, control) {
    const equipo = this.buscar(id);
    if (!equipo) return false;

    equipo.controles.push({
      marca: control.marca || "",
      modelo: control.modelo || "",
      frecuencia: control.frecuencia || "",
      observaciones: control.observaciones || ""
    });

    return true;
  },

  agregarProcedimiento(id, paso) {
    const equipo = this.buscar(id);
    if (!equipo) return false;

    equipo.procedimiento.push({
      numero: equipo.procedimiento.length + 1,
      instruccion: paso.instruccion || "",
      advertencia: paso.advertencia || ""
    });

    return true;
  },

  marcarVerificado(id, documento) {
    const equipo = this.buscar(id);
    if (!equipo || !documento) return false;

    equipo.documentoVerificacion = documento;
    equipo.verificado = true;

    return true;
  },

  buscar(id) {
    return this.equipos.find(e => e.id === id) || null;
  },

  listar() {
    return this.equipos;
  }

};

window.AutomatismosElectricPro = AutomatismosElectricPro;
