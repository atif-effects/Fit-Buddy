/* ==========================================================================
   Fit Buddy — Main Application Controller (Routing, Onboarding, Charts, Builder)
   ========================================================================== */

const FitApp = (() => {
  let state = FitStorage.load();
  let currentTab = 'home';
  let workoutSubTab = 'body'; // body | discover | custom
  let bodyDifficultyFilter = 'All';
  let librarySearch = '';
  let libraryGroupFilter = 'All';

  // Onboarding state
  let wizardStep = 0; // 0 = Hero, 1..4 = Wizard steps
  let draftProfile = null;
  let heightUnit = 'cm';
  let weightUnit = 'kg';

  // Custom builder state
  let builderEditingId = null;
  let builderTitle = '';
  let builderItems = []; // [{ exerciseId, value }]

  function init() {
    syncWaterDay();
    FitAudio.setPreferences(state.settings.soundFx, state.settings.voiceCoach);

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }

    if (!state.onboarded) {
      openOnboarding(0);
    } else {
      renderAll();
    }
  }

  function syncWaterDay() {
    const today = FitStorage.getTodayISO();
    if (state.waterToday.dateISO !== today) {
      state.waterToday = { dateISO: today, glasses: 0 };
      FitStorage.save(state);
    }
  }

  function showToast(msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    container.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }

  function openModal(html) {
    const backdrop = document.getElementById('modal-backdrop');
    const sheet = document.getElementById('modal-sheet');
    sheet.innerHTML = html;
    backdrop.classList.remove('hidden');
  }

  function closeModal() {
    const backdrop = document.getElementById('modal-backdrop');
    backdrop.classList.add('hidden');
    document.getElementById('modal-sheet').innerHTML = '';
  }

  function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    document.querySelectorAll('.view-section').forEach(sec => {
      sec.classList.toggle('active', sec.id === `view-${tab}`);
    });
    renderAll();
    const main = document.getElementById('app-main');
    if (main) main.scrollTop = 0;
  }

  function renderAll() {
    if (currentTab === 'home') renderHome();
    else if (currentTab === 'workouts') renderWorkouts();
    else if (currentTab === 'progress') renderProgress();
    else if (currentTab === 'profile') renderProfile();
  }

  /* ========================================================================
     ONBOARDING HERO & 4-STEP WIZARD
     ======================================================================== */
  function openOnboarding(startStep = 0) {
    wizardStep = startStep;
    draftProfile = JSON.parse(JSON.stringify(state.profile));
    document.getElementById('onboarding-overlay').classList.remove('hidden');
    renderOnboarding();
  }

  function skipOnboarding() {
    state.onboarded = true;
    FitStorage.save(state);
    document.getElementById('onboarding-overlay').classList.add('hidden');
    renderAll();
  }

  function renderOnboarding() {
    const el = document.getElementById('onboarding-overlay');
    if (wizardStep === 0) {
      el.innerHTML = `
        <div class="welcome-hero">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div class="brand-lockup">
              <div class="brand-mark">FB</div>
              <div>
                <div class="font-display" style="font-size:20px;font-weight:800;letter-spacing:0.8px;">FIT BUDDY</div>
                <div style="font-size:10px;color:var(--text-secondary);letter-spacing:1.2px;">HOME WORKOUT COACH</div>
              </div>
            </div>
            <button class="btn btn-ghost btn-sm" onclick="FitApp.skipOnboarding()">Skip</button>
          </div>

          <div class="triptych-panels">
            <div class="triptych-panel">
              <svg viewBox="0 0 100 120" fill="none">
                <circle cx="50" cy="24" r="10" fill="#94A3B8"/>
                <path d="M50 36 L50 74 M50 44 L24 30 M50 44 L76 30 M50 74 L34 108 M50 74 L66 108" stroke="#94A3B8" stroke-width="7" stroke-linecap="round"/>
              </svg>
              <span class="triptych-tag">CARDIO</span>
            </div>
            <div class="triptych-panel center">
              <svg viewBox="0 0 120 130" fill="none">
                <circle cx="60" cy="26" r="12" fill="#F8FAFC"/>
                <path d="M60 40 L60 80" stroke="#C8F705" stroke-width="12" stroke-linecap="round"/>
                <path d="M60 48 L32 62 L24 44" stroke="#F8FAFC" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M60 48 L88 62 L96 44" stroke="#F8FAFC" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M60 80 L42 118 M60 80 L78 118" stroke="#C8F705" stroke-width="9" stroke-linecap="round"/>
              </svg>
              <span class="triptych-tag">STRENGTH</span>
            </div>
            <div class="triptych-panel">
              <svg viewBox="0 0 100 120" fill="none">
                <circle cx="30" cy="64" r="9" fill="#94A3B8"/>
                <path d="M36 72 L72 78 L90 100 M38 74 L32 100" stroke="#94A3B8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span class="triptych-tag">CORE</span>
            </div>
          </div>

          <div>
            <h1 class="hero-headline">
              STRONGER<br/>EVERY DAY.<br/><span class="text-accent">BETTER YOU.</span>
            </h1>
            <p class="text-muted" style="font-size:14px;margin-bottom:20px;">
              Zero equipment needed. Guided home workouts, animated form cues, and smart progress tracking — 100% offline.
            </p>
            <button class="btn btn-primary btn-full pulse-accent" style="font-size:16px;padding:16px;" onclick="FitApp.nextWizardStep(1)">
              GET STARTED →
            </button>
            <button class="btn btn-ghost btn-full" style="margin-top:8px;" onclick="FitApp.skipOnboarding()">
              Skip to Dashboard
            </button>
          </div>
        </div>
      `;
      return;
    }

    const dots = [1, 2, 3, 4].map(n => `<div class="wizard-dot ${n <= wizardStep ? 'active' : ''}"></div>`).join('');
    let bodyHtml = '';

    if (wizardStep === 1) {
      const goals = [
        { id: 'lose_weight', icon: '🔥', title: 'Lose Weight', desc: 'Torch calories with HIIT & cardio circuits' },
        { id: 'build_muscle', icon: '💪', title: 'Build Muscle', desc: 'Progressive bodyweight strength & hypertrophy' },
        { id: 'keep_fit', icon: '⚡', title: 'Keep Fit', desc: 'Balanced daily movement & mobility' },
        { id: 'stamina', icon: '🏃', title: 'Increase Stamina', desc: 'Endurance intervals & conditioning' }
      ];
      bodyHtml = `
        <span class="badge badge-accent">STEP 1 OF 4</span>
        <h2 class="font-display" style="font-size:32px;text-transform:uppercase;margin-top:8px;">What's your primary goal?</h2>
        <div class="option-grid">
          ${goals.map(g => `
            <button class="option-card ${draftProfile.goal === g.id ? 'selected' : ''}" onclick="FitApp.setDraftField('goal','${g.id}')">
              <div class="option-icon">${g.icon}</div>
              <div>
                <div style="font-weight:800;font-size:15px;">${g.title}</div>
                <div style="font-size:12px;color:var(--text-secondary);">${g.desc}</div>
              </div>
            </button>
          `).join('')}
        </div>
      `;
    } else if (wizardStep === 2) {
      const areas = [
        { id: 'full_body', icon: '⚡', title: 'Full Body' },
        { id: 'chest', icon: '🛡️', title: 'Chest' },
        { id: 'abs', icon: '🧱', title: 'Abs & Core' },
        { id: 'arms', icon: '💪', title: 'Arms' },
        { id: 'legs', icon: '🦵', title: 'Legs & Glutes' },
        { id: 'back', icon: '🦅', title: 'Back & Shoulders' }
      ];
      bodyHtml = `
        <span class="badge badge-accent">STEP 2 OF 4</span>
        <h2 class="font-display" style="font-size:32px;text-transform:uppercase;margin-top:8px;">Target focus areas</h2>
        <p class="text-muted" style="font-size:13px;">Select one or more muscle groups to prioritize.</p>
        <div class="option-grid cols-2">
          ${areas.map(a => `
            <button class="option-card ${draftProfile.focusAreas.includes(a.id) ? 'selected' : ''}" onclick="FitApp.toggleDraftFocus('${a.id}')">
              <div class="option-icon">${a.icon}</div>
              <div style="font-weight:800;font-size:14px;">${a.title}</div>
            </button>
          `).join('')}
        </div>
      `;
    } else if (wizardStep === 3) {
      const levels = [
        { id: 'beginner', icon: '🌱', title: 'Beginner', desc: 'Standard reps & generous 30s rest' },
        { id: 'intermediate', icon: '⚡', title: 'Intermediate', desc: '+15% reps & balanced 25s rest' },
        { id: 'advanced', icon: '🔥', title: 'Advanced', desc: '+30% reps & intense 15s rest' }
      ];
      bodyHtml = `
        <span class="badge badge-accent">STEP 3 OF 4</span>
        <h2 class="font-display" style="font-size:32px;text-transform:uppercase;margin-top:8px;">Your fitness level</h2>
        <div class="option-grid">
          ${levels.map(l => `
            <button class="option-card ${draftProfile.level === l.id ? 'selected' : ''}" onclick="FitApp.setDraftField('level','${l.id}')">
              <div class="option-icon">${l.icon}</div>
              <div>
                <div style="font-weight:800;font-size:15px;">${l.title}</div>
                <div style="font-size:12px;color:var(--text-secondary);">${l.desc}</div>
              </div>
            </button>
          `).join('')}
        </div>
      `;
    } else if (wizardStep === 4) {
      const bmi = FitStorage.calculateBMI(draftProfile.weightKg, draftProfile.heightCm);
      const dailyCal = FitStorage.calculateDailyCalories(draftProfile);
      const dispH = heightUnit === 'cm' ? draftProfile.heightCm : +(draftProfile.heightCm / 30.48).toFixed(1);
      const dispW = weightUnit === 'kg' ? draftProfile.weightKg : Math.round(draftProfile.weightKg * 2.20462);
      const dispTW = weightUnit === 'kg' ? draftProfile.targetWeightKg : Math.round(draftProfile.targetWeightKg * 2.20462);

      bodyHtml = `
        <span class="badge badge-accent">STEP 4 OF 4</span>
        <h2 class="font-display" style="font-size:30px;text-transform:uppercase;margin-top:6px;">Body metrics & goal</h2>
        <div style="margin-top:12px;">
          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label">Name</label>
              <input class="form-input" id="wiz-name" value="${escapeHtml(draftProfile.name)}" oninput="FitApp.updateDraftInput('name', this.value)" />
            </div>
            <div class="form-group">
              <label class="form-label">Gender</label>
              <select class="form-select" onchange="FitApp.updateDraftInput('gender', this.value)">
                <option value="male" ${draftProfile.gender === 'male' ? 'selected' : ''}>Male</option>
                <option value="female" ${draftProfile.gender === 'female' ? 'selected' : ''}>Female</option>
              </select>
            </div>
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label">Age</label>
              <input type="number" class="form-input" value="${draftProfile.age}" oninput="FitApp.updateDraftInput('age', Number(this.value))" />
            </div>
            <div class="form-group">
              <label class="form-label">Height (${heightUnit}) <a href="javascript:void(0)" style="color:var(--accent);text-decoration:none;margin-left:6px;" onclick="FitApp.toggleUnits('h')">Switch</a></label>
              <input type="number" step="0.1" class="form-input" value="${dispH}" oninput="FitApp.updateDraftHeight(this.value)" />
            </div>
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label">Weight (${weightUnit}) <a href="javascript:void(0)" style="color:var(--accent);text-decoration:none;margin-left:6px;" onclick="FitApp.toggleUnits('w')">Switch</a></label>
              <input type="number" step="0.5" class="form-input" value="${dispW}" oninput="FitApp.updateDraftWeight('weightKg', this.value)" />
            </div>
            <div class="form-group">
              <label class="form-label">Target (${weightUnit})</label>
              <input type="number" step="0.5" class="form-input" value="${dispTW}" oninput="FitApp.updateDraftWeight('targetWeightKg', this.value)" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Weekly Goal: <span class="text-accent">${draftProfile.weeklyGoalDays} Days / Week</span></label>
            <input type="range" min="3" max="7" value="${draftProfile.weeklyGoalDays}" style="width:100%;accent-color:#C8F705;"
                   oninput="FitApp.setDraftField('weeklyGoalDays', Number(this.value))" />
          </div>
          <div class="card card-accent" style="padding:12px 14px;display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div class="section-label">Calculated BMI</div>
              <div style="font-weight:800;font-size:18px;">${bmi.value} <span style="color:${bmi.color};font-size:13px;">(${bmi.category})</span></div>
            </div>
            <div style="text-align:right;">
              <div class="section-label">Daily Target</div>
              <div style="font-weight:800;font-size:18px;color:var(--accent);">${dailyCal} kcal</div>
            </div>
          </div>
        </div>
      `;
    }

    el.innerHTML = `
      <div class="wizard-container">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <button class="btn btn-ghost btn-sm" onclick="FitApp.nextWizardStep(${wizardStep - 1})">← Back</button>
            <button class="btn btn-ghost btn-sm" onclick="FitApp.skipOnboarding()">Skip</button>
          </div>
          <div class="wizard-progress">${dots}</div>
          ${bodyHtml}
        </div>
        <div style="padding-top:16px;">
          ${wizardStep < 4
            ? `<button class="btn btn-primary btn-full" onclick="FitApp.nextWizardStep(${wizardStep + 1})">CONTINUE →</button>`
            : `<button class="btn btn-primary btn-full pulse-accent" onclick="FitApp.finishOnboarding()">START MY PLAN ✓</button>`}
        </div>
      </div>
    `;
  }

  function nextWizardStep(step) {
    wizardStep = Math.max(0, Math.min(4, step));
    renderOnboarding();
  }

  function setDraftField(field, val) {
    draftProfile[field] = val;
    renderOnboarding();
  }

  function updateDraftInput(field, val) {
    draftProfile[field] = val;
  }

  function toggleUnits(type) {
    if (type === 'h') heightUnit = heightUnit === 'cm' ? 'ft' : 'cm';
    else weightUnit = weightUnit === 'kg' ? 'lbs' : 'kg';
    renderOnboarding();
  }

  function updateDraftHeight(val) {
    const n = Number(val) || 170;
    draftProfile.heightCm = heightUnit === 'cm' ? Math.round(n) : Math.round(n * 30.48);
  }

  function updateDraftWeight(field, val) {
    const n = Number(val) || 70;
    draftProfile[field] = weightUnit === 'kg' ? +n.toFixed(1) : +(n / 2.20462).toFixed(1);
  }

  function toggleDraftFocus(area) {
    const idx = draftProfile.focusAreas.indexOf(area);
    if (idx >= 0 && draftProfile.focusAreas.length > 1) draftProfile.focusAreas.splice(idx, 1);
    else if (idx < 0) draftProfile.focusAreas.push(area);
    renderOnboarding();
  }

  function finishOnboarding() {
    if (!draftProfile.name || !draftProfile.name.trim()) draftProfile.name = 'Athlete';
    state.profile = draftProfile;
    state.onboarded = true;
    state.settings.restSeconds = draftProfile.level === 'advanced' ? 15 : draftProfile.level === 'intermediate' ? 25 : 30;
    if (!state.weightLogs.length) {
      state.weightLogs.push({ dateISO: FitStorage.getTodayISO(), weightKg: state.profile.weightKg });
    }
    FitStorage.save(state);
    document.getElementById('onboarding-overlay').classList.add('hidden');
    showToast('Personal plan ready!');
    renderAll();
  }

  /* ========================================================================
     HOME DASHBOARD
     ======================================================================== */
  function renderHome() {
    const el = document.getElementById('view-home');
    const weekDays = FitStorage.getWeekDatesMonSun();
    const doneDates = new Set(state.history.map(h => h.dateISO));
    const workoutsThisWeek = weekDays.filter(d => doneDates.has(d.iso)).length;
    const goalDays = state.profile.weeklyGoalDays || 5;
    const pct = Math.min(100, Math.round((workoutsThisWeek / goalDays) * 100));
    const streak = FitStorage.getCurrentStreak(state.history);

    const totalKcal = state.history.reduce((s, h) => s + (h.calories || 0), 0);
    const totalWorkouts = state.history.length;
    const totalMins = Math.round(state.history.reduce((s, h) => s + (h.durationSec || 0), 0) / 60);

    const weeklyBars = FitStorage.getWeeklySunSatCalories(state.history);
    const maxKcal = Math.max(100, ...weeklyBars.map(b => b.kcal));
    const avgKcal = Math.round(weeklyBars.reduce((s, b) => s + b.kcal, 0) / 7);

    const circ = 2 * Math.PI * 34;
    const ringOffset = circ * (1 - pct / 100);

    // Pick recommended workout matching user level & focus
    const levelMap = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
    const userLevelLabel = levelMap[state.profile.level] || 'Beginner';
    const featured = FitExercises.WORKOUT_PLANS.find(w => w.difficulty === userLevelLabel) || FitExercises.WORKOUT_PLANS[0];

    const initial = (state.profile.name || 'A').trim().charAt(0).toUpperCase();

    el.innerHTML = `
      <header class="home-header">
        <div class="user-avatar-chip">
          <div class="avatar-circle">${escapeHtml(initial)}</div>
          <div>
            <div class="greeting-sub">WELCOME BACK,</div>
            <div class="greeting-name">${escapeHtml(state.profile.name)}</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <span class="badge badge-accent">${userLevelLabel}</span>
          <button class="icon-btn ${state.settings.soundFx ? 'active' : ''}" onclick="FitApp.quickToggleSound()" title="Sound FX">
            ${state.settings.soundFx ? '🔔' : '🔕'}
          </button>
        </div>
      </header>

      <!-- Weekly Progress Hero Card -->
      <div class="card card-accent progress-hero-card stagger-item">
        <div>
          <div class="section-label">This Week's Progress</div>
          <div class="progress-pct">${pct}%</div>
          <span class="badge badge-accent">${pct >= 100 ? 'Goal Crushed! 🏆' : 'Keep it up! ⚡'}</span>
        </div>
        <div class="ring-wrapper">
          <svg viewBox="0 0 84 84">
            <circle class="ring-track" cx="42" cy="42" r="34"/>
            <circle class="ring-fill" cx="42" cy="42" r="34" stroke-dasharray="${circ}" stroke-dashoffset="${ringOffset}"/>
          </svg>
          <div class="ring-center-icon" style="font-size:24px;">🏃</div>
        </div>
      </div>

      <!-- This Week Streak Strip -->
      <div class="card stagger-item" style="margin-bottom:14px;padding:14px 16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="section-label">This Week</span>
          <span style="font-size:12px;font-weight:800;color:var(--accent);">${workoutsThisWeek} of ${goalDays} Workouts · ${streak}d 🔥</span>
        </div>
        <div class="streak-strip">
          ${weekDays.map(d => {
            const isDone = doneDates.has(d.iso);
            return `
              <div class="day-pill ${isDone ? 'done' : ''} ${d.isToday ? 'today' : ''}">
                <span class="day-pill-label">${d.label}</span>
                <div class="day-pill-dot">${isDone ? '✓' : '·'}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- 3-Column Activity KPI Row -->
      <div class="kpi-grid stagger-item">
        <div class="kpi-card">
          <div class="kpi-icon">🔥</div>
          <div class="kpi-value">${totalKcal}</div>
          <div class="kpi-label">KCAL</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon">🏋️</div>
          <div class="kpi-value">${totalWorkouts}</div>
          <div class="kpi-label">Workouts</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon">⏱️</div>
          <div class="kpi-value">${totalMins}</div>
          <div class="kpi-label">Minutes</div>
        </div>
      </div>

      <!-- Quick Water Intake Counter -->
      <div class="card water-bar stagger-item" style="padding:12px 16px;">
        <div>
          <div class="section-label">Water Intake</div>
          <div style="font-weight:800;font-size:14px;margin-top:2px;">${state.waterToday.glasses} / 8 Glasses</div>
        </div>
        <div class="water-drops">
          ${Array.from({ length: 8 }, (_, i) => `<div class="water-drop ${i < state.waterToday.glasses ? 'filled' : ''}"></div>`).join('')}
        </div>
        <button class="btn btn-secondary btn-sm" onclick="FitApp.addWater()">+1 💧</button>
      </div>

      <!-- Calories Weekly Bar Chart -->
      <div class="card stagger-item" style="margin-bottom:14px;">
        <div class="chart-header">
          <div>
            <div class="section-label">Calories</div>
            <div style="font-size:12px;color:var(--text-secondary);">Weekly Activity</div>
          </div>
          <div style="text-align:right;">
            <div class="section-label">Weekly Average</div>
            <div class="font-display text-accent" style="font-size:20px;font-weight:800;">${avgKcal} CAL</div>
          </div>
        </div>
        <div class="bar-chart">
          ${weeklyBars.map(b => {
            const hPct = b.kcal > 0 ? Math.max(18, Math.round((b.kcal / maxKcal) * 100)) : 14;
            return `
              <div class="bar-col ${b.isToday ? 'highlight' : ''}">
                <div class="bar-track">
                  <div class="bar-fill" style="height:${hPct}%" title="${b.kcal} kcal"></div>
                </div>
                <span class="bar-day">${b.label}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Featured 30-Day Challenges -->
      <div class="section-head">
        <h3 class="section-title">30-Day Challenges</h3>
        <span class="badge badge-neutral">Progressive</span>
      </div>
      <div class="challenge-grid stagger-item">
        ${FitExercises.CHALLENGES.map(ch => {
          const doneCount = (state.challenges[ch.id]?.completedDays || []).length;
          const chPct = Math.round((doneCount / 30) * 100);
          return `
            <div class="card card-interactive challenge-card" onclick="FitApp.openChallengeModal('${ch.id}')">
              <span class="badge badge-accent">${ch.badge}</span>
              <div style="font-weight:800;font-size:14px;margin-top:8px;line-height:1.25;">${ch.title}</div>
              <div style="font-size:11px;color:var(--text-secondary);margin-top:4px;">${doneCount}/30 Days Done</div>
              <div class="challenge-progress-bar">
                <div class="challenge-progress-fill" style="width:${chPct}%"></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Personalized Plan -->
      <div class="section-head">
        <h3 class="section-title">Personalized Plan</h3>
        <button class="btn btn-ghost btn-sm" onclick="FitApp.switchTab('workouts')">View All</button>
      </div>
      <div class="card featured-workout-card stagger-item">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;">
          <div>
            <span class="badge badge-accent">${featured.category} · ${featured.difficulty}</span>
            <h4 class="font-display" style="font-size:26px;font-weight:800;text-transform:uppercase;margin-top:6px;">${featured.title}</h4>
            <div style="font-size:13px;color:var(--text-secondary);margin-top:2px;">
              ${featured.durationMin} MIN · ${featured.items.length} Exercises · ~${featured.kcal} kcal
            </div>
          </div>
          <div class="workout-thumb" style="width:64px;height:64px;">
            ${FitExercises.getExerciseSVG(FitExercises.getById(featured.items[0]))}
          </div>
        </div>
        <button class="btn btn-primary btn-full" onclick="FitApp.launchPlan('${featured.id}')">Start Workout ▶</button>
      </div>
    `;
  }

  function addWater() {
    syncWaterDay();
    state.waterToday.glasses = Math.min(8, state.waterToday.glasses + 1);
    FitStorage.save(state);
    FitAudio.playTick();
    renderHome();
  }

  function quickToggleSound() {
    state.settings.soundFx = !state.settings.soundFx;
    FitAudio.setPreferences(state.settings.soundFx, state.settings.voiceCoach);
    FitStorage.save(state);
    showToast(state.settings.soundFx ? 'Sound FX On' : 'Sound FX Muted');
    renderHome();
  }

  function openChallengeModal(challengeId) {
    const ch = FitExercises.CHALLENGES.find(c => c.id === challengeId);
    if (!ch) return;
    const completed = state.challenges[challengeId]?.completedDays || [];
    const nextDay = completed.length + 1;

    const cells = Array.from({ length: 30 }, (_, i) => {
      const day = i + 1;
      const isRest = day % 7 === 0;
      const isDone = completed.includes(day);
      const isCurrent = day === nextDay;
      const isLocked = day > nextDay;
      const cls = isDone ? 'completed' : isCurrent ? 'current' : isLocked ? 'locked' : '';
      return `
        <div class="day30-cell ${cls} ${isRest ? 'rest-day' : ''}"
             onclick="${isLocked ? '' : `FitApp.launchChallengeDay('${challengeId}', ${day}, ${isRest})`}">
          <div style="font-size:10px;opacity:0.8;">DAY</div>
          <div style="font-size:16px;font-weight:800;">${day}</div>
          <div style="font-size:9px;margin-top:2px;">${isDone ? '✓' : isRest ? 'REST' : isLocked ? '🔒' : 'GO'}</div>
        </div>
      `;
    }).join('');

    openModal(`
      <div class="sheet-handle"></div>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
        <div>
          <span class="badge badge-accent">${completed.length}/30 COMPLETED</span>
          <h3 class="font-display" style="font-size:26px;text-transform:uppercase;margin-top:6px;">${ch.title}</h3>
          <p class="text-muted" style="font-size:12px;">${ch.subtitle}</p>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="FitApp.closeModal()">Close</button>
      </div>
      <div class="day30-grid">${cells}</div>
    `);
  }

  function launchChallengeDay(challengeId, day, isRest) {
    if (isRest) {
      if (!state.challenges[challengeId].completedDays.includes(day)) {
        state.challenges[challengeId].completedDays.push(day);
        FitStorage.save(state);
        showToast(`Day ${day} Rest Day logged!`);
        openChallengeModal(challengeId);
        renderHome();
      }
      return;
    }
    const ch = FitExercises.CHALLENGES.find(c => c.id === challengeId);
    const planId = day <= 10 ? ch.baseWorkoutId : day <= 20 ? ch.midWorkoutId : ch.hardWorkoutId;
    const basePlan = FitExercises.WORKOUT_PLANS.find(p => p.id === planId);
    closeModal();
    FitPlayer.open(
      { ...basePlan, title: `${ch.title} · Day ${day}` },
      state,
      () => renderAll(),
      { challengeId, day }
    );
  }

  /* ========================================================================
     WORKOUTS TAB (Body Parts | Discover | Custom)
     ======================================================================== */
  function setWorkoutSubTab(sub) {
    workoutSubTab = sub;
    renderWorkouts();
  }

  function setBodyDiff(diff) {
    bodyDifficultyFilter = diff;
    renderWorkouts();
  }

  function setLibraryGroup(grp) {
    libraryGroupFilter = grp;
    renderWorkouts();
  }

  function setLibrarySearch(q) {
    librarySearch = q;
    renderWorkouts();
  }

  function renderWorkouts() {
    const el = document.getElementById('view-workouts');

    let contentHtml = '';
    if (workoutSubTab === 'body') {
      const diffs = ['All', 'Beginner', 'Intermediate', 'Advanced'];
      const plans = FitExercises.WORKOUT_PLANS.filter(p => p.category !== 'Discover' && (bodyDifficultyFilter === 'All' || p.difficulty === bodyDifficultyFilter));

      contentHtml = `
        <div class="filter-chips">
          ${diffs.map(d => `<button class="chip ${bodyDifficultyFilter === d ? 'active' : ''}" onclick="FitApp.setBodyDiff('${d}')">${d}</button>`).join('')}
        </div>
        <div class="workout-list">
          ${plans.map(p => `
            <div class="card card-interactive workout-row-card stagger-item" onclick="FitApp.launchPlan('${p.id}')">
              <div class="workout-thumb">${FitExercises.getExerciseSVG(FitExercises.getById(p.items[0]))}</div>
              <div class="workout-meta">
                <div class="workout-title">${p.title}</div>
                <div class="workout-sub">
                  <span class="text-accent">${p.difficulty}</span>
                  <span>${p.durationMin} min</span>
                  <span>${p.items.length} ex</span>
                  <span>~${p.kcal} kcal</span>
                </div>
              </div>
              <button class="icon-btn" style="background:var(--accent);color:var(--on-accent);border:none;">▶</button>
            </div>
          `).join('')}
        </div>
      `;
    } else if (workoutSubTab === 'discover') {
      const quickPlans = FitExercises.WORKOUT_PLANS.filter(p => p.category === 'Discover');
      const groups = ['All', 'Warm-up & Cardio', 'Chest', 'Abs & Core', 'Arms', 'Shoulders & Back', 'Legs & Glutes', 'Stretching'];
      const filteredEx = FitExercises.EXERCISES.filter(ex => {
        const matchGrp = libraryGroupFilter === 'All' || ex.muscleGroup === libraryGroupFilter;
        const q = librarySearch.trim().toLowerCase();
        const matchQ = !q || ex.name.toLowerCase().includes(q) || ex.muscleGroup.toLowerCase().includes(q);
        return matchGrp && matchQ;
      });

      contentHtml = `
        <div class="section-label" style="margin-bottom:8px;">Quick Routines</div>
        <div class="workout-list" style="margin-bottom:18px;">
          ${quickPlans.map(p => `
            <div class="card card-interactive workout-row-card" onclick="FitApp.launchPlan('${p.id}')">
              <div class="workout-thumb">${FitExercises.getExerciseSVG(FitExercises.getById(p.items[0]))}</div>
              <div class="workout-meta">
                <div class="workout-title">${p.title}</div>
                <div class="workout-sub">
                  <span class="text-accent">${p.difficulty}</span>
                  <span>${p.durationMin} min</span>
                  <span>~${p.kcal} kcal</span>
                </div>
              </div>
              <button class="icon-btn" style="background:var(--accent);color:var(--on-accent);border:none;">▶</button>
            </div>
          `).join('')}
        </div>

        <div class="section-head">
          <h3 class="section-title">Exercise Library (${filteredEx.length})</h3>
        </div>
        <div class="search-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/></svg>
          <input type="text" placeholder="Search 50+ bodyweight exercises..." value="${escapeHtml(librarySearch)}" oninput="FitApp.setLibrarySearch(this.value)" />
        </div>
        <div class="filter-chips">
          ${groups.map(g => `<button class="chip ${libraryGroupFilter === g ? 'active' : ''}" onclick="FitApp.setLibraryGroup('${g}')">${g}</button>`).join('')}
        </div>
        <div class="workout-list">
          ${filteredEx.map(ex => `
            <div class="card card-interactive workout-row-card" onclick="FitApp.openExercisePreview('${ex.id}')">
              <div class="workout-thumb">${FitExercises.getExerciseSVG(ex)}</div>
              <div class="workout-meta">
                <div class="workout-title">${ex.name}</div>
                <div class="workout-sub">
                  <span>${ex.muscleGroup}</span>
                  <span class="text-accent">${ex.type === 'timer' ? ex.defaultValue + 's' : 'x' + ex.defaultValue + ' reps'}</span>
                </div>
              </div>
              <span class="badge badge-neutral">Form</span>
            </div>
          `).join('')}
        </div>
      `;
    } else {
      // Custom Workout Builder & Saved Custom List
      contentHtml = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div>
            <div class="section-label">Your Routines</div>
            <div style="font-size:13px;color:var(--text-secondary);">Build and save custom home circuits</div>
          </div>
          <button class="btn btn-primary btn-sm" onclick="FitApp.openCustomBuilder()">+ New Routine</button>
        </div>
        ${state.customWorkouts.length === 0 ? `
          <div class="card" style="text-align:center;padding:30px 18px;">
            <div style="font-size:32px;margin-bottom:8px;">⚡</div>
            <div style="font-weight:800;font-size:16px;">No Custom Workouts Yet</div>
            <p class="text-muted" style="font-size:13px;margin:6px 0 16px;">Pick your favorite exercises, set custom reps or timers, and save them offline.</p>
            <button class="btn btn-primary" onclick="FitApp.openCustomBuilder()">Create Custom Workout</button>
          </div>
        ` : `
          <div class="workout-list">
            ${state.customWorkouts.map(cw => `
              <div class="card workout-row-card">
                <div class="workout-thumb">${FitExercises.getExerciseSVG(FitExercises.getById(cw.items[0]?.exerciseId))}</div>
                <div class="workout-meta">
                  <div class="workout-title">${escapeHtml(cw.title)}</div>
                  <div class="workout-sub">
                    <span>${cw.items.length} Exercises</span>
                    <span class="text-accent">Custom</span>
                  </div>
                </div>
                <div style="display:flex;gap:6px;">
                  <button class="icon-btn" onclick="FitApp.openCustomBuilder('${cw.id}')" title="Edit">✎</button>
                  <button class="icon-btn" onclick="FitApp.deleteCustomWorkout('${cw.id}')" title="Delete">🗑</button>
                  <button class="icon-btn" style="background:var(--accent);color:var(--on-accent);border:none;" onclick="FitApp.launchCustom('${cw.id}')">▶</button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      `;
    }

    el.innerHTML = `
      <div style="margin-bottom:14px;">
        <div class="section-label">Training Library</div>
        <h2 class="font-display" style="font-size:30px;font-weight:800;text-transform:uppercase;">Workouts</h2>
      </div>
      <div class="segmented-control">
        <button class="seg-btn ${workoutSubTab === 'body' ? 'active' : ''}" onclick="FitApp.setWorkoutSubTab('body')">Body Parts</button>
        <button class="seg-btn ${workoutSubTab === 'discover' ? 'active' : ''}" onclick="FitApp.setWorkoutSubTab('discover')">Discover</button>
        <button class="seg-btn ${workoutSubTab === 'custom' ? 'active' : ''}" onclick="FitApp.setWorkoutSubTab('custom')">Custom</button>
      </div>
      ${contentHtml}
    `;
  }

  function launchPlan(planId) {
    const plan = FitExercises.WORKOUT_PLANS.find(p => p.id === planId);
    if (!plan) return;
    FitPlayer.open(plan, state, () => renderAll());
  }

  function launchCustom(customId) {
    const cw = state.customWorkouts.find(c => c.id === customId);
    if (!cw || !cw.items.length) return;
    FitPlayer.open({ id: cw.id, title: cw.title, difficulty: 'Custom', items: cw.items }, state, () => renderAll());
  }

  function openExercisePreview(exId) {
    const ex = FitExercises.getById(exId);
    openModal(`
      <div class="sheet-handle"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div>
          <span class="badge badge-accent">${ex.muscleGroup} · ${ex.difficulty}</span>
          <h3 class="font-display" style="font-size:26px;text-transform:uppercase;margin-top:4px;">${ex.name}</h3>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="FitApp.closeModal()">Close</button>
      </div>
      <div class="exercise-svg-stage" style="height:170px;max-width:100%;margin-bottom:14px;">
        ${FitExercises.getExerciseSVG(ex)}
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
        ${ex.targetMuscles.map(m => `<span class="badge badge-neutral">${m}</span>`).join('')}
      </div>
      <ol style="padding-left:18px;color:var(--text-secondary);font-size:13px;display:grid;gap:6px;margin-bottom:12px;">
        ${ex.instructions.map(s => `<li>${s}</li>`).join('')}
      </ol>
      <div class="card" style="padding:12px;margin-bottom:8px;">
        <div class="section-label text-accent">Breathing Tip</div>
        <p style="font-size:13px;">${ex.breathingTip}</p>
      </div>
      <div class="card" style="padding:12px;">
        <div class="section-label" style="color:#FCA5A5;">Common Mistakes</div>
        <p style="font-size:13px;color:var(--text-secondary);">${ex.commonMistakes}</p>
      </div>
    `);
  }

  /* Custom Workout Builder Modal */
  function openCustomBuilder(editId = null) {
    builderEditingId = editId;
    if (editId) {
      const cw = state.customWorkouts.find(c => c.id === editId);
      builderTitle = cw ? cw.title : 'My Routine';
      builderItems = cw ? JSON.parse(JSON.stringify(cw.items)) : [];
    } else {
      builderTitle = 'My Home Circuit';
      builderItems = [
        { exerciseId: 'jumping_jacks', value: 30 },
        { exerciseId: 'standard_pushups', value: 12 },
        { exerciseId: 'squats', value: 15 }
      ];
    }
    renderBuilderModal();
  }

  function renderBuilderModal() {
    openModal(`
      <div class="sheet-handle"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 class="font-display" style="font-size:24px;text-transform:uppercase;">${builderEditingId ? 'Edit' : 'Create'} Custom Workout</h3>
        <button class="btn btn-ghost btn-sm" onclick="FitApp.closeModal()">Cancel</button>
      </div>
      <div class="form-group">
        <label class="form-label">Routine Name</label>
        <input class="form-input" value="${escapeHtml(builderTitle)}" oninput="FitApp.setBuilderTitle(this.value)" />
      </div>
      <div class="section-label" style="margin-bottom:8px;">Selected Exercises (${builderItems.length})</div>
      <div style="max-height:200px;overflow-y:auto;margin-bottom:12px;">
        ${builderItems.map((item, idx) => {
          const ex = FitExercises.getById(item.exerciseId);
          return `
            <div class="card" style="padding:10px 12px;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <div style="flex:1;min-width:0;">
                <div style="font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${ex.name}</div>
                <div style="font-size:11px;color:var(--accent);">${ex.type === 'timer' ? item.value + 's' : 'x' + item.value + ' reps'}</div>
              </div>
              <div style="display:flex;gap:4px;">
                <button class="icon-btn" style="width:28px;height:28px;font-size:12px;" onclick="FitApp.builderStepVal(${idx}, -1)">−</button>
                <button class="icon-btn" style="width:28px;height:28px;font-size:12px;" onclick="FitApp.builderStepVal(${idx}, 1)">+</button>
                <button class="icon-btn" style="width:28px;height:28px;font-size:12px;" onclick="FitApp.builderMove(${idx}, -1)">↑</button>
                <button class="icon-btn" style="width:28px;height:28px;font-size:12px;" onclick="FitApp.builderMove(${idx}, 1)">↓</button>
                <button class="icon-btn" style="width:28px;height:28px;font-size:12px;color:#FCA5A5;" onclick="FitApp.builderRemove(${idx})">✕</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <div class="form-group">
        <label class="form-label">Add Exercise</label>
        <div style="display:flex;gap:8px;">
          <select class="form-select" id="builder-add-select">
            ${FitExercises.EXERCISES.map(ex => `<option value="${ex.id}">${ex.name} (${ex.muscleGroup})</option>`).join('')}
          </select>
          <button class="btn btn-secondary btn-sm" onclick="FitApp.builderAdd()">Add</button>
        </div>
      </div>
      <button class="btn btn-primary btn-full" onclick="FitApp.saveCustomWorkout()">SAVE ROUTINE ✓</button>
    `);
  }

  function setBuilderTitle(v) { builderTitle = v; }
  function builderStepVal(idx, delta) {
    const item = builderItems[idx];
    const ex = FitExercises.getById(item.exerciseId);
    const step = ex.type === 'timer' ? 5 : 2;
    item.value = Math.max(step, item.value + delta * step);
    renderBuilderModal();
  }
  function builderMove(idx, dir) {
    const target = idx + dir;
    if (target < 0 || target >= builderItems.length) return;
    const tmp = builderItems[idx];
    builderItems[idx] = builderItems[target];
    builderItems[target] = tmp;
    renderBuilderModal();
  }
  function builderRemove(idx) {
    builderItems.splice(idx, 1);
    renderBuilderModal();
  }
  function builderAdd() {
    const sel = document.getElementById('builder-add-select');
    if (!sel) return;
    const ex = FitExercises.getById(sel.value);
    builderItems.push({ exerciseId: ex.id, value: ex.defaultValue });
    renderBuilderModal();
  }
  function saveCustomWorkout() {
    if (!builderItems.length) {
      showToast('Add at least one exercise');
      return;
    }
    const cleanTitle = (builderTitle || 'My Routine').trim();
    if (builderEditingId) {
      const idx = state.customWorkouts.findIndex(c => c.id === builderEditingId);
      if (idx >= 0) state.customWorkouts[idx] = { id: builderEditingId, title: cleanTitle, items: builderItems };
    } else {
      state.customWorkouts.push({ id: 'cw_' + Date.now(), title: cleanTitle, items: builderItems });
    }
    FitStorage.save(state);
    closeModal();
    showToast('Custom routine saved!');
    renderWorkouts();
  }
  function deleteCustomWorkout(id) {
    state.customWorkouts = state.customWorkouts.filter(c => c.id !== id);
    FitStorage.save(state);
    showToast('Routine removed');
    renderWorkouts();
  }

  /* ========================================================================
     PROGRESS TAB (Monthly Calendar, Weight Trend SVG Chart, BMI Gauge)
     ======================================================================== */
  function renderProgress() {
    const el = document.getElementById('view-progress');
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const monthName = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });
    const firstDayIdx = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const doneDates = new Set(state.history.map(h => h.dateISO));
    const todayISO = FitStorage.getTodayISO();

    let calCells = '';
    for (let i = 0; i < firstDayIdx; i++) calCells += `<div class="cal-day empty"></div>`;
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isDone = doneDates.has(iso);
      const isToday = iso === todayISO;
      calCells += `<div class="cal-day ${isDone ? 'workout-done' : ''} ${isToday ? 'today' : ''}">${d}</div>`;
    }

    const bmi = FitStorage.calculateBMI(state.profile.weightKg, state.profile.heightCm);
    const bmiPos = Math.max(4, Math.min(96, ((bmi.value - 12) / 28) * 100));

    // Weight SVG chart
    const logs = state.weightLogs.length ? state.weightLogs : [{ dateISO: todayISO, weightKg: state.profile.weightKg }];
    const recentLogs = logs.slice(-10);
    const weights = recentLogs.map(l => l.weightKg);
    const minW = Math.min(...weights) - 2;
    const maxW = Math.max(...weights) + 2;
    const wSpan = Math.max(1, maxW - minW);

    const pts = recentLogs.map((l, idx) => {
      const x = recentLogs.length === 1 ? 150 : 20 + (idx / (recentLogs.length - 1)) * 260;
      const y = 90 - ((l.weightKg - minW) / wSpan) * 70;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

    el.innerHTML = `
      <div style="margin-bottom:14px;">
        <div class="section-label">Analytics</div>
        <h2 class="font-display" style="font-size:30px;font-weight:800;text-transform:uppercase;">Progress</h2>
      </div>

      <!-- Monthly Workout Calendar -->
      <div class="card stagger-item" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div class="section-label">Workout Calendar</div>
          <span style="font-weight:800;font-size:13px;color:var(--accent);">${monthName}</span>
        </div>
        <div class="calendar-grid">
          <div class="cal-weekday">S</div><div class="cal-weekday">M</div><div class="cal-weekday">T</div>
          <div class="cal-weekday">W</div><div class="cal-weekday">T</div><div class="cal-weekday">F</div><div class="cal-weekday">S</div>
          ${calCells}
        </div>
      </div>

      <!-- Weight Tracker & SVG Trend Chart -->
      <div class="card stagger-item" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <div>
            <div class="section-label">Weight Tracker</div>
            <div class="font-display" style="font-size:28px;font-weight:800;">
              ${state.profile.weightKg} <span style="font-size:15px;color:var(--text-secondary);">kg</span>
              <span style="font-size:13px;color:var(--accent);margin-left:8px;">Goal: ${state.profile.targetWeightKg} kg</span>
            </div>
          </div>
        </div>
        <svg viewBox="0 0 300 105" style="width:100%;height:110px;background:rgba(255,255,255,0.02);border-radius:12px;margin-bottom:12px;">
          <line x1="16" y1="20" x2="284" y2="20" stroke="rgba(255,255,255,0.06)" stroke-dasharray="4"/>
          <line x1="16" y1="55" x2="284" y2="55" stroke="rgba(255,255,255,0.06)" stroke-dasharray="4"/>
          <line x1="16" y1="90" x2="284" y2="90" stroke="rgba(255,255,255,0.06)" stroke-dasharray="4"/>
          ${recentLogs.length > 1 ? `<polyline fill="none" stroke="#C8F705" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/>` : ''}
          ${recentLogs.map((l, idx) => {
            const x = recentLogs.length === 1 ? 150 : 20 + (idx / (recentLogs.length - 1)) * 260;
            const y = 90 - ((l.weightKg - minW) / wSpan) * 70;
            return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="#C8F705" stroke="#0B0D0F" stroke-width="2"/>`;
          }).join('')}
        </svg>
        <div style="display:flex;gap:8px;">
          <input type="number" step="0.1" id="log-weight-input" class="form-input" placeholder="Log today's weight (kg)" value="${state.profile.weightKg}" />
          <button class="btn btn-primary" onclick="FitApp.logWeight()">Log</button>
        </div>
      </div>

      <!-- BMI Scale Bar -->
      <div class="card stagger-item">
        <div style="display:flex;justify-content:space-between;align-items:baseline;">
          <div>
            <div class="section-label">Body Mass Index (BMI)</div>
            <div class="font-display" style="font-size:32px;font-weight:800;">${bmi.value}</div>
          </div>
          <span class="badge" style="background:rgba(255,255,255,0.08);color:${bmi.color};">${bmi.category}</span>
        </div>
        <div class="bmi-scale">
          <div class="bmi-seg-under"></div>
          <div class="bmi-seg-norm"></div>
          <div class="bmi-seg-over"></div>
          <div class="bmi-seg-obese"></div>
        </div>
        <div class="bmi-marker-wrap">
          <div class="bmi-marker" style="left:${bmiPos}%;"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--text-muted);margin-top:4px;">
          <span>&lt;18.5 Under</span><span>18.5–24.9 Normal</span><span>25–29.9 Over</span><span>30+ Obese</span>
        </div>
      </div>
    `;
  }

  function logWeight() {
    const inp = document.getElementById('log-weight-input');
    const val = Number(inp ? inp.value : 0);
    if (!val || val < 25 || val > 300) {
      showToast('Enter a valid weight (25–300 kg)');
      return;
    }
    const today = FitStorage.getTodayISO();
    state.profile.weightKg = +val.toFixed(1);
    const existing = state.weightLogs.find(w => w.dateISO === today);
    if (existing) existing.weightKg = state.profile.weightKg;
    else state.weightLogs.push({ dateISO: today, weightKg: state.profile.weightKg });
    FitStorage.save(state);
    showToast('Weight logged!');
    renderProgress();
  }

  /* ========================================================================
     PROFILE & SETTINGS TAB
     ======================================================================== */
  function renderProfile() {
    const el = document.getElementById('view-profile');
    const dailyCal = FitStorage.calculateDailyCalories(state.profile);

    el.innerHTML = `
      <div style="margin-bottom:14px;">
        <div class="section-label">Account & Coach</div>
        <h2 class="font-display" style="font-size:30px;font-weight:800;text-transform:uppercase;">Profile & Settings</h2>
      </div>

      <div class="card card-accent stagger-item" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-weight:800;font-size:18px;">${escapeHtml(state.profile.name)}</div>
          <div style="font-size:12px;color:var(--text-secondary);">
            ${state.profile.heightCm} cm · ${state.profile.weightKg} kg · Target ${state.profile.targetWeightKg} kg
          </div>
          <div style="font-size:12px;color:var(--accent);margin-top:4px;font-weight:700;">
            Daily Target: ${dailyCal} kcal · ${state.profile.weeklyGoalDays}d/wk
          </div>
        </div>
        <button class="btn btn-secondary btn-sm" onclick="FitApp.openOnboarding(4)">Edit</button>
      </div>

      <div class="card stagger-item" style="margin-bottom:14px;">
        <div class="section-label" style="margin-bottom:12px;">Workout Timers & Audio</div>
        <div class="form-group">
          <label class="form-label">Default Rest Time: <span class="text-accent">${state.settings.restSeconds}s</span></label>
          <input type="range" min="10" max="60" step="5" value="${state.settings.restSeconds}" style="width:100%;accent-color:#C8F705;"
                 oninput="FitApp.updateSetting('restSeconds', Number(this.value))" />
        </div>
        <div class="form-group">
          <label class="form-label">Prep Countdown: <span class="text-accent">${state.settings.prepSeconds}s</span></label>
          <input type="range" min="5" max="15" step="1" value="${state.settings.prepSeconds}" style="width:100%;accent-color:#C8F705;"
                 oninput="FitApp.updateSetting('prepSeconds', Number(this.value))" />
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-top:1px solid var(--border-subtle);">
          <div>
            <div style="font-weight:700;font-size:14px;">Voice Coach (TTS)</div>
            <div style="font-size:12px;color:var(--text-secondary);">Spoken exercise cues & countdowns</div>
          </div>
          <label class="switch">
            <input type="checkbox" ${state.settings.voiceCoach ? 'checked' : ''} onchange="FitApp.updateSetting('voiceCoach', this.checked)" />
            <span class="slider"></span>
          </label>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0 0;border-top:1px solid var(--border-subtle);">
          <div>
            <div style="font-weight:700;font-size:14px;">Sound Effects</div>
            <div style="font-size:12px;color:var(--text-secondary);">Web Audio timer beeps & chimes</div>
          </div>
          <label class="switch">
            <input type="checkbox" ${state.settings.soundFx ? 'checked' : ''} onchange="FitApp.updateSetting('soundFx', this.checked)" />
            <span class="slider"></span>
          </label>
        </div>
      </div>

      <div class="card stagger-item" style="margin-bottom:14px;">
        <div class="section-label" style="margin-bottom:12px;">Offline Backup & Data</div>
        <div style="display:grid;gap:10px;">
          <button class="btn btn-secondary btn-full" onclick="FitApp.exportBackup()">Export Backup (JSON)</button>
          <label class="btn btn-secondary btn-full" style="cursor:pointer;">
            Import Backup (JSON)
            <input type="file" accept=".json,application/json" style="display:none;" onchange="FitApp.importBackup(event)" />
          </label>
          <button class="btn btn-danger btn-full" onclick="FitApp.confirmResetModal()">Reset All Data</button>
        </div>
      </div>
    `;
  }

  function updateSetting(key, val) {
    state.settings[key] = val;
    FitAudio.setPreferences(state.settings.soundFx, state.settings.voiceCoach);
    FitStorage.save(state);
    renderProfile();
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fit-buddy-backup-${FitStorage.getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup exported!');
  }

  function importBackup(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && parsed.profile && parsed.settings) {
          state = parsed;
          FitStorage.save(state);
          showToast('Backup restored!');
          renderAll();
        } else {
          showToast('Invalid backup file');
        }
      } catch (e) {
        showToast('Could not parse JSON');
      }
    };
    reader.readAsText(file);
  }

  function confirmResetModal() {
    openModal(`
      <div class="sheet-handle"></div>
      <h3 class="font-display" style="font-size:26px;text-transform:uppercase;color:#FCA5A5;">Reset All Data?</h3>
      <p class="text-muted" style="font-size:13px;margin:8px 0 18px;">
        This will permanently clear your workout history, streaks, weight logs, and custom routines from this device.
      </p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <button class="btn btn-secondary" onclick="FitApp.closeModal()">Cancel</button>
        <button class="btn btn-danger" onclick="FitApp.executeReset()">Yes, Reset</button>
      </div>
    `);
  }

  function executeReset() {
    state = FitStorage.resetAll();
    closeModal();
    showToast('All data cleared');
    openOnboarding(0);
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s]));
  }

  return {
    init,
    switchTab,
    openModal,
    closeModal,
    openOnboarding,
    skipOnboarding,
    nextWizardStep,
    setDraftField,
    updateDraftInput,
    toggleUnits,
    updateDraftHeight,
    updateDraftWeight,
    toggleDraftFocus,
    finishOnboarding,
    addWater,
    quickToggleSound,
    openChallengeModal,
    launchChallengeDay,
    setWorkoutSubTab,
    setBodyDiff,
    setLibraryGroup,
    setLibrarySearch,
    launchPlan,
    launchCustom,
    openExercisePreview,
    openCustomBuilder,
    setBuilderTitle,
    builderStepVal,
    builderMove,
    builderRemove,
    builderAdd,
    saveCustomWorkout,
    deleteCustomWorkout,
    logWeight,
    updateSetting,
    exportBackup,
    importBackup,
    confirmResetModal,
    executeReset
  };
})();

window.addEventListener('DOMContentLoaded', () => FitApp.init());
