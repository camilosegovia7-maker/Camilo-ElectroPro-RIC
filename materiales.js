"use strict";

// CAMILO ElectricPro RIC
// Gestión de materiales y presupuestos

const MaterialesElectricPro = {

  listas: [],

  crearLista(nombre = "Nueva lista") {
    const lista = {
      id: crypto.randomUUID(),
      nombre,
      materiales: [],
      fecha: new Date().toISOString()
    };

    this.listas.push(lista);
    return lista;
  },

  agregar(listaId, material) {
    const lista = this.buscar(listaId);
    if (!lista) return false;

    lista.materiales.push({
      id: crypto.randomUUID(),
      nombre: material.nombre || "Material",
      marca: material.marca || "",
      modelo: material.modelo || "",
      unidad: material.unidad || "unidad",
      cantidad: Math.max(0, Number(material.cantidad) || 0),
      precio: Math.max(0, Number(material.precio) || 0)
    });

    return true;
  },

  buscar(id) {
    return this.listas.find(lista => lista.id === id) || null;
  },

  subtotal(material) {
    return material.cantidad * material.precio;
  },

  total(listaId) {
    const lista = this.buscar(listaId);
    if (!lista) return 0;

    return lista.materiales.reduce(
      (suma, material) => suma + this.subtotal(material),
      0
    );
  },

  eliminar(listaId, materialId) {
    const lista = this.buscar(listaId);
    if (!lista) return false;

    lista.materiales = lista.materiales.filter(
      material => material.id !== materialId
    );

    return true;
  },

  listar() {
    return this.listas;
  }

};

window.MaterialesElectroPro = MaterialesElectroPro;
