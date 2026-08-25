import {supabase} from "./supabase.js";
import {loadUserData} from "./database.js";

const authScreen = document.getElementById("auth-screen");
const authTitle = document.getElementById("auth-title");
const authSubtitle = document.getElementById("auth-subtitle");
const authForm = document.getElementById("auth-form");
const authEmail = document.getElementById("auth-email");
const authPassword = document.getElementById("auth-password");
const authConfirmField = document.getElementById("auth-confirm-field");
const authConfirm = document.getElementById("auth-confirm");
const authSubmit = document.getElementById("auth-submit");
const authSwitch = document.getElementById("auth-switch");
const authError = document.getElementById("auth-error");

let authMode = "login";

function showAuth() {
    authScreen.classList.remove("hidden");
}

function hideAuth() {
    authScreen.classList.add("hidden");
}

function showAuthError(message) {
    authError.textContent = message;
}

function clearAuthError() {
    authError.textContent = "";
}

function updateAuthMode() {
    clearAuthError();
    authForm.reset();
    if (authMode === "login") {
        authTitle.textContent = "Bienvenue 👋";
        authSubtitle.textContent = "VOS règles, VOS données.";
        authConfirmField.classList.add("hidden");
        authConfirm.required = false;
        authSubmit.textContent = "Se connecter";
        authSwitch.textContent = "Créer un compte";
        authPassword.autocomplete = "current-password";
    } else {
        authTitle.textContent = "Créer un compte";
        authSubtitle.textContent = "Commencez à suivre votre cycle.";
        authConfirmField.classList.remove("hidden");
        authConfirm.required = true;
        authSubmit.textContent = "Créer mon compte";
        authSwitch.textContent = "J'ai déjà un compte";
        authPassword.autocomplete = "new-password";
    }
}

authSwitch.addEventListener("click",() => {
    authMode = authMode === "login" ? "signup" : "login";updateAuthMode()
});

async function signUp() {
    const email = authEmail.value.trim();
    const password = authPassword.value;
    const confirmation = authConfirm.value;

    if (password !== confirmation) {
        showAuthError("Les mots de passe ne correspondent pas.");
        return;
    }

    authSubmit.disabled = true;
    authSubmit.textContent = "Création...";
    const {data,error} = await supabase.auth.signUp({email, password, options: {emailRedirectTo:window.location.origin}});
    authSubmit.disabled = false;
    authSubmit.textContent = "Créer mon compte";

    if (error) {
        showAuthError(error.message);
        return;
    }

    if (!data.session) {
        authError.textContent = "Compte créé ! Vérifiez votre adresse e-mail pour continuer.";
        return;
    }
    hideAuth();
}

async function signIn() {
    const email = authEmail.value.trim();
    const password = authPassword.value;
    authSubmit.disabled = true;
    authSubmit.textContent = "Connexion...";
    clearAuthError();
    const {data,error} = await supabase.auth.signInWithPassword({email,password});
    authSubmit.disabled = false;
    authSubmit.textContent = "Se connecter";

    if (error) {
        showAuthError(error.message);
        return;
    }

    if (data.session) {
        await loadUserData();
        window.renderCalendar();
        hideAuth();
    }
}

authForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        clearAuthError();

        if (authMode === "login") {
            await signIn();
        } else {
            await signUp();
        }
    }
);

async function checkSession() {
    const {data,error} = await supabase.auth.getSession();

    if (error) {
        showAuth();
        return;
    }

    if (data.session) {
        await loadUserData();
        window.renderCalendar();
        hideAuth();
    } else {
        showAuth();
    }
}

supabase.auth.onAuthStateChange(
    (event) => {
        if (event === "SIGNED_IN") {
            hideAuth();
        }

        if (event === "SIGNED_OUT") {
            showAuth();
        }
    }
);


updateAuthMode();
checkSession();