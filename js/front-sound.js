/* Sons de « Mot au front » et « Mots interdits » : tout est synthétisé avec Web Audio, sans fichier à charger. */

(() => {
  const midi = n => 440 * 2 ** ((n - 69) / 12);

  /* Jeu de sons branché sur un contexte audio ; t = instant de départ, en secondes. */
  function makeKit(ctx) {
    const out = ctx.createDynamicsCompressor();      // évite la saturation quand les sons se superposent
    out.connect(ctx.destination);
    const fx = ctx.createGain(), music = ctx.createGain();
    fx.gain.value = 0.7;
    music.gain.value = 0.15;                         // discret : les autres joueurs doivent s'entendre
    fx.connect(out); music.connect(out);

    const noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    function envelope(t, dur, vol, bus) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      g.connect(bus);
      return g;
    }
    function tone(freq, t, dur, { type = 'sine', vol = 0.4, to = freq, bus = fx } = {}) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (to !== freq) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
      osc.connect(envelope(t, dur, vol, bus));
      osc.start(t); osc.stop(t + dur + 0.02);
    }
    function hiss(t, dur, { vol = 0.2, freq = 7000, to = freq, type = 'highpass', bus = fx } = {}) {
      const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
      src.buffer = noise;
      filter.type = type;
      filter.frequency.setValueAtTime(freq, t);
      if (to !== freq) filter.frequency.exponentialRampToValueAtTime(to, t + dur);
      src.connect(filter).connect(envelope(t, dur, vol, bus));
      src.start(t); src.stop(t + dur + 0.02);
    }
    const chime = (note, t, dur, vol = 0.32) => {
      tone(midi(note), t, dur, { type: 'triangle', vol });
      tone(midi(note + 12), t, dur * 0.6, { vol: vol * 0.35 });
    };

    // boucle de 16 pas : basse en la mineur, percussions et petites notes
    const BASS = [45, 0, 0, 45, 0, 0, 48, 0, 50, 0, 0, 50, 0, 52, 48, 0];
    const LEAD = [0, 0, 69, 0, 72, 0, 0, 76, 0, 0, 74, 0, 72, 0, 0, 67];
    function musicStep(step, t) {
      const i = step % 16, bus = music;
      if (i % 4 === 0) tone(130, t, 0.16, { to: 45, vol: 0.9, bus });
      if (i % 8 === 4) hiss(t, 0.12, { vol: 0.4, freq: 1800, type: 'bandpass', bus });
      if (i % 2 === 0) hiss(t, 0.04, { vol: 0.18, bus });
      if (BASS[i]) tone(midi(BASS[i]), t, 0.2, { type: 'triangle', vol: 0.7, bus });
      if (LEAD[i] && step % 32 >= 16) tone(midi(LEAD[i]), t, 0.18, { type: 'square', vol: 0.1, bus });
    }

    return {
      musicBus: music,
      musicStep,
      count: t => tone(520, t, 0.13, { type: 'triangle', vol: 0.5 }),
      go: t => { chime(72, t, 0.18); chime(79, t + 0.1, 0.45); },
      // chaque bonne réponse d'affilée monte d'un degré, jusqu'à une octave
      found: (t, streak = 1) => {
        const up = [0, 2, 4, 7, 9, 12][Math.min(streak, 6) - 1];
        [72, 76, 79].forEach((n, i) => chime(n + up, t + i * 0.075, i === 2 ? 0.45 : 0.16));
      },
      pass: t => {
        tone(330, t, 0.28, { type: 'triangle', to: 165, vol: 0.45 });
        hiss(t, 0.25, { vol: 0.12, freq: 2500, to: 500, type: 'bandpass' });
      },
      forbidden: t => [0, 0.17].forEach(at => {
        tone(150, t + at, 0.14, { type: 'sawtooth', vol: 0.5 });
        tone(159, t + at, 0.14, { type: 'square', vol: 0.25 });
      }),
      tick: (t, secs) => tone(secs <= 3 ? 1320 : 880, t, 0.06, { type: 'square', vol: 0.4 }),
      end: t => {
        [[110, 1.6, 0.5], [164, 1.3, 0.3], [277, 1, 0.22], [421, 0.7, 0.14]]
          .forEach(([f, dur, vol]) => tone(f, t, dur, { vol }));
        hiss(t, 0.3, { vol: 0.15, freq: 900, type: 'bandpass' });
      },
      fanfare: t => {
        [[67, 0], [67, 0.14], [67, 0.28], [72, 0.42], [70, 0.72], [72, 0.9], [76, 1.05], [79, 1.05]]
          .forEach(([n, at]) => chime(n, t + at, at >= 1 ? 1.1 : 0.24, 0.26));
      },
    };
  }

  /* ---------- Lecture ---------- */
  const TEMPO = 104, TEMPO_END = 144;
  const on = { sound: true, music: true };
  let ctx = null, kit = null;
  let musicTimer = null, step = 0, nextAt = 0, tempo = TEMPO;

  // à appeler pendant un appui : les navigateurs n'autorisent le son qu'à ce moment-là
  function unlock() {
    if (!on.sound && !on.music) return;
    try {
      // iPhone : sans ça, le mode silencieux coupe les sons du jeu
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        kit = makeKit(ctx);
      }
      wake();
    } catch { ctx = kit = null; }
  }
  // iOS interrompt le son (demande d'autorisation, appel, changement d'app) sans toujours le relancer
  const wake = () => ctx.resume().catch(() => {});

  // rend la main aux autres apps (musique, podcast) quand on ne joue plus ;
  // on repart d'un contexte neuf ensuite, plus sûr sur iOS que d'en réveiller un ancien
  function sleep() {
    stopMusic();
    if (ctx) ctx.close().catch(() => {});
    ctx = kit = null;
  }

  function play(name, arg) {
    if (!on.sound || !kit) return;
    const now = () => kit && kit[name](ctx.currentTime + 0.01, arg);
    if (ctx.state === 'running') { now(); return; }
    const asked = Date.now();
    wake().then(() => { if (ctx && ctx.state === 'running' && Date.now() - asked < 400) now(); });
  }

  function scheduleMusic() {
    if (!document.hidden && ctx.state !== 'running') wake();
    if (ctx.state !== 'running') return;
    if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05;
    while (nextAt < ctx.currentTime + 0.2) {
      kit.musicStep(step++, nextAt);
      nextAt += 60 / tempo / 4;
    }
  }
  function startMusic() {
    stopMusic();
    if (!on.music || !kit) return;
    step = 0; nextAt = 0; tempo = TEMPO;
    musicTimer = setInterval(scheduleMusic, 60);
  }
  function stopMusic() { clearInterval(musicTimer); musicTimer = null; }
  function hurry() { tempo = TEMPO_END; }

  document.addEventListener('visibilitychange', () => {
    if (!ctx || !musicTimer) return;
    if (document.hidden) ctx.suspend().catch(() => {}); else wake();
  });

  self.FrontSound = { on, unlock, sleep, play, startMusic, stopMusic, hurry, makeKit };
})();
