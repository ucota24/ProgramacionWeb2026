<?php

/**
 * Controlador encargado de atender las operaciones HTTP relacionadas con
 * los barberos y delegar las consultas al modelo correspondiente.
 */

require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../modelos/barbero.php';

/**
 * Gestiona las solicitudes para consultar, crear, actualizar o eliminar barberos.
 *
 * Los métodos POST, PUT y DELETE requieren una sesión con permisos de administrador.
 */
function manejarBarberos(): void
{
    try {
        $pdo = conectar();
        $id = isset($_GET['id']) ? (int) $_GET['id'] : null;

        switch ($_SERVER['REQUEST_METHOD']) {
            case 'GET':
                if ($id !== null) {
                    $barbero = barberoPorId($pdo, $id);
                    if ($barbero === null) {
                        responder(['error' => 'Barbero no encontrado'], 404);
                    }
                    responder($barbero);
                }
                responder(barberoTodos($pdo));
                break;

            case 'POST':
                requerirAdmin();
                [$nombre, $especialidad, $foto] = validarBarbero(leerJson());

                $nuevoId = barberoCrear($pdo, $nombre, $especialidad, $foto);

                responder([
                    'id'           => $nuevoId,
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

                if (barberoPorId($pdo, $id) === null) {
                    responder(['error' => 'No se encontró el barbero'], 404);
                }

                barberoActualizar($pdo, $id, $nombre, $especialidad, $foto);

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

                if (!barberoEliminar($pdo, $id)) {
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
}