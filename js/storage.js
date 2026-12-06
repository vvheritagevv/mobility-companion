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
