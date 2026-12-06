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

CREATE TABLE `citas` (
  id int(10) UNSIGNED NOT NULL,
  usuario_id int(10) UNSIGNED NOT NULL,
  servicio_id int(10) UNSIGNED NOT NULL,
  barbero_id int(10) UNSIGNED NOT NULL,
  fecha date NOT NULL,
  hora time NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

DELIMITER $$
--
-- Procedimientos
--
DROP PROCEDURE IF EXISTS `agendar_cita`$$
CREATE DEFINER=`root`@`localhost` PROCEDURE `agendar_cita` (IN `p_usuario_id` INT UNSIGNED, IN `p_servicio_id` INT UNSIGNED, IN `p_barbero_id` INT UNSIGNED, IN `p_fecha` DATE, IN `p_hora` TIME, OUT `p_cita_id` INT UNSIGNED, OUT `p_estado` VARCHAR(30))   BEGIN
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

DELIMITER $$
CREATE TRIGGER `trg_citas_cancelada` AFTER DELETE ON `citas` FOR EACH ROW BEGIN
    INSERT INTO bitacora_citas
        (cita_id, accion, usuario_id, servicio_id, barbero_id, fecha_cita, hora_cita)
    VALUES
        (OLD.id, 'CANCELADA', OLD.usuario_id, OLD.servicio_id, OLD.barbero_id, OLD.fecha, OLD.hora);
END
$$
DELIMITER ;
DROP TRIGGER IF EXISTS `trg_citas_creada`;
DELIMITER $$
CREATE TRIGGER `trg_citas_creada` AFTER INSERT ON `citas` FOR EACH ROW BEGIN
    INSERT INTO bitacora_citas
        (cita_id, accion, usuario_id, servicio_id, barbero_id, fecha_cita, hora_cita)
    VALUES
        (NEW.id, 'CREADA', NEW.usuario_id, NEW.servicio_id, NEW.barbero_id, NEW.fecha, NEW.hora);
END
$$
DELIMITER ;
