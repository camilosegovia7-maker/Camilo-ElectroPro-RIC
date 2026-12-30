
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
