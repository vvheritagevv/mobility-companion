const $ = (selector) => document.querySelector(selector);

let currentIndex = 0;
let remaining = 0;
let timerInterval = null;
let paused = false;
let completed = [];

function showScreen(name) {
    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.toggle("active", screen.id === name);
    });

    document.querySelectorAll(".nav-button").forEach(button => {
        button.classList.toggle("active", button.dataset.screen === name);
    });
}

function renderExercises() {
    const html = exercises.map((exercise, index) => `
        <div class="exercise-card">
            <h3>${index + 1}. ${exercise.name}</h3>
            <p>${exercise.description}</p>
            <p><strong>${exercise.type === "reps" ? exercise.reps : "1 minute"}</strong></p>

            <details>
                <summary>Exercise instructions</summary>

                <h4>Starting Position</h4>
                <p>${exercise.setup}</p>

                <h4>Movement</h4>
                <p>${exercise.movement}</p>

                <h4>What to Focus On</h4>
                <p>${exercise.focus}</p>

                <h4>Common Mistakes</h4>
                <p>${exercise.avoid}</p>
            </details>
        </div>
    `).join("");

    $("#exercise-list").innerHTML = html;
    $("#library-list").innerHTML = html;
}


function updateProgress() {
    const count = completed.length;
    const percent = (count / exercises.length) * 100;

    $("#daily-progress").textContent =
        `${count} of ${exercises.length} exercises completed`;

    $("#progress-bar").style.width = `${percent}%`;
}

function startSession() {
    currentIndex = 0;
    completed = [];
    showScreen("session");
    loadExercise();
}

function loadExercise() {
    clearInterval(timerInterval);

    if (currentIndex >= exercises.length) {
        finishSession();
        return;
    }

    const exercise = exercises[currentIndex];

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

    completed.push(exercises[currentIndex].id);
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

    if (!history.includes(today)) {
        history.push(today);
    }

    localStorage.setItem("mobility-history", JSON.stringify(history));

    $("#current-exercise").textContent = "Session Complete!";
    $("#exercise-instructions").textContent =
        "Great work. You've completed your daily mobility routine.";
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

function updateHistory() {
    const history = JSON.parse(
        localStorage.getItem("mobility-history") || "[]"
    );

    $("#total-sessions").textContent =
        `Completed sessions: ${history.length}`;

    let streak = 0;
    const dates = new Set(history);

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

    $("#current-streak").textContent = `Current streak: ${streak} days`;
}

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

document.querySelectorAll(".nav-button").forEach(button => {
    button.addEventListener("click", () => {
        showScreen(button.dataset.screen);
        if (button.dataset.screen === "progress") updateHistory();
    });
});

renderExercises();
updateProgress();
updateHistory();

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js")
            .catch(error => console.error("Service worker:", error));
    });
}
