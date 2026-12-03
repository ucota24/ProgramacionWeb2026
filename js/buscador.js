/**
 * Implementa el filtrado de los elementos visibles según el texto ingresado
 * en el campo de búsqueda.
 */
const buscador = document.querySelector(".reservar__buscador");

/**
 * Oculta o muestra los elementos de reserva según si contienen el texto buscado.
 */
buscador.addEventListener("input", (e) => {
    const texto = e.target.value.toLowerCase();

    document.querySelectorAll(".reservar__item").forEach((t) => {
        const coincide = t.textContent.toLowerCase().includes(texto);
        t.hidden = !coincide;
    });
});