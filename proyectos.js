
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   GESTION Y ADMINISTRACION DE PROYECTOS
   VERSION 5.1.0
   ========================================================= */

(function () {

  const VERSION = "5.1.0";
  const STORAGE_KEY = "electricpro_proyectos";

  let proyectos = [];
  let proyectoActivo = null;
  let iniciado = false;
  let almacenamientoCorrupto = false;
  let respaldoAlmacenamientoCorrupto = null;

  function generarId() {
    return window.crypto && crypto.randomUUID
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

  function normalizarProyecto(proyecto) {
    return {
      ...proyecto,
      id: proyecto.id || generarId(),
      nombre: proyecto.nombre || "Proyecto sin nombre",
      cliente: proyecto.cliente || "",
      ubicacion: proyecto.ubicacion || "",
      tipo: proyecto.tipo || "Residencial",
      descripcion: proyecto.descripcion || "",
      estado: proyecto.estado || "En desarrollo",
      fechaCreacion: proyecto.fechaCreacion ||
        new Date().toISOString(),
      fechaActualizacion: proyecto.fechaActualizacion ||
        new Date().toISOString(),

      tablerosIds: Array.isArray(proyecto.tablerosIds)
        ? proyecto.tablerosIds
        : [],

      listasMaterialesIds: Array.isArray(proyecto.listasMaterialesIds)
        ? proyecto.listasMaterialesIds
        : []
    };
  }

  function guardarDatos() {
    if (almacenamientoCorrupto) return false;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: VERSION,
        proyectoActivo,
        proyectos
      }));

      return true;

    } catch (error) {
      console.error("Error guardando proyectos:", error);

      alert(
        "No se pudieron guardar los proyectos. " +
        "Revisa el almacenamiento disponible."
      );

      return false;
    }
  }

  function cargarDatos() {
    let bruto = null;

    try {
      bruto = localStorage.getItem(STORAGE_KEY);
      const datos = JSON.parse(bruto || "null");

      if (Array.isArray(datos)) {
        proyectos = datos.map(normalizarProyecto);
      } else if (datos && Array.isArray(datos.proyectos)) {
        proyectos = datos.proyectos.map(normalizarProyecto);
        proyectoActivo = datos.proyectoActivo || null;
      }
    } catch (error) {
      almacenamientoCorrupto = true;
      respaldoAlmacenamientoCorrupto = bruto;
      proyectos = [];
      proyectoActivo = null;
      console.error("Los datos de proyectos no se pudieron interpretar. Se conserva el contenido original sin sobrescribirlo.", error);
      return;
    }

    if (!proyectos.some(p => p.id === proyectoActivo)) {
      proyectoActivo = proyectos.length ? proyectos[0].id : null;
    }

    guardarDatos();
  }

  function obtenerEstadoAlmacenamiento() {
    return {
      recuperacionNecesaria: almacenamientoCorrupto,
      respaldoDisponible: typeof respaldoAlmacenamientoCorrupto === "string"
    };
  }

  function exportarRespaldoCorrupto() {
    if (typeof respaldoAlmacenamientoCorrupto !== "string") return false;
    descargar(
      respaldoAlmacenamientoCorrupto,
      "respaldo-proyectos-sin-procesar.txt",
      "text/plain;charset=utf-8"
    );
    return true;
  }

  function obtenerProyecto(id) {
    return proyectos.find(p => p.id === id) || null;
  }

  function obtenerActivo() {
    return obtenerProyecto(proyectoActivo);
  }

  function crear(datos) {
    if (almacenamientoCorrupto) return null;
    datos = datos || {};

    const nombre = String(datos.nombre || "").trim();

    if (!nombre) {
      alert("Ingresa el nombre del proyecto.");
      return null;
    }

    const ahora = new Date().toISOString();

    const proyecto = normalizarProyecto({
      id: generarId(),
      nombre,
      cliente: String(datos.cliente || "").trim(),
      ubicacion: String(datos.ubicacion || "").trim(),
      tipo: String(datos.tipo || "Residencial"),
      descripcion: String(datos.descripcion || "").trim(),
      estado: "En desarrollo",
      fechaCreacion: ahora,
      fechaActualizacion: ahora,
      tablerosIds: [],
      listasMaterialesIds: []
    });

    proyectos.push(proyecto);
    const anterior = proyectoActivo;
    proyectoActivo = proyecto.id;

    if (!guardarDatos()) {
      proyectos = proyectos.filter(p => p.id !== proyecto.id);
      proyectoActivo = anterior;
      return null;
    }

    cargarEnFormulario(proyecto);
    renderizar();

    return proyecto;
  }

  function guardarProyecto() {
    if (almacenamientoCorrupto) return false;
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

    if (!String(datos.nombre || "").trim()) {
      alert("Ingresa el nombre del proyecto.");
      campoNombre.focus();
      return false;
    }

    const activo = obtenerActivo();

    if (activo) {
      const confirmar = confirm(
        "¿Deseas actualizar el proyecto seleccionado? " +
        "Pulsa Cancelar para crear uno nuevo."
      );

      if (confirmar) {
        const resultado = actualizar(activo.id, datos);

        if (resultado) {
          alert("Proyecto actualizado correctamente.");
        }

        return resultado;
      }
    }

    const nuevo = crear(datos);

    if (nuevo) {
      alert("Proyecto guardado correctamente.");
      limpiarFormulario();
      cargarEnFormulario(nuevo);
      return true;
    }

    return false;
  }

  function actualizar(id, cambios = {}) {
    if (almacenamientoCorrupto) return false;
    const proyecto = obtenerProyecto(id);
    if (!proyecto) return false;

    const anterior = { ...proyecto };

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

    if (!guardarDatos()) {
      Object.assign(proyecto, anterior);
      return false;
    }

    renderizar();
    return true;
  }

  function seleccionar(id) {
    if (almacenamientoCorrupto) return false;
    const proyecto = obtenerProyecto(id);
    if (!proyecto) return false;

    const anterior = proyectoActivo;
    proyectoActivo = id;

    if (!guardarDatos()) {
      proyectoActivo = anterior;
      return false;
    }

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

      if (elemento) {
        elemento.value = campos[id] || "";
      }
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

  function duplicar(id) {
    if (almacenamientoCorrupto) return null;
    const original = obtenerProyecto(id || proyectoActivo);

    if (!original) return false;

    const copia = JSON.parse(JSON.stringify(original));

    copia.id = generarId();
    copia.nombre = original.nombre + " - Copia";
    copia.fechaCreacion = new Date().toISOString();
    copia.fechaActualizacion = new Date().toISOString();

    /*
      La copia comienza sin asociaciones para evitar
      compartir accidentalmente tableros o presupuestos
      con el proyecto original.
    */

    copia.tablerosIds = [];
    copia.listasMaterialesIds = [];

    proyectos.push(copia);
    proyectoActivo = copia.id;

    if (!guardarDatos()) {
      proyectos = proyectos.filter(p => p.id !== copia.id);
      proyectoActivo = original.id;
      return false;
    }

    cargarEnFormulario(copia);
    renderizar();

    return copia;
  }

  function eliminar(id) {
    if (almacenamientoCorrupto) return false;
    const proyecto = obtenerProyecto(id);
    if (!proyecto) return false;

    const confirmar = confirm(
      "¿Eliminar el proyecto '" + proyecto.nombre +
      "'? Se eliminarán sus datos de administración, " +
      "pero no los tableros ni las listas de materiales " +
      "almacenados en sus módulos."
    );

    if (!confirmar) return false;

    const anteriores = proyectos;
    const activoAnterior = proyectoActivo;

    proyectos = proyectos.filter(p => p.id !== id);

    if (proyectoActivo === id) {
      proyectoActivo = proyectos.length
        ? proyectos[0].id
        : null;
    }

    if (!guardarDatos()) {
      proyectos = anteriores;
      proyectoActivo = activoAnterior;
      return false;
    }

    if (proyectoActivo) {
      cargarEnFormulario(obtenerActivo());
    } else {
      limpiarFormulario();
    }

    renderizar();
    return true;
  }

  function cambiarEstado(id, estado) {
    if (almacenamientoCorrupto) return false;
    return actualizar(id, { estado });
  }

  /* =========================================================
     ASOCIACION DE TABLEROS Y MATERIALES
     ========================================================= */

  function vincularTablero(proyectoId, tableroId) {
    if (almacenamientoCorrupto) return false;
    const proyecto = obtenerProyecto(proyectoId);
    const modulo = window.TablerosElectricPro;

    if (!proyecto || !tableroId || !modulo) return false;

    if (!modulo.buscar(tableroId)) {
      alert("No se encontró el tablero.");
      return false;
    }

    if (proyecto.tablerosIds.includes(tableroId)) {
      return true;
    }

    proyecto.tablerosIds.push(tableroId);
    proyecto.fechaActualizacion = new Date().toISOString();

    if (!guardarDatos()) {
      proyecto.tablerosIds =
        proyecto.tablerosIds.filter(id => id !== tableroId);
      return false;
    }

    renderizar();
    return true;
  }

  function desvincularTablero(proyectoId, tableroId) {
    if (almacenamientoCorrupto) return false;
    const proyecto = obtenerProyecto(proyectoId);
    if (!proyecto) return false;

    const idsAnteriores = proyecto.tablerosIds;
    const fechaAnterior = proyecto.fechaActualizacion;
    const idsNuevos = idsAnteriores.filter(id => id !== tableroId);

    if (idsNuevos.length === idsAnteriores.length) return false;

    proyecto.tablerosIds = idsNuevos;
    proyecto.fechaActualizacion = new Date().toISOString();

    if (!guardarDatos()) {
      proyecto.tablerosIds = idsAnteriores;
      proyecto.fechaActualizacion = fechaAnterior;
      return false;
    }

    renderizar();
    return true;
  }

  function vincularListaMateriales(proyectoId, listaId) {
    if (almacenamientoCorrupto) return false;
    const proyecto = obtenerProyecto(proyectoId);
    const modulo = window.MaterialesElectricPro;

    if (!proyecto || !listaId || !modulo) return false;

    if (!modulo.buscarLista(listaId)) {
      alert("No se encontró la lista de materiales.");
      return false;
    }

    if (proyecto.listasMaterialesIds.includes(listaId)) {
      return true;
    }

    proyecto.listasMaterialesIds.push(listaId);
    proyecto.fechaActualizacion = new Date().toISOString();

    if (!guardarDatos()) {
      proyecto.listasMaterialesIds =
        proyecto.listasMaterialesIds.filter(id => id !== listaId);
      return false;
    }

    renderizar();
    return true;
  }

  function desvincularListaMateriales(proyectoId, listaId) {
    if (almacenamientoCorrupto) return false;
    const proyecto = obtenerProyecto(proyectoId);
    if (!proyecto) return false;

    const idsAnteriores = proyecto.listasMaterialesIds;
    const fechaAnterior = proyecto.fechaActualizacion;
    const idsNuevos = idsAnteriores.filter(id => id !== listaId);

    if (idsNuevos.length === idsAnteriores.length) return false;

    proyecto.listasMaterialesIds = idsNuevos;
    proyecto.fechaActualizacion = new Date().toISOString();

    if (!guardarDatos()) {
      proyecto.listasMaterialesIds = idsAnteriores;
      proyecto.fechaActualizacion = fechaAnterior;
      return false;
    }

    renderizar();
    return true;
  }

  function obtenerRecursos(id) {
    const proyecto = obtenerProyecto(id || proyectoActivo);

    if (!proyecto) return null;

    const moduloTableros = window.TablerosElectricPro;
    const moduloMateriales = window.MaterialesElectricPro;

    return {
      tableros: proyecto.tablerosIds.map(id =>
        moduloTableros ? moduloTableros.buscar(id) : null
      ).filter(Boolean),

      listasMateriales: proyecto.listasMaterialesIds.map(id =>
        moduloMateriales ? moduloMateriales.buscarLista(id) : null
      ).filter(Boolean)
    };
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

  /* =========================================================
     EXPORTACION E IMPORTACION
     ========================================================= */

  function exportarJSON(id) {
    const proyecto = id
      ? obtenerProyecto(id)
      : obtenerActivo();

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
    if (almacenamientoCorrupto) return false;
    if (!archivo) return false;

    const lector = new FileReader();

    lector.onload = function () {
      try {
        const datos = JSON.parse(lector.result);

        if (
          !datos ||
          typeof datos !== "object" ||
          Array.isArray(datos) ||
          !datos.nombre
        ) {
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
          proyecto.estado = datos.estado || "En desarrollo";

          proyecto.tablerosIds = [];
          proyecto.listasMaterialesIds = [];

          guardarDatos();
          renderizar();

          alert(
            "Proyecto importado. Las asociaciones de tableros " +
            "y materiales deben vincularse nuevamente."
          );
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

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* =========================================================
     RENDERIZACION
     ========================================================= */

  function renderizar() {
    const contenedor = document.getElementById("listaProyectos");

    if (!contenedor) return;

    if (almacenamientoCorrupto) {
      contenedor.innerHTML = "<p role=\"alert\">Los datos guardados de proyectos requieren recuperación. No se han sobrescrito. Exporta el respaldo original antes de continuar.</p><button type=\"button\" onclick=\"ProyectosElectricPro.exportarRespaldoCorrupto()\">Exportar respaldo original</button>";
      return;
    }

    if (!proyectos.length) {
      contenedor.innerHTML =
        "<p>No hay proyectos registrados todavía.</p>";
      return;
    }

    contenedor.innerHTML = proyectos.map(proyecto => `
      <article class="proyecto-item"
        style="border:1px solid #888;padding:12px;margin:10px 0;border-radius:8px;">

        <h3>${escapar(proyecto.nombre)}</h3>

        <p>
          <strong>Cliente:</strong>
          ${escapar(proyecto.cliente || "No indicado")}
        </p>

        <p>
          <strong>Ubicación:</strong>
          ${escapar(proyecto.ubicacion || "No indicada")}
        </p>

        <p><strong>Tipo:</strong> ${escapar(proyecto.tipo)}</p>

        <p><strong>Estado:</strong> ${escapar(proyecto.estado)}</p>

        <p>
          <strong>Tableros asociados:</strong>
          ${proyecto.tablerosIds.length}
        </p>

        <p>
          <strong>Listas de materiales asociadas:</strong>
          ${proyecto.listasMaterialesIds.length}
        </p>

        <p>${escapar(proyecto.descripcion || "")}</p>

        <button type="button"
          onclick="ProyectosElectricPro.seleccionar('${escapar(proyecto.id)}')">
          Abrir proyecto
        </button>

        <button type="button"
          onclick="ProyectosElectricPro.duplicar('${escapar(proyecto.id)}')">
          Duplicar
        </button>

        <button type="button"
          onclick="ProyectosElectricPro.exportarJSON('${escapar(proyecto.id)}')">
          Exportar
        </button>

        <button type="button"
          onclick="ProyectosElectricPro.eliminar('${escapar(proyecto.id)}')">
          Eliminar
        </button>

      </article>
    `).join("");
  }

  /* =========================================================
     INICIALIZACION
     ========================================================= */

  function iniciar() {
    if (iniciado) {
      renderizar();
      return true;
    }

    iniciado = true;

    if (proyectoActivo) {
      cargarEnFormulario(obtenerActivo());
    }

    renderizar();

    console.log(
      "Camilo ElectricPro RIC: módulo de proyectos iniciado. Versión " +
      VERSION
    );

    return true;
  }

  cargarDatos();

  window.ProyectosElectricPro = {
    version: VERSION,

    crear,
    actualizar,
    seleccionar,
    duplicar,

    obtenerProyecto,
    obtenerActivo,

    listar,
    buscar,
    eliminar,
    cambiarEstado,

    vincularTablero,
    desvincularTablero,

    vincularListaMateriales,
    desvincularListaMateriales,

    obtenerRecursos,

    renderizar,
    iniciar,

    exportarJSON,
    importarJSON,
    obtenerEstadoAlmacenamiento,
    exportarRespaldoCorrupto,
    limpiarFormulario
  };

  // Compatibilidad con versiones anteriores.
  window.ProyectosElectroPro = window.ProyectosElectricPro;

  window.guardarProyecto = guardarProyecto;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar, {
      once: true
    });
  } else {
    iniciar();
  }

})();
