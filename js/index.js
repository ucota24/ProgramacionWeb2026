const btnMenu = document.querySelector(".menu__boton");
const nav = document.querySelector(".menu");

btnMenu.addEventListener("click", () => {
    nav.classList.toggle("abierto");
});

const seccionServicios = document.querySelector("#servicios");

/**
 * Solicita el servicio seleccionado y lo guarda antes de abrir su enlace.
 */
seccionServicios.addEventListener("click", async (e) => {
    const enlace = e.target.closest(".card__enlace");
    if (!enlace) return;

    e.preventDefault();

    try {
        const respuesta = await fetch(`api/servicios.php?id=${enlace.dataset.id}`);
        if (respuesta.ok) {
            const servicio = await respuesta.json();
            localStorage.setItem("servicio", JSON.stringify(servicio));
        }
    } catch (error) {
        console.error(error);
    }

    window.location.href = enlace.href;
});

const listaEquipo = document.querySelector(".equipo__lista");

/**
 * Guarda en el almacenamiento local los datos básicos del barbero seleccionado.
 */
listaEquipo.addEventListener("click", (e) => {
    const enlace = e.target.closest(".equipo__enlace");
    if (!enlace) return;

    const barbero = {
        id: enlace.dataset.id,
        nombre: enlace.querySelector(".equipo__nombre").textContent,
    };
    localStorage.setItem("barbero", JSON.stringify(barbero));
});

const plantillaEquipo = document.querySelector("#tpl-equipo");

/**
 * Sustituye el contenido de la lista por un elemento que muestra un mensaje de estado.
 */
const mostrarEstadoEquipo = (mensaje) => {
    const item = document.createElement("li");
    item.textContent = mensaje;
    listaEquipo.replaceChildren(item);
};

/**
 * Solicita los barberos desde la API y genera sus elementos en la sección del equipo.
 */
const cargarEquipo = async () => {
    mostrarEstadoEquipo("Cargando equipo...");

    try {
        const respuesta = await fetch("api/barberos.php");
        if (!respuesta.ok) throw new Error("No se pudo leer la API");
        const barberos = await respuesta.json();

        listaEquipo.replaceChildren();
        barberos.forEach((b) => {
            const clon = plantillaEquipo.content.cloneNode(true);
            clon.querySelector(".equipo__enlace").dataset.id = b.id;
            const foto = clon.querySelector(".equipo__foto");
            foto.src = `assets/img/${b.foto}`;
            foto.alt = `Foto de ${b.nombre}`;
            clon.querySelector(".equipo__nombre").textContent = b.nombre;
            clon.querySelector(".equipo__especialidad").textContent = b.especialidad;
            listaEquipo.append(clon);
        });
    } catch (error) {
        mostrarEstadoEquipo("No se pudo cargar el equipo. Intenta de nuevo más tarde.");
    }
};

const plantillaCard = document.querySelector("#tpl-card");

/**
 * Carga los servicios desde la API y muestra únicamente los marcados como destacados.
 */
const cargarDestacados = async () => {
    const estado = document.createElement("p");
    estado.textContent = "Cargando servicios...";
    seccionServicios.append(estado);

    try {
        const respuesta = await fetch("api/servicios.php");
        if (!respuesta.ok) throw new Error("No se pudo leer la API");
        const servicios = await respuesta.json();

        estado.remove();
        servicios
            .filter((s) => Number(s.destacado) === 1)
            .forEach((s) => {
                const clon = plantillaCard.content.cloneNode(true);
                clon.querySelector(".card__enlace").dataset.id = s.id;
                const imagen = clon.querySelector(".card__imagen");
                imagen.src = `assets/img/${s.imagen}`;
                imagen.alt = s.nombre;
                clon.querySelector(".card__titulo").textContent = s.nombre;
                seccionServicios.append(clon);
            });
    } catch (error) {
        estado.textContent = "No se pudieron cargar los servicios. Intenta de nuevo más tarde.";
    }
};

cargarEquipo();
cargarDestacados();


