// ==========================================================
// Математический тренажёр
// ==========================================================

// ---------- Утилиты ----------
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function isCorrect(input, expected) {
  const s = String(input).trim().replace(',', '.').replace(/\s/g, '');
  if (s === '') return false;
  const num = Number(s);
  if (!Number.isFinite(num)) return false;
  return Math.abs(num - expected) < 1e-6;
}

// ---------- Генераторы заданий ----------
// Сложение: результат не превышает max, оба числа положительные
function genAdd(max) {
  const a = randInt(1, max - 1);
  const b = randInt(1, max - a);
  return { a, op: '+', b, answer: a + b };
}
// Вычитание: без отрицательных, a > b
function genSub(max) {
  const a = randInt(2, max);
  const b = randInt(1, a - 1);
  return { a, op: '−', b, answer: a - b };
}
// Умножение: табличные случаи
function genMul(max) {
  const a = randInt(2, max);
  const b = randInt(2, max);
  return { a, op: '×', b, answer: a * b };
}
// Деление без остатка
function genDiv(max) {
  const b = randInt(2, max);
  const q = randInt(2, max);
  return { a: b * q, op: '÷', b, answer: q };
}
// Десятичные дроби (для 5 класса)
function genDecimal() {
  const mkDec = () => randInt(1, 99) + randInt(1, 9) / 10;
  const a = mkDec(), b = mkDec();
  if (Math.random() < 0.5) {
    return { a, op: '+', b, answer: +(a + b).toFixed(1) };
  }
  const big = Math.max(a, b), small = Math.min(a, b);
  return { a: big, op: '−', b: small, answer: +(big - small).toFixed(1) };
}

// ---------- Темы по классам ----------
const TOPICS = {
  1: [
    { id: 'add10', name: 'Сложение до 10',      gen: () => genAdd(10) },
    { id: 'sub10', name: 'Вычитание до 10',     gen: () => genSub(10) },
    { id: 'add20', name: 'Сложение до 20',      gen: () => genAdd(20) },
    { id: 'sub20', name: 'Вычитание до 20',     gen: () => genSub(20) },
    { id: 'mix',   name: 'Смешанное до 10',     gen: () => Math.random() < 0.5 ? genAdd(10) : genSub(10) },
  ],
  2: [
    { id: 'add100', name: 'Сложение до 100',    gen: () => genAdd(100) },
    { id: 'sub100', name: 'Вычитание до 100',   gen: () => genSub(100) },
    { id: 'mul',    name: 'Умножение (до 9)',   gen: () => genMul(9) },
    { id: 'div',    name: 'Деление без остатка (до 9)', gen: () => genDiv(9) },
    { id: 'mix',    name: 'Смешанное',          gen: () => {
      const r = Math.random();
      if (r < 0.3) return genAdd(100);
      if (r < 0.6) return genSub(100);
      if (r < 0.8) return genMul(9);
      return genDiv(9);
    }},
  ],
  3: [
    { id: 'add1000', name: 'Сложение до 1000',  gen: () => genAdd(1000) },
    { id: 'sub1000', name: 'Вычитание до 1000', gen: () => genSub(1000) },
    { id: 'mul100',  name: 'Умножение до 10 × 10', gen: () => genMul(10) },
    { id: 'div100',  name: 'Деление без остатка', gen: () => genDiv(10) },
    { id: 'mix',     name: 'Смешанное',         gen: () => {
      const r = Math.random();
      if (r < 0.3) return genAdd(1000);
      if (r < 0.6) return genSub(1000);
      if (r < 0.8) return genMul(10);
      return genDiv(10);
    }},
  ],
  4: [
    { id: 'add10000', name: 'Сложение до 10 000',  gen: () => genAdd(10000) },
    { id: 'sub10000', name: 'Вычитание до 10 000', gen: () => genSub(10000) },
    { id: 'mul100',   name: 'Умножение до 10 × 10', gen: () => genMul(10) },
    { id: 'div100',   name: 'Деление без остатка',  gen: () => genDiv(10) },
    { id: 'mix',      name: 'Смешанное',           gen: () => {
      const r = Math.random();
      if (r < 0.3) return genAdd(10000);
      if (r < 0.6) return genSub(10000);
      if (r < 0.8) return genMul(10);
      return genDiv(10);
    }},
  ],
  5: [
    { id: 'add100000', name: 'Сложение до 100 000',   gen: () => genAdd(100000) },
    { id: 'sub100000', name: 'Вычитание до 100 000',  gen: () => genSub(100000) },
    { id: 'mul1000',   name: 'Умножение до 30 × 30',  gen: () => genMul(30) },
    { id: 'div1000',   name: 'Деление без остатка',   gen: () => genDiv(30) },
    { id: 'decimal',   name: 'Десятичные дроби',      gen: () => genDecimal() },
  ],
};

// ---------- Состояние ----------
const state = {
  view: 'home',      // home | topics | exercise | result
  grade: null,
  topic: null,
  tasks: [],
  taskIndex: 0,
  score: 0,
  totalTasks: 10,
  checked: false,
};

const app = document.getElementById('app');

// ---------- Роутер ----------
function render() {
  if (state.view === 'home')          renderHome();
  else if (state.view === 'topics')   renderTopics();
  else if (state.view === 'exercise') renderExercise();
  else if (state.view === 'result')   renderResult();
}

function formatNumber(n, isDecimal) {
  if (isDecimal) return n.toFixed(1).replace('.', ',');
  return String(n);
}

// ---------- Экраны ----------
function renderHome() {
  app.innerHTML = `
    <div class="card">
      <h1>Математика</h1>
      <p class="subtitle">Выбери класс</p>
      <div class="grade-grid">
        ${[1,2,3,4,5].map(g => `<button class="grade-btn" data-grade="${g}">${g} класс</button>`).join('')}
      </div>
    </div>
  `;
  app.querySelectorAll('.grade-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.grade = Number(btn.dataset.grade);
      state.view = 'topics';
      render();
    });
  });
}

function renderTopics() {
  const topics = TOPICS[state.grade];
  app.innerHTML = `
    <div class="card">
      <button class="back-btn" id="to-home">← На главную</button>
      <h1>${state.grade} класс</h1>
      <p class="subtitle">Выбери тему</p>
      <div class="topics-grid">
        ${topics.map(t => `<button class="topic-btn" data-topic="${t.id}">${t.name}</button>`).join('')}
      </div>
    </div>
  `;
  document.getElementById('to-home').addEventListener('click', () => {
    state.view = 'home'; render();
  });
  app.querySelectorAll('.topic-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const topic = topics.find(t => t.id === btn.dataset.topic);
      startTopic(topic);
    });
  });
}

function startTopic(topic) {
  state.topic = topic;
  state.tasks = Array.from({ length: state.totalTasks }, () => topic.gen());
  state.taskIndex = 0;
  state.score = 0;
  state.checked = false;
  state.view = 'exercise';
  render();
}

function renderExercise() {
  const task = state.tasks[state.taskIndex];
  const isDec = state.topic.id === 'decimal';
  const aStr = formatNumber(task.a, isDec);
  const bStr = formatNumber(task.b, isDec);

  app.innerHTML = `
    <div class="card">
      <div class="progress">
        <button class="back-btn" id="back-topics">← К темам</button>
        <span>Задание <b>${state.taskIndex + 1}</b> из ${state.totalTasks}</span>
        <span>✓ ${state.score}</span>
      </div>
      <div class="exercise">
        <div class="equation">
          ${aStr} <span class="op">${task.op}</span> ${bStr} = <span id="q-mark">?</span>
        </div>
        <input type="text" class="answer-input" id="answer-input"
               inputmode="decimal" autocomplete="off">
        <div><button class="check-btn" id="check-btn">Проверить</button></div>
        <div class="feedback" id="feedback"></div>
        <div class="actions" id="next-actions"></div>
      </div>
    </div>
  `;

  const input = document.getElementById('answer-input');
  input.focus();

  document.getElementById('check-btn').addEventListener('click', onCheck);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') onCheck();
  });
  document.getElementById('back-topics').addEventListener('click', () => {
    state.view = 'topics'; render();
  });
}

function onCheck() {
  if (state.checked) return;

  const input = document.getElementById('answer-input');
  const feedback = document.getElementById('feedback');
  const checkBtn = document.getElementById('check-btn');
  const qMark = document.getElementById('q-mark');
  const task = state.tasks[state.taskIndex];
  const isDec = state.topic.id === 'decimal';

  if (!input.value.trim()) {
    feedback.textContent = 'Введи ответ 🙂';
    feedback.className = 'feedback';
    input.focus();
    return;
  }

  const ok = isCorrect(input.value, task.answer);
  state.checked = true;
  checkBtn.disabled = true;
  input.disabled = true;

  if (ok) {
    state.score++;
    input.classList.add('correct');
    feedback.textContent = '✓ Верно!';
    feedback.className = 'feedback correct';
  } else {
    input.classList.add('wrong');
    feedback.textContent = `✗ Неверно. Правильный ответ: ${formatNumber(task.answer, isDec)}`;
    feedback.className = 'feedback wrong';
  }

  // показываем правильный ответ в уравнении
  qMark.textContent = formatNumber(task.answer, isDec);
  qMark.classList.add('revealed');

  // кнопка «Далее» или «Результат»
  const actions = document.getElementById('next-actions');
  const isLast = state.taskIndex === state.totalTasks - 1;
  const nextBtn = document.createElement('button');
  nextBtn.id = 'next-btn';
  nextBtn.className = 'check-btn';
  nextBtn.textContent = isLast ? 'Показать результат' : 'Далее →';
  nextBtn.addEventListener('click', () => {
    if (isLast) {
      state.view = 'result'; render();
    } else {
      state.taskIndex++;
      state.checked = false;
      render();
    }
  });
  actions.appendChild(nextBtn);
  nextBtn.focus();
}

function renderResult() {
  const total = state.totalTasks;
  const score = state.score;
  const pct = Math.round((score / total) * 100);
  let emoji = '💪', msg = 'Попробуй ещё раз — всё получится!';
  if (score === total) { emoji = '🏆'; msg = 'Идеально! Все ответы верные!'; }
  else if (pct >= 80) { emoji = '🌟'; msg = 'Отличный результат!'; }
  else if (pct >= 50) { emoji = '👍'; msg = 'Неплохо, но есть куда расти!'; }

  app.innerHTML = `
    <div class="card">
      <div class="result-screen">
        <div class="result-emoji">${emoji}</div>
        <h1>Результат</h1>
        <div class="result-score">${score} / ${total}</div>
        <p class="result-text">${msg}</p>
        <div class="actions">
          <button class="check-btn" id="retry-btn">Ещё раз</button>
          <button class="check-btn" id="new-topic-btn" style="background:#718096;">Другая тема</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('retry-btn').addEventListener('click', () => startTopic(state.topic));
  document.getElementById('new-topic-btn').addEventListener('click', () => {
    state.view = 'topics'; render();
  });
}

// ---------- Старт ----------
render();
