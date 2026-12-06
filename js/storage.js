const EXERCISES_STORAGE_KEY = "mobility-exercises";

function saveExercises(items) {
    localStorage.setItem(
        EXERCISES_STORAGE_KEY,
        JSON.stringify(items)
    );
}

function loadExercises() {
    const saved = localStorage.getItem(EXERCISES_STORAGE_KEY);

    // First launch: populate storage with the default exercises.
    if (saved === null) {
        saveExercises(defaultExercises);
        return [...defaultExercises];
    }

    try {
        const parsed = JSON.parse(saved);

        if (!Array.isArray(parsed)) {
            throw new Error("Invalid exercise data");
        }

        return parsed;
    } catch (error) {
        console.error("Could not load exercises:", error);
        return [...defaultExercises];
    }
}

let exercises = loadExercises();

const ROUTINES_STORAGE_KEY = "mobility-routines";

function saveRoutines(items) {
    localStorage.setItem(
        ROUTINES_STORAGE_KEY,
        JSON.stringify(items)
    );
}

function loadRoutines() {
    const saved = localStorage.getItem(ROUTINES_STORAGE_KEY);

    // First launch: create a routine from the current exercise library.
    if (saved === null) {
        const defaultRoutine = {
            id: "routine-default",
            name: "Daily Mobility",
            description: "Your original daily mobility routine.",
            exerciseIds: exercises.map(exercise => exercise.id)
        };

        const routines = [defaultRoutine];
        saveRoutines(routines);
        return routines;
    }

    try {
        const parsed = JSON.parse(saved);

        if (!Array.isArray(parsed)) {
            throw new Error("Invalid routine data");
        }

        return parsed;
    } catch (error) {
        console.error("Could not load routines:", error);
        return [];
    }
}

let routines = loadRoutines();

