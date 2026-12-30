
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   AUTOMATIZACION DE MOTORES Y PORTONES
   VERSION 5.1.0
   ========================================================= */

(function () {

  const VERSION = "5.1.0";
  const ULTIMA_ACTUALIZACION = "30-12-2026";
  const STORAGE_KEY = "electricpro_motores";

  const fabricantes = [
    "FAAC", "BFT", "Nice", "CAME", "GENIUS",
    "PPA", "ROSSI", "Ditec", "BENINCA",
    "LiftMaster", "Chamberlain", "Marantec",
    "Somfy", "Roger Technology", "Otro"
  ];

  const tipos = [
    "Corredera",
    "Batiente",
    "Basculante",
    "Seccional",
    "Enrollable",
    "Barrera vehicular",
    "Puerta peatonal",
    "Otro"
  ];

  let fotoTemporal = "";
  let nombreFotoTemporal = "";
  let iniciado = false;
  let almacenamientoBloqueado = false;

  /* =========================================================
     FUNCIONES GENERALES
     ========================================================= */

  function escapar(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));
  }

  function fechaActual() {
    return new Date().toLocaleDateString("es-CL");
  }

  function fechaISO() {
    return new Date().toISOString();
  }

  function generarId() {
    return "MOTOR-" + Date.now() + "-" +
      Math.random().toString(36).slice(2, 8);
  }

  function validarUrl(url) {
    try {
      const direccion = new URL(url);

      return (
        direccion.protocol === "https:" ||
        direccion.protocol === "http:"
      );
    } catch (_) {
      return false;
    }
  }

  function normalizarTexto(valor) {
    return String(valor ?? "").trim();
  }

  /* =========================================================
     ALMACENAMIENTO
     ========================================================= */

  function cargarMotores() {
    let datos;

    try {
      const almacenados = localStorage.getItem(STORAGE_KEY);
      datos = JSON.parse(almacenados === null ? "[]" : almacenados);
    } catch (error) {
      console.error("Error al cargar motores:", error);
      almacenamientoBloqueado = true;
      alert("No se pudieron leer los motores guardados. Se conservaron los datos originales y se bloquearon las escrituras para evitar su pérdida.");
      return [];
    }

    if (
      !Array.isArray(datos) ||
      !datos.every(motor =>
        motor &&
        typeof motor === "object" &&
        !Array.isArray(motor)
      )
    ) {
      almacenamientoBloqueado = true;
      alert("La estructura de los motores guardados no es válida. Se conservaron los datos originales y se bloquearon las escrituras.");
      return [];
    }

    return datos.map(m => normalizarMotor(m));
  }

  function normalizarMotor(m) {
    return {
      id: m.id || generarId(),

      fabricante: normalizarTexto(m.fabricante),
      modelo: normalizarTexto(m.modelo),

      tipo: m.tipo || "",
      tension: m.tension || "",
      alimentacion: m.alimentacion || "",
      potencia: m.potencia || "",
      frecuencia: m.frecuencia || "",

      serie: m.serie || "",
      central: m.central || "",
      versionCentral: m.versionCentral || "",

      controles: m.controles || "",

      manual: m.manual || "",
      fuente: m.fuente || "",
      estadoDocumentacion:
        m.estadoDocumentacion ||
        "Pendiente de verificación",

      fechaVerificacion: m.fechaVerificacion || "",

      programacion: m.programacion || "",
      observaciones: m.observaciones || "",

      foto: m.foto || "",
      nombreFoto: m.nombreFoto || "",

      fechaRegistro: m.fechaRegistro || fechaActual(),
      ultimaModificacion:
        m.ultimaModificacion || fechaActual()
    };
  }

  function guardarMotores(motores) {
    if (almacenamientoBloqueado) {
      alert("Los motores guardados no se pudieron leer. Se bloqueó la escritura para proteger la información original.");
      return false;
    }

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(motores)
      );

      return true;

    } catch (error) {
      console.error("Error al guardar motores:", error);

      alert(
        "No se pudieron guardar los datos. " +
        "El almacenamiento puede estar lleno. " +
        "Exporta una copia de seguridad y reduce el tamaño de las fotografías."
      );

      return false;
    }
  }

  /* =========================================================
     CONSULTA Y BUSQUEDA
     ========================================================= */

  function buscarMotor(termino) {
    const q = normalizarTexto(termino).toLowerCase();
    const motores = cargarMotores();

    if (!q) return motores;

    return motores.filter(m => [
      m.fabricante,
      m.modelo,
      m.tipo,
      m.tension,
      m.alimentacion,
      m.potencia,
      m.frecuencia,
      m.serie,
      m.central,
      m.versionCentral,
      m.controles
    ].join(" ").toLowerCase().includes(q));
  }

  function consultarMotor(id) {
    return cargarMotores().find(m => m.id === id) || null;
  }

  function listarMotores() {
    return cargarMotores();
  }

  /* =========================================================
     REGISTRO DE MOTORES
     ========================================================= */

  function registrarMotor(datos) {
    datos = datos || {};

    if (
      !normalizarTexto(datos.fabricante) ||
      !normalizarTexto(datos.modelo)
    ) {
      return {
        correcto: false,
        mensaje: "Fabricante y modelo son obligatorios."
      };
    }

    if (datos.manual && !validarUrl(datos.manual)) {
      return {
        correcto: false,
        mensaje: "El enlace del manual no es válido."
      };
    }

    const motores = cargarMotores();

    const motor = normalizarMotor({
      id: generarId(),

      fabricante: datos.fabricante,
      modelo: datos.modelo,
      tipo: datos.tipo,

      tension: datos.tension,
      alimentacion: datos.alimentacion,
      potencia: datos.potencia,
      frecuencia: datos.frecuencia,

      serie: datos.serie,
      central: datos.central,
      versionCentral: datos.versionCentral,

      controles: datos.controles,

      manual: datos.manual,
      fuente: datos.fuente,

      estadoDocumentacion:
        datos.manual
          ? "Documento registrado; pendiente de revisión"
          : "Pendiente de verificación",

      fechaVerificacion: "",

      programacion: datos.programacion,
      observaciones: datos.observaciones,

      foto: fotoTemporal,
      nombreFoto: nombreFotoTemporal,

      fechaRegistro: fechaActual(),
      ultimaModificacion: fechaActual()
    });

    motores.push(motor);

    if (!guardarMotores(motores)) {
      return {
        correcto: false,
        mensaje: "No se pudo guardar el motor."
      };
    }

    fotoTemporal = "";
    nombreFotoTemporal = "";

    return {
      correcto: true,
      motor,
      mensaje: "Motor registrado correctamente."
    };
  }

  /* =========================================================
     ACTUALIZACION DE MOTORES
     ========================================================= */

  function actualizarMotor(id, cambios) {
    const motores = cargarMotores();
    const indice = motores.findIndex(m => m.id === id);

    if (indice === -1) return false;

    cambios = cambios || {};

    const anterior = { ...motores[indice] };

    const campos = [
      "fabricante",
      "modelo",
      "tipo",
      "tension",
      "alimentacion",
      "potencia",
      "frecuencia",
      "serie",
      "central",
      "versionCentral",
      "controles",
      "manual",
      "fuente",
      "estadoDocumentacion",
      "fechaVerificacion",
      "programacion",
      "observaciones"
    ];

    campos.forEach(campo => {
      if (cambios[campo] !== undefined) {
        motores[indice][campo] =
          String(cambios[campo]);
      }
    });

    if (
      cambios.manual !== undefined &&
      cambios.manual &&
      !validarUrl(cambios.manual)
    ) {
      return false;
    }

    motores[indice].ultimaModificacion = fechaActual();

    if (!guardarMotores(motores)) {
      motores[indice] = anterior;
      return false;
    }

    mostrarBibliotecaMotores(
      document.getElementById("buscarMotor")?.value || ""
    );

    return true;
  }

  /* =========================================================
     ELIMINACION
     ========================================================= */

  function eliminarMotor(id) {
    const motores = cargarMotores();
    const motor = motores.find(m => m.id === id);

    if (!motor) return false;

    if (!confirm(
      "¿Deseas eliminar " +
      motor.fabricante + " " + motor.modelo + "?"
    )) return false;

    const nuevos = motores.filter(m => m.id !== id);

    if (!guardarMotores(nuevos)) return false;

    mostrarBibliotecaMotores();
    actualizarSelectorAsistencia();

    return true;
  }

  /* =========================================================
     FOTOGRAFIAS
     ========================================================= */

  function previsualizarFotoMotor(evento) {
    const archivo = evento.target.files &&
      evento.target.files[0];

    if (!archivo) return;

    if (!archivo.type.startsWith("image/")) {
      alert("Selecciona una imagen válida.");
      evento.target.value = "";
      return;
    }

    const MAX_ARCHIVO = 12 * 1024 * 1024;

    if (archivo.size > MAX_ARCHIVO) {
      alert(
        "La fotografía supera los 12 MB. " +
        "Selecciona una imagen más pequeña."
      );

      evento.target.value = "";
      return;
    }

    const lector = new FileReader();

    lector.onload = function () {
      const imagen = new Image();

      imagen.onload = function () {
        try {
          const MAX_LADO = 1200;

          let ancho = imagen.width;
          let alto = imagen.height;

          const escala = Math.min(
            1,
            MAX_LADO / Math.max(ancho, alto)
          );

          ancho = Math.round(ancho * escala);
          alto = Math.round(alto * escala);

          const canvas = document.createElement("canvas");

          canvas.width = ancho;
          canvas.height = alto;

          const contexto = canvas.getContext("2d");

          if (!contexto) {
            throw new Error("No se pudo procesar la imagen.");
          }

          contexto.drawImage(
            imagen,
            0,
            0,
            ancho,
            alto
          );

          const imagenComprimida =
            canvas.toDataURL("image/jpeg", 0.72);

          const MAX_RESULTADO = 450 * 1024;

          if (
            imagenComprimida.length * 0.75 >
            MAX_RESULTADO
          ) {
            throw new Error(
              "La fotografía sigue siendo demasiado pesada. " +
              "Selecciona otra imagen con menor resolución."
            );
          }

          fotoTemporal = imagenComprimida;
          nombreFotoTemporal = archivo.name;

          const vista = document.getElementById(
            "vistaFotoMotor"
          );

          if (vista) {
            vista.innerHTML = `
              <img
                src="${fotoTemporal}"
                alt="Fotografía del motor"
                style="
                  max-width:100%;
                  max-height:280px;
                  border-radius:10px;
                "
              >
              <p>${escapar(archivo.name)}</p>
              <button type="button" id="motorQuitarFoto">
                Quitar fotografía
              </button>
            `;

            document.getElementById("motorQuitarFoto")
              .addEventListener("click", quitarFotoMotor);
          }

        } catch (error) {
          fotoTemporal = "";
          nombreFotoTemporal = "";

          alert(error.message);
          evento.target.value = "";
        }
      };

      imagen.onerror = function () {
        alert("No se pudo abrir la fotografía.");
      };

      imagen.src = lector.result;
    };

    lector.onerror = function () {
      alert("No se pudo leer la fotografía.");
    };

    lector.readAsDataURL(archivo);
  }

  function quitarFotoMotor() {
    fotoTemporal = "";
    nombreFotoTemporal = "";

    const archivo = document.getElementById("motorFoto");
    const vista = document.getElementById("vistaFotoMotor");

    if (archivo) archivo.value = "";
    if (vista) vista.innerHTML = "";

    return true;
  }

  /* =========================================================
     FORMULARIO
     ========================================================= */

  function guardarMotorDesdeFormulario() {
    const obtenerValor = id => {
      const elemento = document.getElementById(id);
      return elemento ? elemento.value.trim() : "";
    };

    const datos = {
      fabricante: obtenerValor("motorFabricante"),
      modelo: obtenerValor("motorModelo"),
      tipo: obtenerValor("motorTipo"),

      tension: obtenerValor("motorTension"),
      alimentacion: obtenerValor("motorAlimentacion"),
      potencia: obtenerValor("motorPotencia"),
      frecuencia: obtenerValor("motorFrecuencia"),

      serie: obtenerValor("motorSerie"),
      central: obtenerValor("motorCentral"),
      versionCentral: obtenerValor("motorVersionCentral"),

      controles: obtenerValor("motorControles"),

      manual: obtenerValor("motorManual"),
      fuente: obtenerValor("motorFuente"),

      programacion: obtenerValor("motorProgramacion"),
      observaciones: obtenerValor("motorObservaciones")
    };

    const resultado = registrarMotor(datos);

    if (!resultado.correcto) {
      alert(resultado.mensaje);
      return false;
    }

    alert(resultado.mensaje);

    fotoTemporal = "";
    nombreFotoTemporal = "";

    iniciarModuloMotores();

    return true;
  }

  /* =========================================================
     DOCUMENTACION TECNICA
     ========================================================= */

  function buscarManualMotor() {
    const fabricante = document.getElementById(
      "motorFabricante"
    )?.value;

    const modelo = document.getElementById(
      "motorModelo"
    )?.value.trim();

    const central = document.getElementById(
      "motorCentral"
    )?.value.trim();

    if (!fabricante || !modelo) {
      alert("Selecciona el fabricante e ingresa el modelo.");
      return false;
    }

    const consulta = [
      fabricante,
      modelo,
      central,
      "manual oficial fabricante PDF"
    ].filter(Boolean).join(" ");

    window.open(
      "https://www.google.com/search?q=" +
      encodeURIComponent(consulta),
      "_blank",
      "noopener,noreferrer"
    );

    return true;
  }

  function abrirManualMotor(id) {
    const motor = consultarMotor(id);

    if (!motor) return false;

    if (motor.manual && validarUrl(motor.manual)) {
      window.open(
        motor.manual,
        "_blank",
        "noopener,noreferrer"
      );

      return true;
    }

    buscarDocumentacionMotor(id);
    return false;
  }

  function buscarDocumentacionMotor(id) {
    const motor = consultarMotor(id);
    if (!motor) return false;

    const consulta = [
      motor.fabricante,
      motor.modelo,
      motor.central,
      motor.versionCentral,
      "manual técnico fabricante"
    ].filter(Boolean).join(" ");

    window.open(
      "https://www.google.com/search?q=" +
      encodeURIComponent(consulta),
      "_blank",
      "noopener,noreferrer"
    );

    return true;
  }

  function registrarManualMotor(id) {
    const motor = consultarMotor(id);
    if (!motor) return false;

    const manual = prompt(
      "Ingresa el enlace del manual:"
    );

    if (!manual) return false;

    if (!validarUrl(manual)) {
      alert("La dirección del manual no es válida.");
      return false;
    }

    const fuente = prompt(
      "Indica la fuente del documento:"
    );

    if (!fuente || !fuente.trim()) {
      alert("Debes indicar la fuente.");
      return false;
    }

    return actualizarMotor(id, {
      manual: manual.trim(),
      fuente: fuente.trim(),
      estadoDocumentacion:
        "Documento registrado; pendiente de revisión",
      fechaVerificacion: ""
    });
  }

  function confirmarDocumentacionMotor(id) {
    const motor = consultarMotor(id);
    if (!motor) return false;

    if (!motor.manual || !validarUrl(motor.manual)) {
      alert("Primero debes registrar un manual válido.");
      return false;
    }

    const confirmar = confirm(
      "¿Has comprobado que el documento corresponde " +
      "al fabricante, modelo y versión de la central?\n\n" +
      "Esta confirmación registra tu revisión, pero no " +
      "representa una certificación técnica independiente."
    );

    if (!confirmar) return false;

    return actualizarMotor(id, {
      estadoDocumentacion:
        "Revisado por usuario; verificar versión en terreno",
      fechaVerificacion: fechaActual()
    });
  }

  /* =========================================================
     IDENTIFICACION FOTOGRAFICA
     ========================================================= */

  function identificarPlaca() {
    alert(
      "La fotografía se puede guardar como referencia del equipo.\n\n" +
      "La identificación automática de marca, modelo, tensión " +
      "y tarjeta requiere integrar un servicio de análisis visual.\n\n" +
      "Hasta entonces, los datos deben comprobarse leyendo la " +
      "placa y contrastándolos con la documentación del fabricante."
    );

    return false;
  }

  /* =========================================================
     ASISTENCIA DE PROGRAMACION
     ========================================================= */

  function consultarProgramacionMotor(id) {
    const motor = consultarMotor(id);

    if (!motor) {
      alert("No se encontró el motor.");
      return false;
    }

    const detalle = [
      "FABRICANTE: " + motor.fabricante,
      "MODELO: " + motor.modelo,
      "TIPO: " + motor.tipo,
      "TENSION: " + motor.tension,
      "CENTRAL: " + motor.central,
      "VERSION CENTRAL: " + (motor.versionCentral || "No indicada"),
      "CONTROLES: " + (motor.controles || "No registrados"),
      "",
      "ESTADO DOCUMENTACION:",
      motor.estadoDocumentacion,
      "",
      "PROGRAMACION REGISTRADA:",
      motor.programacion || "Sin información",
      "",
      "OBSERVACIONES:",
      motor.observaciones || "Sin observaciones",
      "",
      "MANUAL:",
      motor.manual || "No registrado"
    ].join("\n");

    alert(detalle);

    return true;
  }

  function asistenciaProgramacion() {
    const selector = document.getElementById(
      "motorAsistencia"
    );

    const id = selector ? selector.value : "";

    if (!id) {
      alert("Selecciona un motor registrado.");
      return false;
    }

    const motor = consultarMotor(id);
    if (!motor) return false;

    const consulta = [
      motor.fabricante,
      motor.modelo,
      motor.central,
      motor.versionCentral,
      "manual oficial programación controles"
    ].filter(Boolean).join(" ");

    window.open(
      "https://www.google.com/search?q=" +
      encodeURIComponent(consulta),
      "_blank",
      "noopener,noreferrer"
    );

    return true;
  }

  /* =========================================================
     BIBLIOTECA DE MOTORES
     ========================================================= */

  function mostrarBibliotecaMotores(termino = "") {
    const contenedor = document.getElementById("listaMotores");

    if (!contenedor) return;

    const motores = buscarMotor(termino);

    if (!motores.length) {
      contenedor.innerHTML = `
        <p class="muted">
          No hay motores registrados con esa búsqueda.
        </p>
      `;
      return;
    }

    contenedor.innerHTML = motores.map(m => `
      <div class="result" style="margin-bottom:12px;">

        <h3>
          ${escapar(m.fabricante)}
          ${escapar(m.modelo)}
        </h3>

        <p>
          <b>Tipo:</b> ${escapar(m.tipo)}<br>
          <b>Tensión:</b> ${escapar(m.tension)}<br>
          <b>Alimentación:</b> ${escapar(m.alimentacion)}<br>
          <b>Potencia:</b> ${escapar(m.potencia)}<br>
          <b>Frecuencia:</b> ${escapar(m.frecuencia)}<br>
          <b>Central:</b> ${escapar(m.central)}<br>
          <b>Versión central:</b> ${escapar(m.versionCentral)}<br>
          <b>Controles:</b> ${escapar(m.controles)}<br>
          <b>Número de serie:</b> ${escapar(m.serie)}<br>
          <b>Registrado:</b> ${escapar(m.fechaRegistro)}<br>
          <b>Documentación:</b>
          ${escapar(m.estadoDocumentacion)}
        </p>

        ${m.foto ? `
          <img
            src="${m.foto}"
            alt="Fotografía del equipo"
            loading="lazy"
            style="
              max-width:100%;
              max-height:260px;
              border-radius:8px;
            "
          >
        ` : ""}

        ${m.manual && validarUrl(m.manual) ? `
          <p>
            <a href="${escapar(m.manual)}"
               target="_blank"
               rel="noopener noreferrer">
              Consultar manual
            </a>
          </p>
        ` : ""}

        <div class="actions">

          <button type="button"
            data-accion="asistencia"
            data-id="${escapar(m.id)}">
            Ver asistencia
          </button>

          <button type="button"
            class="secondary"
            data-accion="manual"
            data-id="${escapar(m.id)}">
            Abrir manual
          </button>

          <button type="button"
            class="secondary"
            data-accion="buscar"
            data-id="${escapar(m.id)}">
            Buscar documentación
          </button>

          <button type="button"
            class="secondary"
            data-accion="registrar-manual"
            data-id="${escapar(m.id)}">
            Registrar manual
          </button>

          <button type="button"
            class="secondary"
            data-accion="verificar"
            data-id="${escapar(m.id)}">
            Confirmar revisión
          </button>

          <button type="button"
            class="gold"
            data-accion="eliminar"
            data-id="${escapar(m.id)}">
            Eliminar
          </button>

        </div>

      </div>
    `).join("");

    contenedor.querySelectorAll("button[data-accion]")
      .forEach(boton => {

        boton.addEventListener("click", function () {
          const id = this.dataset.id;

          switch (this.dataset.accion) {

            case "asistencia":
              consultarProgramacionMotor(id);
              break;

            case "manual":
              abrirManualMotor(id);
              break;

            case "buscar":
              buscarDocumentacionMotor(id);
              break;

            case "registrar-manual":
              registrarManualMotor(id);
              break;

            case "verificar":
              confirmarDocumentacionMotor(id);
              break;

            case "eliminar":
              eliminarMotor(id);
              break;
          }
        });

      });
  }

  function filtrarBibliotecaMotores() {
    const campo = document.getElementById("buscarMotor");

    mostrarBibliotecaMotores(
      campo ? campo.value : ""
    );
  }

  function actualizarSelectorAsistencia() {
    const selector = document.getElementById(
      "motorAsistencia"
    );

    if (!selector) return;

    selector.innerHTML = `
      <option value="">Seleccionar motor registrado</option>

      ${cargarMotores().map(m => `
        <option value="${escapar(m.id)}">
          ${escapar(m.fabricante)}
          ${escapar(m.modelo)}
        </option>
      `).join("")}
    `;
  }

  /* =========================================================
     EXPORTAR BIBLIOTECA
     ========================================================= */

  function exportarBibliotecaMotores() {
    const motores = cargarMotores();

    const contenido = JSON.stringify({
      aplicacion: "Camilo ElectricPro RIC",
      version: VERSION,
      fechaExportacion: fechaISO(),
      motores
    }, null, 2);

    descargarArchivo(
      contenido,
      "biblioteca-motores-electricpro.json",
      "application/json"
    );

    return true;
  }

  /* =========================================================
     IMPORTAR BIBLIOTECA
     ========================================================= */

  function importarBibliotecaMotores(archivo) {
    if (!archivo) return false;

    const lector = new FileReader();

    lector.onload = function () {
      try {
        const datos = JSON.parse(lector.result);

        const registros = Array.isArray(datos)
          ? datos
          : datos.motores;

        if (!Array.isArray(registros)) {
          throw new Error(
            "El archivo no contiene una biblioteca válida."
          );
        }

        const existentes = cargarMotores();
        const nuevos = [];

        registros.forEach(registro => {

          if (
            !registro ||
            !registro.fabricante ||
            !registro.modelo
          ) return;

          nuevos.push(normalizarMotor({
            ...registro,
            id: generarId(),
            fechaRegistro: fechaActual(),
            ultimaModificacion: fechaActual()
          }));

        });

        if (!nuevos.length) {
          alert("No se encontraron registros válidos.");
          return;
        }

        const resultado = confirm(
          "Se importarán " + nuevos.length +
          " motores.\n\n" +
          "Los registros existentes se conservarán. " +
          "Los motores importados recibirán identificadores nuevos.\n\n" +
          "¿Continuar?"
        );

        if (!resultado) return;

        const combinados = existentes.concat(nuevos);

        if (!guardarMotores(combinados)) return;

        mostrarBibliotecaMotores();
        actualizarSelectorAsistencia();

        alert(
          "Importación correcta.\nMotores incorporados: " +
          nuevos.length
        );

      } catch (error) {
        alert(
          "No se pudo importar el archivo: " +
          error.message
        );
      }
    };

    lector.onerror = function () {
      alert("No se pudo leer el archivo.");
    };

    lector.readAsText(archivo);

    return true;
  }

  /* =========================================================
     DESCARGAS
     ========================================================= */

  function descargarArchivo(contenido, nombre, tipo) {
    const blob = new Blob(
      [contenido],
      { type: tipo }
    );

    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");

    enlace.href = url;
    enlace.download = nombre;

    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  /* =========================================================
     INTERFAZ DEL MODULO
     ========================================================= */

  function iniciarModuloMotores() {
    if (iniciado) return true;

    const contenedor = document.getElementById(
      "contenidoMotores"
    );

    if (!contenedor) {
      console.warn("No se encontró contenidoMotores.");
      return;
    }

    fotoTemporal = "";
    nombreFotoTemporal = "";

    contenedor.innerHTML = `

      <div class="card">

        <h3>Registrar motor de portón</h3>

        <label>Fabricante</label>

        <select id="motorFabricante">
          <option value="">Seleccionar fabricante</option>

          ${fabricantes.map(f => `
            <option value="${escapar(f)}">
              ${escapar(f)}
            </option>
          `).join("")}

        </select>

        <label>Modelo</label>

        <input id="motorModelo"
          placeholder="Modelo exacto del motor">

        <label>Tipo de automatismo</label>

        <select id="motorTipo">
          <option value="">Seleccionar tipo</option>

          ${tipos.map(t => `
            <option value="${escapar(t)}">
              ${escapar(t)}
            </option>
          `).join("")}

        </select>

        <label>Tensión nominal</label>

        <input id="motorTension"
          placeholder="Ej. 230 V AC">

        <label>Alimentación</label>

        <select id="motorAlimentacion">
          <option value="">Seleccionar</option>
          <option>Monofásica</option>
          <option>Trifásica</option>
          <option>Corriente continua</option>
          <option>Solar</option>
          <option>Otra</option>
        </select>

        <label>Potencia</label>

        <input id="motorPotencia"
          placeholder="Ej. 500 W">

        <label>Frecuencia</label>

        <input id="motorFrecuencia"
          placeholder="Ej. 50 Hz">

        <label>Número de serie</label>

        <input id="motorSerie"
          placeholder="Número de serie">

        <label>Modelo de tarjeta electrónica</label>

        <input id="motorCentral"
          placeholder="Referencia de la central">

        <label>Versión de tarjeta electrónica</label>

        <input id="motorVersionCentral"
          placeholder="Revisión o versión">

        <label>Controles remotos compatibles</label>

        <input id="motorControles"
          placeholder="Modelo o frecuencia, si está confirmada">

        <label>Enlace al manual</label>

        <input id="motorManual"
          type="url"
          placeholder="https://...">

        <label>Fuente documental</label>

        <input id="motorFuente"
          placeholder="Fabricante y nombre del documento">

        <label>Fotografía del motor, placa o tarjeta</label>

        <input
          id="motorFoto"
          type="file"
          accept="image/*"
          capture="environment"
        >

        <div id="vistaFotoMotor"></div>

        <button type="button"
          id="motorIdentificarFoto">
          Información sobre identificación fotográfica
        </button>

        <label>Procedimiento de programación verificado</label>

        <textarea
          id="motorProgramacion"
          placeholder="Registrar el procedimiento únicamente después de verificar el manual exacto."
        ></textarea>

        <label>Observaciones técnicas</label>

        <textarea
          id="motorObservaciones"
          placeholder="Características y observaciones del equipo."
        ></textarea>

        <div class="actions">

          <button type="button" id="motorGuardar">
            Guardar motor
          </button>

          <button type="button"
            class="secondary"
            id="motorBuscarManual">
            Buscar manual
          </button>

        </div>

      </div>

      <div class="card">

        <h3>Biblioteca de motores</h3>

        <label>Buscar por marca, modelo o características</label>

        <input
          id="buscarMotor"
          placeholder="Escribe para buscar..."
        >

        <div id="listaMotores"></div>

        <div class="actions">

          <button type="button"
            class="gold"
            id="motorExportar">
            Exportar biblioteca JSON
          </button>

          <label for="motorImportar">
            Importar biblioteca JSON
          </label>

          <input
            id="motorImportar"
            type="file"
            accept=".json,application/json"
          >

        </div>

      </div>

      <div class="card">

        <h3>Asistencia de programación</h3>

        <label>Seleccionar motor registrado</label>

        <select id="motorAsistencia">
          <option value="">
            Seleccionar motor
          </option>
        </select>

        <button type="button"
          id="motorAsistenciaBuscar">
          Buscar documentación y programación
        </button>

        <p class="muted">
          Los procedimientos deben corresponder al fabricante,
          modelo y tarjeta electrónica exactos.
          No ejecutar conexiones ni maniobras sin verificar
          el manual y las condiciones de seguridad.
        </p>

      </div>

      <div class="card">

        <h3>Información del módulo</h3>

        <p><b>Versión:</b> ${VERSION}</p>

        <p>
          <b>Actualización del módulo:</b>
          ${ULTIMA_ACTUALIZACION}
        </p>

        <p>
          <b>Motores registrados:</b>
          ${cargarMotores().length}
        </p>

        <p class="muted">
          La fecha de actualización corresponde al software,
          no a una actualización automática de todos los
          manuales y catálogos de fabricantes.
        </p>

      </div>

    `;

    document.getElementById("motorFoto")
      .addEventListener("change", previsualizarFotoMotor);

    document.getElementById("motorGuardar")
      .addEventListener("click", guardarMotorDesdeFormulario);

    document.getElementById("motorIdentificarFoto")
      .addEventListener("click", identificarPlaca);

    document.getElementById("motorBuscarManual")
      .addEventListener("click", buscarManualMotor);

    document.getElementById("buscarMotor")
      .addEventListener("input", filtrarBibliotecaMotores);

    document.getElementById("motorExportar")
      .addEventListener("click", exportarBibliotecaMotores);

    document.getElementById("motorImportar")
      .addEventListener("change", function () {
        const archivo = this.files && this.files[0];

        if (archivo) {
          importarBibliotecaMotores(archivo);
        }

        this.value = "";
      });

    document.getElementById("motorAsistenciaBuscar")
      .addEventListener("click", asistenciaProgramacion);

    mostrarBibliotecaMotores();
    actualizarSelectorAsistencia();

    iniciado = true;
    return true;
  }

  /* =========================================================
     API PUBLICA
     ========================================================= */

  const MotoresPortones = {

    version: VERSION,
    ultimaActualizacion: ULTIMA_ACTUALIZACION,

    fabricantes,
    tipos,

    cargarMotores,
    guardarMotores,

    registrarMotor,
    actualizarMotor,

    buscarMotor,
    consultarMotor,
    listarMotores,

    eliminarMotor,

    previsualizarFotoMotor,
    quitarFotoMotor,

    identificarPlaca,

    buscarManualMotor,
    abrirManualMotor,
    buscarDocumentacionMotor,

    registrarManualMotor,
    confirmarDocumentacionMotor,

    consultarProgramacionMotor,
    asistenciaProgramacion,

    mostrarBibliotecaMotores,
    actualizarSelectorAsistencia,

    exportarBibliotecaMotores,
    importarBibliotecaMotores,

    iniciar: iniciarModuloMotores
  };

  window.MotoresPortones = MotoresPortones;

  /* Compatibilidad con funciones globales existentes */

  window.guardarMotorDesdeFormulario =
    guardarMotorDesdeFormulario;

  window.mostrarBibliotecaMotores =
    mostrarBibliotecaMotores;

  window.eliminarMotor =
    eliminarMotor;

  window.actualizarSelectorAsistencia =
    actualizarSelectorAsistencia;

  window.previsualizarFotoMotor =
    previsualizarFotoMotor;

  window.buscarManualMotor =
    buscarManualMotor;

  window.consultarProgramacionMotor =
    consultarProgramacionMotor;

  window.filtrarBibliotecaMotores =
    filtrarBibliotecaMotores;

  window.exportarBibliotecaMotores =
    exportarBibliotecaMotores;

  /* =========================================================
     INICIALIZACION
     ========================================================= */

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      iniciarModuloMotores
    );

  } else {

    iniciarModuloMotores();

  }

})();
