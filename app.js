
"use strict";

// ==========================================
// LEZA PRODUCCIONES
// VERIFICADOR DE ORIGINALIDAD
// ==========================================

const API_URL =
    "https://leza-socios-api.lezafest.workers.dev/api/personas/";

// La autenticación existe únicamente en memoria.
// No se utiliza localStorage ni sessionStorage.

let ownerAuthenticated = false;


// ==========================================
// ELEMENTOS HTML
// ==========================================

const loginScreen = document.getElementById("loginScreen");
const verifierScreen = document.getElementById("verifierScreen");

const loginForm = document.getElementById("loginForm");
const verifyForm = document.getElementById("verifyForm");

const accessCode = document.getElementById("accessCode");
const memberCode = document.getElementById("memberCode");

const loginButton = document.getElementById("loginButton");
const verifyButton = document.getElementById("verifyButton");

const loginMessage = document.getElementById("loginMessage");
const verifyMessage = document.getElementById("verifyMessage");

const logoutButton = document.getElementById("logoutButton");

const resultSection = document.getElementById("resultSection");
const invalidSection = document.getElementById("invalidSection");

const memberPhoto = document.getElementById("memberPhoto");
const memberName = document.getElementById("memberName");
const memberCodeResult = document.getElementById("memberCodeResult");
const memberFunction = document.getElementById("memberFunction");
const memberDate = document.getElementById("memberDate");

const togglePassword = document.getElementById("togglePassword");


// ==========================================
// CONSULTAR API
// ==========================================

async function consultarPersona(codigo) {

    const url = API_URL + encodeURIComponent(codigo);

    const response = await fetch(url, {
        method: "GET",
        headers: {
            "Accept": "application/json"
        },
        cache: "no-store"
    });

    // Código inexistente.
    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        throw new Error(
            "La API respondió con el estado HTTP " + response.status
        );
    }

    const data = await response.json();

    // La respuesta real contiene los datos dentro de persona.
    if (!data || !data.persona || typeof data.persona !== "object") {
        return null;
    }

    return data.persona;
}


// ==========================================
// MENSAJES
// ==========================================

function mostrarMensaje(elemento, mensaje, tipo = "error") {

    elemento.textContent = mensaje;
    elemento.className = "message " + tipo;

}


function limpiarMensaje(elemento) {

    elemento.textContent = "";
    elemento.className = "message";

}


// ==========================================
// CARGA DE BOTONES
// ==========================================

function establecerCarga(boton, cargando, textoOriginal) {

    boton.disabled = cargando;

    const texto = boton.querySelector("span:first-child");

    if (texto) {
        texto.textContent = cargando
            ? "CONSULTANDO..."
            : textoOriginal;
    }

}


// ==========================================
// MOSTRAR U OCULTAR CÓDIGO
// ==========================================

togglePassword.addEventListener("click", () => {

    const visible = accessCode.type === "text";

    accessCode.type = visible ? "password" : "text";

    togglePassword.textContent = visible ? "◉" : "◎";

});


// ==========================================
// ACCESO A LA APLICACIÓN
// ==========================================

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    limpiarMensaje(loginMessage);

    const codigo = accessCode.value.trim();

    if (!codigo) {
        mostrarMensaje(
            loginMessage,
            "Introducí tu código de acceso."
        );
        return;
    }

    establecerCarga(
        loginButton,
        true,
        "INGRESAR AL SISTEMA"
    );

    try {

        const persona = await consultarPersona(codigo);

        // ÚNICAS CONDICIONES DE ACCESO:
        // tipo = equipo
        // funcion = dueño

        if (
            persona &&
            persona.tipo === "equipo" &&
            persona.funcion === "dueño"
        ) {

            ownerAuthenticated = true;

            accessCode.value = "";

            loginScreen.classList.add("hidden");
            verifierScreen.classList.remove("hidden");

            memberCode.focus();

        } else {

            ownerAuthenticated = false;

            mostrarMensaje(
                loginMessage,
                "Código incorrecto o sin autorización."
            );

        }

    } catch (error) {

        console.error("Error de acceso:", error);

        mostrarMensaje(
            loginMessage,
            "No se pudo conectar con el servidor. Intentá nuevamente."
        );

    } finally {

        establecerCarga(
            loginButton,
            false,
            "INGRESAR AL SISTEMA"
        );

    }

});


// ==========================================
// LIMPIAR RESULTADOS
// ==========================================

function limpiarResultados() {

    resultSection.classList.add("hidden");
    invalidSection.classList.add("hidden");

    memberPhoto.removeAttribute("src");

    memberName.textContent = "-";
    memberCodeResult.textContent = "-";
    memberFunction.textContent = "-";
    memberDate.textContent = "-";

}


// ==========================================
// MOSTRAR INFORMACIÓN DEL INTEGRANTE
// ==========================================

function mostrarIntegrante(persona) {

    limpiarResultados();

    // Información procedente de la API.

    memberName.textContent = persona.nombre || "Sin información";

    memberCodeResult.textContent =
        persona.codigo != null ? String(persona.codigo) : "-";

    memberFunction.textContent =
        persona.funcion || "Sin información";

    memberDate.textContent =
        persona.fecha_registro || "Sin información";

    // La fotografía de la API viene en formato Data URL Base64.
    // Solo se permiten imágenes embebidas.

    const foto = persona.foto;

    if (
        typeof foto === "string" &&
        /^data:image\/(?:jpeg|jpg|png|webp);base64,/i.test(foto)
    ) {

        memberPhoto.src = foto;
        memberPhoto.alt = "Fotografía de " + (persona.nombre || "integrante");

    } else {

        memberPhoto.alt = "Fotografía no disponible";

    }

    memberPhoto.onerror = () => {
        memberPhoto.removeAttribute("src");
        memberPhoto.alt = "Fotografía no disponible";
    };

    resultSection.classList.remove("hidden");

}


// ==========================================
// VERIFICAR INTEGRANTE
// ==========================================

verifyForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    // Comprobar que exista una sesión en memoria.

    if (!ownerAuthenticated) {

        cerrarSesion();

        return;

    }

    limpiarMensaje(verifyMessage);
    limpiarResultados();

    const codigo = memberCode.value.trim();

    if (!codigo) {

        mostrarMensaje(
            verifyMessage,
            "Introducí el código del integrante."
        );

        return;

    }

    establecerCarga(
        verifyButton,
        true,
        "VERIFICAR ORIGINALIDAD"
    );

    try {

        const persona = await consultarPersona(codigo);

        // ÚNICA CONDICIÓN DE ORIGINALIDAD:
        // tipo = equipo

        if (
            persona &&
            persona.tipo === "equipo"
        ) {

            mostrarIntegrante(persona);

            mostrarMensaje(
                verifyMessage,
                "Integrante encontrado correctamente.",
                "success"
            );

        } else {

            invalidSection.classList.remove("hidden");

        }

    } catch (error) {

        console.error("Error de verificación:", error);

        mostrarMensaje(
            verifyMessage,
            "No se pudo consultar la API. Revisá tu conexión e intentá nuevamente."
        );

    } finally {

        establecerCarga(
            verifyButton,
            false,
            "VERIFICAR ORIGINALIDAD"
        );

    }

});


// ==========================================
// CERRAR SESIÓN
// ==========================================

function cerrarSesion() {

    ownerAuthenticated = false;

    accessCode.value = "";
    memberCode.value = "";

    limpiarResultados();

    limpiarMensaje(loginMessage);
    limpiarMensaje(verifyMessage);

    verifierScreen.classList.add("hidden");
    loginScreen.classList.remove("hidden");

    accessCode.focus();

}


logoutButton.addEventListener("click", cerrarSesion);


// ==========================================
// INICIALIZACIÓN
// ==========================================

// Cada nueva carga comienza sin autenticación.

ownerAuthenticated = false;

loginScreen.classList.remove("hidden");
verifierScreen.classList.add("hidden");

limpiarResultados();

console.log("LEZA VERIFICADOR inicializado.");
