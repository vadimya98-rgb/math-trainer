// ==========================================================
// ЯДРО · книга, навигация, проверка (v18)
// ==========================================================

function isCorrect(input, expected) {
  const s = String(input).trim().replace(',', '.').replace(/\s/g, '');
  if (s === '') return false;
  const num = Number(s);
  return Number.isFinite(num) && Math.abs(num - expected) < 1e-4;
}

function formatNumber(n, isDecimal) {
  if (!isDecimal) return String(n);
  const rounded = Math.round(n * 100) / 100;
  return String(rounded).replace('.', ',');
}

// ---------- Звуки ----------
let audioCtx = null;

function getAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  try { audioCtx = new Ctx(); } catch (e) { return null; }
  return audioCtx;
}

function playCorrect() {
  if (!state.soundOn) return;
  const ctx = getAudio(); if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [
    { f: 1046.5, t: 0.00, d: 0.14, g: 0.22 },
    { f: 1568.0, t: 0.09, d: 0.30, g: 0.20 },
  ];
  notes.forEach(({ f, t, d, g }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, now + t);
    gain.gain.setValueAtTime(0.0001, now + t);
    gain.gain.exponentialRampToValueAtTime(g, now + t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + t + d);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now + t); osc.stop(now + t + d + 0.05);
  });
}

function playWrong() {
  if (!state.soundOn) return;
  const ctx = getAudio(); if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(260, now);
  osc.frequency.exponentialRampToValueAtTime(110, now + 0.36);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.22, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.40);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(now); osc.stop(now + 0.44);
}

// ---------- Автосбор предметов ----------
const SUBJECTS = Object.keys(window)
  .filter(k => k.endsWith('_SUBJECT'))
  .map(k => window[k])
  .filter(s => s && s.id && s.topics);

const TOPICS_BY_SUBJECT = {};
SUBJECTS.forEach(subj => {
  TOPICS_BY_SUBJECT[subj.id] = subj.topics;
});

// ---------- Состояние ----------
const state = {
  view: 'cover',
  subject: null,
  grade: null,
  topic: null,
  tasks: [],
  taskIndex: 0,
  score: 0,
  totalTasks: 10,
  checked: false,
  results: [],
  soundOn: true,
};

const pageInner = document.getElementById('page-inner');
const pageEl = document.getElementById('page');
const pageNumberEl = document.getElementById('page-number');
const soundBtn = document.getElementById('sound-toggle');
let animating = false;

if (soundBtn) {
  soundBtn.addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    soundBtn.textContent = `${state.soundOn ? '🔊' : '🔇'} v18 · ПК`;
    if (state.soundOn) playCorrect();
  });
}

function applyPaperStyle() {
  pageEl.classList.remove('board', 'ruled', 'nature', 'nature-stickers');
  const view = state.view;
  const subjId = state.subject ? state.subject.id : null;

  if (view === 'subject') {
    pageEl.classList.add('board');
    return;
  }

  if (view === 'grade') {
    if (subjId === 'world') pageEl.classList.add('nature');
    else pageEl.classList.add('board');
    return;
  }

  if (view === 'topics') {
    if (subjId === 'russian') pageEl.classList.add('ruled');
    else if (subjId === 'world') pageEl.classList.add('nature');
    return;
  }

  if (view === 'exercise' || view === 'result') {
    if (subjId === 'russian') pageEl.classList.add('ruled');
    else if (subjId === 'world') pageEl.classList.add('nature-stickers');
  }
}

function setPageNumber(text) {
  if (pageNumberEl) pageNumberEl.textContent = text;
}

function goTo(renderFn, direction = 'forward') {
  if (animating) return;
  animating = true;
  const cls = direction === 'forward' ? 'turn-fwd' : 'turn-back';
  pageInner.classList.add(cls);
  setTimeout(() => { renderFn(); pageInner.scrollTop = 0; }, 250);
  setTimeout(() => { pageInner.classList.remove(cls); animating = false; }, 560);
}

function navBar(backLabel, backFn) {
  const bar = document.createElement('div');
  bar.className = 'nav-bar';
  bar.innerHTML = `
    <button class="nav-btn home-btn" id="nav-home">🏠 На главную</button>
    ${backLabel ? `<button class="nav-btn" id="nav-back">← ${backLabel}</button>` : ''}
  `;
  bar.querySelector('#nav-home').addEventListener('click', () => goTo(renderCover, 'back'));
  if (backLabel) bar.querySelector('#nav-back').addEventListener('click', () => goTo(backFn, 'back'));
  return bar;
}

function buildTasksFromPool(poolFn) {
  const pool = poolFn();
  const result = [];
  while (result.length < state.totalTasks) {
    const shuffled = pool.slice().sort(() => Math.random() - 0
