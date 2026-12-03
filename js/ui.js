/**
 * Elimina los mensajes de error mostrados en un formulario.
 */
export const limpiarErrores = (form) => {
    form.querySelectorAll("[data-error-para]").forEach((span) => {
        span.textContent = "";
    });
};

/**
 * Muestra los mensajes de validación nativos de los campos inválidos.
 * Busca para cada campo el elemento que tenga un atributo
 * `data-error-para` con el mismo nombre del campo.
 */
export const mostrarErroresNativos = (form) => {
    for (const campo of form.elements) {
        if (!campo.name || campo.validity.valid) continue;
        const span = form.querySelector(`[data-error-para="${campo.name}"]`);
        span.textContent = campo.validationMessage;
    }
};