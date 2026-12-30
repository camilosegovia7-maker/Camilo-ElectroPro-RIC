

/* =========================================================
   CAMILO ELECTRICPRO RIC
   MODULO DE MOTORES DE PORTONES
   Biblioteca tecnica, identificacion y asistencia
   ========================================================= */

"use strict";

const MotoresPortones = {

  version: "3.0.0",
  ultimaActualizacion: "30-12-2026",

  fabricantes: [
    "FAAC",
    "CAME",
    "BFT",
    "Nice",
    "PPA",
    "Centurion",
    "Motorline",
    "Otros"
  ],

  equipos: [],

  buscarMotor(marca = "", modelo = "") {

    const m = marca.toLowerCase().trim();
    const mo = modelo.toLowerCase().trim();

    return this.equipos.filter(e =>
      (e.marca || "").toLowerCase().includes(m) &&
      (e.modelo || "").toLowerCase().includes(mo)
    );
  },

  registrarMotor(datos) {

    if (!datos.marca || !datos.modelo?.trim()) {
      throw new Error("Debes ingresar marca y modelo.");
    }

    const motor = {
      id: Date.now(),

      marca: datos.marca.trim(),
      modelo: datos.modelo.trim(),

      tipo: datos.tipo || "No especificado",
      tension: datos.tension || "No especificada",
      potencia: datos.potencia || "No especificada",
      frecuencia: datos.frecuencia || "No especificada",

      tarjeta: datos.tarjeta || "No identificada",

      manual: datos.manual || "",
      observaciones: datos.observaciones || "",

      fecha: new Date().toLocaleDateString("es-CL")
    };

    this.equipos.push(motor);

    guardarMotores();

    return motor;
  },

  consultarMotor(id) {

    return this.equipos.find(
      e => e.id === Number(id)
    ) || null;
  },

  eliminarMotor(id) {

    this.equipos = this.equipos.filter(
      e => e.id !== Number(id)
    );

    guardarMotores();
  },

  identificarPlaca(datos) {

    return {
      marca: datos.marca || "No identificada",
      modelo: datos.modelo || "No identificado",
      tension: datos.tension || "No identificada",
      potencia: datos.potencia || "No identificada",
      frecuencia: datos.frecuencia || "No identificada",
      tarjeta: datos.tarjeta || "No identificada",

      advertencia:
        "Verificar los datos con la placa original y el manual del fabricante."
    };
  },

  asistenciaProgramacion(motor) {

    if (!motor) {
      return {
        disponible: false,
        mensaje: "Selecciona un motor registrado."
      };
    }

    return {
      disponible: false,

      marca: motor.marca,
      modelo: motor.modelo,
      tarjeta: motor.tarjeta,

      mensaje:
        "Se necesita documentación técnica verificable del fabricante y la versión exacta de la tarjeta electrónica para entregar instrucciones específicas."
    };
  },

  listarFabricantes() {
    return [...this.fabricantes];
  }
};

window.MotoresPortones = MotoresPortones;


/* =========================================================
   FOTOGRAFIAS Y DOCUMENTACION
   ========================================================= */

const asistenciaMotores = {

  validarFotografia(archivo) {

    if (!archivo || !archivo.type.startsWith("image/")) {
      throw new Error("Selecciona una fotografía válida.");
    }

    if (archivo.size > 12 * 1024 * 1024) {
      throw new Error("La fotografía supera los 12 MB.");
    }

    return true;
  },

  prepararFotografia(archivo) {

    this.validarFotografia(archivo);

    return new Promise((resolve, reject) => {

      const lector = new FileReader();

      lector.onload = () => resolve(lector.result);

      lector.onerror = () => reject(
        new Error("No se pudo leer la fotografía.")
      );

      lector.readAsDataURL(archivo);
    });
  },

  buscarDocumentacion(marca, modelo) {

    if (!marca || !modelo) {
      alert("Ingresa marca y modelo.");
      return;
    }

    const consulta =
      marca + " " + modelo +
      " manual técnico fabricante PDF";

    window.open(
      "https://www.google.com/search?q=" +
      encodeURIComponent(consulta),
      "_blank",
      "noopener,noreferrer"
    );
  }
};


/* =========================================================
   ALMACENAMIENTO
   ========================================================= */

function guardarMotores() {

  try {

    localStorage.setItem(
      "electricpro_motores",
      JSON.stringify(MotoresPortones.equipos)
    );

  } catch (error) {

    console.error(
      "Error al guardar motores:",
      error
    );

    alert(
      "No fue posible guardar los motores en este dispositivo."
    );
  }
}


function cargarMotores() {

  try {

    const datos = JSON.parse(
      localStorage.getItem("electricpro_motores") || "[]"
    );

    MotoresPortones.equipos =
      Array.isArray(datos) ? datos : [];

  } catch (error) {

    MotoresPortones.equipos = [];

    console.error(
      "Error al cargar motores:",
      error
    );
  }
}


/* =========================================================
   SEGURIDAD DE TEXTO Y ENLACES
   ========================================================= */

function escaparMotor(texto) {

  return String(texto || "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}


function validarEnlaceManual(enlace) {

  try {

    const url = new URL(enlace);

    return (
      url.protocol === "https:" ||
      url.protocol === "http:"
    ) ? url.href : "";

  } catch (error) {

    return "";
  }
}


/* =========================================================
   INTERFAZ DEL MODULO
   ========================================================= */

function iniciarModuloMotores() {

  const contenedor =
    document.getElementById("contenidoMotores");

  if (!contenedor) {

    console.error(
      "No se encontró el elemento contenidoMotores en index.html."
    );

    return;
  }

  cargarMotores();

  contenedor.innerHTML = `

    <div class="card">

      <h3>Registrar motor de portón</h3>

      <label>Fabricante</label>

      <select id="motorMarca">

        ${MotoresPortones.fabricantes.map(m => `
          <option value="${escaparMotor(m)}">
            ${escaparMotor(m)}
          </option>
        `).join("")}

      </select>


      <label>Modelo exacto</label>

      <input
        id="motorModelo"
        placeholder="Ej. modelo del motor"
      >


      <label>Tipo de motor</label>

      <select id="motorTipo">

        <option>Corredera</option>
        <option>Batiente</option>
        <option>Seccional</option>
        <option>Enrollable</option>
        <option>Barrera vehicular</option>
        <option>Otro</option>

      </select>


      <label>Tensión de alimentación</label>

      <input
        id="motorTension"
        placeholder="Ej. 220 V"
      >


      <label>Potencia</label>

      <input
        id="motorPotencia"
        placeholder="Ej. 500 W"
      >


      <label>Frecuencia</label>

      <input
        id="motorFrecuencia"
        placeholder="Ej. 50 Hz"
      >


      <label>Tarjeta electrónica</label>

      <input
        id="motorTarjeta"
        placeholder="Modelo de tarjeta electrónica"
      >


      <label>Enlace al manual técnico</label>

      <input
        id="motorManual"
        type="url"
        placeholder="https://..."
      >


      <label>Observaciones</label>

      <textarea
        id="motorObservaciones"
        placeholder="Características y datos adicionales"
      ></textarea>


      <button onclick="guardarMotorDesdeFormulario()">
        Guardar motor
      </button>

    </div>


    <div class="card">

      <h3>Mi biblioteca de motores</h3>

      <label>Buscar fabricante</label>

      <input
        id="buscarMarca"
        placeholder="Buscar marca"
      >


      <label>Buscar modelo</label>

      <input
        id="buscarModelo"
        placeholder="Buscar modelo"
      >


      <button onclick="mostrarBibliotecaMotores()">
        Buscar motores
      </button>


      <div id="listaMotores"></div>

    </div>


    <div class="card">

      <h3>Identificación mediante fotografías</h3>

      <p>
        Fotografía el motor, placa de características,
        tarjeta electrónica o control remoto.
      </p>


      <label>Tipo de fotografía</label>

      <select id="tipoFotoMotor">

        <option>Motor completo</option>
        <option>Placa de características</option>
        <option>Tarjeta electrónica</option>
        <option>Control remoto</option>

      </select>


      <label>Seleccionar fotografía</label>

      <input
        type="file"
        id="fotoMotor"
        accept="image/*"
        capture="environment"
        onchange="previsualizarFotoMotor(event)"
      >


      <div id="vistaFotoMotor"></div>


      <div id="estadoFotoMotor" class="result">
        Esperando fotografía.
      </div>


      <p class="muted">
        La fotografía se puede visualizar, pero todavía
        no existe reconocimiento automático de marca,
        modelo o tarjeta. Los datos deben verificarse.
      </p>

    </div>


    <div class="card">

      <h3>Buscar documentación técnica</h3>


      <label>Fabricante</label>

      <input
        id="documentoMarca"
        placeholder="Marca del motor"
      >


      <label>Modelo exacto</label>

      <input
        id="documentoModelo"
        placeholder="Modelo del motor"
      >


      <button onclick="buscarManualMotor()">
        Buscar manual técnico
      </button>


      <p class="muted">
        Prioriza manuales oficiales y comprueba que
        correspondan al modelo y versión de tarjeta.
      </p>

    </div>


    <div class="card">

      <h3>Asistencia de programación</h3>

      <p>
        Selecciona un motor registrado para consultar
        la disponibilidad de documentación técnica.
      </p>


      <label>Motor registrado</label>

      <select id="motorAsistencia">

        <option value="">
          Seleccionar motor
        </option>

      </select>


      <button onclick="consultarProgramacionMotor()">
        Consultar asistencia
      </button>


      <div
        id="resultadoAsistenciaMotor"
        class="result"
      >
        Selecciona un motor para comenzar.
      </div>

    </div>


    <div class="card">

      <h3>Información del módulo</h3>

      <p>
        Versión: ${MotoresPortones.version}
      </p>

      <p>
        Actualización del código:
        ${MotoresPortones.ultimaActualizacion}
      </p>

      <p class="muted">
        Esta fecha identifica la versión del código,
        no una actualización automática de fabricantes.
      </p>

    </div>

  `;

  mostrarBibliotecaMotores();

  actualizarSelectorAsistencia();
}


/* =========================================================
   REGISTRAR MOTOR
   ========================================================= */

function guardarMotorDesdeFormulario() {

  try {

    const manual = document
      .getElementById("motorManual")
      .value.trim();

    if (manual && !validarEnlaceManual(manual)) {
      throw new Error(
        "El enlace del manual debe comenzar con http:// o https://."
      );
    }

    MotoresPortones.registrarMotor({

      marca: document.getElementById("motorMarca").value,

      modelo: document.getElementById("motorModelo").value.trim(),

      tipo: document.getElementById("motorTipo").value,

      tension: document.getElementById("motorTension").value.trim(),

      potencia: document.getElementById("motorPotencia").value.trim(),

      frecuencia: document.getElementById("motorFrecuencia").value.trim(),

      tarjeta: document.getElementById("motorTarjeta").value.trim(),

      manual: manual,

      observaciones:
        document.getElementById("motorObservaciones").value.trim()

    });


    alert("Motor guardado correctamente.");


    document.getElementById("motorModelo").value = "";
    document.getElementById("motorTension").value = "";
    document.getElementById("motorPotencia").value = "";
    document.getElementById("motorFrecuencia").value = "";
    document.getElementById("motorTarjeta").value = "";
    document.getElementById("motorManual").value = "";
    document.getElementById("motorObservaciones").value = "";


    mostrarBibliotecaMotores();

    actualizarSelectorAsistencia();

  } catch (error) {

    alert(error.message);
  }
}


/* =========================================================
   MOSTRAR BIBLIOTECA
   ========================================================= */

function mostrarBibliotecaMotores() {

  const lista =
    document.getElementById("listaMotores");

  if (!lista) return;

  const marca =
    document.getElementById("buscarMarca")?.value || "";

  const modelo =
    document.getElementById("buscarModelo")?.value || "";


  const equipos =
    MotoresPortones.buscarMotor(marca, modelo);


  if (!equipos.length) {

    lista.innerHTML = `
      <p class="muted">
        No hay motores coincidentes.
        Registra un equipo para comenzar tu biblioteca.
      </p>
    `;

    return;
  }


  lista.innerHTML = equipos.map(m => {

    const enlace = validarEnlaceManual(m.manual);

    return `

      <div class="result">

        <b>
          ${escaparMotor(m.marca)}
          ${escaparMotor(m.modelo)}
        </b>

        <br><br>

        Tipo:
        ${escaparMotor(m.tipo)}

        <br>

        Tensión:
        ${escaparMotor(m.tension)}

        <br>

        Potencia:
        ${escaparMotor(m.potencia)}

        <br>

        Frecuencia:
        ${escaparMotor(m.frecuencia)}

        <br>

        Tarjeta:
        ${escaparMotor(m.tarjeta)}

        <br>

        Fecha:
        ${escaparMotor(m.fecha)}

        <br><br>

        ${enlace ? `
          <a
            href="${escaparMotor(enlace)}"
            target="_blank"
            rel="noopener noreferrer"
          >
            Consultar manual registrado
          </a>
          <br><br>
        ` : ""}

        <button
          class="secondary"
          onclick="eliminarMotor(${Number(m.id)})"
        >
          Eliminar motor
        </button>

      </div>

    `;

  }).join("");
}


/* =========================================================
   ELIMINAR MOTOR
   ========================================================= */

function eliminarMotor(id) {

  if (!confirm(
    "¿Estás seguro de eliminar este motor de la biblioteca?"
  )) {
    return;
  }

  MotoresPortones.eliminarMotor(id);

  mostrarBibliotecaMotores();

  actualizarSelectorAsistencia();
}


/* =========================================================
   SELECTOR DE ASISTENCIA
   ========================================================= */

function actualizarSelectorAsistencia() {

  const selector =
    document.getElementById("motorAsistencia");

  if (!selector) return;


  selector.innerHTML =

    '<option value="">Seleccionar motor</option>' +

    MotoresPortones.equipos.map(m => `

      <option value="${Number(m.id)}">

        ${escaparMotor(m.marca)}
        ${escaparMotor(m.modelo)}

      </option>

    `).join("");
}


/* =========================================================
   FOTOGRAFIAS
   ========================================================= */

async function previsualizarFotoMotor(evento) {

  const archivo = evento.target.files[0];

  const vista =
    document.getElementById("vistaFotoMotor");

  const estado =
    document.getElementById("estadoFotoMotor");

  if (!vista || !estado) return;

  vista.innerHTML = "";


  try {

    const imagen =
      await asistenciaMotores.prepararFotografia(archivo);

    const tipo =
      document.getElementById("tipoFotoMotor").value;


    const elemento = document.createElement("img");

    elemento.src = imagen;

    elemento.alt = "Fotografía del equipo";

    elemento.style.width = "100%";

    elemento.style.maxWidth = "500px";

    elemento.style.height = "auto";

    elemento.style.borderRadius = "8px";


    vista.appendChild(elemento);


    estado.textContent =
      tipo +
      ": fotografía cargada correctamente. Requiere identificación y verificación técnica.";


  } catch (error) {

    estado.textContent = error.message;

    evento.target.value = "";
  }
}


/* =========================================================
   BUSCAR MANUALES
   ========================================================= */

function buscarManualMotor() {

  const marca =
    document.getElementById("documentoMarca").value.trim();

  const modelo =
    document.getElementById("documentoModelo").value.trim();


  if (!marca || !modelo) {

    alert("Ingresa marca y modelo.");

    return;
  }


  asistenciaMotores.buscarDocumentacion(
    marca,
    modelo
  );
}


/* =========================================================
   CONSULTAR PROGRAMACION
   ========================================================= */

function consultarProgramacionMotor() {

  const id =
    document.getElementById("motorAsistencia").value;

  const resultado =
    document.getElementById("resultadoAsistenciaMotor");


  if (!id) {

    resultado.textContent =
      "Selecciona primero un motor.";

    return;
  }


  const motor =
    MotoresPortones.consultarMotor(id);


  if (!motor) {

    resultado.textContent =
      "No se encontró el motor seleccionado.";

    return;
  }


  const consulta =
    MotoresPortones.asistenciaProgramacion(motor);


  resultado.innerHTML = `

    <b>
      ${escaparMotor(motor.marca)}
      ${escaparMotor(motor.modelo)}
    </b>

    <br><br>

    ${escaparMotor(consulta.mensaje)}

    <br><br>

    <small>
      No se mostrarán secuencias de programación
      hasta contar con documentación técnica verificable
      del equipo y su tarjeta electrónica.
    </small>

  `;
}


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
