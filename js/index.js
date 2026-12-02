const btnMenu = document.querySelector(".menu__boton");
const nav = document.querySelector(".menu");

btnMenu.addEventListener("click", () => {
    nav.classList.toggle("abierto");
});

const seccionServicios = document.querySelector("#servicios");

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

listaEquipo.addEventListener("click", (e) => {
    const enlace = e.target.closest(".equipo__enlace");
    if (!enlace) return;

    const barbero = {
        id: enlace.dataset.id,
        nombre: enlace.querySelector(".equipo__nombre").textContent,
    };
    localStorage.setItem("barbero", JSON.stringify(barbero));
});


