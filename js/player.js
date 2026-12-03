/* ==========================================================================
   Fit Buddy — Full-Screen Guided Workout Player
   ========================================================================== */

const FitPlayer = (() => {
  let stateRef = null;
  let onCompleteCb = null;
  let activePlan = null;
  let queue = []; // [{ exercise, value }]
  let currentIndex = 0;
  let phase = 'preview'; // preview | ready | active | rest | summary
  let timerId = null;
  let timeRemaining = 0;
  let phaseTotal = 0;
  let isPaused = false;
  let totalElapsedSec = 0;
  let totalCaloriesBurned = 0;
  let completedExercisesCount = 0;
  let halfwaySpoken = false;
  let challengeMeta = null;

  const overlay = () => document.getElementById('player-overlay');

  function open(plan, appState, onComplete, challengeInfo = null) {
    stateRef = appState;
    onCompleteCb = onComplete;
    activePlan = plan;
    challengeMeta = challengeInfo;

    const levelMult = appState.profile.level === 'advanced' ? 1.3 : appState.profile.level === 'intermediate' ? 1.15 : 1.0;

    queue = plan.items.map(item => {
      const exId = typeof item === 'string' ? item : item.exerciseId;
      const ex = FitExercises.getById(exId);
      const customVal = typeof item === 'object' && item.value ? item.value : Math.round(ex.defaultValue * levelMult);
      return { exercise: ex, value: customVal };
    });

    currentIndex = 0;
    totalElapsedSec = 0;
    totalCaloriesBurned = 0;
    completedExercisesCount = 0;
    isPaused = false;
    phase = 'preview';

    FitAudio.setPreferences(appState.settings.soundFx, appState.settings.voiceCoach);
    overlay().classList.remove('hidden');
    render();
  }

  function close() {
    clearTimer();
    FitAudio.stopSpeech();
    overlay().classList.add('hidden');
    overlay().innerHTML = '';
  }

  function clearTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function adjustPreviewValue(idx, delta) {
    const item = queue[idx];
    if (!item) return;
    const step = item.exercise.type === 'timer' ? 5 : 2;
    item.value = Math.max(step, item.value + delta * step);
    render();
  }

  function openReplaceSheet(idx) {
    const item = queue[idx];
    const alts = FitExercises.getAlternatives(item.exercise);
    const listHtml = alts.map(alt => `
      <div class="card card-interactive" style="margin-bottom:10px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;"
           onclick="FitPlayer.replaceExercise(${idx}, '${alt.id}')">
        <div class="workout-thumb" style="width:46px;height:46px;">${FitExercises.getExerciseSVG(alt)}</div>
        <div style="flex:1;">
          <div style="font-weight:800;font-size:14px;">${alt.name}</div>
          <div style="font-size:12px;color:var(--text-secondary);">${alt.type === 'timer' ? alt.defaultValue + 's' : 'x' + alt.defaultValue + ' reps'} · ${alt.difficulty}</div>
        </div>
        <span class="badge badge-accent">Use</span>
      </div>
    `).join('');

    FitApp.openModal(`
      <div class="sheet-handle"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 class="font-display" style="font-size:22px;text-transform:uppercase;">Replace ${item.exercise.name}</h3>
        <button class="btn btn-ghost btn-sm" onclick="FitApp.closeModal()">Close</button>
      </div>
      ${listHtml}
    `);
  }

  function replaceExercise(idx, newExId) {
    const newEx = FitExercises.getById(newExId);
    queue[idx] = { exercise: newEx, value: newEx.defaultValue };
    FitApp.closeModal();
    render();
  }

  function startWorkout() {
    FitAudio.playGo();
    startReadyPhase();
  }

  function startReadyPhase() {
    clearTimer();
    phase = 'ready';
    phaseTotal = stateRef.settings.prepSeconds || 10;
    timeRemaining = phaseTotal;
    isPaused = false;
    const first = queue[0];
    FitAudio.speak(`Get ready! Next exercise: ${first.exercise.name}`);
    render();

    timerId = setInterval(() => {
      if (isPaused) return;
      timeRemaining--;
      totalElapsedSec++;
      if (timeRemaining <= 3 && timeRemaining > 0) {
        FitAudio.playTick();
        FitAudio.speak(String(timeRemaining));
      }
      if (timeRemaining <= 0) {
        clearTimer();
        FitAudio.playGo();
        startActiveExercise();
      } else {
        updateTimerUI();
      }
    }, 1000);
  }

  function startActiveExercise() {
    clearTimer();
    phase = 'active';
    isPaused = false;
    halfwaySpoken = false;
    const current = queue[currentIndex];
    const ex = current.exercise;

    const unitText = ex.type === 'timer' ? `${current.value} seconds` : `${current.value} reps`;
    FitAudio.speak(`${ex.name}, ${unitText}. Go!`);

    if (ex.type === 'timer') {
      phaseTotal = current.value;
      timeRemaining = current.value;
      render();
      timerId = setInterval(() => {
        if (isPaused) return;
        timeRemaining--;
        totalElapsedSec++;
        if (!halfwaySpoken && timeRemaining === Math.floor(phaseTotal / 2) && phaseTotal >= 16) {
          halfwaySpoken = true;
          FitAudio.speak('Halfway there! Keep going!');
        }
        if (timeRemaining <= 3 && timeRemaining > 0) {
          FitAudio.playTick();
          FitAudio.speak(String(timeRemaining));
        }
        if (timeRemaining <= 0) {
          clearTimer();
          completeCurrentExercise();
        } else {
          updateTimerUI();
        }
      }, 1000);
    } else {
      phaseTotal = 0;
      timeRemaining = 0;
      render();
      timerId = setInterval(() => {
        if (!isPaused) totalElapsedSec++;
      }, 1000);
    }
  }

  function completeCurrentExercise() {
    clearTimer();
    const current = queue[currentIndex];
    const ex = current.exercise;
    completedExercisesCount++;
    totalCaloriesBurned += Math.round(current.value * ex.caloriesPerUnit);

    if (currentIndex >= queue.length - 1) {
      finishWorkout();
    } else {
      startRestPhase();
    }
  }

  function startRestPhase() {
    clearTimer();
    phase = 'rest';
    isPaused = false;
    phaseTotal = stateRef.settings.restSeconds || 25;
    timeRemaining = phaseTotal;
    const nextItem = queue[currentIndex + 1];
    FitAudio.playTick();
    FitAudio.speak(`Rest. Next up: ${nextItem.exercise.name}`);
    render();

    timerId = setInterval(() => {
      if (isPaused) return;
      timeRemaining--;
      totalElapsedSec++;
      if (timeRemaining <= 3 && timeRemaining > 0) {
        FitAudio.playTick();
        FitAudio.speak(String(timeRemaining));
      }
      if (timeRemaining <= 0) {
        clearTimer();
        currentIndex++;
        FitAudio.playGo();
        startActiveExercise();
      } else {
        updateTimerUI();
      }
    }, 1000);
  }

  function addRestTime(sec = 20) {
    timeRemaining += sec;
    phaseTotal += sec;
    updateTimerUI();
  }

  function skipRest() {
    clearTimer();
    currentIndex++;
    FitAudio.playGo();
    startActiveExercise();
  }

  function prevExercise() {
    if (currentIndex > 0) {
      clearTimer();
      currentIndex--;
      startActiveExercise();
    }
  }

  function skipExercise() {
    clearTimer();
    if (currentIndex >= queue.length - 1) {
      finishWorkout();
    } else {
      currentIndex++;
      startActiveExercise();
    }
  }

  function togglePause() {
    isPaused = !isPaused;
    if (isPaused) FitAudio.stopSpeech();
    render();
  }

  function toggleVoice() {
    stateRef.settings.voiceCoach = !stateRef.settings.voiceCoach;
    FitAudio.setPreferences(stateRef.settings.soundFx, stateRef.settings.voiceCoach);
    FitStorage.save(stateRef);
    render();
  }

  function openInstructionDrawer() {
    const wasPaused = isPaused;
    if (!wasPaused) {
      isPaused = true;
      render();
    }
    const ex = queue[currentIndex].exercise;
    FitApp.openModal(`
      <div class="sheet-handle"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div>
          <span class="badge badge-accent">${ex.muscleGroup}</span>
          <h3 class="font-display" style="font-size:26px;text-transform:uppercase;margin-top:4px;">${ex.name}</h3>
        </div>
        <button class="btn btn-primary btn-sm" onclick="FitApp.closeModal()">Resume</button>
      </div>
      <div class="exercise-svg-stage" style="height:160px;max-width:100%;margin-bottom:14px;">
        ${FitExercises.getExerciseSVG(ex)}
      </div>
      <div style="margin-bottom:12px;">
        <div class="section-label" style="margin-bottom:6px;">Target Muscles</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${ex.targetMuscles.map(m => `<span class="badge badge-neutral">${m}</span>`).join('')}
        </div>
      </div>
      <div style="margin-bottom:12px;">
        <div class="section-label" style="margin-bottom:6px;">Step-by-Step Form</div>
        <ol style="padding-left:18px;color:var(--text-secondary);font-size:13px;display:grid;gap:6px;">
          ${ex.instructions.map(s => `<li>${s}</li>`).join('')}
        </ol>
      </div>
      <div class="card" style="padding:12px;margin-bottom:10px;">
        <div class="section-label text-accent" style="margin-bottom:3px;">Breathing Tip</div>
        <p style="font-size:13px;color:var(--text-primary);">${ex.breathingTip}</p>
      </div>
      <div class="card" style="padding:12px;">
        <div class="section-label" style="color:#FCA5A5;margin-bottom:3px;">Common Mistakes</div>
        <p style="font-size:13px;color:var(--text-secondary);">${ex.commonMistakes}</p>
      </div>
    `);
  }

  function finishWorkout() {
    clearTimer();
    phase = 'summary';
    FitAudio.playComplete();
    FitAudio.speak('Workout complete! Amazing effort today!');

    const finalCals = Math.max(15, totalCaloriesBurned);
    const finalSec = Math.max(30, totalElapsedSec);

    const record = {
      id: 'w_' + Date.now(),
      workoutId: activePlan.id,
      title: activePlan.title,
      dateISO: FitStorage.getTodayISO(),
      durationSec: finalSec,
      calories: finalCals,
      exercisesCount: completedExercisesCount || queue.length
    };

    stateRef.history.push(record);

    if (challengeMeta && challengeMeta.challengeId && challengeMeta.day) {
      const ch = stateRef.challenges[challengeMeta.challengeId];
      if (ch && !ch.completedDays.includes(challengeMeta.day)) {
        ch.completedDays.push(challengeMeta.day);
      }
    }

    FitStorage.save(stateRef);
    render();
    if (onCompleteCb) onCompleteCb();
  }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function updateTimerUI() {
    const numEl = document.getElementById('player-timer-num');
    if (numEl) numEl.textContent = formatMMSS(timeRemaining);
    const ringEl = document.getElementById('player-ring-circle');
    if (ringEl && phaseTotal > 0) {
      const circumference = 2 * Math.PI * 52;
      const progress = Math.max(0, timeRemaining / phaseTotal);
      ringEl.style.strokeDashoffset = String(circumference * (1 - progress));
    }
  }

  function render() {
    const el = overlay();

    if (phase === 'preview') {
      const estMins = Math.max(3, Math.round(queue.length * 1.4));
      const estKcal = queue.reduce((s, q) => s + Math.round(q.value * q.exercise.caloriesPerUnit), 0);
      el.innerHTML = `
        <div class="player-topbar">
          <button class="icon-btn" onclick="FitPlayer.close()" aria-label="Close">✕</button>
          <div style="text-align:center;">
            <div class="section-label">${activePlan.difficulty || 'Workout'}</div>
            <div class="font-display" style="font-size:20px;font-weight:800;text-transform:uppercase;">${activePlan.title}</div>
          </div>
          <div style="width:40px;"></div>
        </div>
        <div style="display:flex;justify-content:center;gap:14px;padding:6px 18px 12px;">
          <span class="badge badge-accent">${queue.length} Exercises</span>
          <span class="badge badge-neutral">~${estMins} Min</span>
          <span class="badge badge-neutral">~${estKcal} kcal</span>
        </div>
        <div style="flex:1;overflow-y:auto;padding:0 18px 18px;">
          ${queue.map((item, idx) => `
            <div class="card" style="padding:12px 14px;margin-bottom:10px;display:flex;align-items:center;gap:12px;">
              <div class="workout-thumb" style="width:48px;height:48px;">${FitExercises.getExerciseSVG(item.exercise)}</div>
              <div style="flex:1;min-width:0;">
                <div style="font-weight:800;font-size:14px;">${item.exercise.name}</div>
                <div style="font-size:12px;color:var(--accent);font-weight:700;">
                  ${item.exercise.type === 'timer' ? item.value + 's' : 'x' + item.value + ' reps'}
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:6px;">
                <button class="icon-btn" style="width:30px;height:30px;font-size:15px;" onclick="FitPlayer.adjustPreviewValue(${idx}, -1)">−</button>
                <button class="icon-btn" style="width:30px;height:30px;font-size:15px;" onclick="FitPlayer.adjustPreviewValue(${idx}, 1)">+</button>
                <button class="btn btn-secondary btn-sm" style="padding:6px 10px;font-size:11px;" onclick="FitPlayer.openReplaceSheet(${idx})">Replace</button>
              </div>
            </div>
          `).join('')}
        </div>
        <div style="padding:14px 18px 24px;border-top:1px solid var(--border-subtle);background:var(--bg-surface);">
          <button class="btn btn-primary btn-full pulse-accent" style="font-size:16px;padding:16px;" onclick="FitPlayer.startWorkout()">START WORKOUT ▶</button>
        </div>
      `;
      return;
    }

    if (phase === 'ready') {
      const first = queue[0];
      const circ = 2 * Math.PI * 52;
      const offset = circ * (1 - timeRemaining / Math.max(1, phaseTotal));
      el.innerHTML = `
        <div class="player-topbar">
          <button class="icon-btn" onclick="FitPlayer.close()">✕</button>
          <span class="section-label">GET READY</span>
          <div style="width:40px;"></div>
        </div>
        <div class="player-stage" style="justify-content:center;gap:20px;text-align:center;">
          <div>
            <div class="section-label text-accent">STARTING IN</div>
            <div style="position:relative;width:130px;height:130px;margin:12px auto;">
              <svg viewBox="0 0 120 120" style="width:130px;height:130px;transform:rotate(-90deg);">
                <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(200,247,5,0.14)" stroke-width="8"/>
                <circle id="player-ring-circle" cx="60" cy="60" r="52" fill="none" stroke="#C8F705" stroke-width="8" stroke-linecap="round"
                  stroke-dasharray="${circ}" stroke-dashoffset="${offset}" style="transition:stroke-dashoffset 0.4s linear;"/>
              </svg>
              <div id="player-timer-num" class="timer-big" style="position:absolute;inset:0;display:grid;place-items:center;font-size:44px;">${formatMMSS(timeRemaining)}</div>
            </div>
          </div>
          <div class="exercise-svg-stage">${FitExercises.getExerciseSVG(first.exercise)}</div>
          <div>
            <div class="section-label">FIRST EXERCISE</div>
            <div class="font-display" style="font-size:28px;font-weight:800;text-transform:uppercase;">${first.exercise.name}</div>
            <div style="color:var(--accent);font-weight:700;">${first.exercise.type === 'timer' ? first.value + ' Seconds' : 'x' + first.value + ' Reps'}</div>
          </div>
          <button class="btn btn-primary" style="min-width:180px;" onclick="FitPlayer.startActiveExercise()">Skip Countdown ▶</button>
        </div>
      `;
      return;
    }

    if (phase === 'active') {
      const current = queue[currentIndex];
      const ex = current.exercise;
      const circ = 2 * Math.PI * 52;
      const offset = phaseTotal > 0 ? circ * (1 - timeRemaining / phaseTotal) : 0;

      el.innerHTML = `
        <div class="player-topbar">
          <button class="icon-btn" onclick="FitPlayer.close()" aria-label="Exit Workout">✕</button>
          <div class="font-display" style="font-size:17px;font-weight:800;text-transform:uppercase;letter-spacing:1px;">
            ${currentIndex + 1} / ${queue.length} · ${ex.muscleGroup}
          </div>
          <button class="icon-btn ${stateRef.settings.voiceCoach ? 'active' : ''}" onclick="FitPlayer.toggleVoice()" title="Toggle Voice Coach">
            ${stateRef.settings.voiceCoach ? '🔊' : '🔇'}
          </button>
        </div>
        <div class="player-segments">
          ${queue.map((_, i) => `<div class="player-seg ${i < currentIndex ? 'done' : i === currentIndex ? 'current' : ''}"></div>`).join('')}
        </div>
        <div class="player-stage">
          <div class="exercise-svg-stage">
            ${FitExercises.getExerciseSVG(ex)}
            <button class="icon-btn" style="position:absolute;top:12px;right:12px;width:34px;height:34px;font-weight:800;"
                    onclick="FitPlayer.openInstructionDrawer()" title="Form Instructions">?</button>
          </div>

          <div style="text-align:center;width:100%;">
            <h2 class="font-display" style="font-size:32px;font-weight:800;text-transform:uppercase;line-height:1.05;">${ex.name}</h2>
            <div style="font-size:12px;color:var(--text-secondary);margin-top:4px;">${ex.targetMuscles.join(' · ')}</div>
          </div>

          ${ex.type === 'timer' ? `
            <div style="position:relative;width:136px;height:136px;display:grid;place-items:center;">
              <svg viewBox="0 0 120 120" style="width:136px;height:136px;transform:rotate(-90deg);">
                <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(200,247,5,0.14)" stroke-width="8"/>
                <circle id="player-ring-circle" cx="60" cy="60" r="52" fill="none" stroke="#C8F705" stroke-width="8" stroke-linecap="round"
                  stroke-dasharray="${circ}" stroke-dashoffset="${offset}" style="transition:stroke-dashoffset 0.4s linear;"/>
              </svg>
              <div id="player-timer-num" class="timer-big" style="position:absolute;font-size:40px;">${formatMMSS(timeRemaining)}</div>
            </div>
          ` : `
            <div style="text-align:center;">
              <div class="timer-big text-accent" style="font-size:56px;">x${current.value}</div>
              <div class="section-label" style="margin-bottom:12px;">REPETITIONS</div>
              <button class="btn btn-primary" style="min-width:210px;font-size:16px;" onclick="FitPlayer.completeCurrentExercise()">DONE ✓</button>
            </div>
          `}

          <div class="player-controls">
            <button class="ctrl-pill" onclick="FitPlayer.prevExercise()" title="Previous" ${currentIndex === 0 ? 'style="opacity:0.4;"' : ''}>⏮</button>
            <button class="ctrl-play" onclick="FitPlayer.togglePause()" title="Pause or Resume">
              <span style="font-size:22px;font-weight:900;">${isPaused ? '▶' : '❚❚'}</span>
            </button>
            <button class="ctrl-pill" onclick="FitPlayer.skipExercise()" title="Skip">⏭</button>
          </div>
          <div style="font-size:11px;color:var(--text-muted);letter-spacing:1px;text-transform:uppercase;">
            ${isPaused ? 'PAUSED — TAP PLAY TO RESUME' : 'TAP ? FOR FORM & MUSCLE GUIDE'}
          </div>
        </div>
      `;
      return;
    }

    if (phase === 'rest') {
      const nextItem = queue[currentIndex + 1];
      const circ = 2 * Math.PI * 52;
      const offset = circ * (1 - timeRemaining / Math.max(1, phaseTotal));
      el.innerHTML = `
        <div class="player-topbar">
          <button class="icon-btn" onclick="FitPlayer.close()">✕</button>
          <span class="section-label text-accent">REST & RECOVER</span>
          <div style="width:40px;"></div>
        </div>
        <div class="player-stage" style="justify-content:center;gap:18px;text-align:center;">
          <div style="position:relative;width:136px;height:136px;display:grid;place-items:center;">
            <svg viewBox="0 0 120 120" style="width:136px;height:136px;transform:rotate(-90deg);">
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(200,247,5,0.14)" stroke-width="8"/>
              <circle id="player-ring-circle" cx="60" cy="60" r="52" fill="none" stroke="#C8F705" stroke-width="8" stroke-linecap="round"
                stroke-dasharray="${circ}" stroke-dashoffset="${offset}" style="transition:stroke-dashoffset 0.4s linear;"/>
            </svg>
            <div id="player-timer-num" class="timer-big" style="position:absolute;font-size:40px;">${formatMMSS(timeRemaining)}</div>
          </div>
          <div style="display:flex;gap:12px;">
            <button class="btn btn-secondary" onclick="FitPlayer.addRestTime(20)">+20s</button>
            <button class="btn btn-primary" onclick="FitPlayer.skipRest()">Skip Rest ▶</button>
          </div>
          <div class="card" style="width:100%;text-align:left;display:flex;align-items:center;gap:12px;">
            <div class="workout-thumb">${FitExercises.getExerciseSVG(nextItem.exercise)}</div>
            <div style="flex:1;">
              <div class="section-label">NEXT (${currentIndex + 2}/${queue.length})</div>
              <div style="font-weight:800;font-size:16px;">${nextItem.exercise.name}</div>
              <div style="color:var(--accent);font-size:13px;font-weight:700;">
                ${nextItem.exercise.type === 'timer' ? nextItem.value + 's' : 'x' + nextItem.value + ' reps'}
              </div>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (phase === 'summary') {
      const streak = FitStorage.getCurrentStreak(stateRef.history);
      const mins = Math.max(1, Math.round(totalElapsedSec / 60));
      el.innerHTML = `
        <div class="player-stage" style="justify-content:center;gap:22px;text-align:center;padding-top:40px;">
          <div style="width:86px;height:86px;border-radius:50%;background:var(--accent);color:var(--on-accent);display:grid;place-items:center;font-size:42px;font-weight:900;box-shadow:0 0 36px rgba(200,247,5,0.45);">✓</div>
          <div>
            <span class="badge badge-accent">WORKOUT COMPLETE</span>
            <h1 class="hero-headline" style="font-size:42px;margin-top:10px;">CRUSHED IT, <span class="text-accent">${escapeHtml(stateRef.profile.name)}!</span></h1>
            <p class="text-muted" style="font-size:14px;">${activePlan.title} has been logged to your progress.</p>
          </div>
          <div class="kpi-grid" style="width:100%;">
            <div class="kpi-card">
              <div class="kpi-icon">💪</div>
              <div class="kpi-value">${completedExercisesCount || queue.length}</div>
              <div class="kpi-label">Exercises</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-icon">🔥</div>
              <div class="kpi-value text-accent">${Math.max(15, totalCaloriesBurned)}</div>
              <div class="kpi-label">KCAL</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-icon">⏱️</div>
              <div class="kpi-value">${mins}m</div>
              <div class="kpi-label">Duration</div>
            </div>
          </div>
          <div class="card card-accent" style="width:100%;display:flex;align-items:center;justify-content:space-between;">
            <div style="text-align:left;">
              <div class="section-label">Active Streak</div>
              <div class="font-display" style="font-size:26px;font-weight:800;">${streak} DAY${streak === 1 ? '' : 'S'} 🔥</div>
            </div>
            <span class="badge badge-accent">STREAK SAVED</span>
          </div>
          <button class="btn btn-primary btn-full" style="font-size:16px;" onclick="FitPlayer.close()">BACK TO DASHBOARD</button>
        </div>
      `;
    }
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s]));
  }

  return {
    open,
    close,
    adjustPreviewValue,
    openReplaceSheet,
    replaceExercise,
    startWorkout,
    startActiveExercise,
    completeCurrentExercise,
    addRestTime,
    skipRest,
    prevExercise,
    skipExercise,
    togglePause,
    toggleVoice,
    openInstructionDrawer
  };
})();
