import test from "node:test";
import assert from "node:assert/strict";
import {
    summarizeEntries,
    validateAttendanceSubmission,
} from "../src/modules/attendance/attendanceEntryLogic.js";

test("summarizeEntries counts each status accurately", () => {
    const result = summarizeEntries([
        { id: "STU/0901", status: "present" },
        { id: "STU/0902", status: "absent" },
        { id: "STU/0903", status: "late" },
        { id: "STU/0904", status: "excused" },
    ]);
    assert.deepEqual(result, {
        total: 4,
        present: 1,
        absent: 1,
        late: 1,
        excused: 1,
    });
});

test("rejects an invalid classId", () => {
    const result = validateAttendanceSubmission({
        classId: "G99-Z",
        date: "2026-12-20",
        entries: [{ id: "STU/0901", name: "Abebe Kebede", status: "present" }],
    });
    assert.equal(result.ok, false);
    assert.equal(result.error, "Please select a valid grade and section.");
});

test("rejects a missing date", () => {
    const result = validateAttendanceSubmission({
        classId: "G9-A",
        date: "",
        entries: [{ id: "STU/0901", name: "Abebe Kebede", status: "present" }],
    });
    assert.equal(result.ok, false);
    assert.equal(result.error, "Please select a date.");
});

test("rejects an empty entries array", () => {
    const result = validateAttendanceSubmission({
        classId: "G9-A",
        date: "2026-12-20",
        entries: [],
    });
    assert.equal(result.ok, false);
    assert.equal(result.error, "No student attendance records to save.");
});

test("rejects an invalid attendance status", () => {
    const result = validateAttendanceSubmission({
        classId: "G9-A",
        date: "2026-12-20",
        entries: [{ id: "STU/0901", name: "Abebe Kebede", status: "unknown" }],
    });
    assert.equal(result.ok, false);
    assert.equal(result.error, "Invalid attendance status for STU/0901.");
});

test("accepts valid submission and trims optional notes", () => {
    const result = validateAttendanceSubmission({
        classId: "G10-B",
        date: "2026-12-20",
        entries: [
            { id: "STU/1001", name: "Samuel Bekele", status: "absent", note: "  Sick leave  " },
            { id: "STU/1002", name: "Meron Tadesse", status: "present", note: "   " },
        ],
    });
    assert.equal(result.ok, true);
    assert.equal(result.record.entries[0].note, "Sick leave");
    assert.equal(result.record.entries[1].note, "");
    assert.deepEqual(result.record.summary, {
        total: 2,
        present: 1,
        absent: 1,
        late: 0,
        excused: 0,
    });
});
