"use strict";

// CAMILO ElectricPro RIC
// Módulo de diseño de tableros eléctricos

const TablerosElectricPro = {

  proyectos: [],

  crear(datos = {}) {
    const tablero = {
      id: crypto.randomUUID(),
      nombre: datos.nombre || "Nuevo tablero",
      sistema: datos.sistema || "Monofásico",
      tension: Number(datos.tension) || 220,
      tipo: datos.tipo || "General",
      alimentacion: datos.alimentacion || "Red eléctrica",
      transferencia: datos.transferencia || "No aplica",
      componentes: [],
      circuitos: [],
      dimensiones: {
        ancho: 0,
        alto: 0,
        profundidad: 0
      },
      fecha: new Date().toISOString()
    };

    this.proyectos.push(tablero);
    return tablero;
  },

  agregarComponente(id, componente) {
    const tablero = this.buscar(id);
    if (!tablero) return false;

    tablero.componentes.push({
      id: crypto.randomUUID(),
      nombre: componente.nombre || "Componente",
      marca: componente.marca || "",
      modelo: componente.modelo || "",
      polos: Number(componente.polos) || 0,
      corriente: Number(componente.corriente) || 0,
      cantidad: Number(componente.cantidad) || 1
    });

    return true;
  },

  agregarCircuito(id, circuito) {
    const tablero = this.buscar(id);
    if (!tablero) return false;

    tablero.circuitos.push({
      id: crypto.randomUUID(),
      nombre: circuito.nombre || "Circuito",
      tipo: circuito.tipo || "General",
      potencia: Number(circuito.potencia) || 0
    });

    return true;
  },

  definirDimensiones(id, ancho, alto, profundidad) {
    const tablero = this.buscar(id);
    if (!tablero) return false;

    tablero.dimensiones = {
      ancho: Number(ancho),
      alto: Number(alto),
      profundidad: Number(profundidad)
    };

    return true;
  },

  buscar(id) {
    return this.proyectos.find(t => t.id === id) || null;
  },

  listar() {
    return this.proyectos;
  },

  eliminar(id) {
    this.proyectos = this.proyectos.filter(t => t.id !== id);
  }

};

window.TablerosElectroPro = TablerosElectroPro;
