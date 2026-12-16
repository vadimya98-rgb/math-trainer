// ==========================================================
// ТЕТРАДЬ-ТРЕНАЖЁР v5 · Математика + Русский язык
// ==========================================================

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

// ==========================================================
// МАТЕМАТИКА · генераторы
// ==========================================================
function genAdd(max) {
  const a = randInt(1, max - 1);
  const b = randInt(1, max - a);
  return { type: 'math', a, op: '+', b, answer: a + b };
}
function genSub(max) {
  const a = randInt(2, max);
  const b = randInt(1, a - 1);
  return { type: 'math', a, op: '−', b, answer: a - b };
}
function genMul(max) {
  const a = randInt(2, max);
  const b = randInt(2, max);
  return { type: 'math', a, op: '×', b, answer: a * b };
}
function genDiv(max) {
  const b = randInt(2, max);
  const q = randInt(2, max);
  return { type: 'math', a: b * q, op: '÷', b, answer: q };
}
function genDecimal() {
  const mkDec = () => randInt(1, 99) + randInt(1, 9) / 10;
  let a = mkDec(), b = mkDec();
  if (Math.random() < 0.5) return { type: 'math', a, op: '+', b, answer: +(a + b).toFixed(1) };
  while (a === b) b = mkDec();
  const big = Math.max(a, b), small = Math.min(a, b);
  return { type: 'math', a: big, op: '−', b: small, answer: +(big - small).toFixed(1) };
}

// Смешанное до 20 (1 класс)
function genMix20() {
  return Math.random() < 0.5 ? genAdd(20) : genSub(20);
}

// ==========================================================
// РУССКИЙ ЯЗЫК · генераторы (выбор правильного варианта)
// ==========================================================

// Универсальный конструктор задания с выбором
function makeChoice(prompt, word, options, correctIndex) {
  return {
    type: 'choice',
    prompt,               // подсказка/правило
    word,                 // слово с пропуском (__)
    options,              // массив вариантов
    correctIndex,         // индекс правильного
  };
}

// 1 класс: ЖИ-ШИ
function genZhiShi() {
  const words = [
    ['ж__знь', 'и', ['и', 'ы']],
    ['ш__на', 'и', ['и', 'ы']],
    ['ж__раф', 'и', ['и', 'ы']],
    ['маш__на', 'и', ['и', 'ы']],
    ['снеж__нка', 'и', ['и', 'ы']],
    ['ш__повник', 'и', ['и', 'ы']],
  ];
  const [w, correct, opts] = words[randInt(0, words.length - 1)];
  return makeChoice('Вставь пропущенную букву', w, opts, opts.indexOf(correct));
}

// 1 класс: ЧА-ЩА
function genChaShcha() {
  const words = [
    ['ч__йка', 'а', ['а', 'я']],
    ['щ__вель', 'а', ['а', 'я']],
    ['рощ__', 'а', ['а', 'я']],
    ['свеч__', 'а', ['а', 'я']],
    ['пищ__ть', 'а', ['а', 'я']],
    ['ч__щ__', 'а', ['а', 'я']],
  ];
  const [w, correct, opts] = words[randInt(0, words.length - 1)];
  return makeChoice('Вставь пропущенную букву', w, opts, opts.indexOf(correct));
}

// 1 класс: ЧУ-ЩУ
function genChuShchu() {
  const words = [
    ['ч__до', 'у', ['у', 'ю']],
    ['щ__ка', 'у', ['у', 'ю']],
    ['ч__лок', 'у', ['у', 'ю']],
    ['щ__пальце', 'у', ['у', 'ю']],
    ['ч__жой', 'у', ['у', 'ю']],
    ['ворч__н', 'у', ['у', 'ю']],
  ];
  const [w, correct, opts] = words[randInt(0, words.length - 1)];
  return makeChoice('Вставь пропущенную букву', w, opts, opts.indexOf(correct));
}

// 1 класс: мягкий знак
function genSoftSign() {
  const words = [
    ['кон__', 'ь', ['ь', '']],
    ['мал__чик', 'ь', ['ь', '']],
    ['пен__', 'ь', ['ь', '']],
    ['бол__шой', 'ь', ['ь', '']],
    ['учител__', 'ь', ['ь', '']],
    ['пал__то', 'ь', ['ь', '']],
  ];
  const [w, correct, opts] = words[randInt(0, words.length - 1)];
  return makeChoice('Нужен ли мягкий знак?', w, opts, opts.indexOf(correct));
}

// 1 класс: заглавная буква
function genCapital() {
  const words = [
    ['__осква', 'М', ['М', 'м']],
    ['__нна', 'А', ['А', 'а']],
    ['__етя', 'П', ['П', 'п']],
    ['__оссия', 'Р', ['Р', 'р']],
    ['__аша', 'Н', ['Н', 'н']],
    ['__олга', 'В', ['В', 'в']],
  ];
  const [w, correct, opts] = words[randInt(0, words.length - 1)];
  return makeChoice('Выбери букву', w, opts, opts.indexOf(correct));
}

// 2 класс: безударные гласные
function genUnstressed() {
  const words = [
    ['в__да', 'о', ['о', 'а']],
    ['тр__ва', 'а', ['а', 'о']],
    ['з__мля', 'е', ['е', 'и']],
    ['л__сной', 'е', ['е', 'и']],
    ['гр__за', 'о', ['о', 'а']],
    ['стр__на', 'а', ['а', 'о']],
  ];
  const [w, correct, opts] = words[randInt(0, words.length - 1)];
  return makeChoice('Проверь безударную гласную', w, opts, opts.indexOf(correct));
}

// 2 класс: парные согласные
function genPaired() {
  const words = [
    ['лу__', 'г', ['г', 'к']],
    ['сне__,', 'г', ['г', 'к']],
    ['ду__', 'б', ['б', 'п']],
    ['стол__', 'б', ['б', 'п']],
    ['морко__ь', 'в', ['в', 'ф']],
    ['кни__ка', 'ж', ['ж', 'ш']],
  ];
  const [w, correct, opts] = words[randInt(0, words.length - 1)];
  return makeChoice('Какая буква пропущена?', w, opts, opts.indexOf(correct));
}

// 2 класс: удвоенные согласные
function genDouble() {
  const words = [
    ['кла__', 'сс', ['сс', 'с']],
    ['суб__ота', 'б', ['б', 'бб']],
    ['гру__а', 'пп', ['пп', 'п']],
    ['а__ея', 'лл', ['лл', 'л']],
    ['ко__екция', 'лл', ['лл', 'л']],
    ['хо__ей', 'кк', ['кк', 'к']],
  ];
  const [w, correct, opts] = words[randInt(0, words.length - 1)];
  return makeChoice('Выбери правильное написание', w, opts, opts.indexOf(correct));
}

// 2 класс: разделительный ь
function genSoftSep() {
  const words = [
    ['сем__я', 'ь', ['ь', 'ъ']],
    ['в__юга', 'ь', ['ь', 'ъ']],
    ['об__явление', 'ъ', ['ъ', 'ь']],
    ['под__езд', 'ъ', ['ъ', 'ь']],
    ['л__ёт', 'ь', ['ь', 'ъ']],
    ['с__ел', 'ъ', ['ъ', 'ь']],
  ];
  const [w, correct, opts] = words[randInt(0, words.length - 1)];
  return makeChoice('Какой знак нужен?', w, opts, opts.indexOf(correct));
}

// 3 класс: состав слова
function genWordParts() {
  const tasks = [
    ['В каком слове есть приставка?', ['подход', 'стол', 'лес', 'сад'], 0],
    ['В каком слове есть суффикс?', ['домик', 'стол', 'лес', 'кот'], 0],
    ['Какое слово имеет окончание?', ['лесной', 'лес', 'стол', 'кот'], 0],
    ['В каком слове нет приставки?', ['лес', 'подъезд', 'заход', 'выход'], 0],
  ];
  const [p, opts, correct] = tasks[randInt(0, tasks.length - 1)];
  return makeChoice(p, '', opts, correct);
}

// 3 класс: части речи
function genPartsOfSpeech() {
  const tasks = [
    ['Какое слово — существительное?', ['стол', 'бежать', 'красный', 'быстро'], 0],
    ['Какое слово — глагол?', ['бежать', 'стол', 'красный', 'быстро'], 1],
    ['Какое слово — прилагательное?', ['красный', 'стол', 'бежать', 'быстро'], 0],
    ['Какое слово — наречие?', ['быстро', 'стол', 'бежать', 'красный'], 0],
  ];
  const [p, opts, correct] = tasks[randInt(0, tasks.length - 1)];
  return makeChoice(p, '', opts, correct);
}

// 3 класс: окончания
function genEndings() {
  const tasks = [
    ['Какое окончание у слова «стол»?', ['нулевое', '-а', '-у', '-ом'], 0],
    ['Какое окончание у слова «стола»?', ['-а', 'нулевое', '-у', '-ом'], 0],
    ['Какое окончание у слова «столу»?', ['-у', '-а', 'нулевое', '-ом'], 0],
    ['Какое окончание у слова «столом»?', ['-ом', '-а', '-у', 'нулевое'], 0],
  ];
  const [p, opts, correct] = tasks[randInt(0, tasks.length - 1)];
  return makeChoice(p, '', opts, correct);
}

// 3 класс: приставки и предлоги
function genPrefixPretext() {
  const tasks = [
    ['Как пишется: (на)столе?', ['на столе', 'настоле'], 0],
    ['Как пишется: (под)столом?', ['под столом', 'подстолом'], 0],
    ['Как пишется: (за)шёл?', ['зашёл', 'за шёл'], 0],
    ['Как пишется: (в)лесу?', ['в лесу', 'влесу'], 0],
  ];
  const [p, opts, correct] = tasks[randInt(0, tasks.length - 1)];
  return makeChoice(p, '', opts, correct);
}

// 4 класс: падежи
function genCases() {
  const tasks = [
    ['Какой падеж у слова «стол» в «вижу стол»?', ['винительный', 'именительный', 'родительный', 'творительный'], 0],
    ['Какой падеж у слова «стола» в «нет стола»?', ['родительный', 'винительный', 'дательный', 'предложный'], 0],
    ['Какой падеж у слова «столу» в «рад столу»?', ['дательный', 'родительный', 'винительный', 'творительный'], 0],
    ['Какой падеж у слова «столом» в «за столом»?', ['творительный', 'предложный', 'дательный', 'винительный'], 0],
  ];
  const [p, opts, correct] = tasks[randInt(0, tasks.length - 1)];
  return makeChoice(p, '', opts, correct);
}

// 4 класс: спряжение глаголов
function genConjugation() {
  const tasks = [
    ['Какое спряжение у глагола «читать»?', ['I', 'II'], 0],
    ['Какое спряжение у глагола «говорить»?', ['II', 'I'], 0],
    ['Какое спряжение у глагола «строить»?', ['II', 'I'], 0],
    ['Какое спряжение у глагола «дышать»?', ['II', 'I'], 0],
  ];
  const [p, opts, correct] = tasks[randInt(0, tasks.length - 1)];
  return makeChoice(p, '', opts, correct);
}

// 4 класс: склонение
function genDeclension() {
  const tasks = [
    ['Какое склонение у слова «стол»?', ['2-е', '1-е', '3-е'], 0],
    ['Какое склонение у слова «земля»?', ['1-е', '2-е', '3-е'], 0],
    ['Какое склонение у слова «степь»?', ['3-е', '1-е', '2-е'], 0],
    ['Какое склонение у слова «окно»?', ['2-е', '1-е', '3-е'], 0],
  ];
  const [p, opts, correct] = tasks[randInt(0, tasks.length - 1)];
  return makeChoice(p, '', opts, correct);
}

// 4 класс: глаголы-исключения
function genExceptions() {
  const tasks = [
    ['Какой глагол — исключение II спряжения?', ['гнать', 'читать', 'писать', 'гулять'], 0],
    ['Какой глагол — исключение II спряжения?', ['смотреть', 'рисовать', 'петь', 'играть'], 0],
    ['Какой глагол — исключение II спряжения?', ['видеть', 'бегать', 'плавать', 'спать'], 0],
  ];
  const [p, opts, correct] = tasks[randInt(0, tasks.length - 1)];
  return makeChoice(p, '', opts, correct);
}

// 5 класс: чередование гласных
function genAlternation() {
  const words = [
    ['прил__гать', 'а', ['а', 'о']],
    ['пол__жить', 'о', ['о', 'а']],
    ['зам__реть', 'е', ['е', 'и']],
    ['зам__рать', 'и', ['и', 'е']],
    ['бл__стеть', 'е', ['е', 'и']],
    ['бл__стать', 'и', ['и', 'е']],
  ];
  const [w, correct, opts] = words[randInt(0, words.length - 1)];
  return makeChoice('Вставь чередующуюся гласную', w, opts, opts.indexOf(correct));
}

// 5 класс: корни -лаг-/-лож-
function genLagLozh() {
  const words = [
    ['пол__гать', 'а', ['а', 'о']],
    ['пол__жить', 'о', ['о', 'а']],
    ['сл__гать', 'а', ['а', 'о']],
    ['сл__жение', 'о', ['о', 'а']],
    ['прил__гательное', 'а', ['а', 'о']],
    ['предл__жение', 'о', ['о', 'а']],
  ];
  const [w, correct, opts] = words[randInt(0, words.length - 1)];
  return makeChoice('Вставь букву в корне -лаг-/-лож-', w, opts, opts.indexOf(correct));
}

// 5 класс: предложения (главные члены)
function genSentence() {
  const tasks = [
    ['Найди подлежащее: «Мама мыла раму»', ['мама', 'мыла', 'раму', 'мама мыла'], 0],
    ['Найди сказуемое: «Мама мыла раму»', ['мыла', 'мама', 'раму', 'мама мыла'], 0],
    ['Найди подлежащее: «Дети играли в саду»', ['дети', 'играли', 'в саду', 'дети играли'], 0],
    ['Найди сказуемое: «Дети играли в саду»', ['играли', 'дети', 'в саду', 'дети играли'], 0],
  ];
  const [p, opts, correct] = tasks[randInt(0, tasks.length - 1)];
  return makeChoice(p, '', opts, correct);
}

// 5 класс: орфограммы в приставках
function genPrefixOrfo() {
  const words = [
    ['пр__ехать', 'и', ['и', 'е']],
    ['пр__шёл', 'и', ['и', 'е']],
    ['з__бежать', 'а', ['а', 'о']],
    ['о__крыть', 'т', ['т', 'д']],
    ['п__дписать', 'о', ['о', 'а']],
    ['н__писать', 'а', ['а', 'о']],
  ];
  const [w, correct, opts] = words[randInt(0, words.length - 1)];
  return makeChoice('Вставь букву в приставку', w, opts, opts.indexOf(correct));
}

// ==========================================================
// ПРЕДМЕТЫ
// ==========================================================
const SUBJECTS = [
  { id: 'math', name: 'Математика', icon: '📐' },
  { id: 'russian', name: 'Русский язык', icon: '📖' },
];

// ==========================================================
// ТЕМЫ
// ==========================================================
const TOPICS_BY_SUBJECT = {
  math: {
    1: [
      { id: 'add10', name: 'Сложение до 10', icon: '➕', gen: () => genAdd(10) },
      { id: 'sub10', name: 'Вычитание до 10', icon: '➖', gen: () => genSub(10) },
      { id: 'add20', name: 'Сложение до 20', icon: '➕', gen: () => genAdd(20) },
      { id: 'sub20', name: 'Вычитание до 20', icon: '➖', gen: () => genSub(20) },
      { id: 'mix10', name: 'Смешанное до 10', icon: '🎲', gen: () => Math.random() < 0.5 ? genAdd(10) : genSub(10) },
      { id: 'mix20', name: 'Смешанное до 20', icon: '🎲', gen: () => genMix20() },
    ],
    2: [
      { id: 'add100', name: 'Сложение до 100', icon: '➕', gen: () => genAdd(100) },
      { id: 'sub100', name: 'Вычитание до 100', icon: '➖', gen: () => genSub(100) },
      { id: 'mul', name: 'Умножение (до 9)', icon: '✖️', gen: () => genMul(9) },
      { id: 'div', name: 'Деление без остатка (до 9)', icon: '➗', gen: () => genDiv(9) },
      { id: 'mix', name: 'Смешанное', icon: '🎲', gen: () => {
        const r = Math.random();
        if (r < 0.3) return genAdd(100);
        if (r < 0.6) return genSub(100);
        if (r < 0.8) return genMul(9);
        return genDiv(9);
      }},
    ],
    3: [
      { id: 'add1000', name: 'Сложение до 1000', icon: '➕', gen: () => genAdd(1000) },
      { id: 'sub1000', name: 'Вычитание до 1000', icon: '➖', gen: () => genSub(1000) },
      { id: 'mul100', name: 'Умножение до 10 × 10', icon: '✖️', gen: () => genMul(10) },
      { id: 'div100', name: 'Деление без остатка', icon: '➗', gen: () => genDiv(10) },
      { id: 'mix', name: 'Смешанное', icon: '🎲', gen: () => {
        const r = Math.random();
        if (r < 0.3) return genAdd(1000);
        if (r < 0.6) return genSub(1000);
        if (r < 0.8) return genMul(10);
        return genDiv(10);
      }},
    ],
    4: [
      { id: 'add10000', name: 'Сложение до 10 000', icon: '➕', gen: () => genAdd(10000) },
      { id: 'sub10000', name: 'Вычитание до 10 000', icon: '➖', gen: () => genSub(10000) },
      { id: 'mul100', name: 'Умножение до 10 × 10', icon: '✖️', gen: () => genMul(10) },
      { id: 'div100', name: 'Деление без остатка', icon: '➗', gen: () => genDiv(10) },
      { id: 'mix', name: 'Смешанное', icon: '🎲', gen: () => {
        const r = Math.random();
        if (r < 0.3) return genAdd(10000);
        if (r < 0.6) return genSub(10000);
        if (r < 0.8) return genMul(10);
        return genDiv(10);
      }},
    ],
    5: [
      { id: 'add100000', name: 'Сложение до 100 000', icon: '➕', gen: () => genAdd(100000) },
      { id: 'sub100000', name: 'Вычитание до 100 000', icon: '➖', gen: () => genSub(100000) },
      { id: 'mul1000', name: 'Умножение до 30 × 30', icon: '✖️', gen: () => genMul(30) },
      { id: 'div1000', name: 'Деление без остатка', icon: '➗', gen: () => genDiv(30) },
      { id: 'decimal', name: 'Десятичные дроби', icon: '🔢', gen: () => genDecimal() },
    ],
  },
  russian: {
    1: [
      { id: 'zhishi', name: 'ЖИ-ШИ', icon: '✍️', gen: genZhiShi },
      { id: 'chashcha', name: 'ЧА-ЩА', icon: '✍️', gen: genChaShcha },
      { id: 'chushchu', name: 'ЧУ-ЩУ', icon: '✍️', gen: genChuShchu },
      { id: 'soft', name: 'Мягкий знак', icon: '✏️', gen: genSoftSign },
      { id: 'capital', name: 'Заглавная буква', icon: '🔠', gen: genCapital },
    ],
    2: [
      { id: 'unstressed', name: 'Безударные гласные', icon: '🔤', gen: genUnstressed },
      { id: 'paired', name: 'Парные согласные', icon: '🔤', gen: genPaired },
      { id: 'double', name: 'Удвоенные согласные', icon: '🔤', gen: genDouble },
      { id: 'softsep', name: 'Разделительный ь/ъ', icon: '✏️', gen: genSoftSep },
    ],
    3: [
      { id: 'wordparts', name: 'Состав слова', icon: '🧩', gen: genWordParts },
      { id: 'pos', name: 'Части речи', icon: '📚', gen: genPartsOfSpeech },
      { id: 'endings', name: 'Окончания', icon: '🔚', gen: genEndings },
      { id: 'prefix', name: 'Приставки и предлоги', icon: '🔗', gen: genPrefixPretext },
    ],
    4: [
      { id: 'cases', name: 'Падежи', icon: '📋', gen: genCases },
      { id: 'conj', name: 'Спряжение глаголов', icon: '🔁', gen: genConjugation },
      { id: 'decl', name: 'Склонение', icon: '📐', gen: genDeclension },
      { id: 'except', name: 'Глаголы-исключения', icon: '⚠️', gen: genExceptions },
    ],
    5: [
      { id: 'alternation', name: 'Чередование гласных', icon: '🔀', gen: genAlternation },
      { id: 'laglozh', name: 'Корни -лаг-/-лож-', icon: '📖', gen: genLagLozh },
      { id: 'sentence', name: 'Главные члены предложения', icon: '📝', gen: genSentence },
      { id: 'prefixorfo', name: 'Орфограммы в приставках', icon: '🔤', gen: genPrefixOrfo },
    ],
  },
};

// ==========================================================
// СОСТОЯНИЕ
// ==========================================================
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

const pageInner = document.getElementById('page-inner');
let animating = false;

function goTo(renderFn, direction = 'forward') {
  if (animating) return;
  animating = true;
  const cls = direction === 'forward' ? 'turn-fwd' : 'turn-back';
  pageInner.classList.add(cls);
  setTimeout(() => renderFn(), 250);
  setTimeout(() => {
    pageInner.classList.remove(cls);
    animating = false;
  }, 560);
}

function navBar(backLabel, backFn, pageLabel) {
  const bar = document.createElement('div');
  bar.className = 'nav-bar';
  bar.innerHTML = `
    <button class="nav-btn home-btn" id="nav-home">🏠 На главную</button>
    ${backLabel ? `<button class="nav-btn" id="nav-back">← ${backLabel}</button>` : ''}
    <span class="page-badge">${pageLabel || ''}</span>
  `;
  bar.querySelector('#nav-home').addEventListener('click', () => goTo(renderCover, 'back'));
  if (backLabel) bar.querySelector('#nav-back').addEventListener('click', () => goTo(backFn, 'back'));
  return bar;
}

// ==========================================================
// ОБЛОЖКА
// ==========================================================
function renderCover() {
  state.view = 'cover';
  pageInner.classList.add('cover');
  pageInner.innerHTML = `
    <div class="cover-label">
      <div class="cover-grade">1–5 класс</div>
      <div class="cover-title">Тетрадь-тренажёр</div>
      <div class="cover-divider"></div>
      <div class="cover-subtitle">Математика и русский язык<br>для начальной школы</div>
    </div>
    <div class="cover-art">${coverSvg()}</div>
    <button class="open-btn" id="open-btn">Открыть тетрадь <span>→</span></button>
  `;
  document.getElementById('open-btn').addEventListener('click', () => goTo(renderSubject, 'forward'));
}

function coverSvg() {
  return `
  <svg viewBox="0 0 360 340" xmlns="http://www.w3.org/2000/svg">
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

// ==========================================================
// ВЫБОР ПРЕДМЕТА
// ==========================================================
function renderSubject() {
  state.view = 'subject';
  pageInner.classList.remove('cover');
  pageInner.innerHTML = '';
  pageInner.appendChild(navBar(null, null, 'Стр. 1'));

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

// ==========================================================
// ВЫБОР КЛАССА
// ==========================================================
function renderGrade() {
  state.view = 'grade';
  pageInner.classList.remove('cover');
  pageInner.innerHTML = '';
  pageInner.appendChild(navBar('К предметам', renderSubject, 'Стр. 2'));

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

// ==========================================================
// ВЫБОР ТЕМЫ
// ==========================================================
function renderTopics() {
  state.view = 'topics';
  pageInner.classList.remove('cover');
  pageInner.innerHTML = '';
  pageInner.appendChild(navBar('К классам', renderGrade, 'Стр. 3'));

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
  state.tasks = Array.from({ length: state.totalTasks }, () => topic.gen());
  state.taskIndex = 0;
  state.score = 0;
  state.results = [];
  state.checked = false;
  goTo(renderExercise, 'forward');
}

// ==========================================================
// ЗАДАНИЕ (универсально: математика + выбор варианта)
// ==========================================================
function renderExercise() {
  state.view = 'exercise';
  pageInner.classList.remove('cover');
  pageInner.innerHTML = '';
  pageInner.appendChild(navBar('К темам', renderTopics, `Стр. ${state.taskIndex + 4}`));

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
    const isDec = state.topic.id === 'decimal';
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
  } else {
    // choice-задание (русский язык)
    box.innerHTML = `
      <div class="progress-dots">${dots}</div>
      <div class="exercise">
        <div class="word-prompt">${task.prompt}</div>
        <div class="word-display">${task.word}</div>
        <div class="choice-grid">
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

// ---------- Проверка математики ----------
function onCheckMath() {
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
  state.results[state.taskIndex] = ok;
  checkBtn.disabled = true;
  input.disabled = true;

  if (ok) {
    state.score++;
    input.classList.add('correct');
    feedback.textContent = '✓ Верно! Молодец!';
    feedback.className = 'feedback correct';
  } else {
    input.classList.add('wrong');
    feedback.textContent = `✗ Правильный ответ: ${formatNumber(task.answer, isDec)}`;
    feedback.className = 'feedback wrong';
  }

  qMark.textContent = formatNumber(task.answer, isDec);
  qMark.classList.add('revealed');
  updateDotsAndNext(ok);
}

// ---------- Проверка выбора варианта ----------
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
  } else {
    feedback.textContent = `✗ Правильный ответ: ${task.options[task.correctIndex]}`;
    feedback.className = 'feedback wrong';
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

// ==========================================================
// РЕЗУЛЬТАТ
// ==========================================================
function renderResult() {
  state.view = 'result';
  pageInner.classList.remove('cover');
  pageInner.innerHTML = '';
  pageInner.appendChild(navBar('К темам', renderTopics, 'Итог'));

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
    state.tasks = Array.from({ length: state.totalTasks }, () => state.topic.gen());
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
