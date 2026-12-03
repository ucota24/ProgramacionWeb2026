<?php

/**
 * Controlador encargado de atender las operaciones HTTP relacionadas con
 * los servicios y delegar las consultas al modelo correspondiente.
 */

require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../modelos/servicio.php';

/**
 * Gestiona las solicitudes para consultar, crear, actualizar o eliminar servicios.
 *
 * Los métodos POST, PUT y DELETE requieren una sesión con permisos de administrador.
 */
function manejarServicios(): void
{
    try {
        $pdo = conectar();
        $id = isset($_GET['id']) ? (int) $_GET['id'] : null;

        switch ($_SERVER['REQUEST_METHOD']) {
            case 'GET':
                if ($id !== null) {
                    $servicio = servicioPorId($pdo, $id);
                    if ($servicio === null) {
                        responder(['error' => 'Servicio no encontrado'], 404);
                    }
                    responder($servicio);
                }
                responder(servicioTodos($pdo));
                break;

            case 'POST':
                requerirAdmin();
                [$nombre, $duracion, $precio, $imagen, $destacado] = validarServicio(leerJson());

                $nuevoId = servicioCrear($pdo, $nombre, $duracion, $precio, $imagen, $destacado);

                responder([
                    'id'        => $nuevoId,
                    'nombre'    => $nombre,
                    'duracion'  => $duracion,
                    'precio'    => $precio,
                    'imagen'    => $imagen,
                    'destacado' => $destacado,
                ], 201);
                break;

            case 'PUT':
                requerirAdmin();
                if ($id === null) {
                    responder(['error' => 'Falta el id'], 400);
                }

                [$nombre, $duracion, $precio, $imagen, $destacado] = validarServicio(leerJson());

                if (servicioPorId($pdo, $id) === null) {
                    responder(['error' => 'No se encontró el servicio'], 404);
                }

                servicioActualizar($pdo, $id, $nombre, $duracion, $precio, $imagen, $destacado);

                responder([
                    'id'        => $id,
                    'nombre'    => $nombre,
                    'duracion'  => $duracion,
                    'precio'    => $precio,
                    'imagen'    => $imagen,
                    'destacado' => $destacado,
                ]);
                break;

            case 'DELETE':
                requerirAdmin();
                if ($id === null) {
                    responder(['error' => 'Falta el id'], 400);
                }

                if (!servicioEliminar($pdo, $id)) {
                    responder(['error' => 'No se encontró el servicio'], 404);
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