import Swal from "../node_modules/sweetalert2/dist/sweetalert2.esm.all.js";
import { subirImagen, activarVistaPrevia } from "./admin-imagen.js";

const dialogo = document.querySelector("#dialogo-barbero");
const botonAgregar = document.querySelector("#abrir-barbero");
const form = document.querySelector("#form-barbero");
const formTitulo = document.querySelector("#barbero-form-titulo");
const errorForm = document.querySelector("#barbero-error");
const botonCancelar = document.querySelector("#cancelar-barbero");
const entradaFoto = document.querySelector("#barbero-foto");
const vistaPrevia = document.querySelector("#barbero-vista-previa");
const tabla = document.querySelector("#barberos-tabla");
const plantilla = document.querySelector("#tpl-fila-barbero");

let barberos = [];

/**
 * Sustituye el contenido de la tabla por una fila que muestra un mensaje de estado.
 */
const mostrarEstado = (mensaje) => {
    const fila = document.createElement("tr");
    const celda = document.createElement("td");
    celda.colSpan = 4;
    celda.textContent = mensaje;
    fila.append(celda);
    tabla.replaceChildren(fila);
};

/**
 * Construye las filas de la tabla a partir de los barberos almacenados.
 */
const renderTabla = () => {
    tabla.replaceChildren();
    barberos.forEach((b) => {
        const clon = plantilla.content.cloneNode(true);
        clon.querySelector("tr").dataset.id = b.id;
        clon.querySelector(".fila__nombre").textContent = b.nombre;
        clon.querySelector(".fila__especialidad").textContent = b.especialidad;
        clon.querySelector(".fila__foto").textContent = b.foto;
        tabla.append(clon);
    });
};

/**
 * Solicita los barberos desde la API y actualiza la tabla.
 */
const cargarBarberos = async () => {
    mostrarEstado("Cargando barberos...");

    try {
        const respuesta = await fetch("../api/barberos.php");
        if (!respuesta.ok) throw new Error("No se pudo leer la API");
        barberos = await respuesta.json();
        renderTabla();
    } catch (error) {
        mostrarEstado("No se pudieron cargar los barberos. Intenta de nuevo más tarde.");
    }
};

/**
 * Deja el formulario vacío y en modo "agregar". Se ejecuta cada vez que la
 * ventana se cierra, sea por Guardar, Cancelar o la tecla Escape.
 */
const restablecer = () => {
    form.reset();
    form.elements.id.value = "";
    formTitulo.textContent = "Agregar barbero";
    errorForm.textContent = "";
    vistaPrevia.hidden = true;
    vistaPrevia.removeAttribute("src");
};

/**
 * Carga los datos de un barbero en el formulario para editarlo.
 */
const entrarEdicion = (b) => {
    form.elements.id.value = b.id;
    form.elements.nombre.value = b.nombre;
    form.elements.especialidad.value = b.especialidad;
    form.elements.foto.value = b.foto;
    vistaPrevia.src = `../assets/img/${b.foto}`;
    vistaPrevia.hidden = false;
    formTitulo.textContent = "Editar barbero";
    dialogo.showModal();
};

botonAgregar.addEventListener("click", () => dialogo.showModal());

botonCancelar.addEventListener("click", () => dialogo.close());

dialogo.addEventListener("close", restablecer);

activarVistaPrevia(entradaFoto, vistaPrevia);

/**
 * Envía el formulario para agregar o actualizar un barbero.
 */
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorForm.textContent = "";

    const datos = Object.fromEntries(new FormData(form));
    const editando = datos.id !== "";

    const archivo = entradaFoto.files[0];
    if (archivo) {
        try {
            datos.foto = await subirImagen(archivo);
        } catch (error) {
            errorForm.textContent = error.message;
            return;
        }
    }

    try {
        const respuesta = await fetch(
            editando ? `../api/barberos.php?id=${datos.id}` : "../api/barberos.php",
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
        cargarBarberos();
    } catch (error) {
        errorForm.textContent = "No se pudo conectar con el servidor. Intenta de nuevo.";
    }
});

/**
 * Gestiona las acciones de editar o eliminar de cada fila de la tabla.
 */
tabla.addEventListener("click", async (e) => {
    const boton = e.target.closest("button");
    if (!boton) return;

    const id = boton.closest("tr").dataset.id;
    const barbero = barberos.find((b) => String(b.id) === id);

    if (boton.dataset.accion === "editar") {
        entrarEdicion(barbero);
    }

    if (boton.dataset.accion === "eliminar") {
        const { isConfirmed } = await Swal.fire({
            icon: "warning",
            title: "¿Eliminar barbero?",
            text: barbero.nombre,
            showCancelButton: true,
            confirmButtonText: "Eliminar",
            cancelButtonText: "Cancelar",
        });
        if (!isConfirmed) return;

        try {
            const respuesta = await fetch(`../api/barberos.php?id=${id}`, { method: "DELETE" });
            if (!respuesta.ok) throw new Error("No se pudo eliminar");
            cargarBarberos();
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "No se pudo eliminar el barbero",
                text: "Intenta de nuevo.",
            });
        }
    }
});

/**
 * Carga los barberos cada vez que se abre la pestaña del catálogo.
 */
document.addEventListener("pestana", (e) => {
    if (e.detail === "catalogo")cargarBarberos();
});