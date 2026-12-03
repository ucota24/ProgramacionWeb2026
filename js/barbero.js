import Swal from "../node_modules/sweetalert2/dist/sweetalert2.esm.all.js";

const lista = document.querySelector("#barberos-lista");
const plantilla = document.querySelector("#tpl-barbero");
const resumenLista = document.querySelector("#resumen-lista");
const servicio = JSON.parse(localStorage.getItem("servicio"));


/**
 * Reemplaza el listado de barberos por un elemento que muestra un mensaje de estado.
 */
const mostrarEstado = (mensaje) => {
    const item = document.createElement("li");
    item.className = "reservar__estado";
    item.textContent = mensaje;
    lista.replaceChildren(item);
};

/**
 * Genera y agrega a la lista un elemento por cada barbero recibido.
 */
const renderBarberos = (barberos) => {
    barberos.forEach((b) => {
        const clon = plantilla.content.cloneNode(true);
        const radio = clon.querySelector(".barbero__radio");
        const etiqueta = clon.querySelector(".barbero");
        const foto = clon.querySelector(".barbero__foto");

        radio.id = `barbero-${b.id}`;
        radio.value = b.id;
        etiqueta.htmlFor = `barbero-${b.id}`;
        foto.src = `../assets/img/${b.foto}`;
        foto.alt = `Foto de ${b.nombre}`;
        clon.querySelector(".barbero__nombre").textContent = b.nombre;
        clon.querySelector(".barbero__info").textContent = b.especialidad;

        lista.append(clon);
    });
};

/**
 * Crea un elemento del resumen con un nombre y su detalle.
 */
const crearItem = (nombre, detalle) => {
    const item = document.createElement("li");
    item.className = "resumen__item";

    const spanNombre = document.createElement("span");
    spanNombre.className = "resumen__corte";
    spanNombre.textContent = nombre;

    const spanDetalle = document.createElement("span");
    spanDetalle.className = "resumen__detalle";
    spanDetalle.textContent = detalle;

    item.append(spanNombre, spanDetalle);
    return item;
};

/**
 * Actualiza el resumen con el servicio guardado y el barbero seleccionado.
 */
const renderResumen = (b) => {
    const items = [];
    if (servicio) items.push(crearItem(servicio.nombre, `${servicio.duracion} | $${servicio.precio} MXN`));
    if (b) items.push(crearItem(b.nombre, "Barbero"));
    resumenLista.replaceChildren(...items);
};

/**
 * Solicita los barberos desde la API y configura su representación e interacción.
 *
 * Si existe un barbero previamente guardado, restaura su selección y actualiza
 * el resumen. También guarda una nueva selección cuando cambia la opción elegida.
 */
const cargarBarberos = async () => {
    mostrarEstado("Cargando barberos...");

    try {
        const respuesta = await fetch("../api/barberos.php");
        if (!respuesta.ok) throw new Error("No se pudo leer el archivo");
        const barberos = await respuesta.json();

        lista.replaceChildren();
        renderBarberos(barberos);

        const guardado = JSON.parse(localStorage.getItem("barbero"));
        if (guardado) {
            lista.querySelector(`#barbero-${guardado.id}`).checked = true;
        }
        renderResumen(guardado);

        lista.addEventListener("change", (e) => {
            const elegido = barberos.find((b) => String(b.id) === e.target.value);
            renderResumen(elegido);
            localStorage.setItem("barbero", JSON.stringify(elegido));
        });
    } catch (error) {
        mostrarEstado("No se pudieron cargar los barberos. Intenta de nuevo más tarde.");
    }
};

const botonContinuar = document.querySelector(".lateral__continuar");

/**
 * Valida la selección antes de abrir la página de selección de horario.
 *
 * Si no hay un barbero seleccionado, muestra una alerta, sino
 * cambia la ubicación del documento a la página siguiente.
 */
botonContinuar.addEventListener("click", () => {
    if (!lista.querySelector(".barbero__radio:checked")) {
        Swal.fire({
            icon: "warning",
            title: "Elige un barbero",
            text: "Selecciona un barbero para poder continuar.",
        });
    } else {
        window.location.href = "reservar-horario.html";
    }
});

cargarBarberos();