<?php

function responder($datos, $codigo = 200)
{
    http_response_code($codigo);
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Lee el cuerpo de la solicitud y lo convierte en un arreglo.
 */
function leerJson(): array
{
    $datos = json_decode(file_get_contents('php://input'), true);
    return is_array($datos) ? $datos : [];
}

/**
 * Valida los datos de un servicio y devuelve sus valores normalizados.
 */
function validarServicio(array $datos): array
{
    $nombre   = trim($datos['nombre'] ?? '');
    $duracion = trim($datos['duracion'] ?? '');
    $precio   = $datos['precio'] ?? null;
    $imagen    = trim($datos['imagen'] ?? '');
    $destacado = !empty($datos['destacado']) ? 1 : 0;

    if (mb_strlen($nombre) < 3) {
        responder(['error' => 'El nombre debe tener al menos 3 caracteres'], 422);
    }
    if ($duracion === '') {
        responder(['error' => 'La duración es obligatoria'], 422);
    }
    if (!is_numeric($precio) || $precio <= 0) {
        responder(['error' => 'El precio debe ser un número positivo'], 422);
    }

    if ($imagen !== '' && !preg_match('/^subidas\/[\w-]+\.(jpg|jpeg|png|webp)$/i', $imagen)) {
        responder(['error' => 'La imagen debe ser una imagen JPG, PNG o WebP'], 422);
    }
    if ($destacado === 1 && $imagen === '') {
        responder(['error' => 'Un servicio destacado necesita una imagen'], 422);
    }

    return [$nombre, $duracion, (float) $precio, $imagen === '' ? null : $imagen, $destacado];
}

/**
 * Inicia una sesión si todavía no existe una activa.
 */
function iniciarSesion(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
}

/**
 * Comprueba que exista una sesión iniciada con el rol de administrador.
 */
function requerirAdmin(): void
{
    iniciarSesion();

    if (!isset($_SESSION['usuario_id'])) {
        responder(['error' => 'Debes iniciar sesión'], 401);
    }
    if ($_SESSION['rol'] !== 'admin') {
        responder(['error' => 'No tienes permiso'], 403);
    }
}

/**
 * Valida los datos de un barbero y devuelve sus valores normalizados.
 */
function validarBarbero(array $datos): array
{
    $nombre       = trim($datos['nombre'] ?? '');
    $especialidad = trim($datos['especialidad'] ?? '');
    $foto         = trim($datos['foto'] ?? '');

    if (mb_strlen($nombre) < 3) {
        responder(['error' => 'El nombre debe tener al menos 3 caracteres'], 422);
    }
    if ($especialidad === '') {
        responder(['error' => 'La especialidad es obligatoria'], 422);
    }

    if ($foto === '') {
    responder(['error' => 'Elige una foto para el barbero'], 422);
    }

    if (!preg_match('/^subidas\/[\w-]+\.(jpg|jpeg|png|webp)$/i', $foto)) {
        responder(['error' => 'La foto debe ser una imagen JPG, PNG o WebP'], 422);
    }

    return [$nombre, $especialidad, $foto];
}

/**
 * Comprueba que exista una sesión iniciada y devuelve el id del usuario.
 */
function requerirLogin(): int
{
    iniciarSesion();

    if (!isset($_SESSION['usuario_id'])) {
        responder(['error' => 'Debes iniciar sesión'], 401);
    }
    return $_SESSION['usuario_id'];
}