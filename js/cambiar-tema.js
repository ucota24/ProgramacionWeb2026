/**
 * Recupera y permite cambiar el tema visual de la página mediante una clase
 * aplicada al elemento body.
 */

const btnTema = document.querySelector(".menu__tema");

/**
 * Aplica el tema oscuro al cargar la página si fue guardado anteriormente.
 */
if (localStorage.getItem("tema") === "oscuro") {
    document.body.classList.add("oscuro");
}

if (btnTema){
    /**
     * Cambia entre los temas claro y oscuro y guarda la selección.
     */
btnTema.addEventListener("click", () => {
    document.body.classList.toggle("oscuro");

    localStorage.setItem("tema", document.body.classList.contains("oscuro") ? "oscuro" : "claro");
    });
}
