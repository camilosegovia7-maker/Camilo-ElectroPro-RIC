
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   GESTION DE MATERIALES Y PRESUPUESTOS
   VERSION 5.0.0
   ========================================================= */

(function () {

  const VERSION = "5.0.0";
  const STORAGE_KEY = "electricpro_materiales";

  let listas = [];
  let listaActiva = null;

  function generarId() {
    return (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : "mat-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  }

  function escapar(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, function (c) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[c];
    });
  }

  function guardar() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: VERSION,
        listaActiva,
        listas
      }));
      return true;
    } catch (error) {
      console.error("Error guardando materiales:", error);
      alert("No se pudo guardar. Es posible que el almacenamiento esté lleno.");
      return false;
    }
  }

  function cargar() {
    try {
      const datos = JSON.parse(localStorage.getItem(STORAGE_KEY));

      if (Array.isArray(datos)) {
        listas = datos;
      } else if (datos && Array.isArray(datos.listas)) {
        listas = datos.listas;
        listaActiva = datos.listaActiva || null;
      }
    } catch (error) {
      console.error("Error cargando materiales:", error);
      listas = [];
    }

    if (!listas.length) {
      crearLista("Materiales del proyecto");
    }

    if (!buscarLista(listaActiva)) {
      listaActiva = listas[0].id;
    }

    guardar();
  }

  function buscarLista(id) {
    return listas.find(lista => lista.id === id) || null;
  }

  function listaActual() {
    return buscarLista(listaActiva);
  }

  function crearLista(nombre) {
    const lista = {
      id: generarId(),
      nombre: nombre || "Nueva lista",
      materiales: [],
      fechaCreacion: new Date().toISOString(),
      fechaActualizacion: new Date().toISOString()
    };

    listas.push(lista);
    listaActiva = lista.id;
    guardar();
    renderizar();

    return lista;
  }

  function seleccionarLista(id) {
    if (!buscarLista(id)) return false;

    listaActiva = id;
    guardar();
    renderizar();
    return true;
  }

  function agregar(material) {
    const lista = listaActual();
    if (!lista) return false;

    if (!material || !String(material.nombre || "").trim()) {
      alert("Ingresa el nombre del material.");
      return false;
    }

    const cantidad = Number(material.cantidad);
    const precio = Number(material.precio || 0);

    if (!Number.isFinite(cantidad) || cantidad <= 0) {
      alert("Ingresa una cantidad válida.");
      return false;
    }

    if (!Number.isFinite(precio) || precio < 0) {
      alert("Ingresa un precio válido.");
      return false;
    }

    lista.materiales.push({
      id: generarId(),
      nombre: String(material.nombre).trim(),
      detalle: String(material.detalle || "").trim(),
      marca: String(material.marca || "").trim(),
      modelo: String(material.modelo || "").trim(),
      unidad: String(material.unidad || "unidad"),
      cantidad,
      precio
    });

    lista.fechaActualizacion = new Date().toISOString();

    if (!guardar()) return false;

    renderizar();
    return true;
  }

  function eliminar(materialId) {
    const lista = listaActual();
    if (!lista) return false;

    lista.materiales = lista.materiales.filter(
      material => material.id !== materialId
    );

    lista.fechaActualizacion = new Date().toISOString();
    guardar();
    renderizar();

    return true;
  }

  function actualizar(materialId, cambios) {
    const lista = listaActual();
    if (!lista) return false;

    const material = lista.materiales.find(m => m.id === materialId);
    if (!material) return false;

    if (cambios.cantidad !== undefined) {
      const cantidad = Number(cambios.cantidad);
      if (!Number.isFinite(cantidad) || cantidad <= 0) return false;
      material.cantidad = cantidad;
    }

    if (cambios.precio !== undefined) {
      const precio = Number(cambios.precio);
      if (!Number.isFinite(precio) || precio < 0) return false;
      material.precio = precio;
    }

    if (cambios.nombre !== undefined) {
      material.nombre = String(cambios.nombre).trim();
    }

    if (cambios.detalle !== undefined) {
      material.detalle = String(cambios.detalle).trim();
    }

    lista.fechaActualizacion = new Date().toISOString();
    guardar();
    renderizar();

    return true;
  }

  function subtotal(material) {
    return Number(material.cantidad || 0) *
      Number(material.precio || 0);
  }

  function total() {
    const lista = listaActual();
    if (!lista) return 0;

    return lista.materiales.reduce(
      (suma, material) => suma + subtotal(material),
      0
    );
  }

  function formatoCLP(valor) {
    return new Intl.NumberFormat("es-CL", {
      style: "currency",
      currency: "CLP",
      maximumFractionDigits: 0
    }).format(valor);
  }

  function agregarMaterial() {
    const nombre = document.getElementById("materialNombre");
    const detalle = document.getElementById("materialDetalle");
    const cantidad = document.getElementById("materialCantidad");
    const unidad = document.getElementById("materialUnidad");

    if (!nombre || !cantidad) {
      alert("No se encontraron los campos de materiales en la página.");
      return false;
    }

    const agregado = agregar({
      nombre: nombre.value,
      detalle: detalle ? detalle.value : "",
      cantidad: cantidad.value,
      unidad: unidad ? unidad.value : "unidad",
      precio: 0
    });

    if (agregado) {
      nombre.value = "";
      if (detalle) detalle.value = "";
      cantidad.value = "";
      nombre.focus();
    }

    return agregado;
  }

  function renderizar() {
    const lista = listaActual();

    const contenedor = document.getElementById("tablaMateriales");
    const resumen = document.getElementById("contenidoMateriales");

    if (!lista) return;

    const filas = lista.materiales.map(material => `
      <tr>
        <td>${escapar(material.nombre)}</td>
        <td>${escapar(material.detalle)}</td>
        <td>${escapar(material.cantidad)}</td>
        <td>${escapar(material.unidad)}</td>
        <td>${formatoCLP(material.precio || 0)}</td>
        <td>${formatoCLP(subtotal(material))}</td>
        <td>
          <button type="button"
            onclick="MaterialesElectricPro.eliminar('${escapar(material.id)}')">
            Eliminar
          </button>
        </td>
      </tr>
    `).join("");

    if (contenedor) {
      contenedor.innerHTML = `
        <table>
          <thead>
            <tr>
              <th>Material</th>
              <th>Detalle</th>
              <th>Cantidad</th>
              <th>Unidad</th>
              <th>Precio unitario</th>
              <th>Subtotal</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            ${filas || `
              <tr>
                <td colspan="7">Todavía no hay materiales registrados.</td>
              </tr>
            `}
          </tbody>
        </table>
      `;
    }

    if (resumen) {
      resumen.innerHTML = `
        <h3>Gestión de materiales</h3>
        <p><strong>Lista:</strong> ${escapar(lista.nombre)}</p>
        <p><strong>Materiales registrados:</strong> ${lista.materiales.length}</p>
        <p><strong>Total presupuestado:</strong> ${formatoCLP(total())}</p>
        <p>Los precios unitarios se pueden incorporar mediante la función
        de actualización de cada registro.</p>
      `;
    }
  }

  function renombrarLista(nombre) {
    const lista = listaActual();
    if (!lista || !String(nombre).trim()) return false;

    lista.nombre = String(nombre).trim();
    lista.fechaActualizacion = new Date().toISOString();

    guardar();
    renderizar();
    return true;
  }

  function exportarJSON() {
    const lista = listaActual();
    if (!lista) return;

    descargarArchivo(
      JSON.stringify(lista, null, 2),
      "materiales-electricpro.json",
      "application/json"
    );
  }

  function exportarCSV() {
    const lista = listaActual();
    if (!lista) return;

    const encabezado = [
      "Material", "Detalle", "Cantidad",
      "Unidad", "Precio unitario", "Subtotal"
    ];

    const filas = lista.materiales.map(m => [
      m.nombre,
      m.detalle,
      m.cantidad,
      m.unidad,
      m.precio,
      subtotal(m)
    ]);

    const contenido = [encabezado, ...filas]
      .map(fila => fila.map(valor =>
        '"' + String(valor ?? "").replace(/"/g, '""') + '"'
      ).join(";"))
      .join("\n");

    descargarArchivo(
      "\uFEFF" + contenido,
      "materiales-electricpro.csv",
      "text/csv;charset=utf-8"
    );
  }

  function descargarArchivo(contenido, nombre, tipo) {
    const archivo = new Blob([contenido], { type: tipo });
    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement("a");

    enlace.href = url;
    enlace.download = nombre;
    enlace.click();

    URL.revokeObjectURL(url);
  }

  function listar() {
    return listas;
  }

  function obtenerListaActual() {
    return listaActual();
  }

  cargar();

  window.MaterialesElectricPro = {
    version: VERSION,
    crearLista,
    seleccionarLista,
    agregar,
    eliminar,
    actualizar,
    buscarLista,
    subtotal,
    total,
    listar,
    obtenerListaActual,
    renombrarLista,
    exportarJSON,
    exportarCSV,
    renderizar
  };

  // Compatibilidad con el nombre anterior.
  window.MaterialesElectroPro = window.MaterialesElectricPro;

  window.agregarMaterial = agregarMaterial;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderizar);
  } else {
    renderizar();
  }

})();
