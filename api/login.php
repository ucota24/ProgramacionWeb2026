<?php

require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(['error' => 'Método no permitido'], 405);
}

$datos = leerJson();
$email = trim($datos['email'] ?? '');
$password = $datos['password'] ?? '';

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
    responder(['error' => 'Correo o contraseña inválidos'], 422);
}

try {
    $stmt = conectar()->prepare(
        'SELECT id, nombre, password, rol FROM usuarios WHERE email = :email'
    );
    $stmt->execute(['email' => $email]);
    $usuario = $stmt->fetch();

    if (!$usuario || !password_verify($password, $usuario['password'])) {
        responder(['error' => 'Correo o contraseña incorrectos'], 401);
    }

    iniciarSesion();
    session_regenerate_id(true);
    $_SESSION['usuario_id'] = (int) $usuario['id'];
    $_SESSION['rol'] = $usuario['rol'];

    responder([
        'id'     => (int) $usuario['id'],
        'nombre' => $usuario['nombre'],
        'rol'    => $usuario['rol'],
    ]);
} catch (PDOException $e) {
    error_log($e->getMessage());
    responder(['error' => 'Error interno del servidor'], 500);
}