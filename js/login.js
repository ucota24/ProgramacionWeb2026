const form = document.querySelector("#form-login");
const error = document.querySelector("#login-error");

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    error.textContent = "";

    const datos = Object.fromEntries(new FormData(form));

    if (!/^\S+@\S+\.\S+$/.test(datos.email) || datos.password === "") {
        error.textContent = "Escribe un correo válido y tu contraseña";
        return;
    }

    try {
        const respuesta = await fetch("../api/login.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(datos),
        });
        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            error.textContent = resultado.error;
            return;
        }

        window.location.href = "admin.html";
    } catch (err) {
        error.textContent = "No se pudo conectar con el servidor. Intenta de nuevo.";
    }
});