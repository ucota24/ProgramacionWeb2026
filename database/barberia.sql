SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS barberia
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE barberia;

DROP VIEW IF EXISTS vista_citas;
DROP PROCEDURE IF EXISTS agendar_cita;
DROP TABLE IF EXISTS bitacora_citas;
DROP TABLE IF EXISTS citas;      -- sus triggers se eliminan con ella
DROP TABLE IF EXISTS usuarios;
DROP TABLE IF EXISTS barberos;
DROP TABLE IF EXISTS servicios;

CREATE TABLE servicios (
  id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre    VARCHAR(100) NOT NULL,
  duracion  VARCHAR(30)  NOT NULL,
  precio    DECIMAL(8,2) NOT NULL,
  imagen    VARCHAR(100) NULL,
  destacado TINYINT(1)   NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE barberos (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(100) NOT NULL,
  especialidad VARCHAR(100) NOT NULL,
  foto         VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE usuarios (
  id       INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre   VARCHAR(100) NOT NULL,
  email    VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,              -- hash, nunca texto plano
  rol      VARCHAR(20)  NOT NULL DEFAULT 'cliente',
  telefono VARBINARY(255)  NULL
) ENGINE=InnoDB;

CREATE TABLE citas (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id  INT UNSIGNED NOT NULL,
  servicio_id INT UNSIGNED NOT NULL,
  barbero_id  INT UNSIGNED NOT NULL,
  fecha       DATE NOT NULL,
  hora        TIME NOT NULL,
  -- un barbero no puede tener dos citas a la misma fecha y hora
  CONSTRAINT uq_cita_barbero UNIQUE (barbero_id, fecha, hora),
  CONSTRAINT fk_cita_usuario  FOREIGN KEY (usuario_id)  REFERENCES usuarios (id),
  CONSTRAINT fk_cita_servicio FOREIGN KEY (servicio_id) REFERENCES servicios (id),
  CONSTRAINT fk_cita_barbero  FOREIGN KEY (barbero_id)  REFERENCES barberos (id)
) ENGINE=InnoDB;

-- Historial de citas. Sin llaves foráneas a propósito: debe
-- conservarse aunque se borre la cita, el usuario o el barbero.
CREATE TABLE bitacora_citas (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cita_id     INT UNSIGNED NOT NULL,
  accion      VARCHAR(20)  NOT NULL,
  fecha       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  usuario_id  INT UNSIGNED NULL,
  servicio_id INT UNSIGNED NULL,
  barbero_id  INT UNSIGNED NULL,
  fecha_cita  DATE NULL,
  hora_cita   TIME NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 3. Datos iniciales
-- ------------------------------------------------------------
INSERT INTO servicios (nombre, duracion, precio, imagen, destacado) VALUES
  ('Corte normal',                     '45 minutos',        250, 'corte-clasico.jpg',   1),
  ('Arreglo de barba',                 '30 minutos',        200, 'perfilado-barba.jpg', 1),
  ('Corte de niño',                    '30 minutos',        150, NULL,                  0),
  ('Perfilado de cejas',               '10 minutos',        100, NULL,                  0),
  ('Mascara negra',                    '20 minutos',        200, 'mascara-negra.jpg',   1),
  ('Corte normal + Arreglo de barba',  '1 hora 15 minutos', 420, NULL,                  0),
  ('Corte normal + Mascara negra',     '1 hora',            420, NULL,                  0),
  ('Corte normal + Perfilado de cejas','55 minutos',        320, NULL,                  0);

INSERT INTO barberos (nombre, especialidad, foto) VALUES
  ('Angel Torres',    'Cortes Clasicos',    'barbero1.jpg'),
  ('Roberto Aguilar', 'Fades y Degradados', 'barbero2.jpg'),
  ('Luna Ramirez',    'Limpieza Facial',    'barbero3.jpg'),
  ('Alexis Mendoza',  'Barbas y Perfilado', 'barbero4.jpg'),
  ('Victor Salgado',  'Tinte y Peinados',   'barbero5.jpg'),
  ('Mario Cardenas',  'Cortes Modernos',    'barbero6.jpg');

-- Administrador inicial (el valor de password es un hash bcrypt)
INSERT INTO usuarios (nombre, email, password, rol) VALUES
  ('Administrador', 'admin@barberia.com',
   '$2y$12$dHthvEGTobVMDmCCIQeS5efM8L9J9YC3BhHgKKI5lrGh3uZjfnhgq', 'admin');

-- ------------------------------------------------------------
-- 4. Vista: citas con cliente, servicio, precio y barbero
-- ------------------------------------------------------------
CREATE VIEW vista_citas AS
SELECT c.id,
       c.fecha,
       c.hora,
       u.nombre AS cliente,
       s.nombre AS servicio,
       s.precio AS precio,
       b.nombre AS barbero
FROM citas c
JOIN usuarios  u ON u.id = c.usuario_id
JOIN servicios s ON s.id = c.servicio_id
JOIN barberos  b ON b.id = c.barbero_id;

-- ------------------------------------------------------------
-- 5. Triggers: llenan la bitácora automáticamente
-- ------------------------------------------------------------
DELIMITER $$

CREATE TRIGGER trg_citas_creada
AFTER INSERT ON citas
FOR EACH ROW
BEGIN
    INSERT INTO bitacora_citas
        (cita_id, accion, usuario_id, servicio_id, barbero_id, fecha_cita, hora_cita)
    VALUES
        (NEW.id, 'CREADA', NEW.usuario_id, NEW.servicio_id, NEW.barbero_id, NEW.fecha, NEW.hora);
END$$

CREATE TRIGGER trg_citas_cancelada
AFTER DELETE ON citas
FOR EACH ROW
BEGIN
    INSERT INTO bitacora_citas
        (cita_id, accion, usuario_id, servicio_id, barbero_id, fecha_cita, hora_cita)
    VALUES
        (OLD.id, 'CANCELADA', OLD.usuario_id, OLD.servicio_id, OLD.barbero_id, OLD.fecha, OLD.hora);
END$$

-- ------------------------------------------------------------
-- 6. Procedimiento con transacción: reservar una cita
-- ------------------------------------------------------------
CREATE PROCEDURE agendar_cita(
    IN  p_usuario_id  INT UNSIGNED,
    IN  p_servicio_id INT UNSIGNED,
    IN  p_barbero_id  INT UNSIGNED,
    IN  p_fecha       DATE,
    IN  p_hora        TIME,
    OUT p_cita_id     INT UNSIGNED,
    OUT p_estado      VARCHAR(30)
)
BEGIN
    -- Error 1062: el barbero ya tiene una cita a esa fecha y hora
    DECLARE EXIT HANDLER FOR 1062
    BEGIN
        ROLLBACK;
        SET p_cita_id = NULL;
        SET p_estado = 'HORARIO_OCUPADO';
    END;

    -- Cualquier otro error de base de datos
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_cita_id = NULL;
        SET p_estado = 'ERROR';
    END;

    SET p_cita_id = NULL;

    IF p_fecha < CURDATE() OR DAYOFWEEK(p_fecha) = 1 THEN
        SET p_estado = 'FECHA_INVALIDA';
    ELSEIF NOT EXISTS (SELECT 1 FROM servicios WHERE id = p_servicio_id)
        OR NOT EXISTS (SELECT 1 FROM barberos WHERE id = p_barbero_id) THEN
        SET p_estado = 'DATOS_INVALIDOS';
    ELSE
        START TRANSACTION;

        INSERT INTO citas (usuario_id, servicio_id, barbero_id, fecha, hora)
        VALUES (p_usuario_id, p_servicio_id, p_barbero_id, p_fecha, p_hora);

        SET p_cita_id = LAST_INSERT_ID();

        COMMIT;
        SET p_estado = 'OK';
    END IF;
END$$

DELIMITER ;