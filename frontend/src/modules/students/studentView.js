import { el, labelledField } from "./domHelpers.js";
import { PERSONA, demoConditions, loadFilterOptions, searchStudents } from "./studentApi.js";
import { PAGE_SIZE, pageSummary, profileEntries, totalPages } from "./studentSearch.js";

const SEARCH_DEBOUNCE_MS = 300;
const NOT_AVAILABLE = "—";
const TABLE_COLUMNS = [
    { label: "Name", key: "fullName" },
    { label: "Student ID", key: "id" },
    { label: "Grade", key: "grade" },
    { label: "Class", key: "classId" },
    { label: "Section", key: "section" },
];

function optionList(values, allLabel) {
    return [
        el("option", { text: allLabel, attrs: { value: "" } }),
        ...values.map((value) => el("option", { text: value, attrs: { value } })),
    ];
}

function checkbox(id, labelText) {
    const input = el("input", { attrs: { id, type: "checkbox" } });
    return {
        input,
        row: el("div", { className: "demo-toggle" }, [
            input,
            el("label", { text: labelText, attrs: { for: id } }),
        ]),
    };
}

function buildUi(options) {
    const personaSelect = el("select", { attrs: { id: "demo-persona" } }, [
        el("option", { text: "Clerk", attrs: { value: PERSONA.CLERK } }),
        el("option", { text: "Teacher", attrs: { value: PERSONA.TEACHER } }),
    ]);
    const slow = checkbox("demo-slow", "Pretend the connection is slow (demo)");
    const failing = checkbox("demo-fail", "Pretend the server is down (demo)");
    return {
        searchInput: el("input", {
            attrs: { id: "student-search", type: "search", autocomplete: "off", placeholder: "Name or student ID" },
        }),
        gradeSelect: el("select", { attrs: { id: "grade-filter" } }, optionList(options.grades, "All grades")),
        classSelect: el("select", { attrs: { id: "class-filter" } }, optionList(options.classes, "All classes")),
        sectionSelect: el("select", { attrs: { id: "section-filter" } }, optionList(options.sections, "All sections")),
        resetButton: el("button", { className: "button-outline", text: "Reset filters", attrs: { type: "button" } }),
        personaSelect,
        slowInput: slow.input,
        failInput: failing.input,
        demoRows: [slow.row, failing.row],
        results: el("div", { attrs: { "aria-live": "polite", "aria-busy": "false" } }),
        pager: el("div", { className: "pager" }),
        profile: el("div"),
    };
}

function layoutPage(root, ui) {
    root.replaceChildren(
        el("h1", { text: "Students" }),
        el("p", {
            className: "demo-note",
            text: "Demo only: sample data. The real students and the fields you may see come from login (#4) and the student search API (#7).",
        }),
        el("section", { className: "controls-card", attrs: { "aria-label": "Search and filters" } }, [
            el("div", { className: "filters" }, [
                labelledField("View as (demo)", ui.personaSelect),
                labelledField("Search", ui.searchInput),
                labelledField("Grade", ui.gradeSelect),
                labelledField("Class", ui.classSelect),
                labelledField("Section", ui.sectionSelect),
                ui.resetButton,
            ]),
            el("div", { className: "demo-toggles" }, ui.demoRows),
        ]),
        ui.results,
        ui.pager,
        ui.profile,
    );
}

function messageBox(text, kind = "") {
    return el("p", {
        className: `message ${kind}`.trim(),
        text,
        attrs: kind === "error" ? { role: "alert" } : {},
    });
}

function showInResults({ ui }, nodes) {
    ui.results.setAttribute("aria-busy", "false");
    ui.results.replaceChildren(...nodes);
}

function closeProfile({ ui }) {
    ui.profile.replaceChildren();
}

function showProfile(ctx, student) {
    const details = profileEntries(student).flatMap(({ label, value }) => [
        el("dt", { text: label }),
        el("dd", { text: value }),
    ]);
    const heading = el("h2", { text: student.fullName, attrs: { tabindex: "-1" } });
    const closeButton = el("button", { className: "button-outline", text: "Close profile", attrs: { type: "button" } });
    closeButton.addEventListener("click", () => closeProfile(ctx));

    const panel = el("section", { className: "panel", attrs: { "aria-label": "Student profile" } }, [
        heading,
        el("dl", {}, details),
        closeButton,
    ]);
    ctx.ui.profile.replaceChildren(panel);
    heading.focus();
}

function tableRow(ctx, student) {
    const cells = TABLE_COLUMNS.map(({ label, key }) =>
        el("td", { text: String(student[key] ?? NOT_AVAILABLE), attrs: { "data-label": label } }),
    );
    const button = el("button", {
        className: "button-outline",
        text: "View profile",
        attrs: { type: "button", "aria-label": `View profile of ${student.fullName}` },
    });
    button.addEventListener("click", () => showProfile(ctx, student));
    return el("tr", {}, [...cells, el("td", { attrs: { "data-label": "Profile" } }, [button])]);
}

function studentTable(ctx, items) {
    const headings = [...TABLE_COLUMNS.map(({ label }) => label), "Profile"];
    const head = el("thead", {}, [
        el("tr", {}, headings.map((label) => el("th", { text: label, attrs: { scope: "col" } }))),
    ]);
    const body = el("tbody", {}, items.map((student) => tableRow(ctx, student)));
    return el("table", { className: "student-table" }, [head, body]);
}

function renderPager(ctx) {
    const { state, ui } = ctx;
    const maxPage = totalPages(state.total);
    const previous = el("button", { className: "button-outline", text: "Previous", attrs: { type: "button" } });
    const next = el("button", { className: "button-outline", text: "Next", attrs: { type: "button" } });
    previous.disabled = state.page <= 1;
    next.disabled = state.page >= maxPage;
    previous.addEventListener("click", () => goToPage(ctx, state.page - 1));
    next.addEventListener("click", () => goToPage(ctx, state.page + 1));
    const pageText = el("span", { text: `Page ${state.page} of ${maxPage}` });
    ui.pager.replaceChildren(previous, pageText, next);
}

function renderResults(ctx, items) {
    const { state } = ctx;
    if (state.total === 0) {
        renderEmpty(ctx);
        return;
    }
    const header = el("div", { className: "table-card-header" }, [
        el("h2", { text: "Student directory" }),
        el("p", { className: "summary", text: pageSummary({ page: state.page, total: state.total }) }),
    ]);
    const card = el("section", { className: "table-card" }, [
        header,
        el("div", { className: "table-wrap" }, [studentTable(ctx, items)]),
    ]);
    showInResults(ctx, [card]);
    renderPager(ctx);
}

function renderLoading(ctx) {
    ctx.ui.results.setAttribute("aria-busy", "true");
    ctx.ui.results.replaceChildren(messageBox("Loading students…"));
    ctx.ui.pager.replaceChildren();
}

function renderEmpty(ctx) {
    showInResults(ctx, [messageBox("No students match your search. Try a different name or clear the filters.")]);
    ctx.ui.pager.replaceChildren();
}

function renderError(ctx) {
    const retryButton = el("button", { className: "button-outline", text: "Try again", attrs: { type: "button" } });
    retryButton.addEventListener("click", () => runSearch(ctx));
    showInResults(ctx, [messageBox("We could not load students right now. Please try again.", "error"), retryButton]);
    ctx.ui.pager.replaceChildren();
}

async function runSearch(ctx) {
    const { state } = ctx;
    const thisRequest = ++state.requestId;
    closeProfile(ctx);
    renderLoading(ctx);
    try {
        const requestedPage = Math.max(1, state.page);
        const result = await searchStudents({
            query: state.query,
            grade: state.grade,
            classId: state.classId,
            section: state.section,
            page: requestedPage,
            pageSize: PAGE_SIZE,
        });
        if (thisRequest !== state.requestId) return;
        state.total = result.total;
        const clampedPage = Math.min(requestedPage, totalPages(result.total));
        if (clampedPage !== requestedPage) {
            state.page = clampedPage;
            await runSearch(ctx);
            return;
        }
        state.page = clampedPage;
        renderResults(ctx, result.items);
    } catch {
        if (thisRequest === state.requestId) renderError(ctx);
    }
}

function goToPage(ctx, page) {
    ctx.state.page = Math.max(1, page);
    runSearch(ctx);
}

function changeFilter(ctx, key, value) {
    ctx.state[key] = value;
    ctx.state.page = 1;
    runSearch(ctx);
}

function wireSearchAndFilters(ctx) {
    const { ui } = ctx;
    ui.searchInput.addEventListener("input", () => {
        clearTimeout(ctx.debounceTimer);
        ctx.debounceTimer = setTimeout(() => changeFilter(ctx, "query", ui.searchInput.value), SEARCH_DEBOUNCE_MS);
    });
    ui.gradeSelect.addEventListener("change", () => changeFilter(ctx, "grade", ui.gradeSelect.value));
    ui.classSelect.addEventListener("change", () => changeFilter(ctx, "classId", ui.classSelect.value));
    ui.sectionSelect.addEventListener("change", () => changeFilter(ctx, "section", ui.sectionSelect.value));
}

function resetFilters(ctx) {
    clearTimeout(ctx.debounceTimer);
    ctx.debounceTimer = undefined;
    const { state, ui } = ctx;
    Object.assign(state, { query: "", grade: "", classId: "", section: "", page: 1 });
    for (const control of [ui.searchInput, ui.gradeSelect, ui.classSelect, ui.sectionSelect]) control.value = "";
    runSearch(ctx);
}

function wireDemoControls(ctx) {
    const { ui, state } = ctx;
    ui.personaSelect.addEventListener("change", () => {
        demoConditions.persona = ui.personaSelect.value;
        state.page = 1;
        runSearch(ctx);
    });
    ui.slowInput.addEventListener("change", () => (demoConditions.slowConnection = ui.slowInput.checked));
    ui.failInput.addEventListener("change", () => {
        demoConditions.failing = ui.failInput.checked;
        state.page = 1;
        runSearch(ctx);
    });
}

export async function mountStudentSearchPage(root) {
    const options = await loadFilterOptions();
    const ctx = {
        ui: buildUi(options),
        state: { query: "", grade: "", classId: "", section: "", page: 1, total: 0, requestId: 0 },
        debounceTimer: undefined,
    };

    layoutPage(root, ctx.ui);
    wireSearchAndFilters(ctx);
    ctx.ui.resetButton.addEventListener("click", () => resetFilters(ctx));
    wireDemoControls(ctx);
    await runSearch(ctx);
}
