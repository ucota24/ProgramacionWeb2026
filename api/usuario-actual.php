<?php
/**
 * Devuelve los datos del usuario con sesión iniciada, o null si no hay sesión.
 */

require __DIR__ . '/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    responder(['error' => 'Método no permitido'], 405);
}

iniciarSesion();

if (!isset($_SESSION['usuario_id'])) {
    responder(['usuario' => null]);
}

responder(['usuario' => [
    'id'     => $_SESSION['usuario_id'],
    'nombre' => $_SESSION['nombre'] ?? '',
    'rol'    => $_SESSION['rol'],
]]);