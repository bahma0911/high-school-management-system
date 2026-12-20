export const VALID_STATUSES = ["present", "absent", "late", "excused"];

export const MOCK_ROSTERS = {
    "G9-A": [
        { id: "STU/0901", name: "Abebe Kebede" },
        { id: "STU/0902", name: "Tigist Alemu" },
        { id: "STU/0903", name: "Dawit Tesfaye" },
        { id: "STU/0904", name: "Hanna Girma" },
    ],
    "G10-B": [
        { id: "STU/1001", name: "Samuel Bekele" },
        { id: "STU/1002", name: "Meron Tadesse" },
        { id: "STU/1003", name: "Yonas Mekonnen" },
        { id: "STU/1004", name: "Bethelhem Assefa" },
    ],
};

export function summarizeEntries(entries = []) {
    const counts = {
        total: entries.length,
        present: 0,
        absent: 0,
        late: 0,
        excused: 0,
    };

    for (const entry of entries) {
        if (VALID_STATUSES.includes(entry.status)) {
            counts[entry.status] += 1;
        }
    }
    return counts;
}

export function validateAttendanceSubmission({ classId, date, entries }) {
    if (!classId || !MOCK_ROSTERS[classId]) {
        return { ok: false, error: "Please select a valid grade and section." };
    }
    if (!date) {
        return { ok: false, error: "Please select a date." };
    }
    if (!Array.isArray(entries) || entries.length === 0) {
        return { ok: false, error: "No student attendance records to save." };
    }
    for (const entry of entries) {
        if (!VALID_STATUSES.includes(entry.status)) {
            return {
                ok: false,
                error: `Invalid attendance status for ${entry.id}.`,
            };
        }
    }

    return {
        ok: true,
        record: {
            classId,
            date,
            entries: entries.map((e) => ({
                id: e.id,
                name: e.name,
                status: e.status,
                note: String(e.note ?? "").trim(),
            })),
            summary: summarizeEntries(entries),
        },
    };
}
