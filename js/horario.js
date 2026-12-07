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
 * Convierte una hora como "9:00 a.m." al formato de 24 horas "09:00".
 */
const aHora24 = (texto) => {
    const [, h, m, periodo] = texto.match(/(\d+):(\d+)\s*([ap])/i);
    let hora = Number(h) % 12;
    if (periodo.toLowerCase() === "p") hora += 12;
    return `${String(hora).padStart(2, "0")}:${m}`;
};

/**
 * Consulta qué horas ya tiene tomadas el barbero en el día elegido y las deshabilita.
 *
 * Si la hora que el cliente tenía marcada se ocupó, la desmarca.
 */
const marcarOcupadas = async () => {
    const radiosHora = document.querySelectorAll('input[name="hora"]');
    radiosHora.forEach((r) => (r.disabled = false));

    if (!horario.dia || !barbero) return;

    try {
        const respuesta = await fetch(
            `../api/horarios.php?barbero_id=${barbero.id}&fecha=${horario.dia}`
        );
        if (!respuesta.ok) throw new Error("No se pudo leer la API");
        const ocupadas = await respuesta.json();

        radiosHora.forEach((r) => {
            if (!ocupadas.includes(aHora24(r.value))) return;

            r.disabled = true;
            if (r.checked) {
                r.checked = false;
                horario.hora = null;
                localStorage.setItem("horario", JSON.stringify(horario));
                renderResumen();
            }
        });
    } catch (error) {
        // Si falla la consulta las horas quedan habilitadas; al reservar,
        // la base de datos rechaza cualquier choque de horario.
    }
};

/**
 * Carga los horarios desde el archivo JSON y actualiza la selección y el resumen.
 */
const cargarHoras = async () => {
    const respuesta = await fetch("../data/horarios.json");
    const horas = await respuesta.json();
    renderHoras(horas);
    marcarGuardados();
    await marcarOcupadas();
    renderResumen();
};

/**
 * Actualiza el horario seleccionado y lo guarda en el almacenamiento local.
 */
seccionHorario.addEventListener("change", (e) => {
    horario[e.target.name] = e.target.value;
    localStorage.setItem("horario", JSON.stringify(horario));
    renderResumen();
    if (e.target.name === "dia") marcarOcupadas();
});

const botonContinuar = document.querySelector(".lateral__continuar");

/**
 * Comprueba si hay un día y una hora seleccionados antes de mostrar la
 * confirmación de la cita.
 */
botonContinuar.addEventListener("click", async() => {
    const diaElegido = document.querySelector('input[name="dia"]:checked');
    const horaElegida = document.querySelector('input[name="hora"]:checked');

    if (!diaElegido || !horaElegida) {
        Swal.fire({
            icon: "warning",
            title: "Elige día y hora",
            text: "Selecciona un día y una hora para poder continuar.",
        });
        return;
    } 

    if (!servicio || !barbero) {
        Swal.fire({
            icon: "warning",
            title: "Faltan datos",
            text: "Elige primero un servicio y un barbero.",
        });
        return;
    }

    try {
        const sesion = await (await fetch("../api/usuario-actual.php")).json();

        if (!sesion.usuario) {
            const eleccion = await Swal.fire({
                icon: "info",
                title: "Necesitas una cuenta",
                text: "Para reservar tu cita, inicia sesión o regístrate.",
                showDenyButton: true,
                showCancelButton: true,
                confirmButtonText: "Iniciar sesión",
                denyButtonText: "Registrarme",
                cancelButtonText: "Cancelar",
            });

            if (eleccion.isConfirmed) {
                window.location.href = "login.html?volver=reservar-horario.html";
            } else if (eleccion.isDenied) {
                window.location.href = "formulario-registro.html?volver=reservar-horario.html";
            }
            return;
        }

        const respuesta = await fetch("../api/citas.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                servicio_id: servicio.id,
                barbero_id: barbero.id,
                fecha: horario.dia,
                hora: horario.hora,
            }),
        });
        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            Swal.fire({
                icon: "error",
                title: "No se pudo reservar",
                text: resultado.error,
            });
            if (respuesta.status === 409) marcarOcupadas();
            return;
        }

        await Swal.fire({
            icon: "success",
            title: "¡Cita reservada!",
            text: `Te esperamos el ${nombreDia(horario.dia)} a las ${horario.hora}.`,
            confirmButtonText: "Ir al inicio",
        });

        localStorage.removeItem("servicio");
        localStorage.removeItem("barbero");
        localStorage.removeItem("horario");
        window.location.href = "../index.html";
    } catch (error) {
        Swal.fire({
            icon: "error",
            title: "Sin conexión",
            text: "No se pudo conectar con el servidor. Intenta de nuevo.",
        });
    }
});

renderDias();
cargarHoras();