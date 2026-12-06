import Swal from "../node_modules/sweetalert2/dist/sweetalert2.esm.all.js";

const diasLista = document.querySelector("#dias-lista");
const horasManana = document.querySelector("#horas-manana");
const horasTarde = document.querySelector("#horas-tarde");
const plantillaDia = document.querySelector("#tpl-dia");
const plantillaHora = document.querySelector("#tpl-hora");
const resumenLista = document.querySelector("#resumen-lista");
const seccionHorario = document.querySelector(".horario");

/**
 * Nombres abreviados utilizados para representar los días de la semana.
 */
const NOMBRES_DIA = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

// Datos recuperados de la selección realizada en las páginas anteriores.
const servicio = JSON.parse(localStorage.getItem("servicio"));
const barbero = JSON.parse(localStorage.getItem("barbero"));
const horario = JSON.parse(localStorage.getItem("horario")) || { dia: null, hora: null };

/**
 * Crea un elemento de lista para presentar una parte del resumen.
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
 * Convierte una fecha en formato de texto a su representación completa en español.
 */ 
const nombreDia = (valor) =>
    new Date(`${valor}T00:00:00`).toLocaleDateString("es-MX", {
        weekday: "long",
        day: "numeric",
        month: "long",
    });

/**
 * Actualiza el resumen con el servicio, el barbero y el horario seleccionados.
 */
const renderResumen = () => {
    const items = [];
    if (servicio) items.push(crearItem(servicio.nombre, `${servicio.duracion} | $${servicio.precio} MXN`));
    if (barbero) items.push(crearItem(barbero.nombre, "Barbero"));
    if (horario.dia && horario.hora) items.push(crearItem(nombreDia(horario.dia), horario.hora));
    resumenLista.replaceChildren(...items);
};

/**
 * Genera una lista con los siete días comenzando desde la fecha actual.
 * Los días domingo quedan deshabilitados y los demás pueden seleccionarse.
 */
const renderDias = () => {
    const hoy = new Date();

    for (let i = 0; i < 7; i++) {
        const fecha = new Date(hoy);
        fecha.setDate(hoy.getDate() + i);

        const valor = fecha.toLocaleDateString("en-CA");
        const clon = plantillaDia.content.cloneNode(true);
        const radio = clon.querySelector(".horario__radio");
        const etiqueta = clon.querySelector(".horario__etiqueta");

        radio.id = `dia-${valor}`;
        radio.value = valor;
        radio.disabled = fecha.getDay() === 0;
        etiqueta.htmlFor = radio.id;
        clon.querySelector(".horario__nombre-dia").textContent = NOMBRES_DIA[fecha.getDay()];
        clon.querySelector(".horario__numero").textContent = fecha.getDate();

        diasLista.append(clon);
    }
};

/**
 * Agrega las horas disponibles en las listas correspondientes a cada turno.
 */
const renderHoras = (horas) => {
    horas.forEach((h) => {
        const clon = plantillaHora.content.cloneNode(true);
        const radio = clon.querySelector(".horario__radio");
        const etiqueta = clon.querySelector(".horario__etiqueta");

        radio.id = `hora-${h.hora.replace(/\W/g, "")}`;
        radio.value = h.hora;
        radio.disabled = h.ocupada;
        etiqueta.htmlFor = radio.id;
        etiqueta.textContent = h.hora;

        (h.turno === "manana" ? horasManana : horasTarde).append(clon);
    });
};

/**
 * Restaura en la interfaz el día y la hora guardados en el almacenamiento local.
 *
 * Si una opción guardada ya no existe en el documento, elimina su valor del
 * objeto de horario.
 */
const marcarGuardados = () => {
    const radioDia = document.querySelector(`#dia-${horario.dia}`);
    const radioHora = document.querySelector(`#hora-${String(horario.hora).replace(/\W/g, "")}`);

    if (radioDia) radioDia.checked = true;
    else horario.dia = null;

    if (radioHora) radioHora.checked = true;
    else horario.hora = null;
};

/**
 * Carga los horarios desde el archivo JSON y actualiza la selección y el resumen.
 */
const cargarHoras = async () => {
    const respuesta = await fetch("../data/horarios.json");
    const horas = await respuesta.json();
    renderHoras(horas);
    marcarGuardados();
    renderResumen();
};

/**
 * Actualiza el horario seleccionado y lo guarda en el almacenamiento local.
 */
seccionHorario.addEventListener("change", (e) => {
    horario[e.target.name] = e.target.value;
    localStorage.setItem("horario", JSON.stringify(horario));
    renderResumen();
});

const botonContinuar = document.querySelector(".lateral__continuar");

/**
 * Comprueba si hay un día y una hora seleccionados antes de mostrar la
 * confirmación de la cita.
 */
botonContinuar.addEventListener("click", () => {
    const diaElegido = document.querySelector('input[name="dia"]:checked');
    const horaElegida = document.querySelector('input[name="hora"]:checked');

    if (!diaElegido || !horaElegida) {
        Swal.fire({
            icon: "warning",
            title: "Elige día y hora",
            text: "Selecciona un día y una hora para poder continuar.",
        });
    } else {
        Swal.fire({
            icon: "success",
            title: "¡Cita reservada!",
            text: `Te esperamos el ${nombreDia(horario.dia)} a las ${horario.hora}.`,
        });
    }
});

renderDias();
cargarHoras();