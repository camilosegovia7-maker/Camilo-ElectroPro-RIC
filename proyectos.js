
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   GESTION Y ADMINISTRACION DE PROYECTOS
   VERSION 5.0.0
   ========================================================= */

(function () {

  const VERSION = "5.0.0";
  const STORAGE_KEY = "electricpro_proyectos";

  let proyectos = [];
  let proyectoActivo = null;

  function generarId() {
    return (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : "proyecto-" + Date.now() + "-" +
        Math.random().toString(16).slice(2);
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

  function guardarDatos() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: VERSION,
        proyectoActivo,
        proyectos
      }));
      return true;
    } catch (error) {
      console.error("Error guardando proyectos:", error);
      alert("No se pudieron guardar los proyectos. Revisa el almacenamiento disponible.");
      return false;
    }
  }

  function cargarDatos() {
    try {
      const datos = JSON.parse(localStorage.getItem(STORAGE_KEY));

      if (Array.isArray(datos)) {
        proyectos = datos;
      } else if (datos && Array.isArray(datos.proyectos)) {
        proyectos = datos.proyectos;
        proyectoActivo = datos.proyectoActivo || null;
      }
    } catch (error) {
      console.error("Error cargando proyectos:", error);
      proyectos = [];
    }

    if (!proyectos.some(p => p.id === proyectoActivo)) {
      proyectoActivo = proyectos.length ? proyectos[0].id : null;
    }
  }

  function obtenerProyecto(id) {
    return proyectos.find(p => p.id === id) || null;
  }

  function obtenerActivo() {
    return obtenerProyecto(proyectoActivo);
  }

  function crear(datos) {
    datos = datos || {};

    const nombre = String(datos.nombre || "").trim();

    if (!nombre) {
      alert("Ingresa el nombre del proyecto.");
      return null;
    }

    const ahora = new Date().toISOString();

    const proyecto = {
      id: generarId(),
      nombre,
      cliente: String(datos.cliente || "").trim(),
      ubicacion: String(datos.ubicacion || "").trim(),
      tipo: String(datos.tipo || "Residencial"),
      descripcion: String(datos.descripcion || "").trim(),
      estado: "En desarrollo",
      fechaCreacion: ahora,
      fechaActualizacion: ahora
    };

    proyectos.push(proyecto);
    proyectoActivo = proyecto.id;

    if (!guardarDatos()) {
      proyectos = proyectos.filter(p => p.id !== proyecto.id);
      proyectoActivo = proyectos.length ? proyectos[0].id : null;
      return null;
    }

    renderizar();
    return proyecto;
  }

  function guardarProyecto() {
    const campoNombre = document.getElementById("nombreProyecto");
    const campoCliente = document.getElementById("cliente");
    const campoUbicacion = document.getElementById("ubicacion");
    const campoTipo = document.getElementById("tipoProyecto");
    const campoDescripcion = document.getElementById("descripcion");

    if (!campoNombre) {
      alert("No se encontró el formulario de proyectos.");
      return false;
    }

    const datos = {
      nombre: campoNombre.value,
      cliente: campoCliente ? campoCliente.value : "",
      ubicacion: campoUbicacion ? campoUbicacion.value : "",
      tipo: campoTipo ? campoTipo.value : "Residencial",
      descripcion: campoDescripcion ? campoDescripcion.value : ""
    };

    const nombre = String(datos.nombre || "").trim();

    if (!nombre) {
      alert("Ingresa el nombre del proyecto.");
      campoNombre.focus();
      return false;
    }

    const activo = obtenerActivo();

    if (activo && activo.id === proyectoActivo) {
      const confirmar = confirm(
        "¿Deseas actualizar el proyecto seleccionado?"
      );

      if (confirmar) {
        return actualizar(activo.id, datos);
      }
    }

    const nuevo = crear(datos);

    if (nuevo) {
      alert("Proyecto guardado correctamente.");
      limpiarFormulario();
      return true;
    }

    return false;
  }

  function actualizar(id, cambios) {
    const proyecto = obtenerProyecto(id);
    if (!proyecto) return false;

    if (cambios.nombre !== undefined) {
      const nombre = String(cambios.nombre).trim();
      if (!nombre) {
        alert("El nombre del proyecto no puede estar vacío.");
        return false;
      }
      proyecto.nombre = nombre;
    }

    if (cambios.cliente !== undefined) {
      proyecto.cliente = String(cambios.cliente).trim();
    }

    if (cambios.ubicacion !== undefined) {
      proyecto.ubicacion = String(cambios.ubicacion).trim();
    }

    if (cambios.tipo !== undefined) {
      proyecto.tipo = String(cambios.tipo);
    }

    if (cambios.descripcion !== undefined) {
      proyecto.descripcion = String(cambios.descripcion).trim();
    }

    if (cambios.estado !== undefined) {
      proyecto.estado = String(cambios.estado);
    }

    proyecto.fechaActualizacion = new Date().toISOString();

    if (!guardarDatos()) return false;

    renderizar();
    return true;
  }

  function seleccionar(id) {
    const proyecto = obtenerProyecto(id);
    if (!proyecto) return false;

    proyectoActivo = id;
    guardarDatos();
    cargarEnFormulario(proyecto);
    renderizar();

    return true;
  }

  function cargarEnFormulario(proyecto) {
    if (!proyecto) return;

    const campos = {
      nombreProyecto: proyecto.nombre,
      cliente: proyecto.cliente,
      ubicacion: proyecto.ubicacion,
      tipoProyecto: proyecto.tipo,
      descripcion: proyecto.descripcion
    };

    Object.keys(campos).forEach(id => {
      const elemento = document.getElementById(id);
      if (elemento) elemento.value = campos[id] || "";
    });
  }

  function limpiarFormulario() {
    [
      "nombreProyecto",
      "cliente",
      "ubicacion",
      "descripcion"
    ].forEach(id => {
      const elemento = document.getElementById(id);
      if (elemento) elemento.value = "";
    });

    const tipo = document.getElementById("tipoProyecto");
    if (tipo) tipo.selectedIndex = 0;
  }

  function eliminar(id) {
    const proyecto = obtenerProyecto(id);
    if (!proyecto) return false;

    const confirmar = confirm(
      "¿Eliminar el proyecto '" + proyecto.nombre +
      "'? Esta acción no se puede deshacer."
    );

    if (!confirmar) return false;

    proyectos = proyectos.filter(p => p.id !== id);

    if (proyectoActivo === id) {
      proyectoActivo = proyectos.length ? proyectos[0].id : null;
    }

    if (!guardarDatos()) return false;

    if (proyectoActivo) {
      cargarEnFormulario(obtenerActivo());
    } else {
      limpiarFormulario();
    }

    renderizar();
    return true;
  }

  function cambiarEstado(id, estado) {
    return actualizar(id, { estado });
  }

  function listar() {
    return proyectos;
  }

  function buscar(termino) {
    const texto = String(termino || "").toLowerCase().trim();

    if (!texto) return proyectos;

    return proyectos.filter(proyecto => {
      return [
        proyecto.nombre,
        proyecto.cliente,
        proyecto.ubicacion,
        proyecto.tipo,
        proyecto.descripcion,
        proyecto.estado
      ].some(valor =>
        String(valor || "").toLowerCase().includes(texto)
      );
    });
  }

  function renderizar() {
    const contenedor = document.getElementById("listaProyectos");
    if (!contenedor) return;

    if (!proyectos.length) {
      contenedor.innerHTML =
        "<p>No hay proyectos registrados todavía.</p>";
      return;
    }

    contenedor.innerHTML = proyectos.map(proyecto => `
      <article class="proyecto-item"
        style="border:1px solid #888;padding:12px;margin:10px 0;border-radius:8px;">

        <h3>${escapar(proyecto.nombre)}</h3>

        <p><strong>Cliente:</strong>
          ${escapar(proyecto.cliente || "No indicado")}
        </p>

        <p><strong>Ubicación:</strong>
          ${escapar(proyecto.ubicacion || "No indicada")}
        </p>

        <p><strong>Tipo:</strong> ${escapar(proyecto.tipo)}</p>

        <p><strong>Estado:</strong> ${escapar(proyecto.estado)}</p>

        <p>${escapar(proyecto.descripcion || "")}</p>

        <button type="button"
          onclick="ProyectosElectricPro.seleccionar('${escapar(proyecto.id)}')">
          Abrir proyecto
        </button>

        <button type="button"
          onclick="ProyectosElectricPro.eliminar('${escapar(proyecto.id)}')">
          Eliminar
        </button>

      </article>
    `).join("");
  }

  function exportarJSON(id) {
    const proyecto = id ? obtenerProyecto(id) : obtenerActivo();

    if (!proyecto) {
      alert("No hay un proyecto seleccionado.");
      return false;
    }

    descargar(
      JSON.stringify(proyecto, null, 2),
      "proyecto-electricpro.json",
      "application/json"
    );

    return true;
  }

  function importarJSON(archivo) {
    if (!archivo) return false;

    const lector = new FileReader();

    lector.onload = function () {
      try {
        const datos = JSON.parse(lector.result);

        if (!datos || typeof datos !== "object" ||
            Array.isArray(datos) || !datos.nombre) {
          throw new Error("Formato de proyecto no válido.");
        }

        const proyecto = crear({
          nombre: datos.nombre + " (importado)",
          cliente: datos.cliente,
          ubicacion: datos.ubicacion,
          tipo: datos.tipo,
          descripcion: datos.descripcion
        });

        if (proyecto) {
          alert("Proyecto importado correctamente.");
        }
      } catch (error) {
        alert("No se pudo importar: " + error.message);
      }
    };

    lector.onerror = function () {
      alert("No se pudo leer el archivo.");
    };

    lector.readAsText(archivo);
    return true;
  }

  function descargar(contenido, nombre, tipo) {
    const blob = new Blob([contenido], { type });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");

    enlace.href = url;
    enlace.download = nombre;
    enlace.click();

    URL.revokeObjectURL(url);
  }

  cargarDatos();

  window.ProyectosElectricPro = {
    version: VERSION,
    crear,
    actualizar,
    seleccionar,
    obtenerProyecto,
    obtenerActivo,
    listar,
    buscar,
    eliminar,
    cambiarEstado,
    renderizar,
    exportarJSON,
    importarJSON,
    limpiarFormulario
  };

  // Compatibilidad con versiones anteriores.
  window.ProyectosElectroPro = window.ProyectosElectricPro;

  window.guardarProyecto = guardarProyecto;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderizar);
  } else {
    renderizar();
  }

})();
