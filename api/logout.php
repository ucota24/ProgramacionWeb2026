<?php

/**
 * Finaliza la sesión activa del usuario mediante una solicitud POST.
 */

/**
 * Carga las funciones auxiliares utilizadas para iniciar la sesión y responder.
 */
require __DIR__ . '/helpers.php';

/**
 * Comprueba que el cierre de sesión se solicite mediante el método POST.
 */
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(['error' => 'Método no permitido'], 405);
}

/**
 * Inicia o recupera la sesión, elimina sus datos y la destruye.
 */
iniciarSesion();
$_SESSION = [];
session_destroy();

/**
 * Confirma que la sesión fue cerrada.
 */
responder(['mensaje' => 'Sesión cerrada']);