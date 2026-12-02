<?php

require __DIR__ . '/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(['error' => 'Método no permitido'], 405);
}

iniciarSesion();
$_SESSION = [];
session_destroy();

responder(['mensaje' => 'Sesión cerrada']);