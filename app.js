// ==========================================================
// МАТЕМАТИКА · КНИГА-ТРЕНАЖЁР
// ==========================================================

// ---------- Утилиты ----------
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function isCorrect(input, expected) {
  const s = String(input).trim().replace(',', '.').replace(/\s/g, '');
  if (s === '') return false;
  const num = Number(s);
  return Number.isFinite(num) && Math.abs(num - expected) < 1e-6;
}

function formatNumber(n, isDecimal) {
  return isDecimal ? n.toFixed(1).replace('.', ',') : String(n);
}

// ---------- Генераторы ----------
function genAdd(max) {
  const a = randInt(1, max - 1);
  const b = randInt(1, max - a);
  return { a, op: '+', b, answer: a + b };
}
function genSub(max) {
  const a = randInt(2, max);
  const b = randInt(1, a - 1);
  return { a, op: '−', b, answer: a - b };
}
function genMul(max) {
  const a = randInt(2, max);
  const b = randInt(2, max);
  return { a, op: '×', b, answer: a * b };
}
function genDiv(max) {
  const b = randInt(2, max);
  const q = randInt(2, max);
  return { a: b * q, op: '÷', b, answer: q };
}
function genDecimal() {
  const mkDec = () => randInt(1, 99) + randInt(1, 9) / 10;
  let a = mkDec(), b = mkDec();
  if (Math.random() < 0.5) {
    return { a, op: '+', b, answer: +(a + b).toFixed(1) };
  }
  while (a === b) b = mkDec();
  const big = Math.max(a, b), small = Math.min(a, b);
  return { a: big, op: '−', b: small, answer: +(big - small).toFixed(1) };
}

// ---------- Предметы ----------
const SUBJECTS = [
  { id: 'math', name: 'Математика', icon: '📐' },
  // { id: 'russian', name: 'Русский язык', icon: '📖' }, // на будущее
];

// ---------- Темы по предметам и классам ----------
const TOPICS_BY_SUBJECT = {
  math: {
    1: [
      { id: 'add10', name: 'Сложение до 10',    icon: '➕', gen: () => genAdd(10) },
      { id: 'sub10', name: 'Вычитание до 10',   icon: '➖', gen: () => genSub(10) },
      { id: 'add20', name: 'Сложение до 20',    icon: '➕', gen: () => genAdd(20) },
      { id: 'sub20', name: 'Вычитание до 20',   icon: '➖', gen: () => genSub(20) },
      { id: 'mix',   name: 'Смешанное до 10',   icon: '🎲', gen: () => Math.random() < 0.5 ? genAdd(10) : genSub(10) },
    ],
    2: [
      { id: 'add100', name: 'Сложение до 100',  icon: '➕', gen: () => genAdd(100) },
      { id: 'sub100', name: 'Вычитание до 100', icon: '➖', gen: () => genSub(100) },
      { id: 'mul',    name: 'Умножение (до 9)', icon: '✖️', gen: () => genMul(9) },
      { id: 'div',    name: 'Деление без остатка (до 9)', icon: '➗', gen: () => genDiv(9) },
      { id: 'mix',    name: 'Смешанное',        icon: '🎲', gen: () => {
        const r = Math.random();
        if (r < 0.3) return genAdd(100);
        if (r < 0.6) return genSub(100);
        if (r < 0.8) return genMul(9);
        return genDiv(9);
      }},
    ],
    3: [
      { id: 'add1000', name: 'Сложение до 1000',   icon: '➕', gen: () => genAdd(1000) },
      { id: 'sub1000', name: 'Вычитание до 1000',  icon: '➖', gen: () => genSub(1000) },
      { id: 'mul100',  name: 'Умножение до 10 × 10', icon: '✖️', gen: () => genMul(10) },
      { id: 'div100',  name: 'Деление без остатка', icon: '➗', gen: () => genDiv(10) },
      { id: 'mix',     name: 'Смешанное',          icon: '🎲', gen: () => {
        const r = Math.random();
        if (r < 0.3) return genAdd(1000);
        if (r < 0.6) return genSub(1000);
        if (r < 0.8) return genMul(10);
        return genDiv(10);
      }},
    ],
    4: [
      { id: 'add10000', name: 'Сложение до 10 000',  icon: '➕', gen: () => genAdd(10000) },
      { id: 'sub10000', name: 'Вычитание до 10 000', icon: '➖', gen: () => genSub(10000) },
      { id: 'mul100',   name: 'Умножение до 10 × 10', icon: '✖️', gen: () => genMul(10) },
      { id: 'div100',   name: 'Деление без остатка',  icon: '➗', gen: () => genDiv(10) },
      { id: 'mix',      name: 'Смешанное',           icon: '🎲', gen: () => {
        const r = Math.random();
        if (r < 0.3) return genAdd(10000);
        if (r < 0.6) return genSub(10000);
        if (r < 0.8) return genMul(10);
        return genDiv(10);
      }},
    ],
    5: [
      { id: 'add100000', name: 'Сложение до 100 000',  icon: '➕', gen: () => genAdd(100000) },
      { id: 'sub100000', name: 'Вычитание до 100 000', icon: '➖', gen: () => genSub(100000) },
      { id: 'mul1000',   name: 'Умножение до 30 × 30', icon: '✖️', gen: () => genMul(30) },
      { id: 'div1000',   name: 'Деление без остатка',  icon: '➗', gen: () => genDiv(30) },
      { id: 'decimal',   name: 'Десятичные дроби',     icon: '🔢', gen: () => genDecimal() },
    ],
  },
};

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
};

const pageInner  = document.getElementById('page-inner');
const pageNumber = document.getElementById('page-number');

let animating = false;

// ---------- Перелистывание ----------
function goTo(renderFn, direction = 'forward') {
  if (animating) return;
  animating = true;

  const cls = direction === 'forward' ? 'turning-forward' : 'turning-back';
  pageInner.classList.add(cls);

  // Меняем содержимое в момент, когда старая страница уже «улетела»
  setTimeout(() => renderFn(), 245); // 35% от 700мс

  setTimeout(() => {
    pageInner.classList.remove(cls);
    animating = false;
  }, 700);
}

// ==========================================================
// ЭКРАНЫ
// ==========================================================

// ---------- Обложка ----------
function renderCover() {
  state.view = 'cover';
  pageInner.classList.add('cover');
  pageInner.innerHTML = `
    <div class="cover-emoji">📚</div>
    <div class="cover-title">МАТЕМАТИКА</div>
    <div class="cover-subtitle">книга-тренажёр</div>
    <button class="open-btn" id="open-btn">Открыть книгу</button>
  `;
  pageNumber.textContent = '';
  document.getElementById('open-btn').addEventListener('click', () => {
    goTo(renderSubject, 'forward');
  });
}

// ---------- Выбор предмета ----------
function renderSubject() {
  state.view = 'subject';
  pageInner.classList.remove('cover');
  pageInner.innerHTML = `
    <button class="back-btn" id="to-cover">← К обложке</button>
    <h1>Выбери предмет</h1>
    <p class="subtitle">Что будем тренировать?</p>
    <div class="list-grid">
      ${SUBJECTS.map(s => `
        <button class="list-btn" data-subject="${s.id}">
          <span class="icon">${s.icon}</span>
          <span>${s.name}</span>
        </button>
      `).join('')}
    </div>
  `;
  pageNumber.textContent = '— 1 —';

  document.getElementById('to-cover').addEventListener('click', () => {
    goTo(renderCover, 'back');
  });
  pageInner.querySelectorAll('.list-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.subject = SUBJECTS.find(s => s.id === btn.dataset.subject);
      goTo(renderGrade, 'forward');
    });
  });
}

// ---------- Выбор класса ----------
function renderGrade() {
  state.view = 'grade';
  pageInner.classList.remove('cover');
  pageInner.innerHTML = `
    <button class="back-btn" id="to-subject">← Назад</button>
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
  pageNumber.textContent = '— 2 —';

  document.getElementById('to-subject').addEventListener('click', () => {
    goTo(renderSubject, 'back');
  });
  pageInner.querySelectorAll('.grade-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.grade = Number(btn.dataset.grade);
      goTo(renderTopics, 'forward');
    });
  });
}

// ---------- Выбор темы ----------
function renderTopics() {
  state.view = 'topics';
  pageInner.classList.remove('cover');
  const topics = TOPICS_BY_SUBJECT[state.subject.id][state.grade];
  pageInner.innerHTML = `
    <button class="back-btn" id="to-grade">← Назад</button>
    <h1>${state.grade} класс</h1>
    <p class="subtitle">Выбери тему</p>
    <div class="list-grid">
      ${topics.map(t => `
        <button class="list-btn" data-topic="${t.id}">
          <span class="icon">${t.icon}</span>
          <span>${t.name}</span>
        </button>
      `).join('')}
    </div>
  `;
  pageNumber.textContent = '— 3 —';

  document.getElementById('to-grade').addEventListener('click', () => {
    goTo(renderGrade, 'back');
  });
  pageInner.querySelectorAll('.list-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const topic = topics.find(t => t.id === btn.dataset.topic);
      startTopic(topic);
    });
  });
}

// ---------- Старт темы ----------
function startTopic(topic) {
  state.topic = topic;
  state.tasks = Array.from({ length: state.totalTasks }, () => topic.gen());
  state.taskIndex = 0;
  state.score = 0;
  state.results = [];
  state.checked = false;
  goTo(renderExercise, 'forward');
}

// ---------- Задание ----------
function renderExercise() {
  state.view = 'exercise';
  pageInner.classList.remove('cover');
  const task = state.tasks[state.taskIndex];
  const isDec = state.topic.id === 'decimal';
  const aStr = formatNumber(task.a, isDec);
  const bStr = formatNumber(task.b, isDec);

  const dots = state.tasks.map((_, i) => {
    let cls = 'dot';
    if (i === state.taskIndex)               cls += ' active';
    else if (state.results[i] === true)      cls += ' done';
    else if (state.results[i] === false)     cls += ' done wrong';
    return `<span class="${cls}"></span>`;
  }).join('');

  pageInner.innerHTML = `
    <div class="progress">
      <button class="back-btn" id="back-topics">← К темам</button>
      <div class="progress-dots">${dots}</div>
      <span>✓ ${state.score}</span>
    </div>
    <div class="exercise">
      <div class="equation">
        <span class="num">${aStr}</span>
        <span class="op">${task.op}</span>
        <span class="num">${bStr}</span>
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

  pageNumber.textContent = `— ${state.taskIndex + 4} —`;

  const input = document.getElementById('answer-input');
  input.focus();

  document.getElementById('check-btn').addEventListener('click', onCheck);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') onCheck();
  });
  document.getElementById('back-topics').addEventListener('click', () => {
    goTo(renderTopics, 'back');
  });
}

// ---------- Проверка ----------
function onCheck() {
  if (state.checked) return;

  const input    = document.getElementById('answer-input');
  const feedback = document.getElementById('feedback');
  const checkBtn = document.getElementById('check-btn');
  const qMark    = document.getElementById('q-mark');
  const task     = state.tasks[state.taskIndex];
  const isDec    = state.topic.id === 'decimal';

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
    feedback.textContent = '✓ Верно!';
    feedback.className = 'feedback correct';
  } else {
    input.classList.add('wrong');
    feedback.textContent = `✗ Правильный ответ: ${formatNumber(task.answer, isDec)}`;
    feedback.className = 'feedback wrong';
  }

  qMark.textContent = formatNumber(task.answer, isDec);
  qMark.classList.add('revealed');

  // обновляем точку прогресса сразу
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

// ---------- Результат ----------
function renderResult() {
  state.view = 'result';
  pageInner.classList.remove('cover');
  const total = state.totalTasks;
  const score = state.score;
  const pct = Math.round((score / total) * 100);

  let emoji = '💪', msg = 'Попробуй ещё раз — всё получится!';
  if (score === total)      { emoji = '🏆'; msg = 'Идеально! Все ответы верные!'; }
  else if (pct >= 80)       { emoji = '🌟'; msg = 'Отличный результат!'; }
  else if (pct >= 50)       { emoji = '👍'; msg = 'Неплохо, но есть куда расти!'; }

  pageInner.innerHTML = `
    <div class="result-screen">
      <div class="result-emoji">${emoji}</div>
      <h1>Результат</h1>
      <div class="result-score">${score} / ${total}</div>
      <p class="result-text">${msg}</p>
      <div class="actions">
        <button class="check-btn" id="retry-btn">Ещё раз</button>
        <button class="check-btn" id="new-topic-btn" style="background:#7a6a95;">Другая тема</button>
      </div>
    </div>
  `;
  pageNumber.textContent = '— 14 —';

  document.getElementById('retry-btn').addEventListener('click', () => {
    state.tasks = Array.from({ length: state.totalTasks }, () => state.topic.gen());
    state.taskIndex = 0;
    state.score = 0;
    state.results = [];
    state.checked = false;
    goTo(renderExercise, 'forward');
  });
  document.getElementById('new-topic-btn').addEventListener('click', () => {
    goTo(renderTopics, 'back');
  });
}

// ==========================================================
// СТАРТ
// ==========================================================
renderCover();
