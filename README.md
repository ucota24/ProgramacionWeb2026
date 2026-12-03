# Barbas Barbería

Sitio web de una barbería con reserva de citas en línea y un panel de administración. Proyecto final de Programación Web.

- **Sitio publicado:** https://barbasbarberia.whf.bz/index.html
- **Manual de usuario:** Manual Usuarios - Barbas Barberia.pdf

## Tecnologías

- Frontend: HTML, CSS (diseño responsivo, sin frameworks) y JavaScript con módulos y `fetch`.
- Backend: PHP 8 con PDO.
- Base de datos: MySQL.
- Librería externa: SweetAlert2 (instalada con npm).

## Funcionalidades

**Para el público**
- Página principal con servicios destacados y equipo de barberos (los datos vienen de la base de datos).
- Reserva en tres pasos: servicio, barbero, y día y hora. La elección se guarda en `localStorage`.

**Para el administrador**
- Inicio de sesión (`pages/login.html`).
- Panel (`pages/admin.html`) para agregar, editar y eliminar servicios y barberos, y para marcar qué servicios se destacan en el inicio.

## Estructura del proyecto

```
index.html          Página principal
pages/              Reserva (servicio, barbero, horario), login y panel
css/                Estilos
js/                 JavaScript de cada página
assets/             Imágenes e iconos
data/               horarios.json
database/           barberia.sql (estructura y datos de ejemplo)
api/                Backend en PHP
├── servicios.php, barberos.php   Puntos de entrada de cada módulo
├── login.php, logout.php, sesion.php
├── controladores/  Reciben la petición, validan y responden
├── modelos/        Consultas a la base de datos
├── helpers.php     Respuestas JSON, validaciones y sesión
├── db.php          Conexión PDO
└── config.example.php   Plantilla de credenciales
```

## Patrón MVC

- **Modelo** (`api/modelos`): las consultas a MySQL con consultas preparadas.
- **Controlador** (`api/controladores`): atiende el método HTTP, exige sesión de administrador, valida y llama al modelo.
- **Vista**: la respuesta JSON de la API, y en el navegador el HTML con sus plantillas y el JavaScript que dibuja los datos.

## API

| Endpoint | Método | Acceso | Respuestas |
|---|---|---|---|
| `/api/servicios.php` | GET | Público | 200 |
| `/api/servicios.php?id=N` | GET | Público | 200, 404 |
| `/api/servicios.php` | POST | Administrador | 201, 401, 422 |
| `/api/servicios.php?id=N` | PUT | Administrador | 200, 401, 404, 422 |
| `/api/servicios.php?id=N` | DELETE | Administrador | 204, 401, 404 |
| `/api/barberos.php` | GET, POST, PUT, DELETE | Igual que servicios | Igual que servicios |
| `/api/login.php` | POST | Público | 200, 401, 422 |
| `/api/logout.php` | POST | Sesión | 200 |
| `/api/sesion.php` | GET | Administrador | 200, 401, 403 |

## Seguridad

- Contraseñas guardadas con `password_hash` y verificadas con `password_verify`.
- Autenticación con sesiones de PHP. `POST`, `PUT` y `DELETE` exigen sesión de administrador.
- Consultas preparadas contra inyección SQL.
- Validación en el navegador (JavaScript) y en el servidor (PHP).
- Las credenciales de la base de datos están en `api/config.php`, que no se sube a Git.

## Instalación en local

1. Instalar XAMPP (PHP 8 y MySQL) y encender MySQL.
2. En phpMyAdmin, importar `database/barberia.sql`.
3. Copiar `api/config.example.php` a `api/config.php` y escribir los datos de la base.
4. Instalar la librería: `npm install`.
5. Desde la raíz del proyecto: `php -S localhost:8000`.
6. Abrir `http://localhost:8000`.

## Acceso de administrador
- La datos se entrega por separado.

## Límites conocidos

- La reserva termina con un mensaje de confirmación: las citas no se guardan en la base de datos.

