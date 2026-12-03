/* ==========================================================================
   Fit Buddy — Web Audio API Sound FX & Web Speech API Voice Coach
   ========================================================================== */

const FitAudio = (() => {
  let ctx = null;
  let soundEnabled = true;
  let voiceEnabled = true;

  function setPreferences(sound, voice) {
    soundEnabled = Boolean(sound);
    voiceEnabled = Boolean(voice);
  }

  function getContext() {
    if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq = 660, duration = 0.1, type = 'sine', volume = 0.16) {
    if (!soundEnabled) return;
    try {
      const audioCtx = getContext();
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(volume, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {}
  }

  function playTick() {
    playTone(540, 0.08, 'triangle', 0.12);
  }

  function playGo() {
    playTone(880, 0.14, 'sine', 0.2);
    setTimeout(() => playTone(1174, 0.22, 'sine', 0.22), 110);
  }

  function playComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => playTone(n, 0.2, 'sine', 0.18), idx * 95);
    });
  }

  function speak(text) {
    if (!voiceEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.04;
      utter.pitch = 1.0;
      utter.volume = 0.9;
      window.speechSynthesis.speak(utter);
    } catch (e) {}
  }

  function stopSpeech() {
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  return {
    setPreferences,
    playTick,
    playGo,
    playComplete,
    speak,
    stopSpeech
  };
})();
