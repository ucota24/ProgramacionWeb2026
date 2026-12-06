/**
 * Funciones compartidas por las secciones del panel para pintar tablas.
 */

/**
 * Crea una fila con una celda por cada valor recibido.
 *
 * Un valor puede ser texto o un elemento del DOM. Si no hay valor se muestra un guion.
 */
export const crearFila = (valores) => {
    const fila = document.createElement("tr");

    valores.forEach((valor) => {
        const celda = document.createElement("td");
        if (valor instanceof Node) {
            celda.append(valor);
        } else {
            celda.textContent = valor ?? "—";
        }
        fila.append(celda);
    });

    return fila;
};

/**
 * Sustituye el contenido de una tabla por una fila con un mensaje de estado.
 */
export const mostrarEstadoTabla = (tabla, columnas, mensaje) => {
    const fila = document.createElement("tr");
    const celda = document.createElement("td");
    celda.colSpan = columnas;
    celda.className = "admin__vacio";
    celda.textContent = mensaje;
    fila.append(celda);
    tabla.replaceChildren(fila);
};

/**
 * Convierte una fecha en texto (AAAA-MM-DD) a una forma corta en español.
 */
export const formatoFecha = (valor) =>
    new Date(`${valor}T00:00:00`).toLocaleDateString("es-MX", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
    });

/**
 * Lleva al inicio de sesión del administrador cuando la API rechaza la sesión.
 */
export const revisarSesion = (respuesta) => {
    if (respuesta.status === 401 || respuesta.status === 403) {
        window.location.href = "login-admin.html";
        return false;
    }
    return true;
};