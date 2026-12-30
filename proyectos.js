"use strict";

// CAMILO ElectricPro RIC
// Gestión de proyectos independientes

const ProyectosElectricPro = {

  proyectos: [],

  cargar() {
    try {
      const datos = localStorage.getItem("ElectricPro_proyectos");
      this.proyectos = datos ? JSON.parse(datos) : [];
      return this.proyectos;
    } catch (error) {
      console.error("Error al cargar proyectos:", error);
      return [];
    }
  },

  guardar() {
    localStorage.setItem(
      "ElectricPro_proyectos",
      JSON.stringify(this.proyectos)
    );
    return true;
  },

  crear(datos = {}) {
    const proyecto = {
      id: crypto.randomUUID(),
      nombre: datos.nombre || "Nuevo proyecto",
      cliente: datos.cliente || "",
      direccion: datos.direccion || "",
      tipo: datos.tipo || "Residencial",
      sistema: datos.sistema || "Monofásico",
      circuitos: [],
      tableros: [],
      materiales: [],
      fechaCreacion: new Date().toISOString(),
      fechaModificacion: new Date().toISOString()
    };

    this.proyectos.push(proyecto);
    this.guardar();

    return proyecto;
  },

  buscar(id) {
    return this.proyectos.find(p => p.id === id) || null;
  },

  actualizar(id, cambios) {
    const proyecto = this.buscar(id);
    if (!proyecto) return false;

    Object.assign(proyecto, cambios);

    proyecto.fechaModificacion = new Date().toISOString();

    this.guardar();
    return true;
  },

  duplicar(id) {
    const original = this.buscar(id);
    if (!original) return null;

    const copia = JSON.parse(JSON.stringify(original));

    copia.id = crypto.randomUUID();
    copia.nombre = original.nombre + " - Copia";
    copia.fechaCreacion = new Date().toISOString();
    copia.fechaModificacion = new Date().toISOString();

    this.proyectos.push(copia);
    this.guardar();

    return copia;
  },

  eliminar(id) {
    this.proyectos = this.proyectos.filter(p => p.id !== id);
    this.guardar();
  },

  listar() {
    return this.proyectos;
  }

};

ProyectosElectroPro.cargar();

window.ProyectosElectroPro = ProyectosElectroPro;
