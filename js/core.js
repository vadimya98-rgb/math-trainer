// ==========================================================
// ЯДРО · книга, навигация, проверка (v20)
// ==========================================================

const APP_VERSION = '20';

// Глобальная функция перемешивания (нужна для russian.js и world.js)
window.shuffle = function(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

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

// ---------- Автосбор предметов из файлов ----------
const SUBJECT_ORDER = ['math', 'russian', 'world'];

const SUBJECTS = Object.keys(window)
  .filter(k => k.endsWith('_SUBJECT'))
  .map(k => window[k])
  .filter(s => s && s.id && s.topics)
  .sort((a, b) => {
    const ia = SUBJECT_ORDER.indexOf(a.id);
    const ib = SUBJECT_ORDER.indexOf(b.id);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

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

function updateSoundBadge(version) {
  const b = document.getElementById('sound-toggle');
  if (!b) return;
  if (version) b.dataset.version = version;
  const icon = state.soundOn ? '🔊' : '🔇';
  const v = b.dataset.version || APP_VERSION;
  b.textContent = `${icon} v${v}`;
}
window.updateSoundBadge = updateSoundBadge;

// Слушаем версию от Service Worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data && event.data.version) {
      updateSoundBadge(event.data.version);
    }
  });
}

if (soundBtn) {
  soundBtn.addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    updateSoundBadge();
    if (state.soundOn) playCorrect();
  });
}
updateSoundBadge(APP_VERSION);

function applyPaperStyle() {
    const isRussian = state.subject && state.subject.id === 'russian';
    const isWorld = state.subject && state.subject.id === 'world';
    
    pageEl.classList.remove('ruled', 'board-bg', 'world-bg', 'world-exercise');
    
    if (state.view === 'subject') {
        pageEl.classList.add('board-bg');
    } else if (isWorld) {
        if (state.view === 'exercise') {
            pageEl.classList.add('world-exercise');
        } else if (['grade', 'topics', 'result'].includes(state.view)) {
            pageEl.classList.add('world-bg');
        }
    } else if (isRussian && ['grade', 'topics', 'exercise', 'result'].includes(state.view)) {
        pageEl.classList.add('ruled');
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
    const shuffled = pool.slice().sort(() => Math.random() - 0.5);
    for (const item of shuffled) {
      if (result.length >= state.totalTasks) break;
      result.push(item);
    }
  }
  return result;
}

function generateTasksForTopic(topic) {
  if (topic.pool) {
    return buildTasksFromPool(topic.pool);
  }
  return Array.from({ length: state.totalTasks }, () => topic.gen());
}

// ==========================================================
// ЭКРАНЫ
// ==========================================================
function renderCover() {
  state.view = 'cover';
  applyPaperStyle();
  setPageNumber('');
  pageInner.classList.add('cover');
  pageInner.innerHTML = `
    <div class="cover-label">
      <div class="cover-grade">1–5 класс</div>
      <div class="cover-title">Тетрадь-тренажёр</div>
      <div class="cover-divider"></div>
      <div class="cover-subtitle">Математика, русский язык<br>и окружающий мир</div>
    </div>
    <div class="cover-art">${coverSvg()}</div>
    <button class="open-btn" id="open-btn">Открыть тетрадь <span>→</span></button>
  `;
  document.getElementById('open-btn').addEventListener('click', () => goTo(renderSubject, 'forward'));
}

function coverSvg() {
  return `
  <svg viewBox="0 0 360 340" xmlns="http://w3.org">
    <path d="M45 60 Q90 90 70 135 T115 195" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 7" stroke-linecap="round" opacity=".75"/>
    <path d="M295 35 Q325 55 315 85" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 7" stroke-linecap="round" opacity=".75"/>
    <rect x="115" y="14" width="28" height="28" rx="4" fill="none" stroke="#fff" stroke-width="3" transform="rotate(-12 129 28)" opacity=".7"/>
    <circle cx="188" cy="24" r="13" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>
    <g transform="translate(42 108) rotate(-8)">
      <rect x="8" y="-18" width="18" height="52" rx="6" fill="#b06cf5" stroke="#fff" stroke-width="5"/>
      <rect x="-8" y="2" width="50" height="18" rx="6" fill="#b06cf5" stroke="#fff" stroke-width="5"/>
      <rect x="8" y="-18" width="18" height="52" rx="6" fill="#a052f0"/>
      <rect x="-8" y="2" width="50" height="18" rx="6" fill="#a052f0"/>
    </g>
    <g transform="translate(142 62) rotate(-10)">
      <path d="M0 -22 L6.5 -7 L22 -6 L10 5 L14 20 L0 12 L-14 20 L-10 5 L-22 -6 L-6.5 -7 Z" fill="#ffd438" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
    </g>
    <g transform="translate(92 198) rotate(-18)">
      <rect x="0" y="0" width="48" height="22" rx="7" fill="#ff7cb6" stroke="#fff" stroke-width="4"/>
      <rect x="30" y="0" width="18" height="22" rx="6" fill="#ffd9ec" stroke="#fff" stroke-width="4"/>
    </g>
    <g transform="translate(56 164) rotate(-10)">
      <path d="M20 0 L42 38 L-2 38 Z" fill="#ff6846" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
    </g>
    <g transform="translate(266 130) rotate(5)">
      <rect x="0" y="0" width="44" height="14" rx="7" fill="#4ec94e" stroke="#fff" stroke-width="4"/>
      <rect x="0" y="24" width="44" height="14" rx="7" fill="#4ec94e" stroke="#fff" stroke-width="4"/>
    </g>
    <polygon points="292,204 315,242 269,242" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round" opacity=".8"/>
    <path d="M46 220 L49 228 L57 231 L49 234 L46 242 L43 234 L35 231 L43 228 Z" fill="#fff" opacity=".85"/>
    <path d="M276 252 L279 259 L286 262 L279 265 L276 272 L273 265 L266 262 L273 259 Z" fill="#fff" opacity=".85"/>
    <g transform="translate(105 55)">
      <rect x="68" y="170" width="16" height="52" rx="8" fill="#f9c89b" stroke="#fff" stroke-width="4"/>
      <rect x="100" y="170" width="16" height="52" rx="8" fill="#f9c89b" stroke="#fff" stroke-width="4"/>
      <ellipse cx="72" cy="228" rx="22" ry="14" fill="#e62e2e" stroke="#fff" stroke-width="4"/>
      <ellipse cx="106" cy="228" rx="22" ry="14" fill="#e62e2e" stroke="#fff" stroke-width="4"/>
      <rect x="54" y="104" width="76" height="46" rx="10" fill="#ffd83d" stroke="#fff" stroke-width="4"/>
      <rect x="54" y="148" width="76" height="34" rx="8" fill="#1e7be8" stroke="#fff" stroke-width="4"/>
      <path d="M130 116 Q156 138 150 168" fill="none" stroke="#f9c89b" stroke-width="15" stroke-linecap="round"/>
      <path d="M130 116 Q156 138 150 168" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>
      <circle cx="150" cy="171" r="11" fill="#f9c89b" stroke="#fff" stroke-width="4"/>
      <path d="M54 118 Q22 92 14 54" fill="none" stroke="#f9c89b" stroke-width="15" stroke-linecap="round"/>
      <g transform="translate(-8 4) rotate(24)">
        <rect x="-2" y="-70" width="16" height="94" rx="3" fill="#ffbe0b" stroke="#fff" stroke-width="4"/>
        <rect x="-2" y="-70" width="5" height="94" fill="#ffe066"/>
        <polygon points="-2,-70 14,-70 6,-94" fill="#f7c59f" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
        <polygon points="4,-87 8,-87 6,-94" fill="#333"/>
        <rect x="-2" y="18" width="16" height="10" rx="2" fill="#ff6b9d" stroke="#fff" stroke-width="3"/>
      </g>
      <circle cx="16" cy="48" r="11" fill="#f9c89b" stroke="#fff" stroke-width="4"/>
      <circle cx="92" cy="60" r="42" fill="#fbd3ac" stroke="#fff" stroke-width="4"/>
      <circle cx="50" cy="64" r="9" fill="#f9c89b" stroke="#fff" stroke-width="3"/>
      <circle cx="134" cy="64" r="9" fill="#f9c89b" stroke="#fff" stroke-width="3"/>
      <path d="M50 52 Q56 10 94 10 Q132 10 134 52 Q118 30 96 34 Q78 22 62 44 Q54 40 50 52 Z" fill="#6b2fa0" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
      <path d="M84 12 Q92 -6 108 6 Q98 10 96 18" fill="#6b2fa0" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="78" cy="60" rx="6" ry="9" fill="#1f2d4a"/>
      <ellipse cx="106" cy="60" rx="6" ry="9" fill="#1f2d4a"/>
      <circle cx="80" cy="56" r="2.5" fill="#fff"/>
      <circle cx="108" cy="56" r="2.5" fill="#fff"/>
      <ellipse cx="66" cy="73" rx="9" ry="6" fill="#ff9b9b" opacity=".65"/>
      <ellipse cx="118" cy="73" rx="9" ry="6" fill="#ff9b9b" opacity=".65"/>
      <path d="M82 78 Q92 90 102 78" fill="none" stroke="#b33a3a" stroke-width="4" stroke-linecap="round"/>
    </g>
    <g transform="translate(30 265) rotate(-32)">
      <rect x="0" y="0" width="12" height="62" fill="#e63946" stroke="#fff" stroke-width="3"/>
      <polygon points="0,0 12,0 6,-14" fill="#f7d6b5" stroke="#fff" stroke-width="2"/>
    </g>
    <g transform="translate(52 272) rotate(-24)">
      <rect x="0" y="0" width="12" height="58" fill="#2196f3" stroke="#fff" stroke-width="3"/>
      <polygon points="0,0 12,0 6,-14" fill="#f7d6b5" stroke="#fff" stroke-width="2"/>
    </g>
    <g transform="translate(272 268)">
      <path d="M0 52 L58 52 L58 0 Z" fill="#ffd83d" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
      <path d="M16 44 L46 44 L46 14 Z" fill="#12928b"/>
    </g>
  </svg>
  `;
}

function renderSubject() {
  state.view = 'subject';
  applyPaperStyle();
  setPageNumber('— 1 —');
  pageInner.classList.remove('cover');
  pageInner.innerHTML = '';
  pageInner.appendChild(navBar(null, null));

  const content = document.createElement('div');
  content.innerHTML = `
    <h1>Выбери предмет</h1>
    <p class="subtitle">Что будем тренировать сегодня?</p>
    <div class="list-grid">
      ${SUBJECTS.map(s => `
        <button class="list-btn" data-subject="${s.id}">
          <span class="icon">${s.icon}</span>
          <span>${s.name}</span>
        </button>
      `).join('')}
    </div>
  `;
  pageInner.appendChild(content);

  content.querySelectorAll('.list-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.subject = SUBJECTS.find(s => s.id === btn.dataset.subject);
      goTo(renderGrade, 'forward');
    });
  });
}

function renderGrade() {
  state.view = 'grade';
  applyPaperStyle();
  setPageNumber('— 2 —');
  pageInner.classList.remove('cover');
  pageInner.innerHTML = '';
  pageInner.appendChild(navBar('К предметам', renderSubject));

  const content = document.createElement('div');
  content.innerHTML = `
    <h1>${state.subject.name}</h1>
    <p class="subtitle">Выбери класс</p>
    <div class="grade-grid">
      ${[1, 2, 3, 4, 5].map(g => `
        <button class="grade-btn" data-grade="${g}">
          ${g}<small>класс</small>
        </button>
      `).join('')}
    </div>
  `;
  pageInner.appendChild(content);

  content.querySelectorAll('.grade-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.grade = Number(btn.dataset.grade);
      goTo(renderTopics, 'forward');
    });
  });
}

function renderTopics() {
  state.view = 'topics';
  applyPaperStyle();
  setPageNumber('— 3 —');
  pageInner.classList.remove('cover');
  pageInner.innerHTML = '';
  pageInner.appendChild(navBar('К классам', renderGrade));

  const topics = TOPICS_BY_SUBJECT[state.subject.id][state.grade];
  const content = document.createElement('div');
  content.innerHTML = `
    <h1>${state.grade} класс · ${state.subject.name}</h1>
    <p class="subtitle">Выбери тему задания</p>
    <div class="list-grid">
      ${topics.map(t => `
        <button class="list-btn" data-topic="${t.id}">
          <span class="icon">${t.icon}</span>
          <span>${t.name}</span>
        </button>
      `).join('')}
    </div>
  `;
  pageInner.appendChild(content);

  content.querySelectorAll('.list-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const topic = topics.find(t => t.id === btn.dataset.topic);
      startTopic(topic);
    });
  });
}

function startTopic(topic) {
  state.topic = topic;
  state.tasks = generateTasksForTopic(topic);
  state.taskIndex = 0;
  state.score = 0;
  state.results = [];
  state.checked = false;
  goTo(renderExercise, 'forward');
}

function renderExercise() {
  state.view = 'exercise';
  applyPaperStyle();
  setPageNumber(`— ${state.taskIndex + 4} —`);
  pageInner.classList.remove('cover');
  pageInner.innerHTML = '';
  pageInner.appendChild(navBar('К темам', renderTopics));

  const task = state.tasks[state.taskIndex];

  const dots = state.tasks.map((_, i) => {
    let cls = 'dot';
    if (i === state.taskIndex) cls += ' active';
    else if (state.results[i] === true) cls += ' done';
    else if (state.results[i] === false) cls += ' done wrong';
    return `<span class="${cls}"></span>`;
  }).join('');

  const box = document.createElement('div');

  if (task.type === 'math') {
    if (task.taskText) {
      box.innerHTML = `
        <div class="progress-dots">${dots}</div>
        <div class="exercise">
          <div class="task-hint">Введи ответ числом</div>
          <div class="task-text">${task.taskText}</div>
          <input type="text" class="answer-input" id="answer-input"
                 inputmode="decimal" autocomplete="off">
          <div><button class="check-btn" id="check-btn">Проверить</button></div>
          <div class="feedback" id="feedback"></div>
          <div class="actions" id="next-actions"></div>
        </div>
      `;
    } else {
      const isDec = Boolean(task.isDecimal);
      const aStr = formatNumber(task.a, isDec);
      const bStr = formatNumber(task.b, isDec);
      box.innerHTML = `
        <div class="progress-dots">${dots}</div>
        <div class="exercise">
          <div class="equation">
            <span>${aStr}</span>
            <span class="op">${task.op}</span>
            <span>${bStr}</span>
            <span class="op">=</span>
            <span class="q-mark" id="q-mark">?</span>
          </div>
          <input type="text" class="answer-input" id="answer-input"
                 inputmode="decimal" autocomplete="off">
          <div><button class="check-btn" id="check-btn">Проверить</button></div>
          <div class="feedback" id="feedback"></div>
          <div class="actions" id="next-actions"></div>
        </div>
      `;
    }
  } else if (task.type === 'quiz') {
    const isWide = task.options.some(o => String(o).length > 5);
    box.innerHTML = `
      <div class="progress-dots">${dots}</div>
      <div class="exercise">
        <div class="quiz-question">${task.question}</div>
        <div class="choice-grid ${isWide ? 'wide' : ''}">
          ${task.options.map((opt, i) => `
            <button class="choice-btn" data-index="${i}">${opt}</button>
          `).join('')}
        </div>
        <div class="feedback" id="feedback"></div>
        <div class="actions" id="next-actions"></div>
      </div>
    `;
  } else {
    const isWide = task.options.some(o => String(o).length > 5);
    box.innerHTML = `
      <div class="progress-dots">${dots}</div>
      <div class="exercise">
        <div class="word-prompt">${task.prompt}</div>
        ${task.word ? `<div class="word-display">${task.word}</div>` : ''}
        <div class="choice-grid ${isWide ? 'wide' : ''}">
          ${task.options.map((opt, i) => `
            <button class="choice-btn" data-index="${i}">${opt || '—'}</button>
          `).join('')}
        </div>
        <div class="feedback" id="feedback"></div>
        <div class="actions" id="next-actions"></div>
      </div>
    `;
  }

  pageInner.appendChild(box);

  if (task.type === 'math') {
    const input = document.getElementById('answer-input');
    input.focus();
    document.getElementById('check-btn').addEventListener('click', onCheckMath);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') onCheckMath();
    });
  } else {
    box.querySelectorAll('.choice-btn').forEach(btn => {
      btn.addEventListener('click', () => onCheckChoice(Number(btn.dataset.index)));
    });
  }
}

document.addEventListener('keydown', (e) => {
  if (state.view !== 'exercise' || state.checked) return;
  const task = state.tasks[state.taskIndex];
  if (!task || (task.type !== 'choice' && task.type !== 'quiz')) return;
  const idx = Number(e.key) - 1;
  if (idx >= 0 && idx < task.options.length) {
    const btn = pageInner.querySelector(`.choice-btn[data-index="${idx}"]`);
    if (btn) btn.click();
  }
});

function onCheckMath() {
  if (state.checked) return;
  const input = document.getElementById('answer-input');
  const feedback = document.getElementById('feedback');
  const checkBtn = document.getElementById('check-btn');
  const qMark = document.getElementById('q-mark');
  const task = state.tasks[state.taskIndex];
  const isDec = Boolean(task.isDecimal);

  if (!input.value.trim()) {
    feedback.textContent = 'Введи ответ 🙂';
    feedback.className = 'feedback';
    input.focus();
    return;
  }

  const ok = isCorrect(input.value, task.answer);
  state.checked = true;
  state.results[state.taskIndex] = ok;
  checkBtn.disabled = true;
  input.disabled = true;

  if (ok) {
    state.score++;
    input.classList.add('correct');
    feedback.textContent = '✓ Верно! Молодец!';
    feedback.className = 'feedback correct';
    playCorrect();
  } else {
    input.classList.add('wrong');
    feedback.textContent = `✗ Правильный ответ: ${formatNumber(task.answer, isDec)}`;
    feedback.className = 'feedback wrong';
    playWrong();
  }

  if (qMark) {
    qMark.textContent = formatNumber(task.answer, isDec);
    qMark.classList.add('revealed');
  }
  updateDotsAndNext(ok);
}

function onCheckChoice(selectedIndex) {
  if (state.checked) return;
  const task = state.tasks[state.taskIndex];
  const feedback = document.getElementById('feedback');
  const ok = selectedIndex === task.correctIndex;

  state.checked = true;
  state.results[state.taskIndex] = ok;

  const btns = pageInner.querySelectorAll('.choice-btn');
  btns.forEach((b, i) => {
    b.disabled = true;
    if (i === task.correctIndex) b.classList.add('correct');
    if (i === selectedIndex && !ok) b.classList.add('wrong');
  });

  if (ok) {
    state.score++;
    feedback.textContent = '✓ Верно! Молодец!';
    feedback.className = 'feedback correct';
    playCorrect();
  } else {
    feedback.textContent = `✗ Правильный ответ: ${task.options[task.correctIndex]}`;
    feedback.className = 'feedback wrong';
    playWrong();
  }

  updateDotsAndNext(ok);
}

function updateDotsAndNext(ok) {
  const dots = pageInner.querySelectorAll('.dot');
  if (dots[state.taskIndex]) {
    dots[state.taskIndex].classList.remove('active');
    dots[state.taskIndex].classList.add('done');
    if (!ok) dots[state.taskIndex].classList.add('wrong');
  }

  const actions = document.getElementById('next-actions');
  const isLast = state.taskIndex === state.totalTasks - 1;
  const nextBtn = document.createElement('button');
  nextBtn.className = 'check-btn';
  nextBtn.textContent = isLast ? 'Показать результат' : 'Далее →';
  nextBtn.addEventListener('click', () => {
    if (isLast) {
      goTo(renderResult, 'forward');
    } else {
      state.taskIndex++;
      state.checked = false;
      goTo(renderExercise, 'forward');
    }
  });
  actions.appendChild(nextBtn);
  nextBtn.focus();
}

function renderResult() {
  state.view = 'result';
  applyPaperStyle();
  setPageNumber('— 14 —');
  pageInner.classList.remove('cover');
  pageInner.innerHTML = '';
  pageInner.appendChild(navBar('К темам', renderTopics));

  const total = state.totalTasks;
  const score = state.score;
  const pct = Math.round((score / total) * 100);

  let emoji = '💪', msg = 'Попробуй ещё раз — всё получится!';
  if (score === total) { emoji = '🏆'; msg = 'Идеально! Все ответы верные!'; }
  else if (pct >= 80) { emoji = '🌟'; msg = 'Отличный результат!'; }
  else if (pct >= 50) { emoji = '👍'; msg = 'Неплохо, но есть куда расти!'; }

  const box = document.createElement('div');
  box.innerHTML = `
    <div class="result-screen">
      <div class="result-emoji">${emoji}</div>
      <h1>Результат</h1>
      <div class="result-score">${score} / ${total}</div>
      <p class="result-text">${msg}</p>
      <div class="actions">
        <button class="check-btn" id="retry-btn">Ещё раз</button>
        <button class="nav-btn" id="to-topics-btn" style="padding:12px 20px;">Другая тема</button>
      </div>
    </div>
  `;
  pageInner.appendChild(box);

  document.getElementById('retry-btn').addEventListener('click', () => {
    state.tasks = generateTasksForTopic(state.topic);
    state.taskIndex = 0;
    state.score = 0;
    state.results = [];
    state.checked = false;
    goTo(renderExercise, 'forward');
  });
  document.getElementById('to-topics-btn').addEventListener('click', () => {
    goTo(renderTopics, 'back');
  });
}

// Старт
renderCover();
