import { validateLogin } from "./authLogic.js";

const form = document.getElementById("login-form");
const roleEl = document.getElementById("role");
const identifierEl = document.getElementById("identifier");
const passwordEl = document.getElementById("password");
const messageEl = document.getElementById("form-message");
const submitBtn = document.getElementById("submit-btn");
const forgotLink = document.getElementById("forgot-password-link");

function setMessage(text, type = "") {
    messageEl.textContent = text;
    messageEl.className = type ? `message ${type}` : "message";
}

forgotLink?.addEventListener("click", (event) => {
    event.preventDefault();
    setMessage(
        "Password reset is not wired up in demo mode. Please contact your school admin.",
        "error"
    );
});

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const result = validateLogin({
        role: roleEl.value,
        identifier: identifierEl.value,
        password: passwordEl.value,
    });

    if (!result.ok) {
        setMessage(result.error, "error");
        return;
    }

    submitBtn.disabled = true;
    setMessage(`Signed in as ${result.session.role}. Redirecting...`, "success");

    // Demo session until backend auth PR is merged
    sessionStorage.setItem("hsms_demo_session", JSON.stringify(result.session));

    window.setTimeout(() => {
        window.location.href = result.session.redirectTo;
    }, 500);
});
