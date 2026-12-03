/* ==========================================================================
   Fit Buddy — Offline LocalStorage Manager, Streak Engine & Calculators
   ========================================================================== */

const FitStorage = (() => {
  const STORAGE_KEY = 'fit_buddy_app_state_v1';

  const DEFAULT_STATE = {
    onboarded: false,
    profile: {
      name: 'Athlete',
      gender: 'male',
      age: 26,
      heightCm: 175,
      weightKg: 74,
      targetWeightKg: 70,
      goal: 'build_muscle', // lose_weight | build_muscle | keep_fit | stamina
      focusAreas: ['full_body'],
      level: 'beginner', // beginner | intermediate | advanced
      weeklyGoalDays: 5
    },
    settings: {
      restSeconds: 25,
      prepSeconds: 10,
      voiceCoach: true,
      soundFx: true
    },
    history: [], // { id, workoutId, title, dateISO, durationSec, calories, exercisesCount }
    weightLogs: [], // { dateISO, weightKg }
    waterToday: {
      dateISO: '',
      glasses: 0
    },
    challenges: {
      full_body_30: { completedDays: [] },
      six_pack_30: { completedDays: [] }
    },
    customWorkouts: [] // { id, title, difficulty, items: [{ exerciseId, value }] }
  };

  function getTodayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredCloneSafe(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return deepMerge(structuredCloneSafe(DEFAULT_STATE), parsed);
    } catch (e) {
      return structuredCloneSafe(DEFAULT_STATE);
    }
  }

  function save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function resetAll() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    return structuredCloneSafe(DEFAULT_STATE);
  }

  function structuredCloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function deepMerge(target, source) {
    for (const key of Object.keys(source || {})) {
      if (
        source[key] &&
        typeof source[key] === 'object' &&
        !Array.isArray(source[key]) &&
        target[key] &&
        typeof target[key] === 'object'
      ) {
        deepMerge(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
    return target;
  }

  function calculateBMI(weightKg, heightCm) {
    const hM = (Number(heightCm) || 170) / 100;
    const w = Number(weightKg) || 70;
    if (hM <= 0) return { value: 22.0, category: 'Normal', color: '#22C55E' };
    const bmi = +(w / (hM * hM)).toFixed(1);
    let category = 'Normal';
    let color = '#22C55E';
    if (bmi < 18.5) { category = 'Underweight'; color = '#38BDF8'; }
    else if (bmi < 25) { category = 'Normal'; color = '#22C55E'; }
    else if (bmi < 30) { category = 'Overweight'; color = '#F59E0B'; }
    else { category = 'Obese'; color = '#EF4444'; }
    return { value: bmi, category, color };
  }

  function calculateDailyCalories(profile) {
    const w = Number(profile.weightKg) || 70;
    const h = Number(profile.heightCm) || 175;
    const a = Number(profile.age) || 26;
    const bmr = profile.gender === 'female'
      ? 10 * w + 6.25 * h - 5 * a - 161
      : 10 * w + 6.25 * h - 5 * a + 5;
    const mult = profile.level === 'advanced' ? 1.55 : profile.level === 'intermediate' ? 1.45 : 1.35;
    let tdee = Math.round(bmr * mult);
    if (profile.goal === 'lose_weight') tdee -= 400;
    else if (profile.goal === 'build_muscle') tdee += 300;
    return Math.max(1200, tdee);
  }

  function getWeekDatesMonSun() {
    const now = new Date();
    const dayIdx = (now.getDay() + 6) % 7; // Mon=0 .. Sun=6
    const monday = new Date(now);
    monday.setDate(now.getDate() - dayIdx);
    const days = [];
    const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      days.push({ label: labels[i], iso, isToday: iso === getTodayISO() });
    }
    return days;
  }

  function getCurrentStreak(history) {
    if (!history || !history.length) return 0;
    const doneSet = new Set(history.map(h => h.dateISO));
    let streak = 0;
    const cursor = new Date();
    const todayISO = getTodayISO();
    if (!doneSet.has(todayISO)) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (true) {
      const iso = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
      if (doneSet.has(iso)) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }

  function getWeeklySunSatCalories(history) {
    const now = new Date();
    const sun = new Date(now);
    sun.setDate(now.getDate() - now.getDay());
    const labels = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const result = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(sun);
      d.setDate(sun.getDate() + i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const kcal = history
        .filter(h => h.dateISO === iso)
        .reduce((sum, h) => sum + (Number(h.calories) || 0), 0);
      result.push({ label: labels[i], iso, kcal, isToday: iso === getTodayISO() });
    }
    return result;
  }

  return {
    getTodayISO,
    load,
    save,
    resetAll,
    calculateBMI,
    calculateDailyCalories,
    getWeekDatesMonSun,
    getCurrentStreak,
    getWeeklySunSatCalories
  };
})();
