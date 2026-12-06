<?php

require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

/**
 * Solo se acepta una solicitud mediante el método POST.
 */
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(['error' => 'Método no permitido'], 405);
}

/**
 * Lee el correo y la contraseña enviados en el cuerpo de la solicitud.
 */
$datos = leerJson();
$email = trim($datos['email'] ?? '');
$password = $datos['password'] ?? '';

/**
 * Comprueba que el correo tenga un formato válido y que la contraseña no esté vacía.
 */
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
    responder(['error' => 'Correo o contraseña inválidos'], 422);
}

try {
    /**
     * Busca el usuario cuyo correo coincida con el recibido.
     */
    $stmt = conectar()->prepare(
        'SELECT id, nombre, password, rol FROM usuarios WHERE email = :email'
    );
    $stmt->execute(['email' => $email]);
    /**
     * Contiene los datos del usuario encontrado o false si no existe.
     */
    $usuario = $stmt->fetch();

    /**
     * Rechaza el inicio de sesión si el usuario no existe o la contraseña no coincide.
     */
    if (!$usuario || !password_verify($password, $usuario['password'])) {
        responder(['error' => 'Correo o contraseña incorrectos'], 401);
    }

    /**
     * Activa la sesión, renueva su identificador y guarda el usuario autenticado.
     */
    iniciarSesion();
    session_regenerate_id(true);
    $_SESSION['usuario_id'] = (int) $usuario['id'];
    $_SESSION['rol'] = $usuario['rol'];
    $_SESSION['nombre'] = $usuario['nombre'];

    /**
     * Devuelve los datos básicos del usuario autenticado.
     */
    responder([
        'id'     => (int) $usuario['id'],
        'nombre' => $usuario['nombre'],
        'rol'    => $usuario['rol'],
    ]);
} catch (PDOException $e) {
    /**
     * Registra el error de base de datos y devuelve una respuesta de error interno.
     */
    error_log($e->getMessage());
    responder(['error' => 'Error interno del servidor'], 500);
}