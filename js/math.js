// ==========================================================
// МАТЕМАТИКА · примеры и текстовые задачи
// ==========================================================

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// ---------- Примеры ----------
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
// ТЕКСТОВЫЕ ЗАДАЧИ (ответ — число)
// ==========================================================

// 1 класс: простые задачи в одно действие (до 10 и до 20)
function genTask1(max) {
  const type = randInt(0, 2);
  if (type === 0) {
    // всего
    const a = randInt(1, max - 1);
    const b = randInt(1, max - a);
    return {
      type: 'math',
      taskText: `У Маши было ${a} яблок, а у Пети ${b} яблок. Сколько всего яблок у детей?`,
      answer: a + b,
    };
  } else if (type === 1) {
    // осталось
    const a = randInt(2, max);
    const b = randInt(1, a - 1);
    return {
      type: 'math',
      taskText: `В коробке лежало ${a} конфет. Ваня съел ${b} конфет. Сколько конфет осталось в коробке?`,
      answer: a - b,
    };
  } else {
    // стало больше
    const a = randInt(1, max - 1);
    const b = randInt(1, Math.min(5, max - a));
    return {
      type: 'math',
      taskText: `На ветке сидело ${a} воробьёв. К ним прилетели ещё ${b} воробьёв. Сколько воробьёв стало на ветке?`,
      answer: a + b,
    };
  }
}

// 2 класс: задачи в одно-два действия (до 100)
function genTask2() {
  const type = randInt(0, 2);
  if (type === 0) {
    const a = randInt(10, 60);
    const b = randInt(5, 30);
    return {
      type: 'math',
      taskText: `В первом классе ${a} учеников, а во втором на ${b} учеников больше. Сколько учеников во втором классе?`,
      answer: a + b,
    };
  } else if (type === 1) {
    const a = randInt(30, 90);
    const b = randInt(10, a - 10);
    return {
      type: 'math',
      taskText: `В магазине было ${a} кг яблок. Продали ${b} кг. Сколько килограммов яблок осталось?`,
      answer: a - b,
    };
  } else {
    const a = randInt(10, 40);
    const b = randInt(5, 20);
    return {
      type: 'math',
      taskText: `На первой полке ${a} книг, а на второй на ${b} книг меньше. Сколько книг на второй полке?`,
      answer: a - b,
    };
  }
}

// 3 класс: умножение и деление
function genTask3() {
  const type = randInt(0, 1);
  if (type === 0) {
    const a = randInt(2, 9);
    const b = randInt(2, 9);
    return {
      type: 'math',
      taskText: `В ${a} коробках по ${b} карандашей. Сколько всего карандашей в коробках?`,
      answer: a * b,
    };
  } else {
    const b = randInt(2, 9);
    const q = randInt(2, 9);
    const a = b * q;
    return {
      type: 'math',
      taskText: `${a} конфет разделили поровну между ${b} детьми. Сколько конфет получил каждый ребёнок?`,
      answer: q,
    };
  }
}

// 4 класс: задачи на движение
function genTask4() {
  const type = randInt(0, 2);
  if (type === 0) {
    const v = randInt(10, 60) * 5; // скорость
    const t = randInt(2, 4);
    return {
      type: 'math',
      taskText: `Машина едет со скоростью ${v} км/ч. Какое расстояние она проедет за ${t} часа?`,
      answer: v * t,
    };
  } else if (type === 1) {
    const v = randInt(10, 60) * 5;
    const t = randInt(2, 4);
    return {
      type: 'math',
      taskText: `Велосипедист проехал ${v * t} км за ${t} часа. С какой скоростью он ехал?`,
      answer: v,
    };
  } else {
    const s = randInt(100, 600);
    const v = randInt(10, 60);
    return {
      type: 'math',
      taskText: `Поезд проехал ${s} км со скоростью ${v} км/ч. Сколько часов он был в пути?`,
      answer: Math.round(s / v),
    };
  }
}

// 5 класс: дроби и проценты
function genTask5() {
  const type = randInt(0, 2);
  if (type === 0) {
    const total = randInt(10, 200);
    const percent = [10, 20, 25, 50][randInt(0, 3)];
    const answer = Math.round(total * percent / 100);
    return {
      type: 'math',
      taskText: `В книге ${total} страниц. Ученик прочитал ${percent}% книги. Сколько страниц он прочитал?`,
      answer,
    };
  } else if (type === 1) {
    const total = randInt(10, 200);
    const part = [2, 4, 5, 10][randInt(0, 3)];
    const answer = Math.round(total / part);
    return {
      type: 'math',
      taskText: `В классе ${total} учеников. ${part === 2 ? 'Половина' : part === 4 ? 'Четверть' : part === 5 ? 'Пятая часть' : 'Десятая часть'} учеников занимается спортом. Сколько учеников занимается спортом?`,
      answer,
    };
  } else {
    const a = randInt(1, 9) + randInt(1, 9) / 10;
    const b = randInt(1, 9) + randInt(1, 9) / 10;
    const answer = +(a + b).toFixed(1);
    return {
      type: 'math',
      taskText: `В первый день турист прошёл ${String(a).replace('.', ',')} км, а во второй — ${String(b).replace('.', ',')} км. Сколько километров он прошёл за два дня?`,
      answer,
      isDecimal: true,
    };
  }
}

// ==========================================================
// ЭКСПОРТ ПРЕДМЕТА
// ==========================================================
window.MATH_SUBJECT = {
  id: 'math',
  name: 'Математика',
  icon: '📐',
  topics: {
    1: [
      { id: 'add10', name: 'Сложение до 10', icon: '➕', gen: () => genAdd(10) },
      { id: 'sub10', name: 'Вычитание до 10', icon: '➖', gen: () => genSub(10) },
      { id: 'add20', name: 'Сложение до 20', icon: '➕', gen: () => genAdd(20) },
      { id: 'sub20', name: 'Вычитание до 20', icon: '➖', gen: () => genSub(20) },
      { id: 'mix10', name: 'Смешанное до 10', icon: '🎲', gen: () => Math.random() < 0.5 ? genAdd(10) : genSub(10) },
      { id: 'mix20', name: 'Смешанное до 20', icon: '🎲', gen: () => genMix20() },
      { id: 'task10', name: 'Задачи до 10', icon: '📝', gen: () => genTask1(10) },
      { id: 'task20', name: 'Задачи до 20', icon: '📝', gen: () => genTask1(20) },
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
      { id: 'task100', name: 'Задачи до 100', icon: '📝', gen: () => genTask2() },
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
      { id: 'task3', name: 'Задачи на умножение и деление', icon: '📝', gen: () => genTask3() },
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
      { id: 'task4', name: 'Задачи на движение', icon: '📝', gen: () => genTask4() },
    ],
    5: [
      { id: 'decimal', name: 'Десятичные дроби (+ и −)', icon: '🔢', gen: () => genDecimal() },
      { id: 'decimal_md', name: 'Десятичные дроби (× и ÷ на 10, 100)', icon: '🔢', gen: () => genDecimalMulDiv10() },
      { id: 'task5', name: 'Задачи на дроби и проценты', icon: '📝', gen: () => genTask5() },
    ],
  },
};
