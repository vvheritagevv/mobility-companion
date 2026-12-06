
const defaultExercises = [
    {
        id: "march",
        name: "March in Place",
        duration: 60,
        type: "timed",
        instructions: "March gently, lifting your knees and swinging your arms.",
        description: "Gentle full-body warm-up.",
        setup: "Stand tall with your feet about hip-width apart.",
        movement: "March in place at a comfortable pace. Lift each knee naturally and let your arms swing.",
        focus: "Easy movement that gradually warms your body.",
        avoid: "Don't rush, stomp, or lift your knees higher than feels comfortable."
    },
    {
        id: "cat-cow",
        name: "Cat-Cow",
        duration: 60,
        type: "reps",
        reps: "8–10 repetitions",
        instructions: "On hands and knees, slowly alternate rounding and extending your spine.",
        description: "Gentle spinal movement.",
        setup: "Start on your hands and knees. Hands beneath shoulders, knees beneath hips.",
        movement: "Exhale as you gently round your back and look toward your stomach. Inhale as you gently lower your belly and lift your chest.",
        focus: "Smooth movement through your spine, without forcing either position.",
        avoid: "Don't force your lower back into a deep arch or rush between positions."
    },
    {
        id: "open-book",
        name: "Open Book Rotation",
        duration: 60,
        type: "timed",
        instructions: "Lie on your side with knees bent. Rotate your upper chest and arm toward the opposite side. Switch halfway.",
        description: "Thoracic spine rotation.",
        setup: "Lie on your side with knees bent and stacked. Extend both arms in front of you, palms together.",
        movement: "Slowly sweep your top arm across your body, rotating your chest toward the floor behind you. Follow your hand with your eyes. Switch sides after 30 seconds.",
        focus: "Rotation through your upper back and chest.",
        avoid: "Keep your knees together. Don't force your arm to the floor or twist through pain."
    },
    {
        id: "hip-flexor",
        name: "Kneeling Hip Flexor Stretch",
        duration: 60,
        type: "timed",
        instructions: "Kneel with one foot forward. Gently tuck your pelvis and shift forward. Switch halfway.",
        description: "Hip flexor mobility.",
        setup: "Kneel on one knee with the other foot planted in front. Use a cushion under your knee if needed.",
        movement: "Gently tuck your pelvis, squeeze the glute on the kneeling side, and shift forward slightly. Switch sides after 30 seconds.",
        focus: "A mild stretch at the front of the hip on the kneeling side.",
        avoid: "Don't arch your lower back or lunge aggressively forward."
    },
    {
        id: "hip-switches",
        name: "90/90 Hip Switches",
        duration: 60,
        type: "reps",
        reps: "8–10 controlled switches",
        instructions: "Sit with both knees bent. Rotate both knees from one side to the other.",
        description: "Hip internal and external rotation.",
        setup: "Sit on the floor with your knees bent and feet wider than hip-width. Place your hands behind you for support.",
        movement: "Lower both knees toward one side, then slowly rotate them through center toward the other side.",
        focus: "Controlled rotation at both hips.",
        avoid: "Don't force your knees toward the floor. Use your hands for support and work within a comfortable range."
    },
    {
        id: "hamstrings",
        name: "Lying Hamstring Stretch",
        duration: 60,
        type: "timed",
        instructions: "Lie on your back and gently raise one leg. Switch halfway. Keep the other leg comfortable.",
        description: "Hamstring flexibility.",
        setup: "Lie on your back with both legs relaxed. Hold behind one thigh or use a towel around your foot.",
        movement: "Gently straighten and raise one leg until you feel a mild stretch behind your thigh. Switch legs after 30 seconds.",
        focus: "Gentle tension along the back of your thigh.",
        avoid: "Don't pull hard, lock your knee, or force your leg higher. Keep your back comfortable."
    },
    {
        id: "adductors",
        name: "Adductor Rockbacks",
        duration: 60,
        type: "reps",
        reps: "8–10 repetitions per side",
        instructions: "On hands and knees, extend one leg sideways and gently rock your hips backward.",
        description: "Inner thigh mobility.",
        setup: "Start on your hands and knees. Extend one leg out to the side with your foot flat or toes pointing forward.",
        movement: "Keep your spine comfortable and slowly move your hips backward, then return to the starting position. Complete one side before switching.",
        focus: "A gentle stretch along the inner thigh of the extended leg.",
        avoid: "Don't round your back excessively or push into a strong stretch."
    },
    {
        id: "ankles",
        name: "Knee-to-Wall Ankle Mobility",
        duration: 60,
        type: "timed",
        instructions: "Drive your knee toward the wall while keeping your heel down. Switch halfway.",
        description: "Ankle dorsiflexion.",
        setup: "Stand facing a wall with one foot a short distance away. Keep your heel planted.",
        movement: "Slowly move your knee toward the wall over your toes. Move your foot closer or farther away to find a comfortable range. Switch ankles after 30 seconds.",
        focus: "Movement at the ankle while your heel stays on the floor.",
        avoid: "Don't let your heel lift or your foot collapse inward."
    },
    {
        id: "chest",
        name: "Doorway Chest Stretch",
        duration: 60,
        type: "timed",
        instructions: "Place your forearm against a doorway and gently rotate away. Switch halfway.",
        description: "Chest and shoulder mobility.",
        setup: "Stand in a doorway and place one forearm against the frame, with your elbow around shoulder height.",
        movement: "Gently turn your body away from the supported arm until you feel a mild stretch across your chest. Switch sides after 30 seconds.",
        focus: "A comfortable stretch across the chest.",
        avoid: "Don't twist aggressively or push your shoulder into an uncomfortable position."
    },
    {
        id: "squat",
        name: "Supported Deep Squat Hold",
        duration: 60,
        type: "timed",
        instructions: "Hold a sturdy support and settle into a comfortable squat. Do not force depth.",
        description: "Combined hip and ankle mobility.",
        setup: "Stand in front of a sturdy support you can hold with both hands.",
        movement: "Lower into a comfortable squat while holding the support. Keep your heels down if possible. Breathe normally and hold.",
        focus: "Comfortable movement through your hips, knees, and ankles.",
        avoid: "Don't force depth, bounce, or remain in a position that causes pain."
    }
];

