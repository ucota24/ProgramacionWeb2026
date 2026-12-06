SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS barberia
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE barberia;

DROP TABLE IF EXISTS servicios;

CREATE TABLE servicios (
  id       INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre   VARCHAR(100) NOT NULL,
  duracion VARCHAR(30)  NOT NULL,
  precio   DECIMAL(8,2) NOT NULL,
  imagen  VARCHAR(100) NULL,
  destacado BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE barberos (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(100) NOT NULL,
  especialidad VARCHAR(100) NOT NULL,
  foto         VARCHAR(100) NOT NULL
);

INSERT INTO barberos (nombre, especialidad, foto) VALUES
  ('Angel Torres', 'Experto en fades', 'barbero1.jpg'),
  ('Roberto Aguilar', 'Diseño de barba', 'barbero2.jpg'),
  ('Luna Ramirez', 'Cortes clásicos', 'barbero3.jpg'),
  ('Alexis Mendoza', 'Afeitado con navaja', 'barbero4.jpg'),
  ('Victor Salgado', 'Cortes para niños', 'barbero5.jpg'),
  ('Mario Cardenas', 'Limpieza facial', 'barbero6.jpg');

INSERT INTO servicios (nombre, duracion, precio) VALUES
  ('Corte normal', '45 minutos', 250),
  ('Arreglo de barba', '30 minutos', 200),
  ('Corte de niño', '30 minutos', 150),
  ('Mascara negra', '15 minutos', 100),
  ('Exfoliación facial', '15 minutos', 200),
  ('Corte normal + Arreglo de barba', '1 hora 15 minutos', 420),
  ('Corte normal + Mascara negra', '1 hora 15 minutos', 350),
  ('Paquete Premium', '1 hora 30 minutos', 500);

  CREATE TABLE IF NOT EXISTS usuarios (
  id       INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre   VARCHAR(100) NOT NULL,
  email    VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  rol      VARCHAR(20)  NOT NULL DEFAULT 'cliente'
  telefono VARCHAR(20)  NULL
);

CREATE TABLE citas (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id  INT UNSIGNED NOT NULL,
  servicio_id INT UNSIGNED NOT NULL,
  barbero_id  INT UNSIGNED NOT NULL,
  fecha       DATE NOT NULL,
  hora        TIME NOT NULL,
  UNIQUE KEY uq_cita_barbero (barbero_id, fecha, hora),
  CONSTRAINT fk_cita_usuario  FOREIGN KEY (usuario_id)  REFERENCES usuarios(id),
  CONSTRAINT fk_cita_servicio FOREIGN KEY (servicio_id) REFERENCES servicios(id),
  CONSTRAINT fk_cita_barbero  FOREIGN KEY (barbero_id)  REFERENCES barberos(id)
);

CREATE TABLE bitacora_citas (
  id      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cita_id INT UNSIGNED NOT NULL,
  accion  VARCHAR(20)  NOT NULL,
  fecha   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO usuarios (nombre, email, password, rol)
VALUES ('Administrador', 'admin@barberia.com', '$2y$12$dHthvEGTobVMDmCCIQeS5efM8L9J9YC3BhHgKKI5lrGh3uZjfnhgq', 'admin'
);

INSERT INTO citas (usuario_id, servicio_id, barbero_id, fecha, hora)
VALUES (1, 1, 1, '2026-12-10', '10:00:00');

UPDATE servicios SET imagen = 'corte-clasico.jpg', destacado = 1 WHERE id = 1;
UPDATE servicios SET imagen = 'perfilado-barba.jpg', destacado = 1 WHERE id = 2;
UPDATE servicios SET imagen = 'exfolacion-facial.jpg', destacado = 1 WHERE id = 5;
