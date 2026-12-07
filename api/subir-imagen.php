<?php
/**
 * Recibe una imagen del administrador, la valida y la guarda en assets/img/subidas.
 *
 * Responde con el nombre relativo a assets/img (por ejemplo "subidas/a1b2c3.jpg"),
 * que es lo que se guarda en la columna imagen de servicios o foto de barberos.
 */

require __DIR__ . '/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(['error' => 'Método no permitido'], 405);
}

requerirAdmin();

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

/**
 * Tipos permitidos y la extensión con la que se guardan.
 */
const PERMITIDOS = [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp',
];

/**
 * Si el archivo supera el límite de PHP, el arreglo $_FILES llega vacío.
 */
if (empty($_FILES) && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    responder(['error' => 'La imagen es demasiado pesada (máximo 2 MB)'], 413);
}

if (!isset($_FILES['imagen']) || $_FILES['imagen']['error'] === UPLOAD_ERR_NO_FILE) {
    responder(['error' => 'No se recibió ninguna imagen'], 422);
}

$archivo = $_FILES['imagen'];

if ($archivo['error'] === UPLOAD_ERR_INI_SIZE || $archivo['error'] === UPLOAD_ERR_FORM_SIZE) {
    responder(['error' => 'La imagen es demasiado pesada (máximo 2 MB)'], 413);
}
if ($archivo['error'] !== UPLOAD_ERR_OK) {
    error_log('Error al subir imagen, código ' . $archivo['error']);
    responder(['error' => 'No se pudo recibir la imagen'], 500);
}
if ($archivo['size'] > MAX_BYTES) {
    responder(['error' => 'La imagen es demasiado pesada (máximo 2 MB)'], 413);
}

/**
 * El tipo se obtiene leyendo el contenido real del archivo, no el nombre ni el
 * tipo que declara el navegador, que se pueden falsificar.
 */
$info = @getimagesize($archivo['tmp_name']);
if ($info === false || !isset(PERMITIDOS[$info['mime']])) {
    responder(['error' => 'Solo se aceptan imágenes JPG, PNG o WebP'], 422);
}

$carpeta = __DIR__ . '/../assets/img/subidas';
if (!is_dir($carpeta) && !mkdir($carpeta, 0755, true)) {
    error_log('No se pudo crear la carpeta ' . $carpeta);
    responder(['error' => 'No se pudo guardar la imagen'], 500);
}

/**
 * El nombre lo genera el servidor: así no se puede sobrescribir otro archivo
 * ni colar rutas o extensiones peligrosas.
 */
$nombre = bin2hex(random_bytes(8)) . '.' . PERMITIDOS[$info['mime']];

if (!move_uploaded_file($archivo['tmp_name'], $carpeta . '/' . $nombre)) {
    error_log('No se pudo mover la imagen subida a ' . $carpeta);
    responder(['error' => 'No se pudo guardar la imagen'], 500);
}

responder(['nombre' => 'subidas/' . $nombre], 201);