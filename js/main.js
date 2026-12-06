import Swal from "../node_modules/sweetalert2/dist/sweetalert2.esm.all.js";

import { esNombreValido, esCorreoValido, esContrasenaValida, esTelefonoValido } from "./validators.js";
import { limpiarErrores, mostrarErroresNativos } from "./ui.js";

const form = document.querySelector("#form-registro");

/**
 * Después de registrarse se envía al inicio de sesión, conservando la página
 * a la que se debe regresar. Solo se aceptan nombres de archivo .html.
 */
const parametros = new URLSearchParams(window.location.search);
const volver = parametros.get("volver") ?? "";
const destino = /^[\w-]+\.html$/.test(volver)
    ? volver
    : "../index.html";

/**
 * Asigna al campo de nombre un mensaje de validación según su longitud.
 */
const validarNombre = (campo) => {
    campo.setCustomValidity(esNombreValido(campo.value) ? "" : "Mínimo 3 caracteres");
};

/**
 * Asigna al campo de correo un mensaje de validación según su formato.
 */
const validarCorreo = (campo) => {
    campo.setCustomValidity(esCorreoValido(campo.value) ? "" : "El correo ingresado no es válido");
};

/**
 * Asigna al campo de contraseña un mensaje de validación según su longitud.
 */
const validarContrasena = (campo) => {
    campo.setCustomValidity(esContrasenaValida(campo.value) ? "" : "Mínimo 8 caracteres");
};

/**
 * Asigna al campo de teléfono un mensaje de validación según su longitud.
 */
const validarTelefono = (campo) => {
    campo.setCustomValidity(esTelefonoValido(campo.value) ? "" : "Debe tener 10 dígitos");
};

/**
 * Valida los datos del formulario y confirma el registro antes de redirigir
 * a la página principal.
 */
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    limpiarErrores(form);   

    validarNombre(form.elements.nombre);
    validarCorreo(form.elements.correo);
    validarContrasena(form.elements.contrasena);
    validarTelefono(form.elements.telefono);

    if (!form.checkValidity()) {
        mostrarErroresNativos(form);
        return;
    }

    const datos = Object.fromEntries(new FormData(form));
    
    try {
    const respuesta = await fetch("../api/registro.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            nombre: datos.nombre,
            email: datos.correo,
            password: datos.contrasena,
            telefono: datos.telefono,
        }),
    });
    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        await Swal.fire({
            icon: "error",
            title: "No se pudo registrar",
            text: resultado.error,
        });
        return;
    }

    await Swal.fire({
        icon: "success",
        title: "¡Gracias por registrarte!",
        text: "Ahora puede disfrutar de nuestros servicios.",
        confirmButtonText: "Continuar",
    });

    form.reset();
    window.location.href = destino;
} catch (error) {
    Swal.fire({
        icon: "error",
        title: "Sin conexión",
        text: "No se pudo conectar con el servidor. Intenta de nuevo.",
    });

    }
});




