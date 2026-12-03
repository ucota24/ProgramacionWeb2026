<?php
/**
 * Comprueba si existe una sesión activa con permisos de administrador.
 */

/**
 * Carga las funciones auxiliares compartidas de respuestas y sesión.
 */
require __DIR__ . '/helpers.php';

/**
 * Solo permite consultas realizadas mediante el método GET.
 */
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    responder(['error' => 'Método no permitido'], 405);
}

/**
 * Verifica que la sesión pertenezca a un administrador y devuelve su rol.
 */
requerirAdmin();
responder(['rol' => $_SESSION['rol']]);