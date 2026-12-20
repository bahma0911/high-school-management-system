import test from "node:test";
import assert from "node:assert/strict";
import { validateLogin, ROLE_REDIRECTS } from "../src/modules/auth/authLogic.js";

test("rejects an invalid role", () => {
    const result = validateLogin({
        role: "guest",
        identifier: "user@hsms.edu.et",
        password: "password123",
    });
    assert.equal(result.ok, false);
    assert.equal(result.error, "Please select a valid role.");
});

test("rejects an empty or whitespace-only identifier", () => {
    const result = validateLogin({
        role: "clerk",
        identifier: "   ",
        password: "password123",
    });
    assert.equal(result.ok, false);
    assert.equal(result.error, "Email or User ID is required.");
});

test("rejects a password shorter than 6 characters", () => {
    const result = validateLogin({
        role: "teacher",
        identifier: "TCH/102",
        password: "12345",
    });
    assert.equal(result.ok, false);
    assert.equal(result.error, "Password must be at least 6 characters.");
});

test("accepts valid clerk login and redirects to student search", () => {
    const result = validateLogin({
        role: "clerk",
        identifier: "  clerk@hsms.edu.et  ",
        password: "secret",
    });
    assert.equal(result.ok, true);
    assert.deepEqual(result.session, {
        role: "clerk",
        identifier: "clerk@hsms.edu.et",
        redirectTo: ROLE_REDIRECTS.clerk,
    });
});

test("accepts valid teacher login and redirects to attendance", () => {
    const result = validateLogin({
        role: "teacher",
        identifier: "TCH/102",
        password: "password123",
    });
    assert.equal(result.ok, true);
    assert.equal(result.session.redirectTo, "./attendance.html");
});

test("accepts valid admin login and redirects to student search", () => {
    const result = validateLogin({
        role: "admin",
        identifier: "admin@hsms.edu.et",
        password: "password123",
    });
    assert.equal(result.ok, true);
    assert.equal(result.session.redirectTo, "./student-search.html");
});
