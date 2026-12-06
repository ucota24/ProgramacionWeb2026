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

    $env = parse_ini_file(__DIR__ . '/../.env');
    $dsn = "mysql:host={$env['DB_HOST']};
            dbname={$env['DB_NAME']};charset=utf8mb4";

    $pdo = new PDO($dsn, $env['DB_USER'], $env['DB_PASS'], [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
    return $pdo;
}

function claveCifrado(): string
{
    $env = parse_ini_file(__DIR__ . '/../.env');
    return $env['APP_CLAVE_AES'];
}