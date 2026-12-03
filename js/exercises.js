/* ==========================================================================
   Fit Buddy — 50 Bodyweight Exercises, Animated SVGs & Workout Programs
   ========================================================================== */

const FitExercises = (() => {
  const EXERCISES = [
    // --- WARM-UP & CARDIO (8) ---
    {
      id: 'jumping_jacks', name: 'Jumping Jacks', muscleGroup: 'Warm-up & Cardio',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.18, difficulty: 'Beginner',
      svgPose: 'jack', targetMuscles: ['Full Body', 'Calves', 'Shoulders'],
      instructions: ['Stand tall with feet together and arms at your sides.', 'Jump feet out wide while raising arms overhead.', 'Jump back to the starting position smoothly.'],
      breathingTip: 'Inhale as you jump out, exhale as you return.',
      commonMistakes: 'Locking knees on landing or letting shoulders shrug up.'
    },
    {
      id: 'high_knees', name: 'High Knees', muscleGroup: 'Warm-up & Cardio',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.22, difficulty: 'Beginner',
      svgPose: 'kick', targetMuscles: ['Quads', 'Hip Flexors', 'Core'],
      instructions: ['Stand with feet hip-width apart.', 'Drive one knee up toward your chest while pumping the opposite arm.', 'Alternate legs rapidly on the balls of your feet.'],
      breathingTip: 'Keep a steady rhythmic breath; do not hold your breath.',
      commonMistakes: 'Leaning backward instead of staying upright.'
    },
    {
      id: 'butt_kicks', name: 'Butt Kicks', muscleGroup: 'Warm-up & Cardio',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.17, difficulty: 'Beginner',
      svgPose: 'kick', targetMuscles: ['Hamstrings', 'Glutes', 'Calves'],
      instructions: ['Jog in place while kicking your heels up toward your glutes.', 'Keep your torso upright and pump your arms naturally.'],
      breathingTip: 'Exhale every 2–3 steps in a steady cadence.',
      commonMistakes: 'Hinging forward at the hips or landing flat-footed.'
    },
    {
      id: 'arm_circles', name: 'Arm Circles', muscleGroup: 'Warm-up & Cardio',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.08, difficulty: 'Beginner',
      svgPose: 'jack', targetMuscles: ['Shoulders', 'Upper Back'],
      instructions: ['Stand with feet shoulder-width apart and extend arms out to a T.', 'Make controlled forward circles for half the time, then reverse.'],
      breathingTip: 'Breathe slowly and deeply while keeping your neck relaxed.',
      commonMistakes: 'Arching the lower back or rushing the circles.'
    },
    {
      id: 'inchworms', name: 'Inchworms', muscleGroup: 'Warm-up & Cardio',
      type: 'reps', defaultValue: 10, caloriesPerUnit: 0.7, difficulty: 'Intermediate',
      svgPose: 'plank', targetMuscles: ['Core', 'Hamstrings', 'Shoulders'],
      instructions: ['Stand tall, hinge at the hips, and place hands on the floor.', 'Walk your hands forward into a high plank.', 'Walk your feet toward your hands and stand up.'],
      breathingTip: 'Exhale as you walk out into plank; inhale as you stand.',
      commonMistakes: 'Letting hips sag in the plank position.'
    },
    {
      id: 'mountain_climbers', name: 'Mountain Climbers', muscleGroup: 'Warm-up & Cardio',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.24, difficulty: 'Intermediate',
      svgPose: 'plank', targetMuscles: ['Core', 'Shoulders', 'Quads'],
      instructions: ['Start in a strong high plank with hands under shoulders.', 'Drive one knee toward your chest, then quickly switch legs.'],
      breathingTip: 'Exhale sharply with every second knee drive.',
      commonMistakes: 'Bouncing hips too high into the air.'
    },
    {
      id: 'burpees', name: 'Burpees', muscleGroup: 'Warm-up & Cardio',
      type: 'reps', defaultValue: 10, caloriesPerUnit: 1.1, difficulty: 'Advanced',
      svgPose: 'squat', targetMuscles: ['Full Body', 'Chest', 'Quads', 'Core'],
      instructions: ['Drop into a squat and place hands on the floor.', 'Kick feet back into a plank, perform a push-up, jump feet forward, and explode up.'],
      breathingTip: 'Exhale as you jump up; inhale during the transition.',
      commonMistakes: 'Rushing form and letting the lower back sag.'
    },
    {
      id: 'shadow_boxing', name: 'Shadow Boxing', muscleGroup: 'Warm-up & Cardio',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.19, difficulty: 'Beginner',
      svgPose: 'standing', targetMuscles: ['Shoulders', 'Arms', 'Core'],
      instructions: ['Take an athletic staggered stance with hands guarding your chin.', 'Throw crisp jabs and crosses while pivoting your hips.'],
      breathingTip: 'Exhale sharply with every punch.',
      commonMistakes: 'Dropping your guard hand or locking elbows.'
    },

    // --- CHEST (8) ---
    {
      id: 'incline_pushups', name: 'Incline Push-ups', muscleGroup: 'Chest',
      type: 'reps', defaultValue: 14, caloriesPerUnit: 0.45, difficulty: 'Beginner',
      svgPose: 'pushup', targetMuscles: ['Lower Chest', 'Triceps', 'Shoulders'],
      instructions: ['Place hands on a sturdy bench, sofa, or wall.', 'Lower your chest toward the surface with elbows at 45 degrees, then press back up.'],
      breathingTip: 'Inhale as you lower, exhale as you press up.',
      commonMistakes: 'Flaring elbows out to 90 degrees.'
    },
    {
      id: 'knee_pushups', name: 'Knee Push-ups', muscleGroup: 'Chest',
      type: 'reps', defaultValue: 12, caloriesPerUnit: 0.42, difficulty: 'Beginner',
      svgPose: 'pushup', targetMuscles: ['Chest', 'Triceps', 'Core'],
      instructions: ['Start in a plank on your knees with ankles crossed.', 'Keep a straight line from head to knees as you lower and press up.'],
      breathingTip: 'Inhale down, exhale up.',
      commonMistakes: 'Pushing hips back toward heels.'
    },
    {
      id: 'standard_pushups', name: 'Standard Push-ups', muscleGroup: 'Chest',
      type: 'reps', defaultValue: 12, caloriesPerUnit: 0.55, difficulty: 'Intermediate',
      svgPose: 'pushup', targetMuscles: ['Chest', 'Front Delts', 'Triceps'],
      instructions: ['Set hands slightly wider than shoulders in a rigid plank.', 'Lower your chest until just above the floor, then push up powerfully.'],
      breathingTip: 'Inhale on descent, exhale on push.',
      commonMistakes: 'Sagging lower back or craning neck.'
    },
    {
      id: 'wide_pushups', name: 'Wide Arm Push-ups', muscleGroup: 'Chest',
      type: 'reps', defaultValue: 12, caloriesPerUnit: 0.58, difficulty: 'Intermediate',
      svgPose: 'pushup', targetMuscles: ['Outer Chest', 'Shoulders'],
      instructions: ['Place hands wider than shoulder-width apart.', 'Lower with control keeping core braced, then press back to the top.'],
      breathingTip: 'Inhale lowering, exhale pressing.',
      commonMistakes: 'Dropping the head before the chest.'
    },
    {
      id: 'diamond_pushups', name: 'Diamond Push-ups', muscleGroup: 'Chest',
      type: 'reps', defaultValue: 10, caloriesPerUnit: 0.65, difficulty: 'Advanced',
      svgPose: 'pushup', targetMuscles: ['Inner Chest', 'Triceps'],
      instructions: ['Form a diamond shape under your chest with thumbs and index fingers.', 'Lower your chest to your hands and press back up.'],
      breathingTip: 'Exhale forcefully at the sticking point.',
      commonMistakes: 'Letting elbows flare wide.'
    },
    {
      id: 'decline_pushups', name: 'Decline Push-ups', muscleGroup: 'Chest',
      type: 'reps', defaultValue: 10, caloriesPerUnit: 0.68, difficulty: 'Advanced',
      svgPose: 'pushup', targetMuscles: ['Upper Chest', 'Front Delts'],
      instructions: ['Elevate your feet on a sturdy chair or step.', 'Lower your chest toward the floor and press up with a braced core.'],
      breathingTip: 'Inhale down, exhale up.',
      commonMistakes: 'Arching the lower back.'
    },
    {
      id: 'hindu_pushups', name: 'Hindu Push-ups', muscleGroup: 'Chest',
      type: 'reps', defaultValue: 10, caloriesPerUnit: 0.72, difficulty: 'Advanced',
      svgPose: 'pushup', targetMuscles: ['Chest', 'Shoulders', 'Core', 'Spine'],
      instructions: ['Start in downward dog with hips high.', 'Swoop your chest forward close to the floor into an upward arc, then press back.'],
      breathingTip: 'Inhale as you swoop forward, exhale pressing back.',
      commonMistakes: 'Moving too fast and losing shoulder stability.'
    },
    {
      id: 'cobra_stretch', name: 'Cobra Stretch', muscleGroup: 'Stretching',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.06, difficulty: 'Beginner',
      svgPose: 'stretch', targetMuscles: ['Abs', 'Chest', 'Lower Back'],
      instructions: ['Lie face down with palms under shoulders.', 'Gently press your chest upward while keeping hips grounded.'],
      breathingTip: 'Take slow belly breaths to lengthen the torso.',
      commonMistakes: 'Shrugging shoulders up into your ears.'
    },

    // --- ABS & CORE (10) ---
    {
      id: 'crunches', name: 'Abdominal Crunches', muscleGroup: 'Abs & Core',
      type: 'reps', defaultValue: 16, caloriesPerUnit: 0.35, difficulty: 'Beginner',
      svgPose: 'crunch', targetMuscles: ['Upper Abs'],
      instructions: ['Lie on your back with knees bent and fingertips lightly behind ears.', 'Curl your shoulder blades off the mat by squeezing your abs.'],
      breathingTip: 'Exhale as you curl up, inhale lowering.',
      commonMistakes: 'Pulling on your neck with your hands.'
    },
    {
      id: 'russian_twists', name: 'Russian Twists', muscleGroup: 'Abs & Core',
      type: 'reps', defaultValue: 20, caloriesPerUnit: 0.38, difficulty: 'Intermediate',
      svgPose: 'crunch', targetMuscles: ['Obliques', 'Core'],
      instructions: ['Sit with knees bent, lean back 45 degrees, and clasp hands.', 'Rotate your torso side to side tapping near each hip.'],
      breathingTip: 'Exhale on each twist.',
      commonMistakes: 'Moving only the arms without rotating the ribcage.'
    },
    {
      id: 'leg_raises', name: 'Leg Raises', muscleGroup: 'Abs & Core',
      type: 'reps', defaultValue: 12, caloriesPerUnit: 0.45, difficulty: 'Intermediate',
      svgPose: 'crunch', targetMuscles: ['Lower Abs', 'Hip Flexors'],
      instructions: ['Lie flat with hands under glutes for support.', 'Raise straight legs to 90 degrees, then lower slowly without touching the floor.'],
      breathingTip: 'Exhale as legs lift, inhale as they lower.',
      commonMistakes: 'Letting the lower back arch off the floor.'
    },
    {
      id: 'bicycle_crunches', name: 'Bicycle Crunches', muscleGroup: 'Abs & Core',
      type: 'reps', defaultValue: 20, caloriesPerUnit: 0.42, difficulty: 'Intermediate',
      svgPose: 'crunch', targetMuscles: ['Obliques', 'Rectus Abdominis'],
      instructions: ['Lift shoulders and alternate bringing opposite elbow to knee.', 'Extend the other leg straight out at 45 degrees.'],
      breathingTip: 'Exhale with every rotation.',
      commonMistakes: 'Rushing through reps using momentum.'
    },
    {
      id: 'plank', name: 'Plank', muscleGroup: 'Abs & Core',
      type: 'timer', defaultValue: 35, caloriesPerUnit: 0.14, difficulty: 'Beginner',
      svgPose: 'plank', targetMuscles: ['Deep Core', 'Shoulders', 'Glutes'],
      instructions: ['Rest on forearms with elbows directly beneath shoulders.', 'Hold a straight line from head to heels while squeezing glutes and abs.'],
      breathingTip: 'Steady nasal breathing throughout the hold.',
      commonMistakes: 'Piking hips up or letting lower back dip.'
    },
    {
      id: 'side_plank', name: 'Side Plank', muscleGroup: 'Abs & Core',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.14, difficulty: 'Intermediate',
      svgPose: 'plank', targetMuscles: ['Obliques', 'Lateral Core'],
      instructions: ['Stack feet and prop up on one forearm.', 'Lift hips until your body forms a straight diagonal line.'],
      breathingTip: 'Breathe smoothly; brace core on every exhale.',
      commonMistakes: 'Dropping the bottom hip toward the floor.'
    },
    {
      id: 'heel_touches', name: 'Heel Touches', muscleGroup: 'Abs & Core',
      type: 'reps', defaultValue: 20, caloriesPerUnit: 0.3, difficulty: 'Beginner',
      svgPose: 'crunch', targetMuscles: ['Obliques'],
      instructions: ['Lie on your back with knees bent and feet flat.', 'Crunch slightly up and reach side to side to touch each heel.'],
      breathingTip: 'Exhale on each reach.',
      commonMistakes: 'Resting shoulders flat between reps.'
    },
    {
      id: 'v_ups', name: 'V-Ups', muscleGroup: 'Abs & Core',
      type: 'reps', defaultValue: 12, caloriesPerUnit: 0.55, difficulty: 'Advanced',
      svgPose: 'crunch', targetMuscles: ['Upper & Lower Abs'],
      instructions: ['Lie extended with arms overhead.', 'Simultaneously lift torso and straight legs to meet in a V-shape.'],
      breathingTip: 'Exhale sharply at the top of the V.',
      commonMistakes: 'Bending knees excessively.'
    },
    {
      id: 'flutter_kicks', name: 'Flutter Kicks', muscleGroup: 'Abs & Core',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.16, difficulty: 'Intermediate',
      svgPose: 'crunch', targetMuscles: ['Lower Abs', 'Hip Flexors'],
      instructions: ['Lie back with legs hovered a few inches off the floor.', 'Perform small, fast alternating up-and-down kicks.'],
      breathingTip: 'Keep breaths short and controlled.',
      commonMistakes: 'Lifting lower back off the mat.'
    },
    {
      id: 'hollow_hold', name: 'Hollow Body Hold', muscleGroup: 'Abs & Core',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.17, difficulty: 'Advanced',
      svgPose: 'crunch', targetMuscles: ['Entire Core'],
      instructions: ['Press lower back into the floor, lift shoulders and legs a few inches.', 'Hold a banana-like hollow curve with arms overhead.'],
      breathingTip: 'Take shallow, steady breaths while keeping ribs tucked.',
      commonMistakes: 'Allowing a gap under the lower back.'
    },

    // --- ARMS (5) ---
    {
      id: 'tricep_dips', name: 'Tricep Dips', muscleGroup: 'Arms',
      type: 'reps', defaultValue: 12, caloriesPerUnit: 0.45, difficulty: 'Beginner',
      svgPose: 'pushup', targetMuscles: ['Triceps', 'Front Delts'],
      instructions: ['Place hands on the edge of a sturdy chair behind you.', 'Lower hips by bending elbows to 90 degrees, then press back up.'],
      breathingTip: 'Inhale down, exhale up.',
      commonMistakes: 'Shrugging shoulders or sliding too far from the chair.'
    },
    {
      id: 'pike_pushups', name: 'Pike Push-ups', muscleGroup: 'Arms',
      type: 'reps', defaultValue: 10, caloriesPerUnit: 0.6, difficulty: 'Intermediate',
      svgPose: 'pushup', targetMuscles: ['Shoulders', 'Triceps'],
      instructions: ['Form an inverted V-shape with hips high.', 'Lower the crown of your head toward the floor between your hands and press up.'],
      breathingTip: 'Inhale lowering, exhale pressing.',
      commonMistakes: 'Flaring elbows straight sideways.'
    },
    {
      id: 'plank_up_downs', name: 'Plank Up-Downs', muscleGroup: 'Arms',
      type: 'reps', defaultValue: 12, caloriesPerUnit: 0.55, difficulty: 'Intermediate',
      svgPose: 'plank', targetMuscles: ['Triceps', 'Shoulders', 'Core'],
      instructions: ['Start in a high plank, drop down to one forearm then the other.', 'Press back up to high plank one arm at a time.'],
      breathingTip: 'Exhale as you press back up.',
      commonMistakes: 'Rocking hips wildly side to side.'
    },
    {
      id: 'arm_scissors', name: 'Arm Scissors', muscleGroup: 'Arms',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.1, difficulty: 'Beginner',
      svgPose: 'jack', targetMuscles: ['Shoulders', 'Biceps', 'Chest'],
      instructions: ['Extend arms straight out in front at shoulder height.', 'Cross arms over each other rapidly like scissors, alternating top arm.'],
      breathingTip: 'Breathe smoothly and keep shoulders down.',
      commonMistakes: 'Letting arms drop below chest level.'
    },
    {
      id: 'punches', name: 'Fast Punches', muscleGroup: 'Arms',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.18, difficulty: 'Beginner',
      svgPose: 'standing', targetMuscles: ['Arms', 'Shoulders', 'Core'],
      instructions: ['Stand in a slight squat and punch rapidly forward.', 'Keep core tight and retract each punch quickly.'],
      breathingTip: 'Quick rhythmic exhales.',
      commonMistakes: 'Hyperextending the elbows.'
    },

    // --- SHOULDERS & BACK (6) ---
    {
      id: 'superman_hold', name: 'Superman Hold', muscleGroup: 'Shoulders & Back',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.12, difficulty: 'Beginner',
      svgPose: 'superman', targetMuscles: ['Lower Back', 'Glutes', 'Shoulders'],
      instructions: ['Lie face down with arms extended forward.', 'Lift chest, arms, and legs off the floor simultaneously and hold.'],
      breathingTip: 'Breathe evenly without straining your neck.',
      commonMistakes: 'Looking straight up instead of keeping neck neutral.'
    },
    {
      id: 'swimmers', name: 'Swimmers', muscleGroup: 'Shoulders & Back',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.14, difficulty: 'Intermediate',
      svgPose: 'superman', targetMuscles: ['Upper Back', 'Glutes', 'Rear Delts'],
      instructions: ['Lie face down with arms and legs hovered off the floor.', 'Alternate lifting opposite arm and leg in a swimming motion.'],
      breathingTip: 'Keep steady controlled breaths.',
      commonMistakes: 'Bending knees too much.'
    },
    {
      id: 'prone_y_raises', name: 'Prone Y-Raises', muscleGroup: 'Shoulders & Back',
      type: 'reps', defaultValue: 14, caloriesPerUnit: 0.3, difficulty: 'Beginner',
      svgPose: 'superman', targetMuscles: ['Lower Traps', 'Rear Shoulders'],
      instructions: ['Lie face down with arms in a Y-shape and thumbs pointing up.', 'Lift arms off the floor squeezing shoulder blades together.'],
      breathingTip: 'Exhale on lift, inhale down.',
      commonMistakes: 'Lifting the chest too high.'
    },
    {
      id: 'bird_dog', name: 'Bird Dog', muscleGroup: 'Shoulders & Back',
      type: 'reps', defaultValue: 14, caloriesPerUnit: 0.32, difficulty: 'Beginner',
      svgPose: 'plank', targetMuscles: ['Core', 'Lower Back', 'Glutes'],
      instructions: ['Start on all fours with a flat back.', 'Extend right arm forward and left leg back, pause, then switch sides.'],
      breathingTip: 'Exhale as you extend.',
      commonMistakes: 'Rotating hips or arching the back.'
    },
    {
      id: 'cat_cow', name: 'Cat-Cow Stretch', muscleGroup: 'Shoulders & Back',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.06, difficulty: 'Beginner',
      svgPose: 'stretch', targetMuscles: ['Spine', 'Back', 'Core'],
      instructions: ['On hands and knees, arch your back upward (Cat).', 'Then drop your belly and lift your chest (Cow) smoothly.'],
      breathingTip: 'Inhale into Cow, exhale into Cat.',
      commonMistakes: 'Rushing the spinal articulation.'
    },
    {
      id: 'reverse_snow_angels', name: 'Reverse Snow Angels', muscleGroup: 'Shoulders & Back',
      type: 'reps', defaultValue: 12, caloriesPerUnit: 0.35, difficulty: 'Intermediate',
      svgPose: 'superman', targetMuscles: ['Upper Back', 'Lats', 'Rear Delts'],
      instructions: ['Lie face down with chest slightly lifted.', 'Sweep arms from overhead down to your hips in a wide arc.'],
      breathingTip: 'Exhale as arms sweep down.',
      commonMistakes: 'Letting hands touch the floor.'
    },

    // --- LEGS & GLUTES (9) ---
    {
      id: 'squats', name: 'Bodyweight Squats', muscleGroup: 'Legs & Glutes',
      type: 'reps', defaultValue: 15, caloriesPerUnit: 0.45, difficulty: 'Beginner',
      svgPose: 'squat', targetMuscles: ['Quads', 'Glutes', 'Hamstrings'],
      instructions: ['Stand with feet shoulder-width apart.', 'Push hips back and bend knees until thighs are parallel, then drive up.'],
      breathingTip: 'Inhale down, exhale driving up.',
      commonMistakes: 'Knees caving inward or heels lifting.'
    },
    {
      id: 'sumo_squats', name: 'Sumo Squats', muscleGroup: 'Legs & Glutes',
      type: 'reps', defaultValue: 15, caloriesPerUnit: 0.48, difficulty: 'Beginner',
      svgPose: 'squat', targetMuscles: ['Inner Thighs', 'Glutes', 'Quads'],
      instructions: ['Take a wide stance with toes pointed out 45 degrees.', 'Squat straight down keeping torso upright, then squeeze glutes to stand.'],
      breathingTip: 'Inhale down, exhale up.',
      commonMistakes: 'Letting knees collapse forward.'
    },
    {
      id: 'jump_squats', name: 'Jump Squats', muscleGroup: 'Legs & Glutes',
      type: 'reps', defaultValue: 12, caloriesPerUnit: 0.72, difficulty: 'Advanced',
      svgPose: 'squat', targetMuscles: ['Quads', 'Glutes', 'Calves'],
      instructions: ['Lower into a squat, then explode upward into a jump.', 'Land softly with bent knees directly into the next rep.'],
      breathingTip: 'Exhale forcefully on the jump.',
      commonMistakes: 'Landing with stiff locked knees.'
    },
    {
      id: 'forward_lunges', name: 'Forward Lunges', muscleGroup: 'Legs & Glutes',
      type: 'reps', defaultValue: 14, caloriesPerUnit: 0.48, difficulty: 'Beginner',
      svgPose: 'lunge', targetMuscles: ['Quads', 'Glutes'],
      instructions: ['Step forward and lower until both knees form 90-degree angles.', 'Push off your front heel back to standing and alternate legs.'],
      breathingTip: 'Inhale stepping forward, exhale pushing back.',
      commonMistakes: 'Front knee shooting past toes.'
    },
    {
      id: 'glute_bridges', name: 'Glute Bridges', muscleGroup: 'Legs & Glutes',
      type: 'reps', defaultValue: 15, caloriesPerUnit: 0.35, difficulty: 'Beginner',
      svgPose: 'bridge', targetMuscles: ['Glutes', 'Hamstrings'],
      instructions: ['Lie on your back with knees bent and feet flat.', 'Drive through heels to lift hips until shoulders-to-knees form a straight line.'],
      breathingTip: 'Exhale and squeeze glutes at the top.',
      commonMistakes: 'Over-arching the lower back.'
    },
    {
      id: 'wall_sit', name: 'Wall Sit', muscleGroup: 'Legs & Glutes',
      type: 'timer', defaultValue: 35, caloriesPerUnit: 0.15, difficulty: 'Intermediate',
      svgPose: 'squat', targetMuscles: ['Quads', 'Glutes'],
      instructions: ['Slide your back down a wall until thighs are parallel to the floor.', 'Hold with knees at 90 degrees and hands off your legs.'],
      breathingTip: 'Deep calm breaths to fight the burn.',
      commonMistakes: 'Resting hands on thighs.'
    },
    {
      id: 'calf_raises', name: 'Calf Raises', muscleGroup: 'Legs & Glutes',
      type: 'reps', defaultValue: 20, caloriesPerUnit: 0.2, difficulty: 'Beginner',
      svgPose: 'standing', targetMuscles: ['Calves'],
      instructions: ['Stand tall with feet hip-width apart.', 'Rise onto the balls of your feet, pause at the top, and lower slowly.'],
      breathingTip: 'Exhale lifting up.',
      commonMistakes: 'Bouncing too fast without a top pause.'
    },
    {
      id: 'donkey_kicks', name: 'Donkey Kicks', muscleGroup: 'Legs & Glutes',
      type: 'reps', defaultValue: 16, caloriesPerUnit: 0.32, difficulty: 'Beginner',
      svgPose: 'plank', targetMuscles: ['Glutes', 'Hamstrings'],
      instructions: ['Start on all fours.', 'Keeping knee bent at 90 degrees, kick one heel toward the ceiling, then alternate.'],
      breathingTip: 'Exhale as you kick up.',
      commonMistakes: 'Arching the lower back.'
    },
    {
      id: 'fire_hydrants', name: 'Fire Hydrants', muscleGroup: 'Legs & Glutes',
      type: 'reps', defaultValue: 16, caloriesPerUnit: 0.32, difficulty: 'Beginner',
      svgPose: 'plank', targetMuscles: ['Outer Glutes', 'Hip Abductors'],
      instructions: ['On all fours, lift one bent knee out to the side to hip height.', 'Lower with control and alternate sides.'],
      breathingTip: 'Exhale on the lift.',
      commonMistakes: 'Leaning torso to the opposite side.'
    },

    // --- STRETCHING (3 + Cobra above = 4) ---
    {
      id: 'childs_pose', name: "Child's Pose", muscleGroup: 'Stretching',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.05, difficulty: 'Beginner',
      svgPose: 'stretch', targetMuscles: ['Lower Back', 'Shoulders', 'Hips'],
      instructions: ['Kneel and sit hips back onto your heels.', 'Reach arms forward on the mat and rest your forehead down.'],
      breathingTip: 'Inhale deeply into your ribcage and lower back.',
      commonMistakes: 'Tensing shoulders toward your ears.'
    },
    {
      id: 'quad_stretch', name: 'Standing Quad Stretch', muscleGroup: 'Stretching',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.05, difficulty: 'Beginner',
      svgPose: 'standing', targetMuscles: ['Quads', 'Hip Flexors'],
      instructions: ['Stand tall, grab one ankle behind you, and pull heel toward glute.', 'Keep knees together and switch halfway.'],
      breathingTip: 'Slow steady breaths.',
      commonMistakes: 'Arching the lower back.'
    },
    {
      id: 'hamstring_stretch', name: 'Seated Hamstring Stretch', muscleGroup: 'Stretching',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.05, difficulty: 'Beginner',
      svgPose: 'stretch', targetMuscles: ['Hamstrings', 'Calves'],
      instructions: ['Sit with one leg extended and the other bent inward.', 'Hinge forward from the hips with a flat back until you feel a gentle stretch.'],
      breathingTip: 'Exhale as you fold slightly deeper.',
      commonMistakes: 'Rounding the upper back.'
    },
    {
      id: 'pigeon_pose', name: 'Pigeon Pose', muscleGroup: 'Stretching',
      type: 'timer', defaultValue: 30, caloriesPerUnit: 0.06, difficulty: 'Intermediate',
      svgPose: 'stretch', targetMuscles: ['Glutes', 'Hips', 'Piriformis'],
      instructions: ['Bring one knee forward bent across the mat while extending the back leg.', 'Lower torso gently over your front shin; switch halfway.'],
      breathingTip: 'Long slow exhales to release hip tension.',
      commonMistakes: 'Forcing the knee if hips are tight.'
    }
  ];

  // Animated inline SVG athletic figure generator with #C8F705 muscle highlight
  function getExerciseSVG(ex) {
    const pose = ex ? ex.svgPose : 'standing';
    const lime = '#C8F705';
    const body = '#E2E8F0';
    const floor = 'rgba(255,255,255,0.12)';

    if (pose === 'pushup') {
      return `
        <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="20" y1="132" x2="180" y2="132" stroke="${floor}" stroke-width="3" stroke-linecap="round"/>
          <g class="ex-svg-pushup">
            <circle cx="52" cy="72" r="11" fill="${body}"/>
            <path d="M58 84 L132 106" stroke="${body}" stroke-width="11" stroke-linecap="round"/>
            <path d="M68 88 L98 97" stroke="${lime}" stroke-width="11" stroke-linecap="round"/>
            <path d="M132 106 L166 128" stroke="${body}" stroke-width="9" stroke-linecap="round"/>
            <path d="M62 86 L54 128" stroke="${lime}" stroke-width="8" stroke-linecap="round"/>
          </g>
        </svg>`;
    }
    if (pose === 'plank') {
      return `
        <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="20" y1="132" x2="180" y2="132" stroke="${floor}" stroke-width="3" stroke-linecap="round"/>
          <g class="ex-svg-plank-pulse">
            <circle cx="46" cy="78" r="10" fill="${body}"/>
            <path d="M54 88 L128 96" stroke="${body}" stroke-width="11" stroke-linecap="round"/>
            <path d="M74 90 L114 94" stroke="${lime}" stroke-width="11" stroke-linecap="round"/>
            <path d="M128 96 L168 128" stroke="${body}" stroke-width="9" stroke-linecap="round"/>
            <path d="M58 90 L50 116 L66 128" stroke="${body}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </svg>`;
    }
    if (pose === 'squat') {
      return `
        <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="35" y1="142" x2="165" y2="142" stroke="${floor}" stroke-width="3" stroke-linecap="round"/>
          <g class="ex-svg-squat">
            <circle cx="100" cy="36" r="11" fill="${body}"/>
            <path d="M100 50 L96 90" stroke="${body}" stroke-width="12" stroke-linecap="round"/>
            <path d="M98 58 L66 72" stroke="${body}" stroke-width="7" stroke-linecap="round"/>
            <path d="M96 90 L76 114 L82 140" stroke="${lime}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M96 90 L118 114 L114 140" stroke="${lime}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </svg>`;
    }
    if (pose === 'crunch') {
      return `
        <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="20" y1="134" x2="180" y2="134" stroke="${floor}" stroke-width="3" stroke-linecap="round"/>
          <g class="ex-svg-crunch">
            <circle cx="52" cy="96" r="10" fill="${body}"/>
            <path d="M60 104 L106 126" stroke="${lime}" stroke-width="11" stroke-linecap="round"/>
            <path d="M56 100 L44 82" stroke="${body}" stroke-width="6" stroke-linecap="round"/>
          </g>
          <path d="M106 126 L136 96 L156 132" stroke="${body}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;
    }
    if (pose === 'jack') {
      return `
        <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="40" y1="144" x2="160" y2="144" stroke="${floor}" stroke-width="3" stroke-linecap="round"/>
          <g class="ex-svg-bob">
            <circle cx="100" cy="34" r="11" fill="${body}"/>
            <path d="M100 48 L100 94" stroke="${lime}" stroke-width="12" stroke-linecap="round"/>
            <path class="ex-svg-jack-arms" d="M100 58 L62 36" stroke="${lime}" stroke-width="7" stroke-linecap="round"/>
            <path class="ex-svg-jack-arms" d="M100 58 L138 36" stroke="${lime}" stroke-width="7" stroke-linecap="round"/>
            <path d="M100 94 L76 140" stroke="${body}" stroke-width="9" stroke-linecap="round"/>
            <path d="M100 94 L124 140" stroke="${body}" stroke-width="9" stroke-linecap="round"/>
          </g>
        </svg>`;
    }
    if (pose === 'kick') {
      return `
        <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="40" y1="144" x2="160" y2="144" stroke="${floor}" stroke-width="3" stroke-linecap="round"/>
          <g class="ex-svg-bob">
            <circle cx="98" cy="34" r="11" fill="${body}"/>
            <path d="M98 48 L98 94" stroke="${body}" stroke-width="12" stroke-linecap="round"/>
            <path d="M98 58 L72 78" stroke="${body}" stroke-width="7" stroke-linecap="round"/>
            <path d="M98 58 L124 72" stroke="${body}" stroke-width="7" stroke-linecap="round"/>
            <path d="M98 94 L94 140" stroke="${body}" stroke-width="9" stroke-linecap="round"/>
            <path class="ex-svg-kick" d="M98 94 L128 84 L126 112" stroke="${lime}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </svg>`;
    }
    if (pose === 'lunge') {
      return `
        <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="30" y1="142" x2="170" y2="142" stroke="${floor}" stroke-width="3" stroke-linecap="round"/>
          <g class="ex-svg-squat">
            <circle cx="96" cy="38" r="11" fill="${body}"/>
            <path d="M96 52 L96 92" stroke="${body}" stroke-width="12" stroke-linecap="round"/>
            <path d="M96 92 L134 98 L134 140" stroke="${lime}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M96 92 L68 122 L54 140" stroke="${lime}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </svg>`;
    }
    if (pose === 'bridge') {
      return `
        <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="20" y1="134" x2="180" y2="134" stroke="${floor}" stroke-width="3" stroke-linecap="round"/>
          <g class="ex-svg-plank-pulse">
            <circle cx="48" cy="122" r="10" fill="${body}"/>
            <path d="M56 126 L104 90 L132 100" stroke="${lime}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M132 100 L146 132" stroke="${body}" stroke-width="9" stroke-linecap="round"/>
          </g>
        </svg>`;
    }
    if (pose === 'superman') {
      return `
        <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="20" y1="132" x2="180" y2="132" stroke="${floor}" stroke-width="3" stroke-linecap="round"/>
          <g class="ex-svg-stretch">
            <circle cx="58" cy="96" r="10" fill="${body}"/>
            <path d="M26 88 L64 106 L124 114 L168 96" stroke="${lime}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </svg>`;
    }
    if (pose === 'stretch') {
      return `
        <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="20" y1="136" x2="180" y2="136" stroke="${floor}" stroke-width="3" stroke-linecap="round"/>
          <g class="ex-svg-stretch">
            <circle cx="66" cy="84" r="10" fill="${body}"/>
            <path d="M68 96 Q84 128 148 128" stroke="${lime}" stroke-width="11" stroke-linecap="round"/>
            <path d="M68 96 L56 132" stroke="${body}" stroke-width="8" stroke-linecap="round"/>
          </g>
        </svg>`;
    }
    // Default standing
    return `
      <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="40" y1="144" x2="160" y2="144" stroke="${floor}" stroke-width="3" stroke-linecap="round"/>
        <g class="ex-svg-bob">
          <circle cx="100" cy="34" r="11" fill="${body}"/>
          <path d="M100 48 L100 94" stroke="${body}" stroke-width="12" stroke-linecap="round"/>
          <path d="M100 58 L138 56" stroke="${lime}" stroke-width="8" stroke-linecap="round"/>
          <path d="M100 58 L76 74" stroke="${body}" stroke-width="7" stroke-linecap="round"/>
          <path d="M100 94 L84 140" stroke="${body}" stroke-width="9" stroke-linecap="round"/>
          <path d="M100 94 L116 140" stroke="${body}" stroke-width="9" stroke-linecap="round"/>
        </g>
      </svg>`;
  }

  function getById(id) {
    return EXERCISES.find(e => e.id === id) || EXERCISES[0];
  }

  function getAlternatives(exercise) {
    return EXERCISES.filter(e => e.id !== exercise.id && e.muscleGroup === exercise.muscleGroup).slice(0, 5);
  }

  const WORKOUT_PLANS = [
    // Body Part Routines
    {
      id: 'chest_beg', title: 'Chest & Upper Body', category: 'Chest', difficulty: 'Beginner',
      durationMin: 10, kcal: 85,
      items: ['jumping_jacks', 'incline_pushups', 'knee_pushups', 'arm_circles', 'incline_pushups', 'cobra_stretch']
    },
    {
      id: 'chest_int', title: 'Chest Sculptor', category: 'Chest', difficulty: 'Intermediate',
      durationMin: 14, kcal: 135,
      items: ['arm_circles', 'standard_pushups', 'wide_pushups', 'incline_pushups', 'standard_pushups', 'tricep_dips', 'cobra_stretch']
    },
    {
      id: 'chest_adv', title: 'Chest Powerhouse', category: 'Chest', difficulty: 'Advanced',
      durationMin: 18, kcal: 190,
      items: ['burpees', 'decline_pushups', 'diamond_pushups', 'hindu_pushups', 'wide_pushups', 'standard_pushups', 'cobra_stretch']
    },
    {
      id: 'abs_beg', title: 'Abs Starter Core', category: 'Abs & Core', difficulty: 'Beginner',
      durationMin: 9, kcal: 75,
      items: ['jumping_jacks', 'crunches', 'heel_touches', 'plank', 'crunches', 'cobra_stretch']
    },
    {
      id: 'abs_int', title: 'Six Pack Shred', category: 'Abs & Core', difficulty: 'Intermediate',
      durationMin: 14, kcal: 130,
      items: ['mountain_climbers', 'bicycle_crunches', 'russian_twists', 'leg_raises', 'side_plank', 'plank', 'cobra_stretch']
    },
    {
      id: 'abs_adv', title: 'Iron Core Assault', category: 'Abs & Core', difficulty: 'Advanced',
      durationMin: 17, kcal: 175,
      items: ['mountain_climbers', 'v_ups', 'flutter_kicks', 'hollow_hold', 'bicycle_crunches', 'russian_twists', 'side_plank']
    },
    {
      id: 'arms_beg', title: 'Arms Tone Up', category: 'Arms', difficulty: 'Beginner',
      durationMin: 9, kcal: 70,
      items: ['arm_circles', 'arm_scissors', 'tricep_dips', 'punches', 'knee_pushups', 'childs_pose']
    },
    {
      id: 'arms_int', title: 'Biceps & Triceps Blast', category: 'Arms', difficulty: 'Intermediate',
      durationMin: 13, kcal: 120,
      items: ['inchworms', 'tricep_dips', 'pike_pushups', 'plank_up_downs', 'diamond_pushups', 'punches']
    },
    {
      id: 'legs_beg', title: 'Legs & Glutes Foundation', category: 'Legs & Glutes', difficulty: 'Beginner',
      durationMin: 11, kcal: 105,
      items: ['high_knees', 'squats', 'glute_bridges', 'forward_lunges', 'donkey_kicks', 'calf_raises', 'quad_stretch']
    },
    {
      id: 'legs_int', title: 'Lower Body Burn', category: 'Legs & Glutes', difficulty: 'Intermediate',
      durationMin: 15, kcal: 155,
      items: ['butt_kicks', 'sumo_squats', 'forward_lunges', 'wall_sit', 'fire_hydrants', 'glute_bridges', 'hamstring_stretch']
    },
    {
      id: 'legs_adv', title: 'Explosive Leg Power', category: 'Legs & Glutes', difficulty: 'Advanced',
      durationMin: 18, kcal: 210,
      items: ['high_knees', 'jump_squats', 'forward_lunges', 'wall_sit', 'sumo_squats', 'calf_raises', 'pigeon_pose']
    },
    {
      id: 'back_beg', title: 'Shoulders & Back Posture', category: 'Shoulders & Back', difficulty: 'Beginner',
      durationMin: 10, kcal: 70,
      items: ['arm_circles', 'superman_hold', 'prone_y_raises', 'bird_dog', 'cat_cow', 'childs_pose']
    },
    {
      id: 'back_int', title: 'Back & Shoulder Armor', category: 'Shoulders & Back', difficulty: 'Intermediate',
      durationMin: 14, kcal: 115,
      items: ['inchworms', 'pike_pushups', 'swimmers', 'reverse_snow_angels', 'bird_dog', 'superman_hold', 'cat_cow']
    },
    {
      id: 'full_beg', title: 'Full Body Kickstart', category: 'Full Body', difficulty: 'Beginner',
      durationMin: 12, kcal: 115,
      items: ['jumping_jacks', 'squats', 'incline_pushups', 'crunches', 'glute_bridges', 'plank', 'childs_pose']
    },
    {
      id: 'full_int', title: 'Full Body Athletic', category: 'Full Body', difficulty: 'Intermediate',
      durationMin: 16, kcal: 175,
      items: ['high_knees', 'standard_pushups', 'sumo_squats', 'mountain_climbers', 'bicycle_crunches', 'tricep_dips', 'plank']
    },
    {
      id: 'full_adv', title: 'Full Body Pro Circuit', category: 'Full Body', difficulty: 'Advanced',
      durationMin: 20, kcal: 245,
      items: ['burpees', 'decline_pushups', 'jump_squats', 'v_ups', 'pike_pushups', 'mountain_climbers', 'hollow_hold']
    },

    // Discover Special Routines
    {
      id: 'hiit_7min', title: '7-Minute Classic HIIT', category: 'Discover', difficulty: 'Intermediate',
      durationMin: 7, kcal: 95,
      items: ['jumping_jacks', 'wall_sit', 'standard_pushups', 'crunches', 'squats', 'tricep_dips', 'plank', 'high_knees', 'forward_lunges']
    },
    {
      id: 'morning_stretch', title: 'Morning Wake-Up Stretch', category: 'Discover', difficulty: 'Beginner',
      durationMin: 6, kcal: 30,
      items: ['arm_circles', 'cat_cow', 'cobra_stretch', 'childs_pose', 'quad_stretch', 'hamstring_stretch']
    },
    {
      id: 'tabata_fat_burn', title: 'Fat Burning Tabata', category: 'Discover', difficulty: 'Advanced',
      durationMin: 12, kcal: 165,
      items: ['high_knees', 'burpees', 'mountain_climbers', 'jump_squats', 'shadow_boxing', 'flutter_kicks']
    },
    {
      id: 'sleepy_recovery', title: 'Sleepy Time Recovery Stretch', category: 'Discover', difficulty: 'Beginner',
      durationMin: 7, kcal: 25,
      items: ['cat_cow', 'childs_pose', 'pigeon_pose', 'hamstring_stretch', 'cobra_stretch']
    }
  ];

  const CHALLENGES = [
    {
      id: 'full_body_30',
      title: 'Full Body 30-Day Challenge',
      subtitle: 'Progressive total-body strength & fat burn',
      badge: '30 DAYS',
      baseWorkoutId: 'full_beg',
      midWorkoutId: 'full_int',
      hardWorkoutId: 'full_adv'
    },
    {
      id: 'six_pack_30',
      title: 'Six Pack Abs in 30 Days',
      subtitle: 'Core definition & oblique sculpting plan',
      badge: 'ABS FOCUS',
      baseWorkoutId: 'abs_beg',
      midWorkoutId: 'abs_int',
      hardWorkoutId: 'abs_adv'
    }
  ];

  return {
    EXERCISES,
    WORKOUT_PLANS,
    CHALLENGES,
    getById,
    getAlternatives,
    getExerciseSVG
  };
})();
