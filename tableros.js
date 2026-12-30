
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   MODULO DE DISEÑO Y ADMINISTRACION DE TABLEROS
   VERSION 5.2.0
   ========================================================= */

(function () {

  const VERSION = "5.2.0";
  const STORAGE_KEY = "electricpro_tableros";

  let iniciado = false;
  let eventosConfigurados = false;
  let almacenamientoBloqueado = false;

  function nuevoId() {
    return window.crypto && window.crypto.randomUUID
      ? window.crypto.randomUUID()
      : "tablero_" + Date.now() + "_" +
        Math.random().toString(36).slice(2);
  }

  function numero(valor, defecto = 0) {
    const n = Number(valor);
    return Number.isFinite(n) ? n : defecto;
  }

  function seguro(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[c]);
  }

  function copiarObjeto(objeto) {
    return JSON.parse(JSON.stringify(objeto));
  }

  function cargar() {
    let datos;

    try {
      const almacenados = localStorage.getItem(STORAGE_KEY);
      datos = JSON.parse(almacenados === null ? "[]" : almacenados);
    } catch (error) {
      console.error("Error al cargar tableros:", error);
      almacenamientoBloqueado = true;
      alert("No se pudieron leer los tableros guardados. Se conservaron los datos originales y se bloquearon las escrituras para evitar su pérdida.");
      return [];
    }

    const estructuraValida = Array.isArray(datos) &&
      datos.every(tablero =>
        tablero &&
        typeof tablero === "object" &&
        !Array.isArray(tablero) &&
        Array.isArray(tablero.componentes) &&
        Array.isArray(tablero.circuitos) &&
        tablero.componentes.every(item =>
          item && typeof item === "object" && !Array.isArray(item)
        ) &&
        tablero.circuitos.every(item =>
          item && typeof item === "object" && !Array.isArray(item)
        )
      );

    if (!estructuraValida) {
      almacenamientoBloqueado = true;
      alert("La estructura de los tableros guardados no es válida. Se conservaron los datos originales y se bloquearon las escrituras.");
      return [];
    }

    return datos;
  }

  const TablerosElectricPro = {

    version: VERSION,
    proyectos: cargar(),

    guardar() {
      if (almacenamientoBloqueado) {
        alert("Los tableros guardados no se pudieron leer. Se bloqueó la escritura para proteger la información original.");
        return false;
      }

      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(this.proyectos)
        );
        return true;
      } catch (error) {
        console.error("Error al guardar tableros:", error);
        return false;
      }
    },

    crear(datos = {}) {

      const tablero = {
        id: nuevoId(),
        nombre: datos.nombre || "Nuevo tablero",
        sistema: datos.sistema || "Monofásico",
        tension: numero(datos.tension, 220),
        tipo: datos.tipo || "General",
        modo: datos.modo || "Manual",
        alimentacion: datos.alimentacion || "Red eléctrica",
        transferencia: datos.transferencia || "No aplica",

        componentes: [],
        circuitos: [],

        dimensiones: {
          ancho: 0,
          alto: 0,
          profundidad: 0
        },

        observaciones: "",
        fechaCreacion: new Date().toISOString(),
        fechaActualizacion: new Date().toISOString()
      };

      this.proyectos.push(tablero);

      if (!this.guardar()) {
        this.proyectos = this.proyectos.filter(item => item.id !== tablero.id);
        return null;
      }

      return tablero;
    },

    buscar(id) {
      return this.proyectos.find(t => t.id === id) || null;
    },

    listar() {
      return this.proyectos;
    },

    actualizar(id, cambios = {}) {

      const tablero = this.buscar(id);
      if (!tablero) return false;
      const anterior = copiarObjeto(tablero);
      const tensionNueva = cambios.tension !== undefined
        ? numero(cambios.tension, -1)
        : null;

      if (cambios.tension !== undefined && tensionNueva <= 0) {
        throw new Error("La tensión debe ser positiva.");
      }

      const campos = [
        "nombre",
        "sistema",
        "tipo",
        "modo",
        "alimentacion",
        "transferencia",
        "observaciones"
      ];

      campos.forEach(campo => {
        if (
          Object.prototype.hasOwnProperty.call(cambios, campo)
        ) {
          tablero[campo] = cambios[campo];
        }
      });

      if (cambios.tension !== undefined) {
        tablero.tension = tensionNueva;
      }

      tablero.fechaActualizacion = new Date().toISOString();

      if (!this.guardar()) {
        Object.assign(tablero, anterior);
        return false;
      }
      return tablero;
    },

    agregarComponente(id, componente = {}) {

      const tablero = this.buscar(id);
      if (!tablero) return false;

      const anterior = copiarObjeto(tablero);
      const cantidad = numero(componente.cantidad, 1);
      const corriente = numero(componente.corriente, 0);
      const polos = numero(componente.polos, 0);

      if (
        !Number.isInteger(cantidad) ||
        cantidad < 1 ||
        corriente < 0 ||
        polos < 0
      ) {
        throw new Error(
          "Revisa los valores del componente."
        );
      }

      tablero.componentes.push({
        id: nuevoId(),
        nombre: componente.nombre || "Componente",
        categoria: componente.categoria || "Protección",
        marca: componente.marca || "",
        modelo: componente.modelo || "",
        polos,
        corriente,
        cantidad,
        observaciones: componente.observaciones || ""
      });

      tablero.fechaActualizacion = new Date().toISOString();

      if (!this.guardar()) {
        Object.assign(tablero, anterior);
        return false;
      }
      return true;
    },

    eliminarComponente(id, idComponente) {

      const tablero = this.buscar(id);
      if (!tablero) return false;

      const estadoAnterior = copiarObjeto(tablero);
      const anterior = tablero.componentes.length;

      tablero.componentes = tablero.componentes.filter(
        c => c.id !== idComponente
      );

      if (anterior === tablero.componentes.length) {
        return false;
      }

      tablero.fechaActualizacion = new Date().toISOString();

      if (!this.guardar()) {
        Object.assign(tablero, estadoAnterior);
        return false;
      }
      return true;
    },

    agregarCircuito(id, circuito = {}) {

      const tablero = this.buscar(id);
      if (!tablero) return false;

      const anterior = copiarObjeto(tablero);
      const potencia = numero(circuito.potencia, 0);

      if (potencia < 0) {
        throw new Error(
          "La potencia no puede ser negativa."
        );
      }

      tablero.circuitos.push({
        id: nuevoId(),
        nombre: circuito.nombre || "Circuito",
        tipo: circuito.tipo || "General",
        potencia,
        observaciones: circuito.observaciones || ""
      });

      tablero.fechaActualizacion = new Date().toISOString();

      if (!this.guardar()) {
        Object.assign(tablero, anterior);
        return false;
      }
      return true;
    },

    eliminarCircuito(id, idCircuito) {

      const tablero = this.buscar(id);
      if (!tablero) return false;

      const estadoAnterior = copiarObjeto(tablero);
      const anterior = tablero.circuitos.length;

      tablero.circuitos = tablero.circuitos.filter(
        c => c.id !== idCircuito
      );

      if (anterior === tablero.circuitos.length) {
        return false;
      }

      tablero.fechaActualizacion = new Date().toISOString();

      if (!this.guardar()) {
        Object.assign(tablero, estadoAnterior);
        return false;
      }
      return true;
    },

    definirDimensiones(id, ancho, alto, profundidad) {

      const tablero = this.buscar(id);
      if (!tablero) return false;

      const dimensionesAnteriores = copiarObjeto(tablero.dimensiones);
      const fechaAnterior = tablero.fechaActualizacion;
      const dimensiones = {
        ancho: numero(ancho, -1),
        alto: numero(alto, -1),
        profundidad: numero(profundidad, -1)
      };

      if (
        Object.values(dimensiones).some(v =>
          !Number.isFinite(v) || v <= 0
        )
      ) {
        throw new Error(
          "Todas las dimensiones deben ser mayores que cero."
        );
      }

      tablero.dimensiones = dimensiones;
      tablero.fechaActualizacion = new Date().toISOString();

      if (!this.guardar()) {
        tablero.dimensiones = dimensionesAnteriores;
        tablero.fechaActualizacion = fechaAnterior;
        return false;
      }
      return true;
    },

    resumen(id) {

      const tablero = this.buscar(id);
      if (!tablero) return null;

      return {
        nombre: tablero.nombre,
        sistema: tablero.sistema,
        tension: tablero.tension,
        tipo: tablero.tipo,
        componentes: tablero.componentes.length,
        circuitos: tablero.circuitos.length,
        dimensiones: tablero.dimensiones
      };
    },

    duplicar(id) {

      const original = this.buscar(id);
      if (!original) return false;

      const copia = copiarObjeto(original);

      copia.id = nuevoId();
      copia.nombre = original.nombre + " - Copia";
      copia.fechaCreacion = new Date().toISOString();
      copia.fechaActualizacion = new Date().toISOString();

      copia.componentes = copia.componentes.map(c => ({
        ...c,
        id: nuevoId()
      }));

      copia.circuitos = copia.circuitos.map(c => ({
        ...c,
        id: nuevoId()
      }));

      this.proyectos.push(copia);
      if (!this.guardar()) {
        this.proyectos = this.proyectos.filter(item => item.id !== copia.id);
        return false;
      }

      return copia;
    },

    eliminar(id) {

      const proyectosAnteriores = this.proyectos;
      const anterior = this.proyectos.length;

      this.proyectos = this.proyectos.filter(
        t => t.id !== id
      );

      if (anterior === this.proyectos.length) {
        return false;
      }

      if (!this.guardar()) {
        this.proyectos = proyectosAnteriores;
        return false;
      }
      return true;
    },

    exportar() {
      return JSON.stringify(this.proyectos, null, 2);
    },

    importar(datos) {

      if (!Array.isArray(datos)) {
        throw new Error(
          "El archivo no contiene una lista de tableros."
        );
      }

      const validos = datos.filter(t =>
        t &&
        typeof t === "object" &&
        typeof t.nombre === "string" &&
        Array.isArray(t.componentes) &&
        Array.isArray(t.circuitos)
      );

      if (validos.length !== datos.length) {
        throw new Error(
          "Hay tableros con datos inválidos."
        );
      }

      const proyectosAnteriores = this.proyectos;
      this.proyectos = validos.map(t => ({
        ...t,
        id: nuevoId(),
        componentes: t.componentes.map(c => ({
          ...c,
          id: nuevoId()
        })),
        circuitos: t.circuitos.map(c => ({
          ...c,
          id: nuevoId()
        })),
        dimensiones: t.dimensiones || {
          ancho: 0,
          alto: 0,
          profundidad: 0
        }
      }));

      if (!this.guardar()) {
        this.proyectos = proyectosAnteriores;
        return false;
      }
      renderizar();

      return this.proyectos;
    },

    renderizar,
    iniciar
  };

  function elemento(id) {
    return document.getElementById(id);
  }

  /* =========================================================
     GENERAR TABLERO
     ========================================================= */

  function generarTablero() {

    const tipo = elemento("tipoTablero");
    const modo = elemento("modoTablero");
    const sistema = elemento("sistemaTablero");
    const alimentacion = elemento("alimentacionTablero");
    const cantidad = elemento("numCircuitos");
    const resultado = elemento("resultadoTablero");

    if (
      !tipo ||
      !modo ||
      !sistema ||
      !alimentacion ||
      !cantidad
    ) {
      alert("No se encontraron todos los campos del diseño.");
      return;
    }

    const numeroCircuitos = numero(cantidad.value, 0);

    if (
      !Number.isInteger(numeroCircuitos) ||
      numeroCircuitos < 1 ||
      numeroCircuitos > 200
    ) {
      alert(
        "Indica una cantidad válida entre 1 y 200 circuitos."
      );
      return;
    }

    const trifasico = sistema.value.toLowerCase().includes("trif");

    const tablero = TablerosElectricPro.crear({

      tipo: tipo.value,
      modo: modo.value,
      sistema: sistema.value,
      tension: trifasico ? 380 : 220,
      alimentacion: alimentacion.value

    });

    for (let i = 1; i <= numeroCircuitos; i++) {

      TablerosElectricPro.agregarCircuito(
        tablero.id,
        {
          nombre: "Circuito " + i,
          tipo: "Pendiente de definir",
          potencia: 0
        }
      );

    }

    if (resultado) {

      resultado.innerHTML = `
        <h3>Tablero creado correctamente</h3>
        <p><strong>Tipo:</strong> ${seguro(tablero.tipo)}</p>
        <p><strong>Modo:</strong> ${seguro(tablero.modo)}</p>
        <p><strong>Sistema:</strong> ${seguro(tablero.sistema)}</p>
        <p><strong>Alimentación:</strong> ${seguro(tablero.alimentacion)}</p>
        <p><strong>Circuitos:</strong> ${numeroCircuitos}</p>
        <p><strong>Identificador:</strong> ${seguro(tablero.id)}</p>
        <p>El tablero está guardado para continuar su edición.</p>
        <p><strong>Importante:</strong> Las protecciones,
        conductores, distribución de fases y dimensiones
        deben calcularse y verificarse antes de ejecutar
        la instalación.</p>
      `;
    }

    renderizar();

    return tablero;
  }

  /* =========================================================
     MOSTRAR TABLEROS
     ========================================================= */

  function renderizar() {

    const contenedor = elemento("contenidoTableros");

    if (!contenedor) return;

    const tableros = TablerosElectricPro.listar();

    if (!tableros.length) {
      contenedor.innerHTML =
        "<p>No hay tableros guardados.</p>";
      return;
    }

    contenedor.innerHTML = `

      <h3>Tableros guardados</h3>

      ${tableros.map(t => `

        <article class="tablero-guardado">

          <h4>${seguro(t.nombre)}</h4>

          <p>
            ${seguro(t.tipo)} · ${seguro(t.sistema)}
          </p>

          <p>Tensión: ${seguro(t.tension)} V</p>

          <p>Circuitos: ${t.circuitos.length}</p>

          <p>Componentes: ${t.componentes.length}</p>

          <div class="actions">

            <button
              type="button"
              data-ver-tablero="${seguro(t.id)}">
              Ver detalles
            </button>

            <button
              type="button"
              class="secondary"
              data-duplicar-tablero="${seguro(t.id)}">
              Duplicar
            </button>

            <button
              type="button"
              class="gold"
              data-eliminar-tablero="${seguro(t.id)}">
              Eliminar
            </button>

          </div>

          <div id="detalle-${seguro(t.id)}"></div>

        </article>

      `).join("")}

    `;
  }

  /* =========================================================
     DETALLE DEL TABLERO
     ========================================================= */

  function mostrarDetalle(id) {

    const tablero = TablerosElectricPro.buscar(id);

    if (!tablero) return;

    const destino = elemento("detalle-" + id);

    if (!destino) return;

    const d = tablero.dimensiones || {};

    destino.innerHTML = `

      <h4>Detalle del tablero</h4>

      <p>Modo: ${seguro(tablero.modo)}</p>

      <p>Alimentación: ${seguro(tablero.alimentacion)}</p>

      <p>
        Dimensiones:
        ${numero(d.ancho)} ×
        ${numero(d.alto)} ×
        ${numero(d.profundidad)} mm
      </p>

      <h5>Circuitos</h5>

      ${
        tablero.circuitos.length
          ? tablero.circuitos.map(c => `
              <p>
                ${seguro(c.nombre)} —
                ${seguro(c.tipo)} —
                ${numero(c.potencia)} W
              </p>
            `).join("")
          : "<p>Sin circuitos.</p>"
      }

      <h5>Componentes</h5>

      ${
        tablero.componentes.length
          ? tablero.componentes.map(c => `
              <p>
                ${seguro(c.nombre)} —
                ${seguro(c.marca)}
                ${seguro(c.modelo)}
                · Polos: ${numero(c.polos)}
                · Corriente: ${numero(c.corriente)} A
                · Cantidad: ${numero(c.cantidad)}
              </p>
            `).join("")
          : "<p>Sin componentes registrados.</p>"
      }

      <p>
        <strong>Observaciones:</strong>
        ${seguro(tablero.observaciones || "Sin observaciones")}
      </p>

    `;
  }

  /* =========================================================
     EVENTOS
     ========================================================= */

  function configurarEventos() {

    if (eventosConfigurados) return;

    eventosConfigurados = true;

    document.addEventListener("click", function (evento) {

      const ver = evento.target.closest(
        "[data-ver-tablero]"
      );

      const duplicar = evento.target.closest(
        "[data-duplicar-tablero]"
      );

      const eliminar = evento.target.closest(
        "[data-eliminar-tablero]"
      );

      if (ver) {

        evento.preventDefault();

        mostrarDetalle(ver.dataset.verTablero);
        return;
      }

      if (duplicar) {

        evento.preventDefault();

        const copia = TablerosElectricPro.duplicar(
          duplicar.dataset.duplicarTablero
        );

        if (copia) {
          renderizar();
          alert("Tablero duplicado correctamente.");
        }

        return;
      }

      if (eliminar) {

        evento.preventDefault();

        const id = eliminar.dataset.eliminarTablero;

        if (!confirm("¿Eliminar este tablero guardado?")) {
          return;
        }

        TablerosElectricPro.eliminar(id);
        renderizar();
      }

    });
  }

  /* =========================================================
     CONEXIONES GLOBALES
     ========================================================= */

  window.TablerosElectricPro = TablerosElectricPro;

  window.generarTablero = generarTablero;

  window.renderizarTableros = renderizar;

  window.mostrarDetalleTablero = mostrarDetalle;

  /* =========================================================
     INICIALIZACION
     ========================================================= */

  function iniciar() {

    if (iniciado) {
      renderizar();
      return true;
    }

    iniciado = true;

    configurarEventos();
    renderizar();

    console.log(
      "Camilo ElectricPro RIC: módulo de tableros iniciado. Versión " +
      VERSION
    );

    return true;
  }

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      iniciar,
      { once: true }
    );

  } else {

    iniciar();

  }

})();
