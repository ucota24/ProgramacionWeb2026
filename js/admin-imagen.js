/**
 * Funciones compartidas por los formularios de servicios y barberos para
 * subir una imagen y mostrar su vista previa.
 */

/**
 * Sube una imagen a la API y devuelve el nombre con el que quedó guardada.
 *
 * Si algo falla lanza un error cuyo mensaje se puede mostrar al usuario.
 */
export const subirImagen = async (archivo) => {
    const datos = new FormData();
    datos.append("imagen", archivo);

    let respuesta;
    try {
        respuesta = await fetch("../api/subir-imagen.php", { method: "POST", body: datos });
    } catch (error) {
        throw new Error("No se pudo conectar con el servidor. Intenta de nuevo.");
    }

    const resultado = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) {
        throw new Error(resultado.error ?? "No se pudo subir la imagen.");
    }
    return resultado.nombre;
};

/**
 * Muestra una vista previa de la imagen elegida en el campo de archivo.
 */
export const activarVistaPrevia = (entrada, imagen) => {
    entrada.addEventListener("change", () => {
        const archivo = entrada.files[0];
        if (!archivo) return;

        imagen.src = URL.createObjectURL(archivo);
        imagen.hidden = false;
    });

    // Libera la memoria de la vista previa una vez que se mostró.
    imagen.addEventListener("load", () => {
        if (imagen.src.startsWith("blob:")) URL.revokeObjectURL(imagen.src);
    });
};