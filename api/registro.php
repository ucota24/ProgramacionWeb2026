<?php
require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(['error' => 'Método no permitido'], 405);
}

try {
    $datos    = leerJson();
    $nombre   = trim($datos['nombre'] ?? '');
    $email    = strtolower(trim($datos['email'] ?? ''));
    $password = $datos['password'] ?? '';
    $telefono = preg_replace('/\D/', '', $datos['telefono'] ?? '');

    if (mb_strlen($nombre) < 3) {
        responder(['error' => 'El nombre debe tener al menos 3 caracteres'], 422);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        responder(['error' => 'El correo no es válido'], 422);
    }
    if (strlen($password) < 8) {
        responder(['error' => 'La contraseña debe tener al menos 8 caracteres'], 422);
    }

    if (strlen($telefono) !== 10) {
        responder(['error' => 'El teléfono debe tener 10 dígitos'], 422);
    }

    $pdo = conectar();

    $existe = $pdo->prepare('SELECT id FROM usuarios WHERE email = :email');
    $existe->execute(['email' => $email]);
    if ($existe->fetch()) {
        responder(['error' => 'Ese correo ya está registrado'], 409);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);

    $stmt = $pdo->prepare(
        'INSERT INTO usuarios (nombre, email, password, rol, telefono)
         VALUES (:nombre, :email, :password, :rol, AES_ENCRYPT(:telefono, :clave))'
    );
    $stmt->execute([
        'nombre'   => $nombre,
        'email'    => $email,
        'password' => $hash,
        'rol'      => 'cliente',
        'telefono' => $telefono,
        'clave'    => claveCifrado(),
    ]);

    $nuevoId = (int) $pdo->lastInsertId();

    iniciarSesion();
    session_regenerate_id(true);
    $_SESSION['usuario_id'] = $nuevoId;
    $_SESSION['rol']        = 'cliente';
    $_SESSION['nombre']     = $nombre;

    responder([
        'id'     => $nuevoId,
        'nombre' => $nombre,
        'email'  => $email,
    ], 201);
} catch (PDOException $e) {
    error_log($e->getMessage());
    responder(['error' => 'Error interno del servidor'], 500);
}