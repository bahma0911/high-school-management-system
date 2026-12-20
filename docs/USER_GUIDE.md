# High School Management System (HSMS) — User Guide

Welcome to the Sprint 1 User Guide for the High School Management System (HSMS) frontend. This guide walks through how to run the application locally and use each of the implemented workflows.

> **Demo Mode Note:** During Sprint 1, the frontend uses mock data and `sessionStorage` so all screens can be previewed and tested while backend API PRs are finalized and merged. No live database changes occur in demo mode.

---

## 1. Getting Started (Running Locally)

1. Open the repository folder in **Visual Studio Code**.
2. Install or enable the **Live Server** extension.
3. Open any page inside `frontend/public/` (for example, `login.html`), right-click, and select **Open with Live Server**.
4. To run the automated unit tests, open a terminal at the repo root and run:
   `cd frontend; node --test; cd ..`

---

## 2. Role-Based Login (`login.html` — Issue #45)

Use the login screen to sign in according to your role:

* **Roles available:**
  * **Clerk / Registrar** — Redirects to Student Search (`student-search.html`)
  * **Teacher** — Redirects to Attendance (`attendance.html`)
  * **Administrator** — Redirects to Student Search (`student-search.html`)
* **Steps to sign in:**
  1. Select your **Role** from the dropdown.
  2. Enter a valid **Email or User ID** (e.g., `clerk@hsms.edu.et` or `TCH/102`).
  3. Enter a **Password** (at least 6 characters in demo mode).
  4. Click **Sign in**.
* **Validation & Forgot Password:**
  * Empty identifiers or passwords shorter than 6 characters display an inline error message.
  * Clicking **Forgot password?** displays a demo notice directing users to contact their school administrator until backend password reset is enabled.

---

## 3. Student Search (`student-search.html` — Issue #47)

Available to **Clerks / Registrars** and **Administrators** for quickly locating student records.

1. Open `frontend/public/student-search.html`.
2. Type a student's name, ID, or filter criteria into the search bar.
3. Review the matching student records displayed in the results card.

---

## 4. Teacher Attendance Entry (`attendance-entry.html` — Issue #48)

Used by **Teachers** to record daily attendance for a class section.

1. Open `frontend/public/attendance-entry.html`.
2. Select a **Grade & Section** (`Grade 9 — Section A` or `Grade 10 — Section B`).
3. Confirm or update the **Date** (defaults to today).
4. Mark attendance:
   * Use **All Present** or **All Absent** to bulk-fill the roster quickly.
   * Adjust individual student statuses (`Present`, `Absent`, `Late`, `Excused`) and add an optional note if needed.
5. Watch the live summary cards (**Total**, **Present**, **Absent**, **Late**, **Excused**) update automatically.
6. Click **Save Attendance**.
   * A green confirmation message appears and the record is saved to `sessionStorage` under `hsms_demo_attendance_<classId>_<date>`.

---

## 5. Attendance Summary (`attendance.html` — Issue #49)

Used to view aggregated attendance counts and summaries.

1. Open `frontend/public/attendance.html` (or click **View summary (#49)** from the Attendance Entry header).
2. Review the summarized attendance figures across students and dates.

---

## 6. Troubleshooting

* **`Cannot GET /frontend/public/<page>.html`:** If you are viewing a feature branch before all PRs are merged into `main`, only the HTML file belonging to that branch exists in `frontend/public/`. Switch branches locally to preview other pages, or pull `main` once all PRs are merged.
* **Resetting demo data:** Close the browser tab or clear `sessionStorage` in browser DevTools (**Application → Session Storage**) to wipe temporary login sessions and saved attendance entries.
