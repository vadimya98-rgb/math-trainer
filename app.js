// ==========================================================
// ТЕТРАДЬ-ТРЕНАЖЁР v10 · Математика + Русский язык · ПК
// + Звуки: «дзынь» на верно, «уху» на ошибку
// ==========================================================

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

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

// ==========================================================
// ЗВУКИ · Web Audio API (без файлов)
// ==========================================================
let audioCtx = null;

function getAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  try {
    audioCtx = new Ctx();
  } catch (e) {
    return null;
  }
  return audioCtx;
}

// «Дзынь» — два быстрых восходящих тона с затуханием
function playCorrect() {
  if (!state.soundOn) return;
  const ctx = getAudio();
  if (!ctx) return;
  const now = ctx.currentTime;

  const notes = [
    { f: 1046.5, t: 0.00, d: 0.14, g: 0.22 }, // C6
    { f: 1568.0, t: 0.09, d: 0.30, g: 0.20 }, // G6
  ];

  notes.forEach(({ f, t, d, g }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, now + t);

    gain.gain.setValueAtTime(0.0001, now + t);
    gain.gain.exponentialRampToValueAtTime(g, now + t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + t + d);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + t);
    osc.stop(now + t + d + 0.05);
  });
}

// «Уху» — низкий нисходящий тон
function playWrong() {
  if (!state.soundOn) return;
  const ctx = getAudio();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(260, now);
  osc.frequency.exponentialRampToValueAtTime(110, now + 0.36);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.22, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.40);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.44);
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
  if (Math.random() < 0.5) {
    return { type: 'math', a, op: '+', b, answer: +(a + b).toFixed(1), isDecimal: true };
  }
  while (a === b) b = mkDec();
  const big = Math.max(a, b), small = Math.min(a, b);
  return { type: 'math', a: big, op: '−', b: small, answer: +(big - small).toFixed(1), isDecimal: true };
}
function genDecimalMulDiv10() {
  const isMul = Math.random() < 0.5;
  const mult = Math.random() < 0.5 ? 10 : 100;

  if (isMul) {
    const base = randInt(1, 99) + randInt(1, 9) / 10;
    const answer = +(base * mult).toFixed(2);
    return { type: 'math', a: base, op: '×', b: mult, answer, isDecimal: true };
  } else {
    const base = randInt(10, 999) / (Math.random() < 0.5 ? 10 : 100);
    const roundedBase = +base.toFixed(2);
    const answer = +(roundedBase / mult).toFixed(3);
    return { type: 'math', a: roundedBase, op: '÷', b: mult, answer, isDecimal: true };
  }
}
function genMix20() {
  return Math.random() < 0.5 ? genAdd(20) : genSub(20);
}

// ==========================================================
// РУССКИЙ ЯЗЫК · генераторы и пулы
// ==========================================================
function makeChoice(prompt, word, options, correctIndex) {
  const correctValue = options[correctIndex];
  const shuffled = shuffle(options);
  return {
    type: 'choice',
    prompt,
    word,
    options: shuffled,
    correctIndex: shuffled.indexOf(correctValue),
  };
}

function poolZhiShi() {
  const data = [
    ['ж__знь', 'и', ['и', 'ы']], ['ш__на', 'и', ['и', 'ы']], ['ж__раф', 'и', ['и', 'ы']],
    ['маш__на', 'и', ['и', 'ы']], ['снеж__нка', 'и', ['и', 'ы']], ['ш__повник', 'и', ['и', 'ы']],
    ['ж__р', 'и', ['и', 'ы']], ['ш__ть', 'и', ['и', 'ы']], ['пруж__на', 'и', ['и', 'ы']],
    ['ж__вотное', 'и', ['и', 'ы']], ['ш__шка', 'и', ['и', 'ы']], ['ж__льё', 'и', ['и', 'ы']],
    ['ш__ло', 'и', ['и', 'ы']], ['ж__ть', 'и', ['и', 'ы']],
  ];
  return data.map(([w, c, o]) => makeChoice('Вставь пропущенную букву', w, o, o.indexOf(c)));
}

function poolChaShcha() {
  const data = [
    ['ч__йка', 'а', ['а', 'я']], ['щ__вель', 'а', ['а', 'я']], ['рощ__', 'а', ['а', 'я']],
    ['свеч__', 'а', ['а', 'я']], ['пищ__ть', 'а', ['а', 'я']], ['ч__ща', 'а', ['а', 'я']],
    ['уч__сток', 'а', ['а', 'я']], ['площ__дь', 'а', ['а', 'я']], ['ч__сы', 'а', ['а', 'я']],
    ['кач__ть', 'а', ['а', 'я']], ['встреч__', 'а', ['а', 'я']], ['туч__', 'а', ['а', 'я']],
    ['ч__й', 'а', ['а', 'я']], ['щ__дить', 'а', ['а', 'я']], ['звуч__ть', 'а', ['а', 'я']],
    ['моч__лка', 'а', ['а', 'я']],
  ];
  return data.map(([w, c, o]) => makeChoice('Вставь пропущенную букву', w, o, o.indexOf(c)));
}

function poolChuShchu() {
  const data = [
    ['ч__до', 'у', ['у', 'ю']], ['щ__ка', 'у', ['у', 'ю']], ['ч__лок', 'у', ['у', 'ю']],
    ['щ__пальце', 'у', ['у', 'ю']], ['ч__жой', 'у', ['у', 'ю']], ['ворч__н', 'у', ['у', 'ю']],
    ['ч__вство', 'у', ['у', 'ю']], ['ч__дак', 'у', ['у', 'ю']], ['щ__рить', 'у', ['у', 'ю']],
    ['ч__гун', 'у', ['у', 'ю']], ['щ__п', 'у', ['у', 'ю']], ['ч__десный', 'у', ['у', 'ю']],
    ['ч__м', 'у', ['у', 'ю']], ['щ__чий', 'у', ['у', 'ю']],
  ];
  return data.map(([w, c, o]) => makeChoice('Вставь пропущенную букву', w, o, o.indexOf(c)));
}

function poolSoftSign() {
  const data = [
    ['кон__', ['конь', 'кон'], 0], ['мал__чик', ['мальчик', 'малчик'], 0],
    ['пен__', ['пень', 'пен'], 0], ['бол__шой', ['большой', 'болшой'], 0],
    ['учител__', ['учитель', 'учител'], 0], ['пал__то', ['пальто', 'палто'], 0],
    ['сем__', ['семь', 'сем'], 0], ['кон__ки', ['коньки', 'конки'], 0],
    ['мал__нький', ['маленький', 'маленкий'], 0], ['пис__мо', ['письмо', 'писмо'], 0],
    ['бел__ё', ['бельё', 'белё'], 0], ['пал__цы', ['пальцы', 'палцы'], 0],
    ['гор__кий', ['горький', 'горкий'], 0], ['звер__ки', ['зверьки', 'зверки'], 0],
    ['кораб__', ['корабль', 'корабл'], 0], ['тетра__', ['тетрадь', 'тетрад'], 0],
    ['ден__', ['день', 'ден'], 0], ['окун__', ['окунь', 'окун'], 0],
  ];
  return data.map(([w, o, ci]) => makeChoice('Как пишется слово?', w, o, ci));
}

function poolCapital() {
  const data = [
    ['__осква', ['М', 'м'], 0], ['__нна', ['А', 'а'], 0], ['__етя', ['П', 'п'], 0],
    ['__оссия', ['Р', 'р'], 0], ['__олга', ['В', 'в'], 0], ['__ван', ['И', 'и'], 0],
    ['__ария', ['М', 'м'], 0], ['__нисей', ['Е', 'е'], 0], ['__айкал', ['Б', 'б'], 0],
    ['__он', ['Д', 'д'], 0], ['__бь', ['О', 'о'], 0], ['__аша', ['С', 'с'], 0],
    ['__лег', ['О', 'о'], 0], ['__аня', ['Т', 'т'], 0], ['__оля', ['К', 'к'], 0],
    ['__ена', ['Л', 'л'], 0],
  ];
  return data.map(([w, o, ci]) => makeChoice('Выбери букву', w, o, ci));
}

function poolUnstressed() {
  const data = [
    ['в__да', 'о', ['о', 'а']], ['тр__ва', 'а', ['а', 'о']], ['з__мля', 'е', ['е', 'и']],
    ['л__сной', 'е', ['е', 'и']], ['гр__за', 'о', ['о', 'а']], ['стр__на', 'а', ['а', 'о']],
    ['ст__на', 'е', ['е', 'и']], ['__кно', 'о', ['о', 'а']], ['д__ма', 'о', ['о', 'а']],
    ['п__ля', 'о', ['о', 'а']], ['м__ря', 'о', ['о', 'а']], ['р__ка', 'е', ['е', 'и']],
    ['зв__зда', 'е', ['е', 'и']], ['с__сна', 'о', ['о', 'а']], ['з__ма', 'е', ['е', 'и']],
    ['цв__ты', 'е', ['е', 'и']], ['сн__га', 'е', ['е', 'и']], ['ч__сло', 'и', ['и', 'е']],
    ['п__сьмо', 'и', ['и', 'е']], ['стр__ла', 'е', ['е', 'и']],
  ];
  return data.map(([w, c, o]) => makeChoice('Проверь безударную гласную', w, o, o.indexOf(c)));
}

function poolPaired() {
  const data = [
    ['лу__', 'г', ['г', 'к']], ['сне__', 'г', ['г', 'к']], ['ду__', 'б', ['б', 'п']],
    ['стол__', 'б', ['б', 'п']], ['морко__ь', 'в', ['в', 'ф']], ['кни__ка', 'ж', ['ж', 'ш']],
    ['гла__', 'з', ['з', 'с']], ['ло__ка', 'д', ['д', 'т']], ['рука__', 'в', ['в', 'ф']],
    ['сапо__', 'г', ['г', 'к']], ['эта__', 'ж', ['ж', 'ш']], ['хле__', 'б', ['б', 'п']],
    ['са__', 'д', ['д', 'т']], ['гри__', 'б', ['б', 'п']], ['поез__', 'д', ['д', 'т']],
    ['но__', 'ж', ['ж', 'ш']], ['шар__', 'ф', ['ф', 'в']], ['моро__', 'з', ['з', 'с']],
    ['берё__ка', 'з', ['з', 'с']], ['тра__ка', 'в', ['в', 'ф']],
  ];
  return data.map(([w, c, o]) => makeChoice('Какая буква пропущена?', w, o, o.indexOf(c)));
}

function poolDouble() {
  const data = [
    ['кла__', 'сс', ['сс', 'с']], ['су__ота', 'бб', ['бб', 'б']], ['гру__а', 'пп', ['пп', 'п']],
    ['а__ея', 'лл', ['лл', 'л']], ['ко__екция', 'лл', ['лл', 'л']], ['хо__ей', 'кк', ['кк', 'к']],
    ['ка__а', 'сс', ['сс', 'с']], ['ма__а', 'сс', ['сс', 'с']], ['ва__а', 'нн', ['нн', 'н']],
    ['А__а', 'нн', ['нн', 'н']], ['гра__', 'мм', ['мм', 'м']], ['килогра__', 'мм', ['мм', 'м']],
    ['програ__а', 'мм', ['мм', 'м']], ['су__а', 'мм', ['мм', 'м']], ['ру__кий', 'сс', ['сс', 'с']],
    ['ра__каз', 'сс', ['сс', 'с']], ['а__уратный', 'кк', ['кк', 'к']], ['а__етит', 'пп', ['пп', 'п']],
    ['ба__ейн', 'сс', ['сс', 'с']], ['тро__ейбус', 'лл', ['лл', 'л']], ['шо__е', 'сс', ['сс', 'с']],
    ['кро__', 'сс', ['сс', 'с']], ['те__ис', 'нн', ['нн', 'н']], ['то__а', 'нн', ['нн', 'н']],
    ['коло__а', 'нн', ['нн', 'н']],
  ];
  return data.map(([w, c, o]) => makeChoice('Выбери правильное написание', w, o, o.indexOf(c)));
}

function poolSoftSep() {
  const data = [
    ['сем__я', 'ь', ['ь', 'ъ']], ['в__юга', 'ь', ['ь', 'ъ']], ['об__явление', 'ъ', ['ъ', 'ь']],
    ['под__езд', 'ъ', ['ъ', 'ь']], ['л__ёт', 'ь', ['ь', 'ъ']], ['с__ел', 'ъ', ['ъ', 'ь']],
    ['друз__я', 'ь', ['ь', 'ъ']], ['брат__я', 'ь', ['ь', 'ъ']], ['дерев__я', 'ь', ['ь', 'ъ']],
    ['лист__я', 'ь', ['ь', 'ъ']], ['счаст__е', 'ь', ['ь', 'ъ']], ['обез__яна', 'ь', ['ь', 'ъ']],
    ['с__ёмка', 'ъ', ['ъ', 'ь']], ['об__ём', 'ъ', ['ъ', 'ь']], ['раз__езд', 'ъ', ['ъ', 'ь']],
    ['об__яснить', 'ъ', ['ъ', 'ь']], ['в__юн', 'ь', ['ь', 'ъ']], ['п__еса', 'ь', ['ь', 'ъ']],
    ['п__ёт', 'ь', ['ь', 'ъ']], ['ш__ёт', 'ь', ['ь', 'ъ']],
  ];
  return data.map(([w, c, o]) => makeChoice('Какой знак нужен?', w, o, o.indexOf(c)));
}

function poolWordParts() {
  const data = [
    ['В каком слове есть приставка?', ['подход', 'стол', 'лес', 'сад'], 0],
    ['В каком слове есть суффикс?', ['домик', 'стол', 'лес', 'кот'], 0],
    ['Какое слово имеет окончание?', ['лесной', 'лес', 'стол', 'кот'], 0],
    ['В каком слове нет приставки?', ['лес', 'подъезд', 'заход', 'выход'], 0],
    ['В каком слове есть приставка?', ['забег', 'бег', 'бегать', 'бегун'], 0],
    ['В каком слове нулевое окончание?', ['стол', 'стола', 'столу', 'столом'], 0],
    ['В каком слове окончание -а?', ['стола', 'стол', 'столу', 'столом'], 0],
    ['В каком слове есть приставка и суффикс?', ['подснежник', 'снег', 'снежный', 'снежок'], 0],
    ['Какое слово однокоренное к «лес»?', ['лесной', 'лестница', 'леска', 'лесенка'], 0],
    ['В каком слове есть суффикс?', ['столик', 'стол', 'столы', 'столом'], 0],
    ['В каком слове корень -сад-?', ['садовник', 'вода', 'лес', 'поле'], 0],
    ['В каком слове есть приставка?', ['переход', 'ход', 'ходить', 'ходок'], 0],
  ];
  return data.map(([p, o, ci]) => makeChoice(p, '', o, ci));
}

function poolPartsOfSpeech() {
  const data = [
    ['Какое слово — существительное?', ['стол', 'бежать', 'красный', 'быстро'], 0],
    ['Какое слово — глагол?', ['бежать', 'стол', 'красный', 'быстро'], 0],
    ['Какое слово — прилагательное?', ['красный', 'стол', 'бежать', 'быстро'], 0],
    ['Какое слово — наречие?', ['быстро', 'стол', 'бежать', 'красный'], 0],
    ['Какое слово — существительное?', ['книга', 'читать', 'интересный', 'громко'], 0],
    ['Какое слово — глагол?', ['читать', 'книга', 'интересный', 'громко'], 0],
    ['Какое слово — прилагательное?', ['интересный', 'книга', 'читать', 'громко'], 0],
    ['Какое слово — наречие?', ['громко', 'книга', 'читать', 'интересный'], 0],
    ['Какое слово — существительное?', ['собака', 'лаять', 'весёлый', 'быстро'], 0],
    ['Какое слово — глагол?', ['лаять', 'собака', 'весёлый', 'быстро'], 0],
    ['Какое слово — прилагательное?', ['весёлый', 'собака', 'лаять', 'быстро'], 0],
    ['Какое слово — наречие?', ['быстро', 'собака', 'лаять', 'весёлый'], 0],
  ];
  return data.map(([p, o, ci]) => makeChoice(p, '', o, ci));
}

function poolEndings() {
  const data = [
    ['Какое окончание у слова «стол»?', ['нулевое', '-а', '-у', '-ом'], 0],
    ['Какое окончание у слова «стола»?', ['-а', 'нулевое', '-у', '-ом'], 0],
    ['Какое окончание у слова «столу»?', ['-у', '-а', 'нулевое', '-ом'], 0],
    ['Какое окончание у слова «столом»?', ['-ом', '-а', '-у', 'нулевое'], 0],
    ['Какое окончание у слова «столе»?', ['-е', '-а', '-у', '-ом'], 0],
    ['Какое окончание у слова «лес»?', ['нулевое', '-а', '-у', '-ом'], 0],
    ['Какое окончание у слова «леса»?', ['-а', 'нулевое', '-у', '-ом'], 0],
    ['Какое окончание у слова «лесу»?', ['-у', '-а', 'нулевое', '-ом'], 0],
    ['Какое окончание у слова «лесом»?', ['-ом', '-а', '-у', 'нулевое'], 0],
    ['Какое окончание у слова «окно»?', ['-о', '-а', '-у', 'нулевое'], 0],
    ['Какое окончание у слова «окна»?', ['-а', '-о', '-у', 'нулевое'], 0],
    ['Какое окончание у слова «окну»?', ['-у', '-а', '-о', 'нулевое'], 0],
  ];
  return data.map(([p, o, ci]) => makeChoice(p, '', o, ci));
}

function poolPrefixPretext() {
  const data = [
    ['Как пишется: (на)столе?', ['на столе', 'настоле'], 0],
    ['Как пишется: (под)столом?', ['под столом', 'подстолом'], 0],
    ['Как пишется: (за)шёл?', ['зашёл', 'за шёл'], 0],
    ['Как пишется: (в)лесу?', ['в лесу', 'влесу'], 0],
    ['Как пишется: (по)шёл?', ['пошёл', 'по шёл'], 0],
    ['Как пишется: (на)писал?', ['написал', 'на писал'], 0],
    ['Как пишется: (у)дома?', ['у дома', 'удома'], 0],
    ['Как пишется: (с)горы?', ['с горы', 'сгоры'], 0],
    ['Как пишется: (при)шёл?', ['пришёл', 'при шёл'], 0],
    ['Как пишется: (от)дома?', ['от дома', 'отдома'], 0],
    ['Как пишется: (до)шёл?', ['дошёл', 'до шёл'], 0],
    ['Как пишется: (за)домом?', ['за домом', 'задомом'], 0],
  ];
  return data.map(([p, o, ci]) => makeChoice(p, '', o, ci));
}

function poolCases() {
  const data = [
    ['Какой падеж у слова «стол» в «вижу стол»?', ['винительный', 'именительный', 'родительный', 'творительный'], 0],
    ['Какой падеж у слова «стола» в «нет стола»?', ['родительный', 'винительный', 'дательный', 'предложный'], 0],
    ['Какой падеж у слова «столу» в «рад столу»?', ['дательный', 'родительный', 'винительный', 'творительный'], 0],
    ['Какой падеж у слова «столом» в «за столом»?', ['творительный', 'предложный', 'дательный', 'винительный'], 0],
    ['Какой падеж у слова «столе» в «на столе»?', ['предложный', 'творительный', 'дательный', 'винительный'], 0],
    ['Какой падеж у слова «стол» в «стол стоит»?', ['именительный', 'родительный', 'дательный', 'винительный'], 0],
    ['Какой падеж у слова «книгу» в «читаю книгу»?', ['винительный', 'именительный', 'родительный', 'дательный'], 0],
    ['Какой падеж у слова «книги» в «нет книги»?', ['родительный', 'винительный', 'дательный', 'творительный'], 0],
    ['Какой падеж у слова «книге» в «рад книге»?', ['дательный', 'родительный', 'винительный', 'творительный'], 0],
    ['Какой падеж у слова «книгой» в «с книгой»?', ['творительный', 'предложный', 'дательный', 'винительный'], 0],
    ['Какой падеж у слова «книге» в «о книге»?', ['предложный', 'творительный', 'дательный', 'винительный'], 0],
    ['Какой падеж у слова «книга» в «книга лежит»?', ['именительный', 'родительный', 'дательный', 'винительный'], 0],
  ];
  return data.map(([p, o, ci]) => makeChoice(p, '', o, ci));
}

function poolConjugation() {
  const data = [
    ['Какое спряжение у глагола «читать»?', ['I', 'II'], 0],
    ['Какое спряжение у глагола «говорить»?', ['II', 'I'], 0],
    ['Какое спряжение у глагола «строить»?', ['II', 'I'], 0],
    ['Какое спряжение у глагола «дышать»?', ['II', 'I'], 0],
    ['Какое спряжение у глагола «писать»?', ['I', 'II'], 0],
    ['Какое спряжение у глагола «смотреть»?', ['II', 'I'], 0],
    ['Какое спряжение у глагола «гулять»?', ['I', 'II'], 0],
    ['Какое спряжение у глагола «любить»?', ['II', 'I'], 0],
    ['Какое спряжение у глагола «рисовать»?', ['I', 'II'], 0],
    ['Какое спряжение у глагола «видеть»?', ['II', 'I'], 0],
    ['Какое спряжение у глагола «петь»?', ['I', 'II'], 0],
    ['Какое спряжение у глагола «слышать»?', ['II', 'I'], 0],
  ];
  return data.map(([p, o, ci]) => makeChoice(p, '', o, ci));
}

function poolDeclension() {
  const data = [
    ['Какое склонение у слова «стол»?', ['2-е', '1-е', '3-е'], 0],
    ['Какое склонение у слова «земля»?', ['1-е', '2-е', '3-е'], 0],
    ['Какое склонение у слова «степь»?', ['3-е', '1-е', '2-е'], 0],
    ['Какое склонение у слова «окно»?', ['2-е', '1-е', '3-е'], 0],
    ['Какое склонение у слова «мама»?', ['1-е', '2-е', '3-е'], 0],
    ['Какое склонение у слова «конь»?', ['2-е', '1-е', '3-е'], 0],
    ['Какое склонение у слова «ночь»?', ['3-е', '1-е', '2-е'], 0],
    ['Какое склонение у слова «поле»?', ['2-е', '1-е', '3-е'], 0],
    ['Какое склонение у слова «тётя»?', ['1-е', '2-е', '3-е'], 0],
    ['Какое склонение у слова «дверь»?', ['3-е', '1-е', '2-е'], 0],
    ['Какое склонение у слова «дом»?', ['2-е', '1-е', '3-е'], 0],
    ['Какое склонение у слова «книга»?', ['1-е', '2-е', '3-е'], 0],
  ];
  return data.map(([p, o, ci]) => makeChoice(p, '', o, ci));
}

function poolExceptions() {
  const data = [
    ['Какой глагол — исключение II спряжения?', ['гнать', 'читать', 'писать', 'гулять'], 0],
    ['Какой глагол — исключение II спряжения?', ['смотреть', 'рисовать', 'петь', 'играть'], 0],
    ['Какой глагол — исключение II спряжения?', ['видеть', 'бегать', 'плавать', 'спать'], 0],
    ['Какой глагол — исключение II спряжения?', ['держать', 'читать', 'писать', 'гулять'], 0],
    ['Какой глагол — исключение II спряжения?', ['дышать', 'рисовать', 'петь', 'играть'], 0],
    ['Какой глагол — исключение II спряжения?', ['слышать', 'бегать', 'плавать', 'спать'], 0],
    ['Какой глагол — исключение II спряжения?', ['ненавидеть', 'читать', 'писать', 'гулять'], 0],
    ['Какой глагол — исключение II спряжения?', ['обидеть', 'рисовать', 'петь', 'играть'], 0],
    ['Какой глагол — исключение II спряжения?', ['вертеть', 'бегать', 'плавать', 'спать'], 0],
    ['Какой глагол — исключение II спряжения?', ['зависеть', 'читать', 'писать', 'гулять'], 0],
    ['Какой глагол — исключение II спряжения?', ['терпеть', 'рисовать', 'петь', 'играть'], 0],
    ['Какой глагол — исключение I спряжения?', ['брить', 'гнать', 'смотреть', 'видеть'], 0],
  ];
  return data.map(([p, o, ci]) => makeChoice(p, '', o, ci));
}

function poolAlternation() {
  const data = [
    ['прил__гать', 'а', ['а', 'о']], ['пол__жить', 'о', ['о', 'а']], ['зам__реть', 'е', ['е', 'и']],
    ['зам__рать', 'и', ['и', 'е']], ['бл__стеть', 'е', ['е', 'и']], ['бл__стать', 'и', ['и', 'е']],
    ['соб__рать', 'и', ['и', 'е']], ['соб__ру', 'е', ['е', 'и']], ['выт__реть', 'е', ['е', 'и']],
    ['выт__рать', 'и', ['и', 'е']], ['к__саться', 'а', ['а', 'о']], ['к__снуться', 'о', ['о', 'а']],
    ['р__стение', 'а', ['а', 'о']], ['выр__сли', 'о', ['о', 'а']], ['ск__кать', 'а', ['а', 'о']],
    ['вск__чить', 'о', ['о', 'а']],
  ];
  return data.map(([w, c, o]) => makeChoice('Вставь чередующуюся гласную', w, o, o.indexOf(c)));
}

function poolLagLozh() {
  const data = [
    ['пол__гать', 'а', ['а', 'о']], ['пол__жить', 'о', ['о', 'а']], ['сл__гать', 'а', ['а', 'о']],
    ['сл__жение', 'о', ['о', 'а']], ['прил__гательное', 'а', ['а', 'о']], ['предл__жение', 'о', ['о', 'а']],
    ['предл__гать', 'а', ['а', 'о']], ['предл__жить', 'о', ['о', 'а']], ['изл__гать', 'а', ['а', 'о']],
    ['изл__жить', 'о', ['о', 'а']], ['возл__гать', 'а', ['а', 'о']], ['возл__жить', 'о', ['о', 'а']],
  ];
  return data.map(([w, c, o]) => makeChoice('Вставь букву в корне -лаг-/-лож-', w, o, o.indexOf(c)));
}

function poolSentence() {
  const data = [
    ['Найди подлежащее: «Мама мыла раму»', ['мама', 'мыла', 'раму', 'мама мыла'], 0],
    ['Найди сказуемое: «Мама мыла раму»', ['мыла', 'мама', 'раму', 'мама мыла'], 0],
    ['Найди подлежащее: «Дети играли в саду»', ['дети', 'играли', 'в саду', 'дети играли'], 0],
    ['Найди сказуемое: «Дети играли в саду»', ['играли', 'дети', 'в саду', 'дети играли'], 0],
    ['Найди подлежащее: «Кот ловит мышь»', ['кот', 'ловит', 'мышь', 'кот ловит'], 0],
    ['Найди сказуемое: «Кот ловит мышь»', ['ловит', 'кот', 'мышь', 'кот ловит'], 0],
    ['Найди подлежащее: «Птицы поют в лесу»', ['птицы', 'поют', 'в лесу', 'птицы поют'], 0],
    ['Найди сказуемое: «Птицы поют в лесу»', ['поют', 'птицы', 'в лесу', 'птицы поют'], 0],
    ['Найди подлежащее: «Солнце светит ярко»', ['солнце', 'светит', 'ярко', 'солнце светит'], 0],
    ['Найди сказуемое: «Солнце светит ярко»', ['светит', 'солнце', 'ярко', 'солнце светит'], 0],
    ['Найди подлежащее: «Ученик читает книгу»', ['ученик', 'читает', 'книгу', 'ученик читает'], 0],
    ['Найди сказуемое: «Ученик читает книгу»', ['читает', 'ученик', 'книгу', 'ученик читает'], 0],
  ];
  return data.map(([p, o, ci]) => makeChoice(p, '', o, ci));
}

function poolPrefixOrfo() {
  const data = [
    ['пр__ехать', 'и', ['и', 'е']], ['пр__шёл', 'и', ['и', 'е']], ['з__бежать', 'а', ['а', 'о']],
    ['о__крыть', 'т', ['т', 'д']], ['п__дписать', 'о', ['о', 'а']], ['н__писать', 'а', ['а', 'о']],
    ['з__писать', 'а', ['а', 'о']], ['п__бежать', 'о', ['о', 'а']], ['пр__читать', 'о', ['о', 'а']],
    ['д__писать', 'о', ['о', 'а']], ['уб__жать', 'е', ['е', 'и']], ['сб__жать', 'е', ['е', 'и']],
  ];
  return data.map(([w, c, o]) => makeChoice('Вставь букву в приставку', w, o, o.indexOf(c)));
}

// ==========================================================
// ПРЕДМЕТЫ И ТЕМЫ
// ==========================================================
const SUBJECTS = [
  { id: 'math', name: 'Математика', icon: '📐' },
  { id: 'russian', name: 'Русский язык', icon: '📖' },
];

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
      { id: 'mul20', name: 'Умножение до 20 × 20', icon: '✖️', gen: () => genMul(20) },
      { id: 'div20', name: 'Деление без остатка', icon: '➗', gen: () => genDiv(20) },
      { id: 'mix', name: 'Смешанное', icon: '🎲', gen: () => {
        const r = Math.random();
        if (r < 0.3) return genAdd(10000);
        if (r < 0.6) return genSub(10000);
        if (r < 0.8) return genMul(20);
        return genDiv(20);
      }},
    ],
    5: [
      { id: 'decimal', name: 'Десятичные дроби (+ и −)', icon: '🔢', gen: () => genDecimal() },
      { id: 'decimal_md', name: 'Десятичные дроби (× и ÷ на 10, 100)', icon: '🔢', gen: () => genDecimalMulDiv10() },
    ],
  },
  russian: {
    1: [
      { id: 'zhishi', name: 'ЖИ-ШИ', icon: '✍️', pool: poolZhiShi },
      { id: 'chashcha', name: 'ЧА-ЩА', icon: '✍️', pool: poolChaShcha },
      { id: 'chushchu', name: 'ЧУ-ЩУ', icon: '✍️', pool: poolChuShchu },
      { id: 'soft', name: 'Мягкий знак', icon: '✏️', pool: poolSoftSign },
      { id: 'capital', name: 'Заглавная буква', icon: '🔠', pool: poolCapital },
    ],
    2: [
      { id: 'unstressed', name: 'Безударные гласные', icon: '🔤', pool: poolUnstressed },
      { id: 'paired', name: 'Парные согласные', icon: '🔤', pool: poolPaired },
      { id: 'double', name: 'Удвоенные согласные', icon: '🔤', pool: poolDouble },
      { id: 'softsep', name: 'Разделительный ь/ъ', icon: '✏️', pool: poolSoftSep },
    ],
    3: [
      { id: 'wordparts', name: 'Состав слова', icon: '🧩', pool: poolWordParts },
      { id: 'pos', name: 'Части речи', icon: '📚', pool: poolPartsOfSpeech },
      { id: 'endings', name: 'Окончания', icon: '🔚', pool: poolEndings },
      { id: 'prefix', name: 'Приставки и предлоги', icon: '🔗', pool: poolPrefixPretext },
    ],
    4: [
      { id: 'cases', name: 'Падежи', icon: '📋', pool: poolCases },
      { id: 'conj', name: 'Спряжение глаголов', icon: '🔁', pool: poolConjugation },
      { id: 'decl', name: 'Склонение', icon: '📐', pool: poolDeclension },
      { id: 'except', name: 'Глаголы-исключения', icon: '⚠️', pool: poolExceptions },
    ],
    5: [
      { id: 'alternation', name: 'Чередование гласных', icon: '🔀', pool: poolAlternation },
      { id: 'laglozh', name: 'Корни -лаг-/-лож-', icon: '📖', pool: poolLagLozh },
      { id: 'sentence', name: 'Главные члены предложения', icon: '📝', pool: poolSentence },
      { id: 'prefixorfo', name: 'Орфограммы в приставках', icon: '🔤', pool: poolPrefixOrfo },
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
    soundBtn.textContent = `${state.soundOn ? '🔊' : '🔇'} v10 · ПК`;
    if (state.soundOn) playCorrect();
  });
}

function applyPaperStyle() {
  const isRussian = state.subject && state.subject.id === 'russian';
  const showRuled = isRussian && ['grade', 'topics', 'exercise', 'result'].includes(state.view);
  pageEl.classList.toggle('ruled', showRuled);
}

function setPageNumber(text) {
  if (pageNumberEl) pageNumberEl.textContent = text;
}

function goTo(renderFn, direction = 'forward') {
  if (animating) return;
  animating = true;
  const cls = direction === 'forward' ? 'turn-fwd' : 'turn-back';
  pageInner.classList.add(cls);
  setTimeout(() => {
    renderFn();
    pageInner.scrollTop = 0;
  }, 250);
  setTimeout(() => {
    pageInner.classList.remove(cls);
    animating = false;
  }, 560);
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
    const shuffled = shuffle(pool);
    for (const item of shuffled) {
      if (result.length >= state.totalTasks) break;
      result.push(item);
    }
  }
  return result;
}

function generateTasksForTopic(topic) {
  if (state.subject.id === 'russian' && topic.pool) {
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
  if (!task || task.type !== 'choice') return;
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

  qMark.textContent = formatNumber(task.answer, isDec);
  qMark.classList.add('revealed');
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
