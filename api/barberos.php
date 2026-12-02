<?php

require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

try {
    $pdo = conectar();
    $id = isset($_GET['id']) ? (int) $_GET['id'] : null;

    switch ($_SERVER['REQUEST_METHOD']) {
        case 'GET':
            if ($id !== null) {
                $stmt = $pdo->prepare(
                    'SELECT id, nombre, especialidad, foto FROM barberos WHERE id = :id'
                );
                $stmt->execute(['id' => $id]);
                $barbero = $stmt->fetch();
                if (!$barbero) {
                    responder(['error' => 'Barbero no encontrado'], 404);
                }
                responder($barbero);
            }

            $stmt = $pdo->prepare('SELECT id, nombre, especialidad, foto FROM barberos');
            $stmt->execute();
            responder($stmt->fetchAll());
            break;

        case 'POST':
            requerirAdmin();
            [$nombre, $especialidad, $foto] = validarBarbero(leerJson());

            $stmt = $pdo->prepare(
                'INSERT INTO barberos (nombre, especialidad, foto)
                 VALUES (:nombre, :especialidad, :foto)'
            );
            $stmt->execute([
                'nombre'       => $nombre,
                'especialidad' => $especialidad,
                'foto'         => $foto,
            ]);

            responder([
                'id'           => (int) $pdo->lastInsertId(),
                'nombre'       => $nombre,
                'especialidad' => $especialidad,
                'foto'         => $foto,
            ], 201);
            break;

        case 'PUT':
            requerirAdmin();
            if ($id === null) {
                responder(['error' => 'Falta el id'], 400);
            }

            [$nombre, $especialidad, $foto] = validarBarbero(leerJson());

            $existe = $pdo->prepare('SELECT id FROM barberos WHERE id = :id');
            $existe->execute(['id' => $id]);
            if (!$existe->fetch()) {
                responder(['error' => 'No se encontró el barbero'], 404);
            }

            $stmt = $pdo->prepare(
                'UPDATE barberos
                 SET nombre = :nombre, especialidad = :especialidad, foto = :foto
                 WHERE id = :id'
            );
            $stmt->execute([
                'nombre'       => $nombre,
                'especialidad' => $especialidad,
                'foto'         => $foto,
                'id'           => $id,
            ]);

            responder([
                'id'           => $id,
                'nombre'       => $nombre,
                'especialidad' => $especialidad,
                'foto'         => $foto,
            ]);
            break;

        case 'DELETE':
            requerirAdmin();
            if ($id === null) {
                responder(['error' => 'Falta el id'], 400);
            }

            $stmt = $pdo->prepare('DELETE FROM barberos WHERE id = :id');
            $stmt->execute(['id' => $id]);

            if ($stmt->rowCount() === 0) {
                responder(['error' => 'No se encontró el barbero'], 404);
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