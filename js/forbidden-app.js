/* Interface du jeu « Mots interdits ». */
(() => {
  'use strict';
  const E = self.ForbiddenEngine;
  const S = self.FrontSound;                          // sons partagés avec « Mot au front »
  const $ = sel => document.querySelector(sel);
  const SEEN_KEY = 'forbidden.seen.v1';
  const SETTINGS_KEY = 'forbidden.settings.v1';
  const TIME = { min: 30, max: 300, step: 15 };      // secondes par tour
  const TEAMS = { min: 2, max: 6 };
  const GUARD_MS = 800;      // appuis ignorés quand le résultat s'affiche : on visait encore « Trouvé »
  const KINDS = {
    found: { label: '✓ trouvé', next: 'forbidden' },
    forbidden: { label: '✕ interdit', next: 'pass' },
    pass: { label: 'passé', next: 'found' },
  };

  /* ---------- État ---------- */
  const settings = { time: 60, count: 2, names: [], words: 5, lang: 'en', sound: true, music: true };
  let match = null;          // { deck, lang, time, words, teams, turns } : les équipes passent dans l'ordre
  let turn = null;           // tour en cours ou dernier tour joué
  let playing = false;
  let tickHandle = null, lastTick = 0, shownAt = 0, wakeLock = null;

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
  const signed = n => String(n).replace('-', '−');
  const points = n => `${signed(n)} point${Math.abs(n) > 1 ? 's' : ''}`;
  const totalOf = i => match.turns.filter(t => t.team === i).reduce((sum, t) => sum + E.scoreOf(t.results), 0);
  const nextTeam = () => match.turns.length % match.teams.length;
  const everyonePlayed = () => match.turns.length > 0 && nextTeam() === 0;
  const nameOf = i => (settings.names[i] || '').trim() || `Équipe ${i + 1}`;
  function deckTitle() {
    const deck = E.getDeck(match.deck);
    return `${deck.icon} ${deck.label} · ${fmtTime(match.time)}`;
  }

  async function keepAwake() {
    try { wakeLock = await navigator.wakeLock.request('screen'); } catch { wakeLock = null; }
    if (!playing) releaseAwake();
  }
  function releaseAwake() { if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; } }

  /* ---------- Pioche : les cartes jamais vues d'abord ---------- */
  // cartes vues, par langue ; la première version ne gardait qu'une liste, en français
  function loadSeen() {
    const all = loadJSON(SEEN_KEY, {});
    return Array.isArray(all) ? { fr: all } : all;
  }
  function drawQueue(deck) {
    const cards = E.cardsOf(deck, match.lang), words = cards.map(c => c.word);
    const all = loadSeen();
    let seen = all[match.lang] || [];
    // catégorie épuisée : ses cartes redeviennent disponibles
    if (words.every(w => seen.includes(w))) {
      seen = seen.filter(w => !words.includes(w));
      saveJSON(SEEN_KEY, { ...all, [match.lang]: seen });
    }
    return self.FrontEngine.drawOrder(words, seen).map(w => cards.find(c => c.word === w));
  }
  function markSeen(word) {
    const all = loadSeen(), seen = all[match.lang] || [];
    if (!seen.includes(word)) saveJSON(SEEN_KEY, { ...all, [match.lang]: [...seen, word] });
  }

  /* ---------- Déroulement ---------- */
  function startMatch(deck) {
    match = {
      deck,
      lang: settings.lang,
      time: settings.time,
      words: settings.words,
      teams: Array.from({ length: settings.count }, (_, i) => nameOf(i)),
      turns: [],
    };
    showReady();
  }

  function showReady() {
    $('#forb-ready-deck').textContent = deckTitle();
    $('#forb-ready-team').textContent = match.teams[nextTeam()];
    showScreen('screen-forb-ready');
  }

  function startTurn() {
    turn = { team: nextTeam(), remaining: match.time * 1000, queue: drawQueue(match.deck), at: 0, results: [] };
    playing = true;
    S.on.sound = settings.sound;
    S.on.music = settings.music;
    S.unlock();
    S.play('go');
    S.startMusic();
    keepAwake();
    $('#forb-team').textContent = match.teams[turn.team];
    $('#forb-card').lang = match.lang;
    showScreen('screen-forb-play');
    lastTick = Date.now();
    tickHandle = setInterval(tick, 100);
    renderTime();
    showCard();
  }

  function showCard() {
    if (turn.at >= turn.queue.length) { endTurn(); return; }
    const card = turn.queue[turn.at];
    markSeen(card.word);
    $('#forb-word').textContent = card.word;
    const list = $('#forb-list');
    list.innerHTML = '';
    for (const w of card.forbidden.slice(0, match.words)) {
      const li = document.createElement('li');
      li.textContent = w;
      list.appendChild(li);
    }
    $('#forb-score').textContent = points(E.scoreOf(turn.results));
    fitWord();
  }

  // réduit le mot tant qu'il dépasse, sans jamais le couper
  function fitWord() {
    const el = $('#forb-word');
    let size = 44;
    el.style.fontSize = size + 'px';
    while (size > 18 && el.scrollWidth > el.clientWidth) { size -= 2; el.style.fontSize = size + 'px'; }
  }

  function answer(kind) {
    if (!playing) return;
    turn.results.push({ word: turn.queue[turn.at].word, kind });
    turn.at++;
    if (kind === 'found') S.play('found', streak()); else S.play(kind);
    buzz(kind === 'forbidden' ? [80, 40, 80] : 30);
    const card = $('#forb-card');
    card.className = 'forb-card';
    void card.offsetWidth;           // relance l'animation
    card.classList.add('flash-' + kind);
    showCard();
  }

  // bonnes réponses d'affilée, en partant de la dernière
  function streak() {
    let n = 0;
    while (n < turn.results.length && turn.results[turn.results.length - 1 - n].kind === 'found') n++;
    return n;
  }

  function renderTime() {
    const secs = Math.ceil(turn.remaining / 1000);
    $('#forb-time').textContent = fmtTime(secs);
    $('#forb-time').classList.toggle('low', secs <= 10);
  }

  function tick() {
    const now = Date.now(), dt = now - lastTick;
    lastTick = now;
    if (document.hidden) return;      // le temps s'arrête si on quitte l'app
    const before = Math.ceil(turn.remaining / 1000);
    turn.remaining -= Math.min(dt, 1000);
    const secs = Math.ceil(turn.remaining / 1000);
    if (turn.remaining <= 0) { endTurn(); return; }
    if (secs !== before) {
      renderTime();
      if (secs === 10) S.hurry();
      if (secs <= 10) S.play('tick', secs);
    }
  }

  function endTurn() {
    if (!playing) return;
    playing = false;
    clearInterval(tickHandle);
    S.stopMusic();
    S.play('end');
    buzz([80, 60, 80]);
    releaseAwake();
    // la carte affichée quand le temps s'arrête compte comme passée, corrigeable dans le résultat
    if (turn.at < turn.queue.length) turn.results.push({ word: turn.queue[turn.at].word, kind: 'pass' });
    match.turns.push(turn);
    shownAt = Date.now();
    renderResult();
    showScreen('screen-forb-result');
  }

  const guarded = fn => (...args) => { if (Date.now() - shownAt > GUARD_MS) fn(...args); };

  /* ---------- Résultat et classement ---------- */
  function renderResult() {
    const score = E.scoreOf(turn.results);
    $('#forb-end-deck').textContent = deckTitle();
    $('#forb-end-team').textContent = match.teams[turn.team];
    $('#forb-end-score').textContent = signed(score);
    $('#forb-end-label').textContent = Math.abs(score) > 1 ? 'points' : 'point';
    $('#forb-next-label').textContent = everyonePlayed() ? 'Voir le classement' : `Suivant : ${match.teams[nextTeam()]}`;
    const list = $('#forb-results');
    list.innerHTML = '';
    for (const r of turn.results) {
      const b = document.createElement('button');
      b.className = r.kind === 'found' ? '' : r.kind === 'pass' ? 'missed' : 'broken';
      b.innerHTML = `<span>${r.word}</span><span class="res">${KINDS[r.kind].label}</span>`;
      b.addEventListener('click', guarded(() => { r.kind = KINDS[r.kind].next; renderResult(); }));
      list.appendChild(b);
    }
  }

  function renderRank() {
    const rows = match.teams.map((name, i) => ({ name, total: totalOf(i) })).sort((a, b) => b.total - a.total);
    const top = rows.filter(r => r.total === rows[0].total);
    $('#forb-rank-deck').textContent = deckTitle();
    $('#forb-rank-winner').textContent = top.length > 1 ? 'Égalité !' : `🏆 ${top[0].name} en tête !`;
    const list = $('#forb-rank');
    list.innerHTML = '';
    for (const r of rows) {
      const li = document.createElement('li');
      const pos = 1 + rows.findIndex(x => x.total === r.total);     // ex æquo : même place
      li.className = pos === 1 ? 'first' : '';
      li.innerHTML = `<span class="pos">${pos}</span><span></span><span class="pts">${points(r.total)}</span>`;
      li.children[1].textContent = r.name;
      list.appendChild(li);
    }
  }

  function next() {
    if (!everyonePlayed()) { showReady(); return; }
    renderRank();
    showScreen('screen-forb-rank');
    S.unlock(); S.play('fanfare');
  }

  /* ---------- Navigation ---------- */
  function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
    window.scrollTo(0, 0);
  }
  function goHome() { S.sleep(); showScreen('screen-home'); }
  function leave() {
    if (match.turns.length && !confirm('Quitter la partie ? Les scores seront perdus.')) return;
    goHome();
  }

  /* ---------- Réglages ---------- */
  function loadSettings() {
    const s = loadJSON(SETTINGS_KEY, {});
    if (s.time >= TIME.min && s.time <= TIME.max) settings.time = s.time;
    if (s.count >= TEAMS.min && s.count <= TEAMS.max) settings.count = s.count;
    if (Array.isArray(s.names)) settings.names = s.names;
    if (E.LANGS.includes(s.lang)) settings.lang = s.lang;
    if (s.words === 3 || s.words === 5) settings.words = s.words;
    for (const key of ['sound', 'music']) if (typeof s[key] === 'boolean') settings[key] = s[key];
  }

  function change(key, value) {
    settings[key] = value;
    saveJSON(SETTINGS_KEY, settings);
    renderSettings();
  }
  const step = (key, delta, { min, max }) => change(key, Math.min(max, Math.max(min, settings[key] + delta)));

  function renderSettings() {
    $('#forb-time-value').textContent = fmtTime(settings.time);
    $('#forb-time-less').disabled = settings.time <= TIME.min;
    $('#forb-time-more').disabled = settings.time >= TIME.max;
    $('#forb-teams-value').textContent = settings.count;
    $('#forb-teams-less').disabled = settings.count <= TEAMS.min;
    $('#forb-teams-more').disabled = settings.count >= TEAMS.max;
    document.querySelectorAll('#forb-lang [data-lang]').forEach(b => b.setAttribute('aria-checked', b.dataset.lang === settings.lang));
    document.querySelectorAll('#forb-words [data-n]').forEach(b => b.setAttribute('aria-checked', +b.dataset.n === settings.words));
    $('#forb-sound').setAttribute('aria-checked', settings.sound);
    $('#forb-music').setAttribute('aria-checked', settings.music);
    const names = $('#forb-names');
    names.innerHTML = '';
    for (let i = 0; i < settings.count; i++) {
      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 14;
      input.placeholder = `Équipe ${i + 1}`;
      input.setAttribute('aria-label', `Nom de l’équipe ${i + 1}`);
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
    $('#forb-decks').innerHTML = [E.MIX, ...E.DECKS].map(d =>
      `<button class="deck" data-deck="${d.key}">
        <span class="deck-icon" aria-hidden="true">${d.icon}</span><span class="deck-name">${d.label}</span>
      </button>`).join('');
  }

  /* ---------- Branchements ---------- */
  function wire() {
    const on = (sel, fn) => $(sel).addEventListener('click', fn);
    on('#forb-time-less', () => step('time', -TIME.step, TIME));
    on('#forb-time-more', () => step('time', TIME.step, TIME));
    on('#forb-teams-less', () => step('count', -1, TEAMS));
    on('#forb-teams-more', () => step('count', 1, TEAMS));
    on('#forb-lang', e => { const b = e.target.closest('[data-lang]'); if (b) change('lang', b.dataset.lang); });
    on('#forb-words', e => { const b = e.target.closest('[data-n]'); if (b) change('words', +b.dataset.n); });
    on('#forb-sound', () => change('sound', !settings.sound));
    on('#forb-music', () => change('music', !settings.music));
    on('#forb-decks', e => { const b = e.target.closest('[data-deck]'); if (b) startMatch(b.dataset.deck); });

    on('#forb-start', startTurn);
    on('#forb-ready-back', leave);
    on('#forb-quit', endTurn);
    on('#forb-found', () => answer('found'));
    on('#forb-pass', () => answer('pass'));
    on('#forb-buzz', () => answer('forbidden'));
    on('#forb-next', guarded(next));
    on('#forb-end-back', guarded(leave));
    on('#forb-rank-back', () => { renderResult(); showScreen('screen-forb-result'); });
    on('#forb-again', showReady);
    on('#forb-home', goHome);

    // clavier (utile sur ordinateur) : → trouvé, ↓ passer, ← interdit, Échap terminer
    document.addEventListener('keydown', e => {
      if (!playing) return;
      if (e.key === 'ArrowRight') answer('found');
      else if (e.key === 'ArrowDown') answer('pass');
      else if (e.key === 'ArrowLeft') answer('forbidden');
      else if (e.key === 'Escape') endTurn();
      else return;
      e.preventDefault();
    });

    window.addEventListener('resize', () => { if (playing) fitWord(); });
    // le verrou de veille est perdu quand l'app passe en arrière-plan
    document.addEventListener('visibilitychange', () => { if (!document.hidden && playing) keepAwake(); });
  }

  /* ---------- Démarrage ---------- */
  loadSettings();
  wire();
  renderSettings();
  renderDecks();
})();
