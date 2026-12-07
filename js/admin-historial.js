import { crearFila, mostrarEstadoTabla, formatoFecha, revisarSesion } from "./admin-tabla.js";

const tabla = document.querySelector("#historial-tabla");

/**
 * Crea la etiqueta de color que indica si la cita fue creada o cancelada.
 */
const crearEtiqueta = (accion) => {
    const etiqueta = document.createElement("span");
    etiqueta.className = `etiqueta etiqueta--${accion.toLowerCase()}`;
    etiqueta.textContent = accion === "CREADA" ? "Creada" : "Cancelada";
    return etiqueta;
};

/**
 * Convierte la fecha y hora del registro (AAAA-MM-DD HH:MM:SS) a texto legible.
 */
const formatoRegistro = (valor) =>
    new Date(valor.replace(" ", "T")).toLocaleString("es-MX", {
        dateStyle: "medium",
        timeStyle: "short",
    });

/**
 * Describe la cita del registro. Los registros antiguos no la tienen.
 */
const describirCita = (r) =>
    r.fecha_cita ? `${formatoFecha(r.fecha_cita)} · ${r.hora_cita.slice(0, 5)}` : null;


/**
 * Solicita el historial a la API y construye la tabla.
 */
const cargarHistorial = async () => {
    mostrarEstadoTabla(tabla, 6, "Cargando historial...");

    try {
        const respuesta = await fetch("../api/historial.php");
        if (!revisarSesion(respuesta)) return;
        if (!respuesta.ok) throw new Error("No se pudo leer la API");

        const registros = await respuesta.json();

        if (registros.length === 0) {
            mostrarEstadoTabla(tabla, 6, "Todavía no hay movimientos.");
            return;
        }

        tabla.replaceChildren();
        registros.forEach((r) => {
            tabla.append(
                crearFila([
                    formatoRegistro(r.fecha),
                    crearEtiqueta(r.accion),
                    r.cliente,
                    r.servicio,
                    r.barbero,
                    describirCita(r),
                ])
            );
        });
    } catch (error) {
        mostrarEstadoTabla(tabla, 6, "No se pudo cargar el historial. Intenta de nuevo más tarde.");
    }
};

/**
 * Carga el historial cada vez que se abre esta pestaña.
 */
document.addEventListener("pestana", (e) => {
    if (e.detail === "historial") cargarHistorial();
});