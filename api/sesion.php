<?php

require __DIR__ . '/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    responder(['error' => 'Método no permitido'], 405);
}

requerirAdmin();
responder(['rol' => $_SESSION['rol']]);