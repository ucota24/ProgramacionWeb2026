<?php

function barberoTodos(PDO $pdo): array
{
    $stmt = $pdo->prepare('SELECT id, nombre, especialidad, foto FROM barberos');
    $stmt->execute();
    return $stmt->fetchAll();
}

function barberoPorId(PDO $pdo, int $id): ?array
{
    $stmt = $pdo->prepare(
        'SELECT id, nombre, especialidad, foto FROM barberos WHERE id = :id'
    );
    $stmt->execute(['id' => $id]);
    $barbero = $stmt->fetch();
    return $barbero ?: null;
}

function barberoCrear(PDO $pdo, string $nombre, string $especialidad, string $foto): int
{
    $stmt = $pdo->prepare(
        'INSERT INTO barberos (nombre, especialidad, foto)
         VALUES (:nombre, :especialidad, :foto)'
    );
    $stmt->execute([
        'nombre'       => $nombre,
        'especialidad' => $especialidad,
        'foto'         => $foto,
    ]);
    return (int) $pdo->lastInsertId();
}

function barberoActualizar(PDO $pdo, int $id, string $nombre, string $especialidad, string $foto): void
{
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
}

function barberoEliminar(PDO $pdo, int $id): bool
{
    $stmt = $pdo->prepare('DELETE FROM barberos WHERE id = :id');
    $stmt->execute(['id' => $id]);
    return $stmt->rowCount() > 0;
}