import Swal from "../node_modules/sweetalert2/dist/sweetalert2.esm.all.js";
import { subirImagen, activarVistaPrevia } from "./admin-imagen.js";

const contenido = document.querySelector("#admin-contenido");
const botonSalir = document.querySelector("#cerrar-sesion");
const dialogo = document.querySelector("#dialogo-servicio");
const botonAgregar = document.querySelector("#abrir-servicio");
const form = document.querySelector("#form-servicio");
const formTitulo = document.querySelector("#form-titulo");
const errorForm = document.querySelector("#servicio-error");
const botonCancelar = document.querySelector("#cancelar-edicion");
const entradaImagen = document.querySelector("#servicio-imagen");
const vistaPrevia = document.querySelector("#servicio-vista-previa");
const tabla = document.querySelector("#servicios-tabla");
const plantilla = document.querySelector("#tpl-fila");
const pestanas = document.querySelectorAll(".pestana");
const paneles = document.querySelectorAll(".admin__panel");

let servicios = [];

/**
 * Servicios obtenidos desde la API.
 */
const mostrarEstado = (mensaje) => {
    const fila = document.createElement("tr");
    const celda = document.createElement("td");
    celda.colSpan = 5;
    celda.textContent = mensaje;
    fila.append(celda);
    tabla.replaceChildren(fila);
};

/**
 * Construye las filas de la tabla con los servicios almacenados.
 */
const renderTabla = () => {
    tabla.replaceChildren();
    servicios.forEach((s) => {
        const clon = plantilla.content.cloneNode(true);
        clon.querySelector("tr").dataset.id = s.id;
        clon.querySelector(".fila__nombre").textContent = s.nombre;
        clon.querySelector(".fila__duracion").textContent = s.duracion;
        clon.querySelector(".fila__precio").textContent = `$${s.precio} MXN`;
        clon.querySelector(".fila__destacado").textContent = s.destacado === 1 ? "Sí" : "No";
        tabla.append(clon);
    });
};

/**
 * Solicita los servicios desde la API y actualiza la tabla.
 */
const cargarServicios = async () => {
    mostrarEstado("Cargando servicios...");

    try {
        const respuesta = await fetch("../api/servicios.php");
        if (!respuesta.ok) throw new Error("No se pudo leer la API");
        servicios = await respuesta.json();
        renderTabla();
    } catch (error) {
        mostrarEstado("No se pudieron cargar los servicios. Intenta de nuevo más tarde.");
    }
};

/**
 * Deja el formulario vacío y en modo "agregar". Se ejecuta cada vez que la
 * ventana se cierra, sea por Guardar, Cancelar o la tecla Escape.
 */
const restablecer = () => {
    form.reset();
    form.elements.id.value = "";
    formTitulo.textContent = "Agregar servicio";
    errorForm.textContent = "";
    vistaPrevia.hidden = true;
    vistaPrevia.removeAttribute("src"); 
};

/**
 * Carga los datos de un servicio en el formulario para habilitar su edición.
 */
const entrarEdicion = (s) => {
    form.elements.id.value = s.id;
    form.elements.nombre.value = s.nombre;
    form.elements.duracion.value = s.duracion;
    form.elements.precio.value = s.precio;
    form.elements.imagen.value = s.imagen ?? "";
    if (s.imagen) {
        vistaPrevia.src = `../assets/img/${s.imagen}`;
        vistaPrevia.hidden = false;
    }
    form.elements.destacado.checked = s.destacado === 1;
    formTitulo.textContent = "Editar servicio";
    dialogo.showModal();
};

botonAgregar.addEventListener("click", () => dialogo.showModal());
botonCancelar.addEventListener("click", () => dialogo.close());
dialogo.addEventListener("close", restablecer);
activarVistaPrevia(entradaImagen, vistaPrevia);

/**
 * Envía los datos del formulario para agregar o actualizar un servicio.
 *
 * Convierte el precio a número y obtiene el estado del campo destacado antes
 * de enviar los datos en formato JSON.
 */
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorForm.textContent = "";

    const datos = Object.fromEntries(new FormData(form));
    datos.destacado = form.elements.destacado.checked;
    const editando = datos.id !== "";
    datos.precio = Number(datos.precio);

    // Si se eligió una imagen nueva, se sube primero y se guarda su nombre.
    const archivo = entradaImagen.files[0];
    if (archivo) {
        try {
            datos.imagen = await subirImagen(archivo);
        } catch (error) {
            errorForm.textContent = error.message;
            return;
        }
    }

    try {
        const respuesta = await fetch(
            editando ? `../api/servicios.php?id=${datos.id}` : "../api/servicios.php",
            {
                method: editando ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(datos),
            }
        );
        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            errorForm.textContent = resultado.error;
            return;
        }

        dialogo.close();
        cargarServicios();
    } catch (error) {
        errorForm.textContent = "No se pudo conectar con el servidor. Intenta de nuevo.";
    }
});

/**
 * Gestiona las acciones de editar o eliminar asociadas a una fila.
 */
tabla.addEventListener("click", async (e) => {
    const boton = e.target.closest("button");
    if (!boton) return;

    const id = boton.closest("tr").dataset.id;
    const servicio = servicios.find((s) => String(s.id) === id);

    if (boton.dataset.accion === "editar") {
        entrarEdicion(servicio);
    }

    if (boton.dataset.accion === "eliminar") {
        const { isConfirmed } = await Swal.fire({
            icon: "warning",
            title: "¿Eliminar servicio?",
            text: servicio.nombre,
            showCancelButton: true,
            confirmButtonText: "Eliminar",
            cancelButtonText: "Cancelar",
        });
        if (!isConfirmed) return;

        try {
            const respuesta = await fetch(`../api/servicios.php?id=${id}`, { method: "DELETE" });
            if (!respuesta.ok) throw new Error("No se pudo eliminar");
            cargarServicios();
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "No se pudo eliminar el servicio",
                text: "Intenta de nuevo.",
            });
        }
    }
});

/**
 * Muestra el panel indicado, marca su pestaña y avisa a las demás secciones.
 */
const mostrarPestana = (nombre) => {
    pestanas.forEach((p) => {
        p.setAttribute("aria-selected", String(p.dataset.pestana === nombre));
    });
    paneles.forEach((p) => {
        p.hidden = p.dataset.panel !== nombre;
    });
    document.dispatchEvent(new CustomEvent("pestana", { detail: nombre }));
};

document.querySelector(".pestanas").addEventListener("click", (e) => {
    const boton = e.target.closest(".pestana");
    if (boton) mostrarPestana(boton.dataset.pestana);
});

/**
 * Carga los servicios cada vez que se abre la pestaña del catálogo.
 */
document.addEventListener("pestana", (e) => {
    if (e.detail === "catalogo") cargarServicios();
});

/**
 * Verifica si existe una sesión de administrador antes de mostrar el panel.
 */
const verificarSesion = async () => {
    try {
        const respuesta = await fetch("../api/sesion.php");
        if (!respuesta.ok) throw new Error("Sin sesión");
        contenido.hidden = false;
        mostrarPestana("citas");
    } catch (error) {
        window.location.href = "login-admin.html";
    }
};

/**
 * Solicita el cierre de sesión y redirige a la página de inicio de sesión.
 */
botonSalir.addEventListener("click", async () => {
    await fetch("../api/logout.php", { method: "POST" });
    window.location.href = "login-admin.html";
});

verificarSesion();