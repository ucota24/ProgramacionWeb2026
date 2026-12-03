/**
 * Verifica si un nombre tiene al menos tres caracteres sin contar los espacios
 * ubicados al inicio o al final.
 */
export const esNombreValido = (v) => v.trim().length >= 3;

/**
 * Comprueba si el texto tiene el formato básico de una dirección de correo.
 */
export const esCorreoValido = (v) => /^\S+@\S+\.\S+$/.test(v);

/**
 * Verifica si una contraseña tiene al menos ocho caracteres.
 */
export const esContrasenaValida = (v) => v.length >= 8;

/**
 * Comprueba si un teléfono contiene exactamente diez dígitos después de
 * eliminar los espacios.
 */
export const esTelefonoValido = (v) => /^\d{10}$/.test(v.replace(/\s/g, ""));