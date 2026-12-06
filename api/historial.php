<?php
/**
 * Devuelve el historial de citas creadas y canceladas (bitácora).
 * Solo para administradores.
 */

require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    responder(['error' => 'Método no permitido'], 405);
}

requerirAdmin();

try {
    $stmt = conectar()->prepare(
        'SELECT bt.id, bt.cita_id, bt.accion, bt.fecha,
                u.nombre AS cliente,
                s.nombre AS servicio,
                b.nombre AS barbero,
                bt.fecha_cita, bt.hora_cita
         FROM bitacora_citas bt
         LEFT JOIN usuarios  u ON u.id = bt.usuario_id
         LEFT JOIN servicios s ON s.id = bt.servicio_id
         LEFT JOIN barberos  b ON b.id = bt.barbero_id
         ORDER BY bt.id DESC
         LIMIT 100'
    );
    $stmt->execute();
    responder($stmt->fetchAll());
} catch (PDOException $e) {
    error_log($e->getMessage());
    responder(['error' => 'Error interno del servidor'], 500);
}