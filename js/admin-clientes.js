import { crearFila, mostrarEstadoTabla, revisarSesion } from "./admin-tabla.js";

const tabla = document.querySelector("#clientes-tabla");

/**
 * Solicita los clientes a la API. El teléfono llega descifrado desde el servidor.
 */
const cargarClientes = async () => {
    mostrarEstadoTabla(tabla, 3, "Cargando clientes...");

    try {
        const respuesta = await fetch("../api/clientes.php");
        if (!revisarSesion(respuesta)) return;
        if (!respuesta.ok) throw new Error("No se pudo leer la API");

        const clientes = await respuesta.json();

        if (clientes.length === 0) {
            mostrarEstadoTabla(tabla, 3, "Todavía no hay clientes registrados.");
            return;
        }

        tabla.replaceChildren();
        clientes.forEach((c) => {
            tabla.append(crearFila([c.nombre, c.email, c.telefono]));
        });
    } catch (error) {
        mostrarEstadoTabla(tabla, 3, "No se pudieron cargar los clientes. Intenta de nuevo más tarde.");
    }
};

/**
 * Carga los clientes cada vez que se abre esta pestaña.
 */
document.addEventListener("pestana", (e) => {
    if (e.detail === "clientes") cargarClientes();
});