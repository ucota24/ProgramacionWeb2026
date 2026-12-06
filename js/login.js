import Swal from "../node_modules/sweetalert2/dist/sweetalert2.esm.all.js";

import { esCorreoValido } from "./validators.js";
import { limpiarErrores, mostrarErroresNativos } from "./ui.js";

const form = document.querySelector("#form-login");

/**
 * Página a la que se regresa después de iniciar sesión.
 * Solo se aceptan nombres de archivo .html de la misma carpeta.
 */
const parametros = new URLSearchParams(window.location.search);
const volver = parametros.get("volver") ?? "";
const destino = /^[\w-]+\.html$/.test(volver) ? volver : "../index.html";

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    limpiarErrores(form);

    const { correo, contrasena } = form.elements;
    correo.setCustomValidity(esCorreoValido(correo.value) ? "" : "El correo ingresado no es válido");
    contrasena.setCustomValidity(contrasena.value ? "" : "Escribe tu contraseña");

    if (!form.checkValidity()) {
        mostrarErroresNativos(form);
        return;
    }

    try {
        const respuesta = await fetch("../api/login.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: correo.value,
                password: contrasena.value,
            }),
        });
        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            await Swal.fire({
                icon: "error",
                title: "No se pudo iniciar sesión",
                text: resultado.error,
            });
            return;
        }

        window.location.href = destino;
    } catch (error) {
        Swal.fire({
            icon: "error",
            title: "Sin conexión",
            text: "No se pudo conectar con el servidor. Intenta de nuevo.",
        });
    }
});