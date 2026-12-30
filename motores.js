
/* =====================================================
   CAMILO ELECTRICPRO RIC
   MODULO DE MOTORES DE PORTONES
   Identificacion y asistencia tecnica
   ===================================================== */

const MotoresPortones = {

    version: "1.0.0",

    ultimaActualizacion: "30-12-2026",

    equipos: [],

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

    buscarMotor: function (marca, modelo) {
        return this.equipos.filter(equipo =>
            equipo.marca.toLowerCase().includes(
                marca.toLowerCase()
            ) &&
            equipo.modelo.toLowerCase().includes(
                modelo.toLowerCase()
            )
        );
    },

    registrarMotor: function (datos) {

        if (!datos.marca || !datos.modelo) {
            throw new Error(
                "Debe ingresar marca y modelo."
            );
        }

        const motor = {
            id: Date.now(),
            marca: datos.marca,
            modelo: datos.modelo,
            tipo: datos.tipo || "No especificado",
            tension: datos.tension || "No especificada",
            potencia: datos.potencia || "No especificada",
            manual: datos.manual || null,
            observaciones: datos.observaciones || ""
        };

        this.equipos.push(motor);

        return motor;
    },

    consultarMotor: function (id) {
        return this.equipos.find(
            equipo => equipo.id === id
        ) || null;
    },

    identificarPlaca: function (datos) {
        return {
            marca: datos.marca || "No identificada",
            modelo: datos.modelo || "No identificado",
            tension: datos.tension || "No identificada",
            potencia: datos.potencia || "No identificada",
            frecuencia: datos.frecuencia || "No identificada",
            advertencia:
                "Verificar los datos con la placa original y el manual del fabricante."
        };
    },

    asistenciaProgramacion: function (motor) {

        if (!motor || !motor.marca || !motor.modelo) {
            return {
                disponible: false,
                mensaje: "Identifique primero la marca y el modelo."
            };
        }

        return {
            disponible: false,
            marca: motor.marca,
            modelo: motor.modelo,
            mensaje:
                "Se requiere documentación técnica específica del fabricante para entregar instrucciones verificadas."
        };
    },

    listarFabricantes: function () {
        return [...this.fabricantes];
    }

};

/* Exportacion para integracion */

if (typeof window !== "undefined") {
    window.MotoresPortones = MotoresPortones;
}

/* =====================================================
   CAMILO ELECTRICPRO RIC
   MOTORES PORTONES - ASISTENCIA v1.1.0
   Fotografias y documentacion tecnica
===================================================== */

(function () {
  "use strict";

  const modulo = window.MotoresPortones;

  if (!modulo) {
    console.error("MotoresPortones no está inicializado.");
    return;
  }

  const asistencia = {

    version: "1.1.0",

    tiposFotografia: [
      "Motor completo",
      "Placa de características",
      "Tarjeta electrónica",
      "Control remoto"
    ],

    validarFotografia: function (archivo) {
      if (!archivo || !archivo.type.startsWith("image/")) {
        return {
          ok: false,
          mensaje: "Selecciona una fotografía válida."
        };
      }

      if (archivo.size > 12 * 1024 * 1024) {
        return {
          ok: false,
          mensaje: "La fotografía supera los 12 MB."
        };
      }

      return {
        ok: true,
        nombre: archivo.name,
        formato: archivo.type,
        tamano: archivo.size
      };
    },

    prepararFotografia: function (archivo) {
      const validacion = this.validarFotografia(archivo);

      if (!validacion.ok) {
        return Promise.reject(
          new Error(validacion.mensaje)
        );
      }

      return new Promise((resolve) => {
        const lector = new FileReader();

        lector.onload = function () {
          resolve({
            nombre: archivo.name,
            formato: archivo.type,
            imagen: lector.result,
            estado: "Fotografía preparada",
            requiereAnalisis: true
          });
        };

        lector.onerror = function () {
          resolve({
            error: "No se pudo leer la fotografía."
          });
        };

        lector.readAsDataURL(archivo);
      });
    },

    buscarDocumentacion: function (marca, modelo) {
      if (!marca || !modelo) {
        throw new Error(
          "Debes indicar marca y modelo."
        );
      }

      const consulta =
        marca + " " + modelo +
        " manual técnico fabricante PDF";

      const url =
        "https://www.google.com/search?q=" +
        encodeURIComponent(consulta);

      window.open(url, "_blank", "noopener");

      return {
        marca: marca,
        modelo: modelo,
        estado: "Búsqueda documental iniciada",
        requiereVerificacion: true
      };
    },

    registrarVerificacion: function (marca, modelo, fuente) {
      return {
        marca: marca,
        modelo: modelo,
        fuente: fuente,
        fechaRevision: new Date().toISOString(),
        verificado: Boolean(fuente)
      };
    }
  };

  modulo.asistenciaTecnica = asistencia;

  console.log(
    "Motores ElectricPro RIC: asistencia v1.1.0 cargada."
  );

})();
