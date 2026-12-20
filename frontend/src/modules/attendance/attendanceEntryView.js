import {
    MOCK_ROSTERS,
    summarizeEntries,
    validateAttendanceSubmission,
} from "./attendanceEntryLogic.js";

const classSelect = document.getElementById("class-select");
const dateInput = document.getElementById("date-input");
const rosterBody = document.getElementById("roster-body");
const rosterMeta = document.getElementById("roster-meta");
const form = document.getElementById("attendance-form");
const messageEl = document.getElementById("form-message");
const markAllPresentBtn = document.getElementById("mark-all-present");
const markAllAbsentBtn = document.getElementById("mark-all-absent");

const countTotal = document.getElementById("count-total");
const countPresent = document.getElementById("count-present");
const countAbsent = document.getElementById("count-absent");
const countLate = document.getElementById("count-late");
const countExcused = document.getElementById("count-excused");

// Default date to today
dateInput.value = new Date().toISOString().slice(0, 10);

function setMessage(text, type = "") {
    messageEl.textContent = text;
    messageEl.className = type ? `message ${type}` : "message";
}

function collectEntries() {
    const rows = Array.from(rosterBody.querySelectorAll("tr"));
    return rows.map((row) => ({
        id: row.dataset.studentId,
        name: row.dataset.studentName,
        status: row.querySelector("select").value,
        note: row.querySelector('input[type="text"]').value,
    }));
}

function updateCounts() {
    const counts = summarizeEntries(collectEntries());
    countTotal.textContent = counts.total;
    countPresent.textContent = counts.present;
    countAbsent.textContent = counts.absent;
    countLate.textContent = counts.late;
    countExcused.textContent = counts.excused;
}

function renderRoster(classId) {
    const students = MOCK_ROSTERS[classId] ?? [];
    rosterMeta.textContent = `${students.length} students`;
    rosterBody.innerHTML = "";

    for (const student of students) {
        const tr = document.createElement("tr");
        tr.dataset.studentId = student.id;
        tr.dataset.studentName = student.name;
        tr.innerHTML = `
      <td data-label="Student ID">${student.id}</td>
      <td data-label="Student Name">${student.name}</td>
      <td data-label="Status">
        <select aria-label="Status for ${student.name}">
          <option value="present" selected>Present</option>
          <option value="absent">Absent</option>
          <option value="late">Late</option>
          <option value="excused">Excused</option>
        </select>
      </td>
      <td data-label="Note">
        <input type="text" placeholder="Optional note" aria-label="Note for ${student.name}" />
      </td>
    `;
        tr.querySelector("select").addEventListener("change", updateCounts);
        rosterBody.appendChild(tr);
    }

    updateCounts();
    setMessage("");
}

function setAllStatuses(status) {
    rosterBody.querySelectorAll("select").forEach((select) => {
        select.value = status;
    });
    updateCounts();
}

classSelect.addEventListener("change", () => renderRoster(classSelect.value));
markAllPresentBtn.addEventListener("click", () => setAllStatuses("present"));
markAllAbsentBtn.addEventListener("click", () => setAllStatuses("absent"));

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const result = validateAttendanceSubmission({
        classId: classSelect.value,
        date: dateInput.value,
        entries: collectEntries(),
    });

    if (!result.ok) {
        setMessage(result.error, "error");
        return;
    }

    const key = `hsms_demo_attendance_${result.record.classId}_${result.record.date}`;
    sessionStorage.setItem(key, JSON.stringify(result.record));
    setMessage(
        `Saved attendance for ${result.record.classId} on ${result.record.date} (${result.record.summary.present} present, ${result.record.summary.absent} absent).`,
        "success"
    );
});

renderRoster(classSelect.value);
