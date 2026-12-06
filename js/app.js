
const $ = selector => document.querySelector(selector);

let currentIndex = 0;
let remaining = 0;
let timerInterval = null;
let paused = false;
let completed = [];

let editingExerciseId = null;
let editingRoutineId = null;

let selectedRoutineId =
    localStorage.getItem("mobility-selected-routine") || "routine-default";

let sessionExercises = [];
let activeSessionRoutine = null;


// ==========================================
// SCREEN NAVIGATION
// ==========================================

function showScreen(name) {
    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.toggle("active", screen.id === name);
    });

    document.querySelectorAll(".nav-button").forEach(button => {
        button.classList.toggle("active", button.dataset.screen === name);
    });
}


// ==========================================
// EXERCISE LIBRARY
// ==========================================

function createExerciseCard(exercise, index, editable = false) {
    const card = document.createElement("div");
    card.className = "exercise-card";

    const heading = document.createElement("h3");
    heading.textContent = `${index + 1}. ${exercise.name}`;

    const description = document.createElement("p");
    description.textContent = exercise.description || "";

    const category = document.createElement("p");
    category.textContent = exercise.category || "Uncategorized";

    const target = document.createElement("p");
    target.textContent = exercise.type === "reps"
        ? exercise.reps
        : `${exercise.duration} seconds`;

    const details = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = "Exercise instructions";
    details.append(summary);

    const sections = [
        ["Starting Position", exercise.setup],
        ["Movement", exercise.movement],
        ["What to Focus On", exercise.focus],
        ["Common Mistakes", exercise.avoid]
    ];

    sections.forEach(([title, content]) => {
        const sectionHeading = document.createElement("h4");
        sectionHeading.textContent = title;

        const paragraph = document.createElement("p");
        paragraph.textContent = content || "No details provided.";

        details.append(sectionHeading, paragraph);
    });

    card.append(heading, description, category, target, details);

    if (editable) {
        const actions = document.createElement("div");
        actions.className = "exercise-actions";

        const editButton = document.createElement("button");
        editButton.className = "secondary-button";
        editButton.textContent = "Edit";
        editButton.dataset.action = "edit";
        editButton.dataset.id = exercise.id;

        const deleteButton = document.createElement("button");
        deleteButton.className = "danger-button";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = exercise.id;

        actions.append(editButton, deleteButton);
        card.append(actions);
    }

    return card;
}


function renderExercises() {
    $("#library-list").replaceChildren(
        ...exercises.map((exercise, index) =>
            createExerciseCard(exercise, index, true)
        )
    );
}


function openExerciseForm(exercise = null) {
    const form = $("#exercise-form");

    form.reset();

    editingExerciseId = exercise ? exercise.id : null;

    $("#form-title").textContent = exercise
        ? "Edit Exercise"
        : "Add Exercise";

    $("#exercise-name").value = exercise?.name || "";
    $("#exercise-description").value = exercise?.description || "";
    $("#exercise-category").value = exercise?.category || "Full Body";
    $("#exercise-type").value = exercise?.type || "timed";
    $("#exercise-duration").value = exercise?.duration || 60;
    $("#exercise-reps").value = exercise?.reps || "";
    $("#exercise-instructions").value = exercise?.instructions || "";
    $("#exercise-setup").value = exercise?.setup || "";
    $("#exercise-movement").value = exercise?.movement || "";
    $("#exercise-focus").value = exercise?.focus || "";
    $("#exercise-avoid").value = exercise?.avoid || "";

    updateRepsRequirement();

    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth" });
}


function closeExerciseForm() {
    $("#exercise-form").hidden = true;
    $("#exercise-form").reset();
    editingExerciseId = null;
}


function updateRepsRequirement() {
    $("#exercise-reps").required =
        $("#exercise-type").value === "reps";
}


function saveExercise(event) {
    event.preventDefault();

    const exercise = {
        id: editingExerciseId || `exercise-${Date.now()}`,
        name: $("#exercise-name").value.trim(),
        description: $("#exercise-description").value.trim(),
        category: $("#exercise-category").value,
        type: $("#exercise-type").value,
        duration: Number($("#exercise-duration").value),
        instructions: $("#exercise-instructions").value.trim(),
        setup: $("#exercise-setup").value.trim(),
        movement: $("#exercise-movement").value.trim(),
        focus: $("#exercise-focus").value.trim(),
        avoid: $("#exercise-avoid").value.trim()
    };

    if (exercise.type === "reps") {
        exercise.reps = $("#exercise-reps").value.trim();
    }

    if (editingExerciseId) {
        const index = exercises.findIndex(
            item => item.id === editingExerciseId
        );

        if (index !== -1) {
            exercises[index] = exercise;
        }
    } else {
        exercises.push(exercise);
    }

    saveExercises(exercises);

    renderExercises();
    renderRoutines();
    renderTodayRoutine();
    updateProgress();

    closeExerciseForm();
}


// ==========================================
// ROUTINE MANAGEMENT
// ==========================================

function getRoutineExercises(routine) {
    if (!routine) return [];

    return routine.exerciseIds
        .map(id => exercises.find(exercise => exercise.id === id))
        .filter(Boolean);
}


function openRoutineForm(routine = null) {
    const form = $("#routine-form");

    form.reset();

    editingRoutineId = routine ? routine.id : null;

    $("#routine-form-title").textContent = routine
        ? "Edit Routine"
        : "Create Routine";

    $("#routine-name").value = routine?.name || "";
    $("#routine-description").value = routine?.description || "";

    renderRoutineExerciseOptions(routine?.exerciseIds || []);

    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth" });
}


function closeRoutineForm() {
    $("#routine-form").hidden = true;
    $("#routine-form").reset();
    editingRoutineId = null;
}


function renderRoutineExerciseOptions(selectedIds = []) {
    const container = $("#routine-exercise-options");
    container.replaceChildren();

    exercises.forEach(exercise => {
        const label = document.createElement("label");
        label.className = "routine-exercise-option";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.value = exercise.id;
        checkbox.checked = selectedIds.includes(exercise.id);

        const name = document.createElement("span");
        name.textContent = exercise.name;

        label.append(checkbox, name);
        container.append(label);
    });
}


function saveRoutine(event) {
    event.preventDefault();

    const selectedIds = [
        ...$("#routine-exercise-options").querySelectorAll(
            'input[type="checkbox"]:checked'
        )
    ].map(input => input.value);

    const routine = {
        id: editingRoutineId || `routine-${Date.now()}`,
        name: $("#routine-name").value.trim(),
        description: $("#routine-description").value.trim(),
        exerciseIds: selectedIds
    };

    if (editingRoutineId) {
        const index = routines.findIndex(
            item => item.id === editingRoutineId
        );

        if (index !== -1) {
            routines[index] = routine;
        }
    } else {
        routines.push(routine);
    }

    saveRoutines(routines);
    renderRoutines();
    renderTodayRoutine();
    closeRoutineForm();
}


function renderRoutines() {
    const container = $("#routine-list");
    container.replaceChildren();

    routines.forEach(routine => {
        const card = document.createElement("div");
        card.className = "exercise-card";

        const heading = document.createElement("h3");
        heading.textContent = routine.name;

        const description = document.createElement("p");
        description.textContent = routine.description || "";

        const count = document.createElement("p");
        count.textContent = `${routine.exerciseIds.length} exercises`;

        const exerciseList = document.createElement("ol");

        routine.exerciseIds.forEach(id => {
            const exercise = exercises.find(item => item.id === id);

            if (!exercise) return;

            const item = document.createElement("li");
            item.textContent = exercise.name;
            exerciseList.append(item);
        });

        const actions = document.createElement("div");
        actions.className = "exercise-actions";

        const editButton = document.createElement("button");
        editButton.className = "secondary-button";
        editButton.textContent = "Edit";
        editButton.dataset.action = "edit";
        editButton.dataset.id = routine.id;

        const deleteButton = document.createElement("button");
        deleteButton.className = "danger-button";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = routine.id;

        actions.append(editButton, deleteButton);

        card.append(heading, description, count, exerciseList, actions);
        container.append(card);
    });
}


// ==========================================
// TODAY SCREEN
// ==========================================

function renderTodayRoutine() {
    const selector = $("#today-routine");

    if (!routines.some(routine => routine.id === selectedRoutineId)) {
        selectedRoutineId = routines[0]?.id || "";
    }

    selector.replaceChildren();

    routines.forEach(routine => {
        const option = document.createElement("option");
        option.value = routine.id;
        option.textContent = routine.name;
        option.selected = routine.id === selectedRoutineId;
        selector.append(option);
    });

    localStorage.setItem("mobility-selected-routine", selectedRoutineId);

    const routine = routines.find(
        item => item.id === selectedRoutineId
    );

    const selectedExercises = getRoutineExercises(routine);

    $("#exercise-list").replaceChildren(
        ...selectedExercises.map((exercise, index) =>
            createExerciseCard(exercise, index)
        )
    );

    updateProgress();
}


// ==========================================
// PROGRESS
// ==========================================

function updateProgress() {
    const routine = routines.find(
        item => item.id === selectedRoutineId
    );

    const total = sessionExercises.length > 0
        ? sessionExercises.length
        : getRoutineExercises(routine).length;

    const count = completed.length;
    const percent = total > 0 ? (count / total) * 100 : 0;

    $("#daily-progress").textContent =
        `${count} of ${total} exercises completed`;

    $("#progress-bar").style.width = `${percent}%`;
}


// ==========================================
// WORKOUT SESSION
// ==========================================

function startSession() {
    const routine = routines.find(
        item => item.id === selectedRoutineId
    );

    sessionExercises = getRoutineExercises(routine);
    activeSessionRoutine = routine;

    if (sessionExercises.length === 0) {
        alert("This routine has no exercises. Add some before starting.");
        return;
    }

    currentIndex = 0;
    completed = [];

    showScreen("session");
    loadExercise();
}


function loadExercise() {
    clearInterval(timerInterval);

    if (currentIndex >= sessionExercises.length) {
        finishSession();
        return;
    }

    const exercise = sessionExercises[currentIndex];

    remaining = exercise.duration;
    paused = false;

    $("#current-exercise").textContent = exercise.name;
    $("#exercise-instructions").textContent = exercise.instructions;

    $("#pause-timer").textContent = "Pause";

    updateTimer();
    timerInterval = setInterval(tick, 1000);
}


function updateTimer() {
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;

    $("#timer").textContent =
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}


function tick() {
    if (paused) return;

    if (remaining > 0) {
        remaining--;
        updateTimer();
    } else {
        nextExercise();
    }
}


function nextExercise() {
    clearInterval(timerInterval);

    completed.push(sessionExercises[currentIndex].id);
    currentIndex++;

    updateProgress();
    loadExercise();
}



function finishSession() {
    clearInterval(timerInterval);

    const history = JSON.parse(
        localStorage.getItem("mobility-history") || "[]"
    );

    const today = new Date().toLocaleDateString("en-CA");

    history.push({
        date: today,
        routineId: activeSessionRoutine.id,
        routineName: activeSessionRoutine.name,
        exerciseCount: sessionExercises.length
    });

    localStorage.setItem("mobility-history", JSON.stringify(history));

    $("#current-exercise").textContent = "Session Complete!";
    $("#exercise-instructions").textContent =
        `Great work. You've completed ${activeSessionRoutine.name}.`;
    $("#timer").textContent = "DONE";

    $("#pause-timer").style.display = "none";
    $("#next-exercise").textContent = "Back to Today";

    $("#next-exercise").onclick = () => {
        $("#pause-timer").style.display = "";
        $("#next-exercise").onclick = null;
        $("#next-exercise").textContent = "Next";

        updateProgress();
        showScreen("today");
        updateHistory();
    };
}


// ==========================================
// PROGRESS HISTORY
// ==========================================

function updateHistory() {
    const history = JSON.parse(
        localStorage.getItem("mobility-history") || "[]"
    );

    $("#total-sessions").textContent =
        `Completed sessions: ${history.length}`;

    // Support both old date-only entries and new session records.
    const dates = new Set(
        history.map(item =>
            typeof item === "string" ? item : item.date
        )
    );

    let streak = 0;

    for (let i = 0; i < 365; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const key = date.toLocaleDateString("en-CA");

        if (dates.has(key)) {
            streak++;
        } else if (i === 0) {
            continue;
        } else {
            break;
        }
    }

    $("#current-streak").textContent =
        `Current streak: ${streak} days`;

    // Display the ten most recent sessions.
    const container = $("#session-history");
    container.replaceChildren();

    history.slice().reverse().slice(0, 10).forEach(session => {
        const item = document.createElement("div");
        item.className = "exercise-card";

        const heading = document.createElement("h4");
        const description = document.createElement("p");

        if (typeof session === "string") {
            heading.textContent = "Previous session";
            description.textContent =
                `${session} — Routine details unavailable`;
        } else {
            heading.textContent = session.routineName;
            description.textContent =
                `${session.date} · ${session.exerciseCount} exercises`;
        }

        item.append(heading, description);
        container.append(item);
    });
}



// ==========================================
// EVENT LISTENERS
// ==========================================

// Session controls

$("#start-session").addEventListener("click", startSession);

$("#pause-timer").addEventListener("click", () => {
    paused = !paused;
    $("#pause-timer").textContent = paused ? "Resume" : "Pause";
});

$("#next-exercise").addEventListener("click", nextExercise);

$("#exit-session").addEventListener("click", () => {
    clearInterval(timerInterval);
    showScreen("today");
});


// Exercise management

$("#add-exercise").addEventListener("click", () => {
    openExerciseForm();
});

$("#cancel-exercise").addEventListener("click", closeExerciseForm);

$("#exercise-form").addEventListener("submit", saveExercise);

$("#exercise-type").addEventListener("change", updateRepsRequirement);

$("#library-list").addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const exercise = exercises.find(
        item => item.id === button.dataset.id
    );

    if (!exercise) return;

    if (button.dataset.action === "edit") {
        openExerciseForm(exercise);
    }

    if (button.dataset.action === "delete") {
        if (!confirm(`Delete "${exercise.name}"?`)) return;

        exercises = exercises.filter(
            item => item.id !== exercise.id
        );

        // Remove deleted exercise references from all routines.
        routines.forEach(routine => {
            routine.exerciseIds = routine.exerciseIds.filter(
                id => id !== exercise.id
            );
        });

        saveExercises(exercises);
        saveRoutines(routines);

        renderExercises();
        renderRoutines();
        renderTodayRoutine();
    }
});


// Routine management

$("#add-routine").addEventListener("click", () => {
    openRoutineForm();
});

$("#cancel-routine").addEventListener("click", closeRoutineForm);

$("#routine-form").addEventListener("submit", saveRoutine);

$("#routine-list").addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const routine = routines.find(
        item => item.id === button.dataset.id
    );

    if (!routine) return;

    if (button.dataset.action === "edit") {
        openRoutineForm(routine);
    }

    if (button.dataset.action === "delete") {
        if (!confirm(`Delete "${routine.name}"?`)) return;

        routines = routines.filter(
            item => item.id !== routine.id
        );

        saveRoutines(routines);
        renderRoutines();
        renderTodayRoutine();
    }
});


// Today routine selector

$("#today-routine").addEventListener("change", event => {
    selectedRoutineId = event.target.value;

    localStorage.setItem(
        "mobility-selected-routine",
        selectedRoutineId
    );

    completed = [];
    sessionExercises = [];

    renderTodayRoutine();
});


// Navigation

document.querySelectorAll(".nav-button").forEach(button => {
    button.addEventListener("click", () => {
        showScreen(button.dataset.screen);

        if (button.dataset.screen === "progress") {
            updateHistory();
        }
    });
});


// ==========================================
// INITIALIZATION
// ==========================================

renderExercises();
renderRoutines();
renderTodayRoutine();
updateHistory();


// Service worker

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js")
            .catch(error => console.error("Service worker:", error));
    });
}

