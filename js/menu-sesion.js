import Swal from "../node_modules/sweetalert2/dist/sweetalert2.esm.all.js";

/**
 * Muestra en el menú las opciones de sesión.
 *
 * Sin sesión el menú conserva los enlaces que ya trae el HTML (Iniciar sesión y
 * Regístrate). Con sesión los reemplaza por un menú desplegable con el nombre
 * del usuario.
 */

const contenedor = document.querySelector("#menu-sesion");

/**
 * Convierte una ruta relativa a este archivo en una dirección completa, para que
 * funcione igual desde cualquier página del sitio.
 */
const ruta = (destino) => new URL(destino, import.meta.url).href;

/**
 * Crea un enlace del panel desplegable.
 */
const crearEnlace = (texto, destino) => {
    const enlace = document.createElement("a");
    enlace.href = ruta(destino);
    enlace.textContent = texto;
    return enlace;
};

/**
 * Cierra la sesión, borra la reserva en curso y regresa al inicio.
 */
const cerrarSesion = async () => {
    try {
        const respuesta = await fetch(ruta("../api/logout.php"), { method: "POST" });
        if (!respuesta.ok) throw new Error("No se pudo cerrar la sesión");

        ["servicio", "barbero", "horario"].forEach((clave) => localStorage.removeItem(clave));
        window.location.href = ruta("../index.html");
    } catch (error) {
        Swal.fire({
            icon: "error",
            title: "No se pudo cerrar la sesión",
            text: "Intenta de nuevo.",
        });
    }
};

/**
 * Construye el menú desplegable del usuario con sesión iniciada.
 */
const crearMenuUsuario = (usuario) => {
    const detalles = document.createElement("details");
    detalles.className = "menu__usuario";

    const resumen = document.createElement("summary");
    resumen.className = "menu__nombre";
    resumen.textContent = usuario.nombre.split(" ")[0];

    const panel = document.createElement("div");
    panel.className = "menu__panel";
    panel.append(crearEnlace("Mis citas", "../pages/mis-citas.html"));

    if (usuario.rol === "admin") {
        panel.append(crearEnlace("Panel de administración", "../pages/admin.html"));
    }

    const salir = document.createElement("button");
    salir.type = "button";
    salir.textContent = "Cerrar sesión";
    salir.addEventListener("click", cerrarSesion);
    panel.append(salir);

    detalles.append(resumen, panel);
    return detalles;
};

/**
 * Cierra el menú al hacer clic fuera de él o al presionar Escape.
 */
const activarCierre = (detalles) => {
    document.addEventListener("click", (e) => {
        if (!detalles.contains(e.target)) detalles.open = false;
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && detalles.open) {
            detalles.open = false;
            detalles.querySelector("summary").focus();
        }
    });
};

/**
 * Consulta si hay una sesión activa y, si la hay, cambia las opciones del menú.
 */
const iniciar = async () => {
    try {
        const respuesta = await fetch(ruta("../api/usuario-actual.php"));
        if (!respuesta.ok) return;

        const { usuario } = await respuesta.json();
        if (!usuario) return;

        const detalles = crearMenuUsuario(usuario);
        contenedor.replaceChildren(detalles);
        activarCierre(detalles);
    } catch (error) {
        console.error(error);
    }
};

if (contenedor) iniciar();