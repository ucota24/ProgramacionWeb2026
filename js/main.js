import Swal from "../node_modules/sweetalert2/dist/sweetalert2.esm.all.js";

import { esNombreValido, esCorreoValido, esContrasenaValida, esTelefonoValido } from "./validators.js";
import { limpiarErrores, mostrarErroresNativos } from "./ui.js";

const form = document.querySelector("#form-registro");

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
    
    await Swal.fire({
        icon: "success",
        title: "¡Gracias por registrarte!",
        text: "Recibimos tus datos.",
        confirmButtonText: "Ir al inicio",
    });

    form.reset();
    window.location.href = "../index.html";
});




