<?php
/**
 * Devuelve la lista de clientes con su teléfono descifrado.
 * Solo para administradores. Nunca se envía el hash de la contraseña.
 */

require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    responder(['error' => 'Método no permitido'], 405);
}

requerirAdmin();

try {
    $stmt = conectar()->prepare(
        "SELECT id, nombre, email,
                CAST(AES_DECRYPT(telefono, :clave) AS CHAR) AS telefono
         FROM usuarios
         WHERE rol = 'cliente'
         ORDER BY id DESC"
    );
    $stmt->execute(['clave' => claveCifrado()]);
    responder($stmt->fetchAll());
} catch (PDOException $e) {
    error_log($e->getMessage());
    responder(['error' => 'Error interno del servidor'], 500);
}