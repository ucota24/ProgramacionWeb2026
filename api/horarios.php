<?php
/**
 * Devuelve las horas que un barbero ya tiene ocupadas en una fecha.
 *
 * Es pública a propósito: se consulta antes de iniciar sesión y solo
 * muestra horas, nunca datos de los clientes.
 */

require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    responder(['error' => 'Método no permitido'], 405);
}

$barberoId = (int) ($_GET['barbero_id'] ?? 0);
$fecha     = trim($_GET['fecha'] ?? '');

/**
 * La fecha debe tener el formato AAAA-MM-DD y existir en el calendario.
 */
$fechaValida = preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $fecha, $partes)
    && checkdate((int) $partes[2], (int) $partes[3], (int) $partes[1]);

if ($barberoId <= 0 || !$fechaValida) {
    responder(['error' => 'Barbero o fecha inválidos'], 422);
}

try {
    $stmt = conectar()->prepare(
        "SELECT TIME_FORMAT(hora, '%H:%i') AS hora
         FROM citas
         WHERE barbero_id = :barbero AND fecha = :fecha
         ORDER BY hora"
    );
    $stmt->execute(['barbero' => $barberoId, 'fecha' => $fecha]);

    // Lista simple de horas, por ejemplo ["10:00", "13:00"]
    responder($stmt->fetchAll(PDO::FETCH_COLUMN));
} catch (PDOException $e) {
    error_log($e->getMessage());
    responder(['error' => 'Error interno del servidor'], 500);
}