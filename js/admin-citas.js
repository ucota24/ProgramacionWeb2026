import Swal from "../node_modules/sweetalert2/dist/sweetalert2.esm.all.js";
import { crearFila, mostrarEstadoTabla, formatoFecha, revisarSesion } from "./admin-tabla.js";

const tabla = document.querySelector("#citas-tabla");

let citas = [];

/**
 * Crea el botón que cancela una cita.
 */
const crearBotonCancelar = () => {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "admin__boton admin__boton--peligro";
    boton.dataset.accion = "cancelar";
    boton.textContent = "Cancelar";
    return boton;
};

/**
 * Construye una fila por cada cita recibida desde la API.
 */
const renderTabla = () => {
    if (citas.length === 0) {
        mostrarEstadoTabla(tabla, 7, "No hay citas registradas.");
        return;
    }

    tabla.replaceChildren();
    citas.forEach((c) => {
        const fila = crearFila([
            formatoFecha(c.fecha),
            c.hora.slice(0, 5),
            c.cliente,
            c.servicio,
            c.barbero,
            `$${c.precio} MXN`,
            crearBotonCancelar(),
        ]);
        fila.dataset.id = c.id;
        tabla.append(fila);
    });
};

/**
 * Solicita todas las citas a la API (el administrador las ve todas).
 */
const cargarCitas = async () => {
    mostrarEstadoTabla(tabla, 7, "Cargando citas...");

    try {
        const respuesta = await fetch("../api/citas.php");
        if (!revisarSesion(respuesta)) return;
        if (!respuesta.ok) throw new Error("No se pudo leer la API");

        citas = await respuesta.json();
        renderTabla();
    } catch (error) {
        mostrarEstadoTabla(tabla, 7, "No se pudieron cargar las citas. Intenta de nuevo más tarde.");
    }
};

/**
 * Confirma y cancela la cita de la fila donde se presionó el botón.
 */
tabla.addEventListener("click", async (e) => {
    const boton = e.target.closest("button");
    if (!boton) return;

    const id = boton.closest("tr").dataset.id;
    const cita = citas.find((c) => String(c.id) === id);

    const { isConfirmed } = await Swal.fire({
        icon: "warning",
        title: "¿Cancelar esta cita?",
        text: `${cita.cliente}: ${cita.servicio}, ${formatoFecha(cita.fecha)} a las ${cita.hora.slice(0, 5)}`,
        showCancelButton: true,
        confirmButtonText: "Sí, cancelar",
        cancelButtonText: "Conservarla",
    });
    if (!isConfirmed) return;

    try {
        const respuesta = await fetch(`../api/citas.php?id=${id}`, { method: "DELETE" });
        if (!respuesta.ok) throw new Error("No se pudo cancelar");
        cargarCitas();
    } catch (error) {
        Swal.fire({
            icon: "error",
            title: "No se pudo cancelar la cita",
            text: "Intenta de nuevo.",
        });
    }
});

/**
 * Carga las citas cada vez que se abre esta pestaña.
 */
document.addEventListener("pestana", (e) => {
    if (e.detail === "citas") cargarCitas();
});