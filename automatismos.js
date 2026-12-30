
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   IDENTIFICACION Y GESTION DE AUTOMATISMOS
   VERSION 5.0.0
   ========================================================= */

(function () {

  const VERSION = "5.0.0";
  const STORAGE_KEY = "electricpro_automatismos";

  let equipos = [];

  const fabricantes = [
    "FAAC", "BFT", "NICE", "CAME", "GENIUS",
    "PPA", "ROSSI", "DITEC", "BENINCA",
    "LIFTMASTER", "CHAMBERLAIN", "MARANTEC",
    "SOMFY", "ROGER TECHNOLOGY", "OTRO"
  ];

  const tipos = [
    "Motor de corredera",
    "Motor batiente",
    "Motor basculante",
    "Motor seccional",
    "Barrera vehicular",
    "Puerta enrollable",
    "Control de acceso",
    "Tarjeta electrónica",
    "Central de mando",
    "Otro"
  ];

  function generarId() {
    return window.crypto && crypto.randomUUID
      ? crypto.randomUUID()
      : "auto-" + Date.now() + "-" +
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

  function guardar() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: VERSION,
        equipos
      }));
      return true;
    } catch (error) {
      console.error("Error guardando automatismos:", error);
      alert("No se pudo guardar. Comprueba el espacio disponible.");
      return false;
    }
  }

  function cargar() {
    try {
      const datos = JSON.parse(localStorage.getItem(STORAGE_KEY));
      equipos = datos && Array.isArray(datos.equipos)
        ? datos.equipos
        : [];
    } catch (error) {
      console.error("Error cargando automatismos:", error);
      equipos = [];
    }
  }

  function registrar(datos) {
    datos = datos || {};

    if (!String(datos.fabricante || "").trim()) {
      alert("Debes indicar el fabricante.");
      return null;
    }

    if (!String(datos.modelo || "").trim()) {
      alert("Debes indicar el modelo.");
      return null;
    }

    const equipo = {
      id: generarId(),
      fabricante: String(datos.fabricante).trim(),
      modelo: String(datos.modelo).trim(),
      tipo: String(datos.tipo || "Otro"),
      alimentacion: String(datos.alimentacion || ""),
      tarjeta: String(datos.tarjeta || ""),
      numeroSerie: String(datos.numeroSerie || ""),
      descripcion: String(datos.descripcion || ""),
      manual: String(datos.manual || ""),
      fuente: String(datos.fuente || ""),
      estadoDocumentacion: datos.estadoDocumentacion ||
        "Pendiente de verificación",
      observaciones: String(datos.observaciones || ""),
      fechaRegistro: new Date().toISOString()
    };

    equipos.push(equipo);

    if (!guardar()) {
      equipos = equipos.filter(item => item.id !== equipo.id);
      return null;
    }

    renderizar();
    return equipo;
  }

  function actualizar(id, cambios) {
    const equipo = obtener(id);
    if (!equipo) return false;

    const campos = [
      "fabricante", "modelo", "tipo", "alimentacion",
      "tarjeta", "numeroSerie", "descripcion",
      "manual", "fuente", "estadoDocumentacion",
      "observaciones"
    ];

    campos.forEach(campo => {
      if (cambios[campo] !== undefined) {
        equipo[campo] = String(cambios[campo]);
      }
    });

    if (!guardar()) return false;

    renderizar();
    return true;
  }

  function obtener(id) {
    return equipos.find(equipo => equipo.id === id) || null;
  }

  function listar() {
    return equipos;
  }

  function buscar(termino) {
    const texto = String(termino || "").toLowerCase().trim();

    if (!texto) return equipos;

    return equipos.filter(equipo => [
      equipo.fabricante,
      equipo.modelo,
      equipo.tipo,
      equipo.tarjeta,
      equipo.numeroSerie,
      equipo.alimentacion
    ].some(valor =>
      String(valor || "").toLowerCase().includes(texto)
    ));
  }

  function eliminar(id) {
    const equipo = obtener(id);
    if (!equipo) return false;

    if (!confirm(
      "¿Eliminar el registro " +
      equipo.fabricante + " " + equipo.modelo + "?"
    )) return false;

    equipos = equipos.filter(item => item.id !== id);
    guardar();
    renderizar();

    return true;
  }

  function validarUrl(url) {
    try {
      const direccion = new URL(url);
      return direccion.protocol === "https:" ||
        direccion.protocol === "http:";
    } catch (_) {
      return false;
    }
  }

  function abrirManual(id) {
    const equipo = obtener(id);
    if (!equipo) return false;

    if (equipo.manual && validarUrl(equipo.manual)) {
      window.open(equipo.manual, "_blank", "noopener");
      return true;
    }

    buscarDocumentacion(id);
    return false;
  }

  function buscarDocumentacion(id) {
    const equipo = obtener(id);
    if (!equipo) return false;

    const consulta = [
      equipo.fabricante,
      equipo.modelo,
      equipo.tarjeta,
      "manual instalación programación PDF fabricante"
    ].filter(Boolean).join(" ");

    window.open(
      "https://www.google.com/search?q=" +
      encodeURIComponent(consulta),
      "_blank",
      "noopener"
    );

    return true;
  }

  function buscarProgramacion(id) {
    const equipo = obtener(id);
    if (!equipo) return false;

    const consulta = [
      equipo.fabricante,
      equipo.modelo,
      equipo.tarjeta,
      "manual oficial programación controles configuración"
    ].filter(Boolean).join(" ");

    window.open(
      "https://www.google.com/search?q=" +
      encodeURIComponent(consulta),
      "_blank",
      "noopener"
    );

    return true;
  }

  function registrarDocumentacion(id, datos) {
    const equipo = obtener(id);
    if (!equipo) return false;

    datos = datos || {};

    if (!datos.manual || !validarUrl(datos.manual)) {
      alert("Ingresa una dirección web válida del documento.");
      return false;
    }

    equipo.manual = datos.manual;
    equipo.fuente = datos.fuente || "";
    equipo.estadoDocumentacion = "Documento registrado; verificar contenido";

    guardar();
    renderizar();

    return true;
  }

  function obtenerGuiaSegura(id) {
    const equipo = obtener(id);
    if (!equipo) return null;

    return {
      equipo: equipo.fabricante + " " + equipo.modelo,
      tarjeta: equipo.tarjeta || "No identificada",
      estado: equipo.estadoDocumentacion,
      pasos: [
        "Identificar el fabricante y modelo exactos.",
        "Comprobar la referencia de la tarjeta electrónica.",
        "Localizar el manual correspondiente a esa versión.",
        "Verificar tensión de alimentación y condiciones de seguridad.",
        "Consultar en el manual el procedimiento específico de programación.",
        "Realizar únicamente los ajustes permitidos por el fabricante.",
        "Comprobar el funcionamiento de los dispositivos de seguridad."
      ],
      advertencia:
        "Esta es una lista de verificación general. No sustituye " +
        "el procedimiento específico del fabricante. No ejecutar " +
        "secuencias de programación sin confirmar el manual y modelo."
    };
  }

  function exportarJSON() {
    const contenido = JSON.stringify({
      version: VERSION,
      fechaExportacion: new Date().toISOString(),
      equipos
    }, null, 2);

    descargar(
      contenido,
      "automatismos-electricpro.json",
      "application/json"
    );
  }

  function importarJSON(archivo) {
    if (!archivo) return false;

    const lector = new FileReader();

    lector.onload = function () {
      try {
        const datos = JSON.parse(lector.result);
        const registros = Array.isArray(datos)
          ? datos
          : datos.equipos;

        if (!Array.isArray(registros)) {
          throw new Error("Archivo no válido.");
        }

        registros.forEach(registro => {
          if (!registro.fabricante || !registro.modelo) return;

          equipos.push({
            ...registro,
            id: generarId()
          });
        });

        guardar();
        renderizar();
        alert("Registros importados correctamente.");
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

  function renderizar() {
    const contenedor = document.getElementById("contenidoAutomatismos");

    if (!contenedor) return;

    contenedor.innerHTML = `
      <section class="automatismos-electricpro">

        <h2>Identificación de automatismos</h2>

        <p>
          Registro técnico de motores, tarjetas electrónicas,
          centrales de mando y automatismos.
        </p>

        <h3>Registrar equipo</h3>

        <label>Fabricante</label>
        <select id="autoFabricante">
          ${fabricantes.map(item =>
            `<option value="${escapar(item)}">${escapar(item)}</option>`
          ).join("")}
        </select>

        <label>Modelo</label>
        <input id="autoModelo" type="text"
          placeholder="Modelo exacto del equipo">

        <label>Tipo de equipo</label>
        <select id="autoTipo">
          ${tipos.map(item =>
            `<option value="${escapar(item)}">${escapar(item)}</option>`
          ).join("")}
        </select>

        <label>Alimentación</label>
        <input id="autoAlimentacion" type="text"
          placeholder="Ej.: 230 V AC">

        <label>Tarjeta electrónica</label>
        <input id="autoTarjeta" type="text"
          placeholder="Modelo o referencia de tarjeta">

        <label>Número de serie</label>
        <input id="autoSerie" type="text">

        <label>Descripción</label>
        <textarea id="autoDescripcion"
          placeholder="Características del automatismo"></textarea>

        <label>Observaciones</label>
        <textarea id="autoObservaciones"
          placeholder="Datos técnicos y observaciones"></textarea>

        <button type="button" id="autoRegistrar">
          Guardar equipo
        </button>

        <hr>

        <h3>Buscar equipos registrados</h3>

        <input id="autoBuscar" type="search"
          placeholder="Buscar fabricante, modelo o tarjeta">

        <div id="autoLista"></div>

        <button type="button" id="autoExportar">
          Exportar registros JSON
        </button>

        <label>Importar registros JSON</label>
        <input id="autoImportar" type="file" accept=".json,application/json">

      </section>
    `;

    document.getElementById("autoRegistrar")
      .addEventListener("click", function () {
        const equipo = registrar({
          fabricante: document.getElementById("autoFabricante").value,
          modelo: document.getElementById("autoModelo").value,
          tipo: document.getElementById("autoTipo").value,
          alimentacion: document.getElementById("autoAlimentacion").value,
          tarjeta: document.getElementById("autoTarjeta").value,
          numeroSerie: document.getElementById("autoSerie").value,
          descripcion: document.getElementById("autoDescripcion").value,
          observaciones: document.getElementById("autoObservaciones").value
        });

        if (equipo) {
          document.getElementById("autoModelo").value = "";
          document.getElementById("autoAlimentacion").value = "";
          document.getElementById("autoTarjeta").value = "";
          document.getElementById("autoSerie").value = "";
          document.getElementById("autoDescripcion").value = "";
          document.getElementById("autoObservaciones").value = "";
        }
      });

    document.getElementById("autoBuscar")
      .addEventListener("input", function () {
        renderizarLista(this.value);
      });

    document.getElementById("autoExportar")
      .addEventListener("click", exportarJSON);

    document.getElementById("autoImportar")
      .addEventListener("change", function () {
        if (this.files[0]) importarJSON(this.files[0]);
        this.value = "";
      });

    renderizarLista();
  }

  function renderizarLista(termino) {
    const contenedor = document.getElementById("autoLista");
    if (!contenedor) return;

    const resultados = buscar(termino);

    if (!resultados.length) {
      contenedor.innerHTML = "<p>No hay equipos registrados.</p>";
      return;
    }

    contenedor.innerHTML = resultados.map(equipo => `
      <article style="border:1px solid #888;padding:12px;margin:10px 0;border-radius:8px;">

        <h3>${escapar(equipo.fabricante)} ${escapar(equipo.modelo)}</h3>

        <p><strong>Tipo:</strong> ${escapar(equipo.tipo)}</p>
        <p><strong>Alimentación:</strong> ${escapar(equipo.alimentacion || "No indicada")}</p>
        <p><strong>Tarjeta:</strong> ${escapar(equipo.tarjeta || "No identificada")}</p>
        <p><strong>Serie:</strong> ${escapar(equipo.numeroSerie || "No indicada")}</p>
        <p><strong>Documentación:</strong> ${escapar(equipo.estadoDocumentacion)}</p>

        <button type="button"
          onclick="AutomatismosElectricPro.buscarDocumentacion('${escapar(equipo.id)}')">
          Buscar manual
        </button>

        <button type="button"
          onclick="AutomatismosElectricPro.buscarProgramacion('${escapar(equipo.id)}')">
          Buscar programación
        </button>

        <button type="button"
          onclick="AutomatismosElectricPro.mostrarGuia('${escapar(equipo.id)}')">
          Guía de verificación
        </button>

        <button type="button"
          onclick="AutomatismosElectricPro.eliminar('${escapar(equipo.id)}')">
          Eliminar
        </button>

      </article>
    `).join("");
  }

  function mostrarGuia(id) {
    const guia = obtenerGuiaSegura(id);
    if (!guia) return false;

    alert(
      "EQUIPO: " + guia.equipo +
      "\nTARJETA: " + guia.tarjeta +
      "\nDOCUMENTACIÓN: " + guia.estado +
      "\n\nLISTA DE VERIFICACIÓN:\n" +
      guia.pasos.map((paso, i) => (i + 1) + ". " + paso).join("\n") +
      "\n\nADVERTENCIA:\n" + guia.advertencia
    );

    return true;
  }

  cargar();

  window.AutomatismosElectricPro = {
    version: VERSION,
    fabricantes,
    tipos,
    registrar,
    actualizar,
    obtener,
    listar,
    buscar,
    eliminar,
    buscarDocumentacion,
    buscarProgramacion,
    abrirManual,
    registrarDocumentacion,
    obtenerGuiaSegura,
    mostrarGuia,
    exportarJSON,
    importarJSON,
    renderizar
  };

  window.AutomatismosElectroPro = window.AutomatismosElectricPro;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderizar);
  } else {
    renderizar();
  }

})();
