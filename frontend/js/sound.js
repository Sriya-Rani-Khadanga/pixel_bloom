/**
 * PixelBloom Optional Chiptune Sound Effects (Web Audio API)
 * Never autoplays; only plays on user interaction when unmuted.
 */
(function (global) {
  'use strict';

  const MUTE_KEY = 'pixelbloom_muted';
  let audioCtx = null;

  function isMuted() {
    return localStorage.getItem(MUTE_KEY) === 'true';
  }

  function toggleMute() {
    const next = !isMuted();
    localStorage.setItem(MUTE_KEY, String(next));
    updateMuteButtons();
    return next;
  }

  function updateMuteButtons() {
    const muted = isMuted();
    document.querySelectorAll('[data-sound-toggle]').forEach((btn) => {
      btn.textContent = muted ? 'Sound: Off' : 'Sound: On';
      btn.setAttribute('aria-pressed', String(!muted));
    });
  }

  function playTone(freq, duration, type, delay) {
    if (isMuted()) return;
    const AudioContextClass = global.AudioContext || global.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    const now = audioCtx.currentTime + (delay || 0);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function playPop() {
    playTone(523.25, 0.09, 'triangle', 0);
  }

  function playChime() {
    playTone(523.25, 0.12, 'triangle', 0);
    playTone(659.25, 0.14, 'triangle', 0.08);
    playTone(783.99, 0.18, 'triangle', 0.16);
  }

  function playOpenGift() {
    playTone(440, 0.12, 'sine', 0);
    playTone(554.37, 0.12, 'sine', 0.1);
    playTone(659.25, 0.14, 'sine', 0.2);
    playTone(880, 0.25, 'triangle', 0.3);
  }

  document.addEventListener('DOMContentLoaded', () => {
    updateMuteButtons();
    document.querySelectorAll('[data-sound-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const muted = toggleMute();
        if (!muted) playPop();
      });
    });
  });

  global.PixelSound = {
    isMuted,
    toggleMute,
    playPop,
    playChime,
    playOpenGift
  };
})(window);
