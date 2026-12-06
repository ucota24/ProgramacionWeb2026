import Swal from "../node_modules/sweetalert2/dist/sweetalert2.esm.all.js";

const contenido = document.querySelector("#citas-contenido");
const lista = document.querySelector("#citas-lista");
const plantilla = document.querySelector("#tpl-cita");
const botonSalir = document.querySelector("#cerrar-sesion");

let citas = [];

/**
 * Sustituye la lista por un elemento con un mensaje de estado.
 */
const mostrarEstado = (mensaje) => {
    const item = document.createElement("li");
    item.className = "citas__estado";
    item.textContent = mensaje;
    lista.replaceChildren(item);
};

/**
 * Convierte una fecha en texto (AAAA-MM-DD) a su forma larga en español.
 */
const nombreDia = (valor) =>
    new Date(`${valor}T00:00:00`).toLocaleDateString("es-MX", {
        weekday: "long",
        day: "numeric",
        month: "long",
    });

/**
 * Construye un elemento de la lista por cada cita del usuario.
 */
const renderCitas = () => {
    if (citas.length === 0) {
        mostrarEstado("Aún no tienes citas reservadas.");
        return;
    }

    lista.replaceChildren();
    citas.forEach((c) => {
        const clon = plantilla.content.cloneNode(true);
        clon.querySelector("li").dataset.id = c.id;
        clon.querySelector(".cita__servicio").textContent = c.servicio;
        clon.querySelector(".cita__fecha").textContent = `${nombreDia(c.fecha)} · ${c.hora.slice(0, 5)}`;
        clon.querySelector(".cita__barbero").textContent = `Con ${c.barbero}`;
        clon.querySelector(".cita__precio").textContent = `$${c.precio} MXN`;
        lista.append(clon);
    });
};

/**
 * Solicita las citas del usuario. Si no hay sesión, lo envía al inicio de sesión.
 */
const cargarCitas = async () => {
    mostrarEstado("Cargando citas...");

    try {
        const respuesta = await fetch("../api/citas.php");
        if (respuesta.status === 401) {
            window.location.href = "login.html?volver=mis-citas.html";
            return;
        }
        if (!respuesta.ok) throw new Error("No se pudo leer la API");

        citas = await respuesta.json();
        contenido.hidden = false;
        renderCitas();
    } catch (error) {
        contenido.hidden = false;
        mostrarEstado("No se pudieron cargar tus citas. Intenta de nuevo más tarde.");
    }
};

/**
 * Confirma y cancela la cita cuyo botón se presionó.
 */
lista.addEventListener("click", async (e) => {
    const boton = e.target.closest("button");
    if (!boton) return;

    const id = boton.closest("li").dataset.id;
    const cita = citas.find((c) => String(c.id) === id);

    const { isConfirmed } = await Swal.fire({
        icon: "warning",
        title: "¿Cancelar esta cita?",
        text: `${cita.servicio}, ${nombreDia(cita.fecha)} a las ${cita.hora.slice(0, 5)}`,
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
 * Cierra la sesión y regresa al inicio.
 */
botonSalir.addEventListener("click", async () => {
    await fetch("../api/logout.php", { method: "POST" });
    window.location.href = "../index.html";
});

cargarCitas();