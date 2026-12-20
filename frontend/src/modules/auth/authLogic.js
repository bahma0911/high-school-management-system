export const ROLE_REDIRECTS = {
    clerk: "./student-search.html",
    teacher: "./attendance.html",
    admin: "./student-search.html",
};

export function validateLogin({ role, identifier, password }) {
    const cleanId = String(identifier ?? "").trim();
    const cleanPassword = String(password ?? "");

    if (!ROLE_REDIRECTS[role]) {
        return { ok: false, error: "Please select a valid role." };
    }
    if (!cleanId) {
        return { ok: false, error: "Email or User ID is required." };
    }
    if (cleanPassword.length < 6) {
        return { ok: false, error: "Password must be at least 6 characters." };
    }

    return {
        ok: true,
        session: {
            role,
            identifier: cleanId,
            redirectTo: ROLE_REDIRECTS[role],
        },
    };
}
