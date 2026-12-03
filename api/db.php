<?php

/**
 * Crea y mantiene una única conexión PDO reutilizable con la base de datos.
 *
 * Return Conexión configurada para trabajar con MySQL y respuestas asociativas.
 * PDOException Si no se puede establecer la conexión o cargar la configuración.
 */
function conectar(): PDO
{
    static $pdo = null;
    if ($pdo !== null) return $pdo;

    $config = require __DIR__ . '/config.php';
    $dsn = "mysql:host={$config['host']};"
         . "dbname={$config['db']};charset=utf8mb4";

    $pdo = new PDO($dsn, $config['user'], $config['pass'], [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
    return $pdo;
}