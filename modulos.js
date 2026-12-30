"use strict";

// CAMILO ElectricPro RIC
// Administrador de módulos

const ModulosElectricPro = {

  lista: [
    {
      id: "instalaciones",
      nombre: "Instalaciones eléctricas",
      descripcion: "Diseño residencial, comercial e industrial.",
      estado: "En desarrollo"
    },
    {
      id: "calculos",
      nombre: "Cálculos eléctricos",
      descripcion: "Potencia, corriente y caída de tensión.",
      estado: "Disponible"
    },
    {
      id: "circuitos",
      nombre: "Circuitos y planos",
      descripcion: "Diseño y distribución de circuitos.",
      estado: "En desarrollo"
    },
    {
      id: "tableros",
      nombre: "Diseño de tableros",
      descripcion: "Tableros manuales y automáticos 2D y 3D.",
      estado: "En desarrollo"
    },
    {
      id: "materiales",
      nombre: "Materiales",
      descripcion: "Listas de materiales y presupuestos.",
      estado: "En desarrollo"
    },
    {
      id: "automatismos",
      nombre: "Automatismos de portones",
      descripcion: "Identificación y programación de motores.",
      estado: "En desarrollo"
    },
    {
      id: "proyectos",
      nombre: "Gestión de proyectos",
      descripcion: "Crear, editar, guardar y duplicar proyectos.",
      estado: "En desarrollo"
    },
    {
      id: "exportar",
      nombre: "Exportación",
      descripcion: "Documentación y planos PDF.",
      estado: "En desarrollo"
    }
  ],

  obtenerTodos() {
    return this.lista;
  },

  obtenerPorId(id) {
    return this.lista.find(modulo => modulo.id === id) || null;
  },

  mostrar() {
    return this.lista.map(modulo => ({
      nombre: modulo.nombre,
      descripcion: modulo.descripcion,
      estado: modulo.estado
    }));
  }

};

window.ModulosElectroPro = ModulosElectroPro;
