import Swal from "../node_modules/sweetalert2/dist/sweetalert2.esm.all.js";

const form = document.querySelector("#form-barbero");
const formTitulo = document.querySelector("#barbero-form-titulo");
const errorForm = document.querySelector("#barbero-error");
const botonCancelar = document.querySelector("#cancelar-barbero");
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
 * Carga los datos de un barbero en el formulario para editarlo.
 */
const entrarEdicion = (b) => {
    form.elements.id.value = b.id;
    form.elements.nombre.value = b.nombre;
    form.elements.especialidad.value = b.especialidad;
    form.elements.foto.value = b.foto;
    formTitulo.textContent = "Editar barbero";
    botonCancelar.hidden = false;
    form.elements.nombre.focus();
};

/**
 * Restablece el formulario y sale del modo de edición.
 */
const salirEdicion = () => {
    form.reset();
    form.elements.id.value = "";
    formTitulo.textContent = "Agregar barbero";
    botonCancelar.hidden = true;
    errorForm.textContent = "";
};

/**
 * Envía el formulario para agregar o actualizar un barbero.
 */
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorForm.textContent = "";

    const datos = Object.fromEntries(new FormData(form));
    const editando = datos.id !== "";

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

        salirEdicion();
        cargarBarberos();
    } catch (error) {
        errorForm.textContent = "No se pudo conectar con el servidor. Intenta de nuevo.";
    }
});

botonCancelar.addEventListener("click", salirEdicion);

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