<?php
/**
 * Crea una cita para el usuario con sesión iniciada, usando el procedimiento agendar_cita.
 */

require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

$usuarioId = requerirLogin();
$esAdmin   = $_SESSION['rol'] === 'admin';

try {
    $pdo = conectar();

    switch ($_SERVER['REQUEST_METHOD']) {
        case 'GET':
            $sql = 'SELECT id, fecha, hora, cliente, servicio, precio, barbero
                    FROM vista_citas';
            $parametros = [];

            if (!$esAdmin) {
                $sql .= ' WHERE usuario_id = :usuario';
                $parametros['usuario'] = $usuarioId;
            }
            $sql .= ' ORDER BY fecha, hora';

            $stmt = $pdo->prepare($sql);
            $stmt->execute($parametros);
            $citas = $stmt->fetchAll();

            foreach ($citas as $i => $c) {
                $citas[$i]['precio'] = (float) $c['precio'];
            }
            responder($citas);

        case 'POST':
            $datos      = leerJson();
            $servicioId = (int) ($datos['servicio_id'] ?? 0);
            $barberoId  = (int) ($datos['barbero_id'] ?? 0);
            $fecha      = trim($datos['fecha'] ?? '');
            $marca      = strtotime(trim($datos['hora'] ?? ''));

            if ($servicioId <= 0 || $barberoId <= 0 || $marca === false
                || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha)) {
                responder(['error' => 'Datos de la cita incompletos'], 422);
            }
            $hora = date('H:i:s', $marca);

            $stmt = $pdo->prepare(
                'CALL agendar_cita(:usuario, :servicio, :barbero, :fecha, :hora, @cita_id, @estado)'
            );
            $stmt->execute([
                'usuario'  => $usuarioId,
                'servicio' => $servicioId,
                'barbero'  => $barberoId,
                'fecha'    => $fecha,
                'hora'     => $hora,
            ]);
            $stmt->closeCursor();

            $salida = $pdo->query('SELECT @cita_id AS id, @estado AS estado')->fetch();

            switch ($salida['estado']) {
                case 'OK':
                    responder(['id' => (int) $salida['id']], 201);
                case 'HORARIO_OCUPADO':
                    responder(['error' => 'Ese horario ya fue tomado, elige otro'], 409);
                case 'FECHA_INVALIDA':
                    responder(['error' => 'La fecha no es válida (no puede ser pasada ni domingo)'], 422);
                case 'DATOS_INVALIDOS':
                    responder(['error' => 'El servicio o el barbero no existe'], 422);
                default:
                    responder(['error' => 'No se pudo agendar la cita'], 500);
            }

        case 'DELETE':
            $id = isset($_GET['id']) ? (int) $_GET['id'] : null;
            if ($id === null) {
                responder(['error' => 'Falta el id'], 400);
            }

            if ($esAdmin) {
                $stmt = $pdo->prepare('DELETE FROM citas WHERE id = :id');
                $stmt->execute(['id' => $id]);
            } else {
                $stmt = $pdo->prepare('DELETE FROM citas WHERE id = :id AND usuario_id = :usuario');
                $stmt->execute(['id' => $id, 'usuario' => $usuarioId]);
            }

            if ($stmt->rowCount() === 0) {
                responder(['error' => 'No se encontró la cita'], 404);
            }

            http_response_code(204);
            exit;

        default:
            responder(['error' => 'Método no permitido'], 405);
    }
} catch (PDOException $e) {
    error_log($e->getMessage());
    responder(['error' => 'Error interno del servidor'], 500);
}