CREATE USER IF NOT EXISTS 'app_user'@'localhost' IDENTIFIED BY 'CambiaEstaClave';

-- Catálogos: el administrador los gestiona desde la app
GRANT SELECT, INSERT, UPDATE, DELETE ON barberia.servicios TO 'app_user'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON barberia.barberos  TO 'app_user'@'localhost';

-- Usuarios: registro e inicio de sesión
GRANT SELECT, INSERT, UPDATE ON barberia.usuarios TO 'app_user'@'localhost';

-- Citas: se consultan y cancelan; se crean solo con agendar_cita
GRANT SELECT, DELETE ON barberia.citas TO 'app_user'@'localhost';

-- Bitácora y vista: solo lectura
GRANT SELECT ON barberia.bitacora_citas TO 'app_user'@'localhost';
GRANT SELECT ON barberia.vista_citas    TO 'app_user'@'localhost';

-- Ejecutar el procedimiento almacenado
GRANT EXECUTE ON PROCEDURE barberia.agendar_cita TO 'app_user'@'localhost';