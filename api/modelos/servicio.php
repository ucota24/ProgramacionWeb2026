<?php

function servicioTodos(PDO $pdo): array
{
    $stmt = $pdo->prepare(
        'SELECT id, nombre, duracion, precio, imagen, destacado FROM servicios'
    );
    $stmt->execute();
    $servicios = $stmt->fetchAll();
    foreach ($servicios as $i => $s) {
        $servicios[$i]['precio'] = (float) $s['precio'];
    }
    return $servicios;
}

function servicioPorId(PDO $pdo, int $id): ?array
{
    $stmt = $pdo->prepare(
        'SELECT id, nombre, duracion, precio, imagen, destacado
         FROM servicios WHERE id = :id'
    );
    $stmt->execute(['id' => $id]);
    $servicio = $stmt->fetch();
    if (!$servicio) {
        return null;
    }
    $servicio['precio'] = (float) $servicio['precio'];
    return $servicio;
}

function servicioCrear(PDO $pdo, string $nombre, string $duracion, float $precio, ?string $imagen, int $destacado): int
{
    $stmt = $pdo->prepare(
        'INSERT INTO servicios (nombre, duracion, precio, imagen, destacado)
         VALUES (:nombre, :duracion, :precio, :imagen, :destacado)'
    );
    $stmt->execute([
        'nombre'    => $nombre,
        'duracion'  => $duracion,
        'precio'    => $precio,
        'imagen'    => $imagen,
        'destacado' => $destacado,
    ]);
    return (int) $pdo->lastInsertId();
}

function servicioActualizar(PDO $pdo, int $id, string $nombre, string $duracion, float $precio, ?string $imagen, int $destacado): void
{
    $stmt = $pdo->prepare(
        'UPDATE servicios
         SET nombre = :nombre, duracion = :duracion, precio = :precio,
             imagen = :imagen, destacado = :destacado
         WHERE id = :id'
    );
    $stmt->execute([
        'nombre'    => $nombre,
        'duracion'  => $duracion,
        'precio'    => $precio,
        'imagen'    => $imagen,
        'destacado' => $destacado,
        'id'        => $id,
    ]);
}

function servicioEliminar(PDO $pdo, int $id): bool
{
    $stmt = $pdo->prepare('DELETE FROM servicios WHERE id = :id');
    $stmt->execute(['id' => $id]);
    return $stmt->rowCount() > 0;
}