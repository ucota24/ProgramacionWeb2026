import Swal from "../node_modules/sweetalert2/dist/sweetalert2.esm.all.js";

const lista = document.querySelector("#servicios-lista");
const plantilla = document.querySelector("#tpl-servicio");
const resumenLista = document.querySelector("#resumen-lista");

let servicios = [];

/**
 * Sustituye el listado por un elemento que presenta un mensaje de estado.
 */
const mostrarEstado = (mensaje) => {
    const item = document.createElement("li");
    item.className = "reservar__estado";
    item.textContent = mensaje;
    lista.replaceChildren(item);
};

/**
 * Crea y agrega los elementos visuales correspondientes a cada servicio.
 */
const renderServicios = (servicios) => {
    servicios.forEach((s) => {
        const clon = plantilla.content.cloneNode(true);
        const radio = clon.querySelector(".servicio__radio");
        const etiqueta = clon.querySelector(".servicio");

        radio.id = `servicio-${s.id}`;
        radio.value = s.id;
        etiqueta.htmlFor = `servicio-${s.id}`;
        clon.querySelector(".servicio__nombre").textContent = s.nombre;
        clon.querySelector(".servicio__detalle").textContent = `${s.duracion} | $${s.precio} MXN`;

        lista.append(clon);
    });
};

/**
 * Reemplaza el resumen por la información del servicio recibido.
 */
const renderResumen = (s) => {
    const item = document.createElement("li");
    item.className = "resumen__item";

    const nombre = document.createElement("span");
    nombre.className = "resumen__corte";
    nombre.textContent = s.nombre;

    const detalle = document.createElement("span");
    detalle.className = "resumen__detalle";
    detalle.textContent = `${s.duracion} | $${s.precio} MXN`;

    item.append(nombre, detalle);
    resumenLista.replaceChildren(item);
};

/**
 * Solicita los servicios disponibles y configura la interfaz con la respuesta.
 *
 * También restaura la selección guardada en el almacenamiento local y muestra
 * el servicio correspondiente en el resumen.
 */
const cargarServicios = async () => {
    mostrarEstado("Cargando servicios...");

    try {
        const respuesta = await fetch("../api/servicios.php");
        if (!respuesta.ok) throw new Error("No se pudo leer la API");
        servicios = await respuesta.json();

        lista.replaceChildren();
        renderServicios(servicios);

        const guardado = JSON.parse(localStorage.getItem("servicio"));
        if (guardado) {
            lista.querySelector(`#servicio-${guardado.id}`).checked = true;
            renderResumen(guardado);
            }
        } catch (error) {
            mostrarEstado("No se pudieron cargar los servicios. Intentalo ms tarde.");
        }
};

lista.addEventListener("change", (evento) => {
    const elegido = servicios.find((s) => String(s.id) === evento.target.value);
    renderResumen(elegido);
    localStorage.setItem("servicio", JSON.stringify(elegido));
});

const botonContinuar = document.querySelector(".lateral__continuar");

/**
 * Valida que exista un servicio seleccionado antes de continuar.
 *
 * Muestra una alerta cuando no hay una opción seleccionada. Si existe,
 * redirige a la página de selección de barbero.
 */
botonContinuar.addEventListener("click", () => {
    if (!lista.querySelector(".servicio__radio:checked")) {
        Swal.fire({
            icon: "warning",
            title: "Elige un servicio",
            text: "Selecciona un servicio para poder continuar.",
        });
    } else {
        window.location.href = "reservar-barbero.html";
    }
});

cargarServicios();