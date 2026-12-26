/* Interface du jeu « Mot au front ». */
(() => {
  'use strict';
  const E = self.FrontEngine;
  const S = self.FrontSound;
  const $ = sel => document.querySelector(sel);
  const SEEN_KEY = 'front.seen.v1';
  const SETTINGS_KEY = 'front.settings.v1';
  const TIME = { min: 30, max: 300, step: 15 };      // secondes par joueur
  const PLAYERS = { min: 1, max: 10 };
  const FLASH_MS = 700;      // durée de l'écran « Trouvé ! » / « Passé »
  const HOLD_MS = 700;       // temps à tenir le téléphone droit pour lancer le décompte

  /* ---------- État ---------- */
  const settings = { time: 60, count: 2, names: [], sound: true, music: true, lang: 'en' };   // names garde aussi les joueurs retirés
  let match = null;          // { deck, lang, time, players, rounds } : les joueurs passent dans l'ordre
  let round = null;          // tour en cours ou dernier tour joué
  let phase = 'idle';        // idle, ready, count, play, flash
  let detector = null;
  let tiltActive = false;    // vrai dès que le capteur a envoyé une mesure
  let uprightSince = 0;
  let side = 1;              // bord du téléphone qui est en haut : 1 = droit, -1 = gauche
  let tickHandle = null, stepHandle = null, lastTick = 0;
  let wakeLock = null;

  /* ---------- Utilitaires ---------- */
  const loadJSON = (key, fallback) => {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch { return fallback; }
  };
  const saveJSON = (key, val) => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* quota / mode privé */ }
  };
  const buzz = ms => { if (navigator.vibrate) navigator.vibrate(ms); };
  const fmtTime = s => `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`;
  const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;
  const scoreOf = r => r.results.filter(x => x.found).length;
  const totalOf = i => match.rounds.filter(r => r.player === i).reduce((sum, r) => sum + scoreOf(r), 0);
  const nextPlayer = () => match.rounds.length % match.players.length;
  const everyonePlayed = () => match.rounds.length > 0 && nextPlayer() === 0;

  async function keepAwake() {
    try { wakeLock = await navigator.wakeLock.request('screen'); } catch { wakeLock = null; }
    if (phase === 'idle') releaseAwake();
  }
  function releaseAwake() { if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; } }

  /* ---------- Mots déjà vus ---------- */
  function drawQueue(deck) {
    const words = E.wordsOf(deck, match.lang);
    const all = loadJSON(SEEN_KEY, {});
    let seen = all[match.lang] || [];
    // catégorie épuisée : ses mots redeviennent disponibles
    if (words.every(w => seen.includes(w))) {
      seen = seen.filter(w => !words.includes(w));
      saveJSON(SEEN_KEY, { ...all, [match.lang]: seen });
    }
    return E.drawOrder(words, seen);
  }
  function markSeen(word) {
    const all = loadJSON(SEEN_KEY, {});
    const seen = all[match.lang] || [];
    if (!seen.includes(word)) saveJSON(SEEN_KEY, { ...all, [match.lang]: [...seen, word] });
  }

  /* ---------- Affichage de la manche ---------- */
  function layout() {
    const stage = $('#front-stage'), inner = $('#front-inner');
    const w = stage.clientWidth, h = stage.clientHeight;
    const rotate = h > w && window.matchMedia('(pointer: coarse)').matches;
    inner.style.width = (rotate ? h : w) + 'px';
    inner.style.height = (rotate ? w : h) + 'px';
    inner.style.transform = `translate(-50%, -50%) rotate(${rotate ? side * 90 : 0}deg)`;
    fitText();
  }

  // plus grande taille qui tient dans la zone, sans couper un mot
  function fitText() {
    const box = $('#front-word'), text = $('#front-text');
    let size = Math.min(150, box.clientHeight * 0.6);
    text.style.fontSize = size + 'px';
    while (size > 18 && (text.scrollWidth > box.clientWidth || text.offsetHeight > box.clientHeight)) {
      size *= 0.93;
      text.style.fontSize = size + 'px';
    }
  }

  function show(text, foot = '', mood = '') {
    $('#front-text').lang = phase === 'play' ? match.lang : 'fr';
    $('#front-stage').classList.toggle('found', mood === 'found');
    $('#front-stage').classList.toggle('pass', mood === 'pass');
    $('#front-text').textContent = text;
    $('#front-foot').textContent = foot;
    renderControls();
    fitText();
  }

  function renderControls() {
    $('#front-taps').classList.toggle('hidden', phase !== 'play' || tiltActive);
    $('#front-score').textContent = phase === 'play' || phase === 'flash'
      ? plural(scoreOf(round), 'trouvé') : '';
    const secs = Math.ceil(round.remaining / 1000);
    $('#front-time').textContent = phase === 'play' || phase === 'flash' ? secs : '';
    $('#front-time').classList.toggle('low', secs <= 10);
  }

  function showReady() {
    const mime = E.getDeck(match.deck).mime ? 'Les autres miment sans parler. ' : '';
    const text = match.players.length > 1
      ? `${match.players[round.player]}, pose le téléphone sur ton front`
      : 'Pose le téléphone sur ton front';
    show(text, mime + (tiltActive
      ? 'Le décompte part tout seul.'
      : 'Touche l’écran pour commencer.'));
  }

  /* ---------- Déroulement ---------- */
  function startMatch(deck) {
    match = {
      deck,
      lang: settings.lang,
      time: settings.time,
      players: Array.from({ length: settings.count }, (_, i) => nameOf(i)),
      rounds: [],
    };
    startRound();
  }

  async function startRound() {
    round = { player: nextPlayer(), remaining: match.time * 1000, queue: drawQueue(match.deck), at: 0, results: [] };
    phase = 'ready';
    tiltActive = false;
    uprightSince = 0;
    S.on.sound = settings.sound;
    S.on.music = settings.music;
    S.unlock();
    keepAwake();
    $('#front-stage').classList.remove('hidden');
    showReady();
    layout();
    // iOS n'autorise le capteur qu'après une demande faite pendant un appui
    const D = window.DeviceOrientationEvent;
    if (D && D.requestPermission) {
      try { await D.requestPermission(); } catch { /* refusé : on joue en touchant l'écran */ }
      if (phase !== 'idle') S.unlock();
    }
    if (phase !== 'idle') window.addEventListener('deviceorientation', onTilt);
  }

  function countdown(n = 3) {
    phase = 'count';
    if (n === 0) { play(); return; }
    show(String(n), 'Garde le téléphone droit');
    S.play('count');
    stepHandle = setTimeout(() => countdown(n - 1), 1000);
  }

  function play() {
    detector = E.makeTiltDetector();
    S.play('go');
    S.startMusic();
    lastTick = Date.now();
    tickHandle = setInterval(tick, 100);
    showWord();
  }

  function showWord() {
    if (round.at >= round.queue.length) { endRound(); return; }
    phase = 'play';
    const word = round.queue[round.at];
    markSeen(word);
    show(word);
  }

  function answer(kind) {
    if (phase !== 'play') return;
    const found = kind === 'found';
    round.results.push({ word: round.queue[round.at], found });
    round.at++;
    phase = 'flash';
    show(found ? 'Trouvé !' : 'Passé', '', kind);
    // celui qui devine ne voit pas l'écran : le son lui dit que son geste a été pris en compte
    if (found) S.play('found', streak()); else S.play('pass');
    buzz(found ? 40 : [20, 40, 20]);
    stepHandle = setTimeout(showWord, FLASH_MS);
  }

  // bonnes réponses d'affilée, en partant de la dernière
  function streak() {
    let n = 0;
    while (n < round.results.length && round.results[round.results.length - 1 - n].found) n++;
    return n;
  }

  function tick() {
    const now = Date.now(), dt = now - lastTick;
    lastTick = now;
    if (document.hidden) return;      // le temps s'arrête si on quitte l'app
    const before = Math.ceil(round.remaining / 1000);
    round.remaining -= Math.min(dt, 1000);
    const secs = Math.ceil(round.remaining / 1000);
    if (round.remaining <= 0) { endRound(); return; }
    if (secs !== before) {
      renderControls();
      if (secs === 10) S.hurry();
      if (secs <= 10) S.play('tick', secs);
    }
  }

  function stopStage() {
    // le mot affiché quand le temps s'arrête compte comme passé, corrigeable dans le résultat
    if (phase === 'play' && round.at < round.queue.length) {
      round.results.push({ word: round.queue[round.at], found: false });
    }
    phase = 'idle';
    clearInterval(tickHandle); clearTimeout(stepHandle);
    S.stopMusic();
    window.removeEventListener('deviceorientation', onTilt);
    releaseAwake();
    $('#front-stage').classList.add('hidden');
  }

  function endRound() {
    stopStage();
    S.play('end');
    buzz([80, 60, 80]);
    match.rounds.push(round);
    renderResult();
    showScreen('screen-front');
  }

  function quit() {
    if (phase === 'ready' || phase === 'count') { stopStage(); S.sleep(); return; }
    endRound();
  }

  /* ---------- Capteur ---------- */
  function onTilt(e) {
    if (e.beta == null || e.gamma == null) return;
    const up = E.upVector(e.beta, e.gamma);
    if (!tiltActive) {
      tiltActive = true;
      if (phase === 'ready') showReady(); else renderControls();
    }
    // le sens de lecture suit le bord qui est en haut
    if (Math.abs(up.x) > 0.5 && Math.sign(up.x) !== side) { side = Math.sign(up.x); layout(); }

    if (phase === 'ready') {
      const placed = E.isUpright(up.z) && Math.abs(up.x) > 0.7;
      if (!placed) uprightSince = 0;
      else if (!uprightSince) uprightSince = Date.now();
      else if (Date.now() - uprightSince > HOLD_MS) countdown();
    } else if (phase === 'play' || phase === 'flash') {
      const kind = detector(up.z);
      if (kind) answer(kind);
    }
  }

  /* ---------- Résultat ---------- */
  function renderResult() {
    const score = scoreOf(round);
    const solo = match.players.length === 1;
    $('#front-end-deck').textContent = deckTitle();
    $('#front-end-player').textContent = solo ? '' : match.players[round.player];
    $('#front-end-score').textContent = score;
    $('#front-end-label').textContent = score > 1 ? 'mots trouvés' : 'mot trouvé';
    $('#front-next-label').textContent = solo ? 'Rejouer'
      : everyonePlayed() ? 'Voir le classement' : `Au tour de ${match.players[nextPlayer()]}`;
    $('.front-fix').classList.toggle('hidden', !round.results.length);
    const list = $('#front-list');
    list.innerHTML = '';
    round.results.forEach(r => {
      const b = document.createElement('button');
      b.className = r.found ? '' : 'missed';
      b.innerHTML = `<span>${r.word}</span><span class="res">${r.found ? '✓ trouvé' : 'passé'}</span>`;
      b.addEventListener('click', () => { r.found = !r.found; renderResult(); });
      list.appendChild(b);
    });
  }

  function deckTitle() {
    const deck = E.getDeck(match.deck);
    return `${deck.icon} ${deck.label} · ${fmtTime(match.time)}`;
  }

  function renderRank() {
    const rows = match.players.map((name, i) => ({ name, total: totalOf(i) })).sort((a, b) => b.total - a.total);
    const top = rows.filter(r => r.total === rows[0].total);
    $('#front-rank-deck').textContent = deckTitle();
    $('#front-rank-winner').textContent = top.length > 1 ? 'Égalité !' : `🏆 ${top[0].name} est en tête !`;
    const list = $('#front-rank');
    list.innerHTML = '';
    for (const r of rows) {
      const li = document.createElement('li');
      const pos = 1 + rows.findIndex(x => x.total === r.total);     // ex æquo : même place
      li.className = pos === 1 ? 'first' : '';
      li.innerHTML = `<span class="pos">${pos}</span><span></span><span class="pts">${plural(r.total, 'mot')}</span>`;
      li.children[1].textContent = r.name;
      list.appendChild(li);
    }
  }

  function next() {
    if (match.players.length > 1 && everyonePlayed()) {
      renderRank(); showScreen('screen-front-rank');
      S.unlock(); S.play('fanfare');
    }
    else startRound();
  }

  function leaveResult() {
    if (match.players.length > 1 && !confirm('Quitter la partie ? Les scores seront perdus.')) return;
    goHome();
  }

  /* ---------- Navigation ---------- */
  function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
    window.scrollTo(0, 0);
  }
  function goHome() { S.sleep(); showScreen('screen-home'); }

  /* ---------- Réglages ---------- */
  const nameOf = i => (settings.names[i] || '').trim() || `Joueur ${i + 1}`;

  function loadSettings() {
    const s = loadJSON(SETTINGS_KEY, {});
    if (s.time >= TIME.min && s.time <= TIME.max) settings.time = s.time;
    if (s.count >= PLAYERS.min && s.count <= PLAYERS.max) settings.count = s.count;
    if (Array.isArray(s.names)) settings.names = s.names;
    if (E.LANGS.includes(s.lang)) settings.lang = s.lang;
    for (const key of ['sound', 'music']) {
      if (typeof s[key] === 'boolean') settings[key] = s[key];
    }
  }

  function changeSetting(key, delta, { min, max }) {
    settings[key] = Math.min(max, Math.max(min, settings[key] + delta));
    saveJSON(SETTINGS_KEY, settings);
    renderSettings();
  }

  function toggleSetting(key) {
    settings[key] = !settings[key];
    saveJSON(SETTINGS_KEY, settings);
    renderSettings();
    if (key === 'sound' && settings.sound) {
      S.on.sound = true;
      S.unlock();
      setTimeout(() => S.play('found'), 60);
      setTimeout(() => { if (phase === 'idle') S.sleep(); }, 1000);
    }
  }

  function setLang(lang) {
    settings.lang = lang;
    saveJSON(SETTINGS_KEY, settings);
    renderSettings();
  }

  function renderSettings() {
    document.querySelectorAll('#front-lang [data-lang]').forEach(b => b.setAttribute('aria-checked', b.dataset.lang === settings.lang));
    $('#front-sound').setAttribute('aria-checked', settings.sound);
    $('#front-music').setAttribute('aria-checked', settings.music);
    $('#front-time-value').textContent = fmtTime(settings.time);
    $('#front-time-less').disabled = settings.time <= TIME.min;
    $('#front-time-more').disabled = settings.time >= TIME.max;
    $('#front-players-value').textContent = settings.count;
    $('#front-players-less').disabled = settings.count <= PLAYERS.min;
    $('#front-players-more').disabled = settings.count >= PLAYERS.max;
    const names = $('#front-names');
    names.classList.toggle('hidden', settings.count === 1);
    names.innerHTML = '';
    for (let i = 0; i < settings.count; i++) {
      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 14;
      input.placeholder = `Joueur ${i + 1}`;
      input.setAttribute('aria-label', `Nom du joueur ${i + 1}`);
      input.autocomplete = 'off';
      input.enterKeyHint = i < settings.count - 1 ? 'next' : 'done';
      input.value = settings.names[i] || '';
      input.addEventListener('input', () => { settings.names[i] = input.value; saveJSON(SETTINGS_KEY, settings); });
      input.addEventListener('keydown', e => {
        if (e.key !== 'Enter') return;
        if (input.nextElementSibling) input.nextElementSibling.focus(); else input.blur();
      });
      names.appendChild(input);
    }
  }

  function renderDecks() {
    $('#front-decks').innerHTML = [...E.DECKS, E.MIX].map(d =>
      `<button class="deck" data-deck="${d.key}">
        <span class="deck-icon" aria-hidden="true">${d.icon}</span><span class="deck-name">${d.label}</span>
      </button>`).join('');
  }

  /* ---------- Branchements ---------- */
  function wire() {
    $('#front-time-less').addEventListener('click', () => changeSetting('time', -TIME.step, TIME));
    $('#front-time-more').addEventListener('click', () => changeSetting('time', TIME.step, TIME));
    $('#front-players-less').addEventListener('click', () => changeSetting('count', -1, PLAYERS));
    $('#front-players-more').addEventListener('click', () => changeSetting('count', 1, PLAYERS));
    $('#front-lang').addEventListener('click', e => {
      const b = e.target.closest('[data-lang]');
      if (b) setLang(b.dataset.lang);
    });
    $('#front-sound').addEventListener('click', () => toggleSetting('sound'));
    $('#front-music').addEventListener('click', () => toggleSetting('music'));
    $('#front-decks').addEventListener('click', e => {
      const b = e.target.closest('[data-deck]');
      if (b) startMatch(b.dataset.deck);
    });
    $('#front-stage').addEventListener('click', e => {
      if (phase === 'ready' && !e.target.closest('#front-quit')) { S.unlock(); countdown(); }
    });
    $('#front-found').addEventListener('click', () => answer('found'));
    $('#front-pass').addEventListener('click', () => answer('pass'));
    $('#front-quit').addEventListener('click', quit);
    $('#front-next').addEventListener('click', next);
    $('#front-back').addEventListener('click', leaveResult);
    $('#front-rank-back').addEventListener('click', () => { renderResult(); showScreen('screen-front'); });
    $('#front-again').addEventListener('click', startRound);
    $('#front-home').addEventListener('click', goHome);

    // clavier (utile sur ordinateur) : Espace commencer, → trouvé, ← passer, Échap terminer
    document.addEventListener('keydown', e => {
      if (phase === 'idle') return;
      if (e.key === 'Escape') quit();
      else if (e.key === ' ' && phase === 'ready') countdown();
      else if (e.key === 'ArrowRight') answer('found');
      else if (e.key === 'ArrowLeft') answer('pass');
      else return;
      e.preventDefault();
    });

    window.addEventListener('resize', () => { if (phase !== 'idle') layout(); });
    // le verrou de veille est perdu quand l'app passe en arrière-plan
    document.addEventListener('visibilitychange', () => { if (!document.hidden && phase !== 'idle') keepAwake(); });
  }

  /* ---------- Démarrage ---------- */
  loadSettings();
  wire();
  renderSettings();
  renderDecks();
})();
