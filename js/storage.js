
const EXERCISES_STORAGE_KEY = "mobility-exercises";
const ROUTINES_STORAGE_KEY = "mobility-routines";
const SELECTED_ROUTINE_STORAGE_KEY = "mobility-selected-routine";
const HISTORY_STORAGE_KEY = "mobility-history";

function saveExercises(items) {
    localStorage.setItem(
        EXERCISES_STORAGE_KEY,
        JSON.stringify(items)
    );
}

function loadExercises() {
    const saved = localStorage.getItem(EXERCISES_STORAGE_KEY);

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

function saveRoutines(items) {
    localStorage.setItem(
        ROUTINES_STORAGE_KEY,
        JSON.stringify(items)
    );
}

function loadRoutines() {
    const saved = localStorage.getItem(ROUTINES_STORAGE_KEY);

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


// ==========================================
// BACKUP AND RESTORE
// ==========================================

function createMobilityBackup() {
    const history = JSON.parse(
        localStorage.getItem(HISTORY_STORAGE_KEY) || "[]"
    );

    return {
        format: "mobility-companion-backup",
        version: 1,
        exportedAt: new Date().toISOString(),
        exercises,
        routines,
        selectedRoutineId:
            localStorage.getItem(SELECTED_ROUTINE_STORAGE_KEY) || "",
        history
    };
}


function validateMobilityBackup(backup) {
    if (!backup || typeof backup !== "object") {
        throw new Error("The selected file is not a valid backup.");
    }

    if (
        backup.format !== "mobility-companion-backup" ||
        backup.version !== 1
    ) {
        throw new Error("This file is not a supported Mobility Companion backup.");
    }

    if (
        !Array.isArray(backup.exercises) ||
        !Array.isArray(backup.routines) ||
        !Array.isArray(backup.history) ||
        typeof backup.selectedRoutineId !== "string"
    ) {
        throw new Error("The backup is missing required data.");
    }

    const exerciseIds = new Set();

    for (const exercise of backup.exercises) {
        if (
            !exercise ||
            typeof exercise.id !== "string" ||
            !exercise.id ||
            typeof exercise.name !== "string" ||
            !exercise.name.trim() ||
            !["timed", "reps"].includes(exercise.type) ||
            !Number.isFinite(Number(exercise.duration)) ||
            Number(exercise.duration) < 1
        ) {
            throw new Error("The backup contains invalid exercise data.");
        }

        if (exerciseIds.has(exercise.id)) {
            throw new Error("The backup contains duplicate exercise IDs.");
        }

        exerciseIds.add(exercise.id);
    }

    const routineIds = new Set();

    for (const routine of backup.routines) {
        if (
            !routine ||
            typeof routine.id !== "string" ||
            !routine.id ||
            typeof routine.name !== "string" ||
            !routine.name.trim() ||
            !Array.isArray(routine.exerciseIds)
        ) {
            throw new Error("The backup contains invalid routine data.");
        }

        if (routineIds.has(routine.id)) {
            throw new Error("The backup contains duplicate routine IDs.");
        }

        routineIds.add(routine.id);

        for (const exerciseId of routine.exerciseIds) {
            if (
                typeof exerciseId !== "string" ||
                !exerciseIds.has(exerciseId)
            ) {
                throw new Error(
                    `Routine "${routine.name}" refers to a missing exercise.`
                );
            }
        }
    }

    if (
        backup.selectedRoutineId &&
        !routineIds.has(backup.selectedRoutineId)
    ) {
        throw new Error("The selected routine in the backup does not exist.");
    }

    for (const session of backup.history) {
        if (typeof session === "string") {
            continue;
        }

        if (
            !session ||
            typeof session !== "object" ||
            typeof session.date !== "string" ||
            typeof session.routineName !== "string" ||
            !Number.isFinite(Number(session.exerciseCount)) ||
            Number(session.exerciseCount) < 0
        ) {
            throw new Error("The backup contains invalid session history.");
        }
    }

    return true;
}


function restoreMobilityBackup(backup) {
    validateMobilityBackup(backup);

    const keys = [
        EXERCISES_STORAGE_KEY,
        ROUTINES_STORAGE_KEY,
        SELECTED_ROUTINE_STORAGE_KEY,
        HISTORY_STORAGE_KEY
    ];

    const previousData = {};

    keys.forEach(key => {
        previousData[key] = localStorage.getItem(key);
    });

    try {
        localStorage.setItem(
            EXERCISES_STORAGE_KEY,
            JSON.stringify(backup.exercises)
        );

        localStorage.setItem(
            ROUTINES_STORAGE_KEY,
            JSON.stringify(backup.routines)
        );

        localStorage.setItem(
            SELECTED_ROUTINE_STORAGE_KEY,
            backup.selectedRoutineId
        );

        localStorage.setItem(
            HISTORY_STORAGE_KEY,
            JSON.stringify(backup.history)
        );
    } catch (error) {
        // Attempt to restore the previous data if saving fails.
        keys.forEach(key => {
            try {
                if (previousData[key] === null) {
                    localStorage.removeItem(key);
                } else {
                    localStorage.setItem(key, previousData[key]);
                }
            } catch (rollbackError) {
                console.error("Could not roll back storage:", rollbackError);
            }
        });

        throw new Error(
            "Could not save the backup. Your previous data was preserved where possible. " +
            error.message
        );
    }
}

