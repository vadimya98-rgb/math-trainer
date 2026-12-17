// ==========================================================
// МАТЕМАТИКА · примеры и текстовые задачи (v14)
// ==========================================================

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = arr => arr[randInt(0, arr.length - 1)];

// Склонение существительных: plural(5, ['яблоко', 'яблока', 'яблок']) -> 'яблок'
function plural(n, forms) {
  const n10 = Math.abs(n) % 10;
  const n100 = Math.abs(n) % 100;
  if (n100 >= 11 && n100 <= 14) return forms[2];
  if (n10 === 1) return forms[0];
  if (n10 >= 2 && n10 <= 4) return forms[1];
  return forms[2];
}

function fmtDec(n) {
  return String(+(+n).toFixed(2)).replace('.', ',');
}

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
// СЛОВАРИ СУЩЕСТВИТЕЛЬНЫХ ДЛЯ ЗАДАЧ
// [1, 2-4, 5+]
// ==========================================================
const N = {
  apple:    ['яблоко', 'яблока', 'яблок'],
  pear:     ['груша', 'груши', 'груш'],
  candy:    ['конфета', 'конфеты', 'конфет'],
  plum:     ['слива', 'сливы', 'слив'],
  carrot:   ['морковка', 'морковки', 'морковок'],
  nut:      ['орех', 'ореха', 'орехов'],
  mushroom: ['гриб', 'гриба', 'грибов'],
  flower:   ['цветок', 'цветка', 'цветов'],
  sparrow:  ['воробей', 'воробья', 'воробьёв'],
  kitten:   ['котёнок', 'котёнка', 'котят'],
  bird:     ['птичка', 'птички', 'птичек'],
  balloon:  ['шарик', 'шарика', 'шариков'],
  book:     ['книга', 'книги', 'книг'],
  notebook: ['тетрадь', 'тетради', 'тетрадей'],
  pencil:   ['карандаш', 'карандаша', 'карандашей'],
  pen:      ['ручка', 'ручки', 'ручек'],
  fish:     ['рыбка', 'рыбки', 'рыбок'],
  beetle:   ['жук', 'жука', 'жуков'],
  student:  ['ученик', 'ученика', 'учеников'],
  girl:     ['девочка', 'девочки', 'девочек'],
  boy:      ['мальчик', 'мальчика', 'мальчиков'],
  page:     ['страница', 'страницы', 'страниц'],
  tree:     ['дерево', 'дерева', 'деревьев'],
  bush:     ['куст', 'куста', 'кустов'],
  box:      ['коробка', 'коробки', 'коробок'],
  wagon:    ['вагон', 'вагона', 'вагонов'],
  seat:     ['место', 'места', 'мест'],
  ruble:    ['рубль', 'рубля', 'рублей'],
  postcard: ['открытка', 'открытки', 'открыток'],
  day:      ['день', 'дня', 'дней'],
  hour:     ['час', 'часа', 'часов'],
  detail:   ['деталь', 'детали', 'деталей'],
  pie:      ['пирожок', 'пирожка', 'пирожков'],
  plate:    ['тарелка', 'тарелки', 'тарелок'],
  petal:    ['лепесток', 'лепестка', 'лепестков'],
  friend:   ['друг', 'друга', 'друзей'],
};

// Имена: [Именительный, Родительный]
const BOYS = [
  ['Ваня', 'Вани'], ['Петя', 'Пети'], ['Саша', 'Саши'], ['Коля', 'Коли'],
  ['Дима', 'Димы'], ['Миша', 'Миши'], ['Артём', 'Артёма'], ['Лёва', 'Лёвы'],
];
const GIRLS = [
  ['Маша', 'Маши'], ['Оля', 'Оли'], ['Лена', 'Лены'], ['Катя', 'Кати'],
  ['Таня', 'Тани'], ['Света', 'Светы'], ['Аня', 'Ани'], ['Настя', 'Насти'],
];

function pickTwoNames(list) {
  const copy = list.slice();
  const first = copy.splice(randInt(0, copy.length - 1), 1)[0];
  const second = copy.splice(randInt(0, copy.length - 1), 1)[0];
  return [first, second];
}

function mkTask(text, answer, isDecimal = false) {
  return { type: 'math', taskText: text, answer, isDecimal };
}

// ==========================================================
// 1 КЛАСС · задачи до 10 и до 20 (18 разных сюжетов)
// ==========================================================
function poolTask1(max) {
  const t = [];

  // 1. Яблоки у двоих детей
  {
    const a = randInt(1, max - 1), b = randInt(1, max - a);
    const [[g1, g1G], [g2, g2G]] = pickTwoNames(GIRLS);
    t.push(mkTask(
      `У ${g1G} было ${a} ${plural(a, N.apple)}, а у ${g2G} ${b} ${plural(b, N.apple)}. Сколько всего ${N.apple[2]} у детей?`,
      a + b
    ));
  }
  // 2. Конфеты в коробке
  {
    const a = randInt(3, max), b = randInt(2, a - 1);
    const [name] = pick(BOYS);
    t.push(mkTask(
      `В коробке лежало ${a} ${plural(a, N.candy)}. ${name} съел ${b} ${plural(b, N.candy)}. Сколько ${N.candy[2]} осталось в коробке?`,
      a - b
    ));
  }
  // 3. Воробьи на ветке
  {
    const a = randInt(1, max - 2), b = randInt(2, max - a);
    t.push(mkTask(
      `На ветке было ${a} ${plural(a, N.sparrow)}. К ним прилетели ещё ${b} ${plural(b, N.sparrow)}. Сколько ${N.sparrow[2]} стало на ветке?`,
      a + b
    ));
  }
  // 4. Рыбки в аквариуме
  {
    const a = randInt(2, max - 2), b = randInt(2, max - a);
    t.push(mkTask(
      `В аквариуме плавало ${a} ${plural(a, N.fish)}. Добавили ещё ${b} ${plural(b, N.fish)}. Сколько ${N.fish[2]} стало в аквариуме?`,
      a + b
    ));
  }
  // 5. Грибы в корзине
  {
    const a = randInt(1, max - 2), b = randInt(2, max - a);
    t.push(mkTask(
      `В корзине было ${a} ${plural(a, N.mushroom)}. Положили ещё ${b} ${plural(b, N.mushroom)}. Сколько ${N.mushroom[2]} стало в корзине?`,
      a + b
    ));
  }
  // 6. Морковки у зайца
  {
    const a = randInt(3, max), b = randInt(2, a - 1);
    t.push(mkTask(
      `У зайца было ${a} ${plural(a, N.carrot)}. Он съел ${b} ${plural(b, N.carrot)}. Сколько ${N.carrot[2]} осталось?`,
      a - b
    ));
  }
  // 7. Книги на полке
  {
    const a = randInt(3, max), b = randInt(2, a - 1);
    t.push(mkTask(
      `На полке стояло ${a} ${plural(a, N.book)}. Сняли ${b} ${plural(b, N.book)}. Сколько ${N.book[2]} осталось на полке?`,
      a - b
    ));
  }
  // 8. Карандаши в пенале
  {
    const a = randInt(3, max), b = randInt(2, a - 1);
    t.push(mkTask(
      `В пенале лежало ${a} ${plural(a, N.pencil)}. Достали ${b} ${plural(b, N.pencil)}. Сколько ${N.pencil[2]} осталось в пенале?`,
      a - b
    ));
  }
  // 9. Цветы на клумбе
  {
    const a = randInt(1, max - 2), b = randInt(2, max - a);
    t.push(mkTask(
      `На клумбе было ${a} ${plural(a, N.flower)}. Посадили ещё ${b} ${plural(b, N.flower)}. Сколько ${N.flower[2]} стало на клумбе?`,
      a + b
    ));
  }
  // 10. Сливы у девочек
  {
    const a = randInt(1, max - 1), b = randInt(1, max - a);
    const [[g1, g1G], [g2, g2G]] = pickTwoNames(GIRLS);
    t.push(mkTask(
      `У ${g1G} было ${a} ${plural(a, N.plum)}, а у ${g2G} ${b} ${plural(b, N.plum)}. Сколько всего ${N.plum[2]} у девочек?`,
      a + b
    ));
  }
  // 11. Шарики
  {
    const a = randInt(1, max - 2), b = randInt(2, max - a);
    const [name, nameG] = pick(BOYS);
    t.push(mkTask(
      `У ${nameG} было ${a} ${plural(a, N.balloon)}. Ему подарили ещё ${b} ${plural(b, N.balloon)}. Сколько ${N.balloon[2]} стало у ${nameG}?`,
      a + b
    ));
  }
  // 12. Орехи в дупле
  {
    const a = randInt(3, max), b = randInt(2, a - 1);
    t.push(mkTask(
      `В дупле было ${a} ${plural(a, N.nut)}. Белка унесла ${b} ${plural(b, N.nut)}. Сколько ${N.nut[2]} осталось в дупле?`,
      a - b
    ));
  }
  // 13. Жуки на поляне
  {
    const a = randInt(3, max), b = randInt(2, a - 1);
    t.push(mkTask(
      `На поляне было ${a} ${plural(a, N.beetle)}. Улетели ${b} ${plural(b, N.beetle)}. Сколько ${N.beetle[2]} осталось на поляне?`,
      a - b
    ));
  }
  // 14. Котята
  {
    const a = randInt(1, max - 1), b = randInt(1, max - a);
    t.push(mkTask(
      `У одной кошки было ${a} ${plural(a, N.kitten)}, а у другой ${b} ${plural(b, N.kitten)}. Сколько всего ${N.kitten[2]} у кошек?`,
      a + b
    ));
  }
  // 15. Тетради у девочек
  {
    const a = randInt(1, max - 1), b = randInt(1, max - a);
    const [[g1, g1G], [g2, g2G]] = pickTwoNames(GIRLS);
    t.push(mkTask(
      `У ${g1G} было ${a} ${plural(a, N.notebook)}, а у ${g2G} ${b} ${plural(b, N.notebook)}. Сколько всего ${N.notebook[2]} у девочек?`,
      a + b
    ));
  }
  // 16. Груши в вазе
  {
    const a = randInt(1, max - 2), b = randInt(2, max - a);
    t.push(mkTask(
      `В вазе лежало ${a} ${plural(a, N.pear)}. Мама положила ещё ${b} ${plural(b, N.pear)}. Сколько ${N.pear[2]} стало в вазе?`,
      a + b
    ));
  }
  // 17. Птички на ветке
  {
    const a = randInt(3, max), b = randInt(2, a - 1);
    t.push(mkTask(
      `На ветке было ${a} ${plural(a, N.bird)}. Улетели ${b} ${plural(b, N.bird)}. Сколько ${N.bird[2]} осталось?`,
      a - b
    ));
  }
  // 18. Ручки на столе
  {
    const a = randInt(1, max - 2), b = randInt(2, max - a);
    t.push(mkTask(
      `На столе лежало ${a} ${plural(a, N.pen)}. Положили ещё ${b} ${plural(b, N.pen)}. Сколько ${N.pen[2]} стало на столе?`,
      a + b
    ));
  }

  return t;
}

// ==========================================================
// 2 КЛАСС · задачи до 100 (16 сюжетов)
// ==========================================================
function poolTask2() {
  const t = [];

  // 1. Ученики в классах
  {
    const a = randInt(15, 60), b = randInt(5, 30);
    t.push(mkTask(
      `В первом классе ${a} ${plural(a, N.student)}, а во втором на ${b} ${plural(b, N.student)} больше. Сколько ${N.student[2]} во втором классе?`,
      a + b
    ));
  }
  // 2. Кг яблок
  {
    const a = randInt(30, 90), b = randInt(10, a - 10);
    t.push(mkTask(
      `В магазине было ${a} кг яблок. Продали ${b} кг. Сколько килограммов яблок осталось?`,
      a - b
    ));
  }
  // 3. Книги на полках
  {
    const a = randInt(20, 60), b = randInt(5, 25);
    t.push(mkTask(
      `На первой полке ${a} ${plural(a, N.book)}, а на второй на ${b} ${plural(b, N.book)} меньше. Сколько ${N.book[2]} на второй полке?`,
      a - b
    ));
  }
  // 4. Девочки и мальчики
  {
    const a = randInt(15, 45), b = randInt(10, 35);
    t.push(mkTask(
      `В зале занималось ${a} ${plural(a, N.girl)} и ${b} ${plural(b, N.boy)}. Сколько всего детей занималось в зале?`,
      a + b
    ));
  }
  // 5. Грибы
  {
    const a = randInt(25, 70), b = randInt(10, 25);
    t.push(mkTask(
      `В лесу собрали ${a} ${plural(a, N.mushroom)}, а лисичек на ${b} ${plural(b, N.mushroom)} меньше. Сколько лисичек собрали?`,
      a - b
    ));
  }
  // 6. Конфеты
  {
    const a = randInt(20, 80), b = randInt(10, 30);
    t.push(mkTask(
      `В пакете было ${a} ${plural(a, N.candy)}. Мама добавила ещё ${b} ${plural(b, N.candy)}. Сколько ${N.candy[2]} стало в пакете?`,
      a + b
    ));
  }
  // 7. Страницы книги
  {
    const a = randInt(40, 95), b = randInt(15, a - 15);
    t.push(mkTask(
      `В книге ${a} ${plural(a, N.page)}. Ученик прочитал ${b} ${plural(b, N.page)}. Сколько ${N.page[2]} ему осталось прочитать?`,
      a - b
    ));
  }
  // 8. Деревья в саду
  {
    const a = randInt(20, 60), b = randInt(10, 30);
    t.push(mkTask(
      `В саду росло ${a} ${plural(a, N.tree)}. Посадили ещё ${b} ${plural(b, N.tree)}. Сколько ${N.tree[2]} стало в саду?`,
      a + b
    ));
  }
  // 9. Ящики с яблоками
  {
    const a = randInt(30, 80), b = randInt(10, a - 10);
    t.push(mkTask(
      `На складе было ${a} ${plural(a, N.box)} с яблоками. Увезли ${b} ${plural(b, N.box)}. Сколько ${N.box[2]} осталось на складе?`,
      a - b
    ));
  }
  // 10. Вагоны поезда
  {
    const a = randInt(25, 60), b = randInt(8, 20);
    t.push(mkTask(
      `В поезде было ${a} ${plural(a, N.wagon)}. На станции отцепили ${b} ${plural(b, N.wagon)}. Сколько ${N.wagon[2]} осталось?`,
      a - b
    ));
  }
  // 11. Места в зале
  {
    const a = randInt(30, 60), b = randInt(15, 40);
    t.push(mkTask(
      `В зале заняли ${a} ${plural(a, N.seat)}, а свободными осталось ещё ${b} ${plural(b, N.seat)}. Сколько всего ${N.seat[2]} в зале?`,
      a + b
    ));
  }
  // 12. Рубли
  {
    const a = randInt(30, 90), b = randInt(10, 40);
    t.push(mkTask(
      `У Коли было ${a} ${plural(a, N.ruble)}. Он купил блокнот за ${b} ${plural(b, N.ruble)}. Сколько ${N.ruble[2]} у него осталось?`,
      a - b
    ));
  }
  // 13. Открытки
  {
    const a = randInt(20, 50), b = randInt(10, 35);
    t.push(mkTask(
      `У Лены ${a} ${plural(a, N.postcard)}, а у Оли на ${b} ${plural(b, N.postcard)} больше. Сколько ${N.postcard[2]} у Оли?`,
      a + b
    ));
  }
  // 14. Кусты в парке
  {
    const a = randInt(35, 80), b = randInt(10, 25);
    t.push(mkTask(
      `В парке посадили ${a} ${plural(a, N.bush)}, а потом ещё ${b} ${plural(b, N.bush)}. Сколько ${N.bush[2]} стало в парке?`,
      a + b
    ));
  }
  // 15. Карандаши
  {
    const a = randInt(40, 90), b = randInt(15, 35);
    t.push(mkTask(
      `В коробке было ${a} ${plural(a, N.pencil)}. Из них ${b} ${plural(b, N.pencil)} — красные. Сколько остальных ${N.pencil[2]} в коробке?`,
      a - b
    ));
  }
  // 16. Груши и яблоки
  {
    const a = randInt(25, 55), b = randInt(10, 30);
    t.push(mkTask(
      `В саду собрали ${a} кг яблок и ${b} кг груш. Сколько всего килограммов фруктов собрали?`,
      a + b
    ));
  }

  return t;
}

// ==========================================================
// 3 КЛАСС · умножение и деление (14 сюжетов)
// ==========================================================
function poolTask3() {
  const t = [];

  // 1. Коробки с карандашами
  {
    const a = randInt(2, 9), b = randInt(2, 9);
    t.push(mkTask(
      `В ${a} ${plural(a, N.box)} лежит по ${b} ${plural(b, N.pencil)}. Сколько всего ${N.pencil[2]} в коробках?`,
      a * b
    ));
  }
  // 2. Пакеты с яблоками (кг)
  {
    const a = randInt(2, 9), b = randInt(2, 9);
    t.push(mkTask(
      `В ${a} пакетах по ${b} кг яблок. Сколько всего килограммов яблок в пакетах?`,
      a * b
    ));
  }
  // 3. Чтение страниц
  {
    const a = randInt(2, 9), b = randInt(2, 9);
    t.push(mkTask(
      `Ученик читает по ${b} ${plural(b, N.page)} в день. Сколько ${N.page[2]} он прочитает за ${a} ${plural(a, N.day)}?`,
      a * b
    ));
  }
  // 4. Тарелки с пирожками
  {
    const a = randInt(2, 9), b = randInt(2, 9);
    t.push(mkTask(
      `На ${a} ${plural(a, N.plate)} лежит по ${b} ${plural(b, N.pie)}. Сколько всего ${N.pie[2]} на тарелках?`,
      a * b
    ));
  }
  // 5. Конфеты поровну
  {
    const b = randInt(2, 9), q = randInt(2, 9), a = b * q;
    t.push(mkTask(
      `${a} ${plural(a, N.candy)} разделили поровну между ${b} детьми. Сколько ${N.candy[2]} получил каждый ребёнок?`,
      q
    ));
  }
  // 6. Карандаши в коробках поровну
  {
    const a = randInt(2, 9), q = randInt(2, 9), total = a * q;
    t.push(mkTask(
      `В ${a} одинаковых коробках лежит ${total} ${plural(total, N.pencil)}. Сколько ${N.pencil[2]} в одной коробке?`,
      q
    ));
  }
  // 7. Цена тетрадей
  {
    const a = randInt(2, 9), b = randInt(15, 90);
    t.push(mkTask(
      `Одна тетрадь стоит ${b} ${plural(b, N.ruble)}. Сколько стоят ${a} ${plural(a, N.notebook)}?`,
      a * b
    ));
  }
  // 8. Ряды в зале
  {
    const a = randInt(2, 9), b = randInt(2, 9);
    t.push(mkTask(
      `В зале ${a} рядов, в каждом ряду по ${b} ${plural(b, N.seat)}. Сколько всего ${N.seat[2]} в зале?`,
      a * b
    ));
  }
  // 9. Разложили по пакетам
  {
    const b = randInt(2, 9), q = randInt(2, 9), total = b * q;
    t.push(mkTask(
      `${total} ${plural(total, N.apple)} разложили в пакеты по ${b} ${plural(b, N.apple)} в каждый. Сколько пакетов получилось?`,
      q
    ));
  }
  // 10. Лепестки цветов
  {
    const a = randInt(2, 9), b = randInt(2, 9);
    t.push(mkTask(
      `На ${a} цветках распустилось по ${b} ${plural(b, N.petal)}. Сколько всего ${N.petal[2]} на цветках?`,
      a * b
    ));
  }
  // 11. Детали за час
  {
    const a = randInt(2, 9), b = randInt(2, 9);
    t.push(mkTask(
      `Мастер делает по ${b} ${plural(b, N.detail)} в час. Сколько ${N.detail[2]} он сделает за ${a} ${plural(a, N.hour)}?`,
      a * b
    ));
  }
  // 12. Орехи по кучкам
  {
    const b = randInt(2, 9), q = randInt(2, 9), total = b * q;
    t.push(mkTask(
      `${total} ${plural(total, N.nut)} разложили в кучки по ${b} ${plural(b, N.nut)}. Сколько кучек получилось?`,
      q
    ));
  }
  // 13. Книги на полках
  {
    const a = randInt(2, 9), b = randInt(2, 9);
    t.push(mkTask(
      `На ${a} полках стоит по ${b} ${plural(b, N.book)}. Сколько всего ${N.book[2]} на полках?`,
      a * b
    ));
  }
  // 14. Время в пути
  {
    const b = randInt(10, 60), a = randInt(2, 5);
    t.push(mkTask(
      `Машина едет со скоростью ${b} км/ч. Какое расстояние она проедет за ${a} ${plural(a, N.hour)}?`,
      a * b
    ));
  }

  return t;
}

// ==========================================================
// 4 КЛАСС · движение, работа, площадь, деньги (16 сюжетов)
// ==========================================================
function poolTask4() {
  const t = [];
  const speeds = [15, 20, 30, 40, 50, 60, 70, 80];

  // 1. Расстояние (автомобиль)
  {
    const v = pick(speeds), time = randInt(2, 5);
    t.push(mkTask(
      `Автомобиль едет со скоростью ${v} км/ч. Какое расстояние он проедет за ${time} ${plural(time, N.hour)}?`,
      v * time
    ));
  }
  // 2. Скорость (велосипедист)
  {
    const v = randInt(10, 25), time = randInt(2, 5), s = v * time;
    t.push(mkTask(
      `Велосипедист проехал ${s} км за ${time} ${plural(time, N.hour)}. С какой скоростью он ехал?`,
      v
    ));
  }
  // 3. Время (поезд)
  {
    const v = pick(speeds), time = randInt(2, 5), s = v * time;
    t.push(mkTask(
      `Поезд проехал ${s} км со скоростью ${v} км/ч. Сколько ${N.hour[2]} он был в пути?`,
      time
    ));
  }
  // 4. Расстояние (самолёт)
  {
    const v = randInt(5, 12) * 100, time = randInt(2, 4);
    t.push(mkTask(
      `Самолёт летит со скоростью ${v} км/ч. Какое расстояние он пролетит за ${time} ${plural(time, N.hour)}?`,
      v * time
    ));
  }
  // 5. Скорость (турист)
  {
    const v = randInt(4, 6), time = randInt(2, 5), s = v * time;
    t.push(mkTask(
      `Турист прошёл ${s} км за ${time} ${plural(time, N.hour)}. С какой скоростью он шёл?`,
      v
    ));
  }
  // 6. Работа (детали за час)
  {
    const b = randInt(5, 20), time = randInt(2, 6);
    t.push(mkTask(
      `Мастер делает ${b} ${plural(b, N.detail)} в час. Сколько ${N.detail[2]} он сделает за ${time} ${plural(time, N.hour)}?`,
      b * time
    ));
  }
  // 7. Работа (деталей за час по итогу)
  {
    const b = randInt(5, 20), time = randInt(2, 6), total = b * time;
    t.push(mkTask(
      `Рабочий сделал ${total} ${plural(total, N.detail)} за ${time} ${plural(time, N.hour)}. Сколько ${N.detail[2]} он делал за 1 час?`,
      b
    ));
  }
  // 8. Работа (часы)
  {
    const b = randInt(5, 20), time = randInt(2, 6), total = b * time;
    t.push(mkTask(
      `Мастер сделал ${total} ${plural(total, N.detail)}, делая по ${b} ${plural(b, N.detail)} в час. Сколько ${N.hour[2]} он работал?`,
      time
    ));
  }
  // 9. Площадь прямоугольника
  {
    const a = randInt(4, 15), b = randInt(3, 12);
    t.push(mkTask(
      `Длина прямоугольника ${a} см, а ширина ${b} см. Найди площадь прямоугольника (в см²).`,
      a * b
    ));
  }
  // 10. Периметр прямоугольника
  {
    const a = randInt(4, 15), b = randInt(3, 12);
    t.push(mkTask(
      `Длина прямоугольника ${a} см, а ширина ${b} см. Найди периметр прямоугольника (в см).`,
      2 * (a + b)
    ));
  }
  // 11. Ширина по площади
  {
    const a = randInt(4, 15), b = randInt(3, 12), area = a * b;
    t.push(mkTask(
      `Площадь прямоугольника ${area} см², а длина ${a} см. Найди ширину прямоугольника (в см).`,
      b
    ));
  }
  // 12. Цена × количество
  {
    const q = randInt(2, 9), p = randInt(2, 9) * 10;
    t.push(mkTask(
      `Купили ${q} ${plural(q, N.notebook)} по ${p} ${plural(p, N.ruble)} за штуку. Сколько рублей заплатили?`,
      q * p
    ));
  }
  // 13. Цена по стоимости
  {
    const q = randInt(2, 9), p = randInt(2, 9) * 10, total = q * p;
    t.push(mkTask(
      `За ${q} одинаковых тетрадей заплатили ${total} ${plural(total, N.ruble)}. Сколько стоит одна тетрадь?`,
      p
    ));
  }
  // 14. Количество по стоимости
  {
    const q = randInt(2, 9), p = randInt(2, 9) * 10, total = q * p;
    t.push(mkTask(
      `Одна ручка стоит ${p} ${plural(p, N.ruble)}. Сколько ручек можно купить на ${total} ${plural(total, N.ruble)}?`,
      q
    ));
  }
  // 15. Сложение многозначных (библиотека)
  {
    const a = randInt(1500, 6000), b = randInt(500, 3500);
    t.push(mkTask(
      `В библиотеке было ${a} ${plural(a, N.book)}. За неделю привезли ещё ${b} ${plural(b, N.book)}. Сколько ${N.book[2]} стало в библиотеке?`,
      a + b
    ));
  }
  // 16. Вычитание многозначных (склад)
  {
    const a = randInt(5000, 10000), b = randInt(1500, 4500);
    t.push(mkTask(
      `На складе было ${a} кг картофеля. Вывезли ${b} кг. Сколько килограммов картофеля осталось?`,
      a - b
    ));
  }

  return t;
}

// ==========================================================
// 5 КЛАСС · дроби, проценты, десятичные (14 сюжетов)
// ==========================================================
function poolTask5() {
  const t = [];

  // 1. Проценты (книга, 50%)
  {
    const total = randInt(2, 20) * 2, p = 50, ans = total * p / 100;
    t.push(mkTask(
      `В книге ${total} ${plural(total, N.page)}. Ученик прочитал ${p}% книги. Сколько ${N.page[2]} он прочитал?`,
      ans
    ));
  }
  // 2. Проценты (книга, 25%)
  {
    const total = randInt(2, 20) * 4, p = 25, ans = total * p / 100;
    t.push(mkTask(
      `В книге ${total} ${plural(total, N.page)}. Ученик прочитал ${p}% книги. Сколько ${N.page[2]} он прочитал?`,
      ans
    ));
  }
  // 3. Проценты (ученики, 20%)
  {
    const total = randInt(2, 15) * 5, p = 20, ans = total * p / 100;
    t.push(mkTask(
      `В классе ${total} ${plural(total, N.student)}. ${p}% учеников занимается спортом. Сколько ${N.student[2]} занимается спортом?`,
      ans
    ));
  }
  // 4. Проценты (яблоки, 10%)
  {
    const total = randInt(2, 15) * 10, p = 10, ans = total * p / 100;
    t.push(mkTask(
      `В саду собрали ${total} кг яблок. ${p}% яблок отправили в магазин. Сколько килограммов яблок отправили в магазин?`,
      ans
    ));
  }
  // 5. Дробь от числа (страницы)
  {
    const total = randInt(2, 15) * 10;
    const parts = [
      { div: 2, text: 'половину' },
      { div: 4, text: 'четверть' },
      { div: 5, text: 'пятую часть' },
      { div: 10, text: 'десятую часть' },
    ];
    const part = pick(parts);
    t.push(mkTask(
      `В книге ${total} ${plural(total, N.page)}. Ученик прочитал ${part.text} книги. Сколько ${N.page[2]} он прочитал?`,
      total / part.div
    ));
  }
  // 6. Дробь от числа (ученики)
  {
    const total = randInt(2, 15) * 10;
    const parts = [
      { div: 2, text: 'половина' },
      { div: 4, text: 'четверть' },
      { div: 5, text: 'пятая часть' },
      { div: 10, text: 'десятая часть' },
    ];
    const part = pick(parts);
    t.push(mkTask(
      `В классе ${total} ${plural(total, N.student)}. ${part.text} учеников поехали на экскурсию. Сколько ${N.student[2]} поехало на экскурсию?`,
      total / part.div
    ));
  }
  // 7. Десятичные: сложение (км)
  {
    const a = randInt(1, 9) + randInt(1, 9) / 10;
    const b = randInt(1, 9) + randInt(1, 9) / 10;
    t.push(mkTask(
      `В первый день турист прошёл ${fmtDec(a)} км, а во второй — ${fmtDec(b)} км. Сколько километров он прошёл за два дня?`,
      +(a + b).toFixed(1), true
    ));
  }
  // 8. Десятичные: вычитание (мука)
  {
    const b = randInt(1, 5) + randInt(1, 9) / 10;
    const a = +(b + randInt(1, 4) + randInt(1, 9) / 10).toFixed(1);
    t.push(mkTask(
      `В мешке было ${fmtDec(a)} кг муки. Израсходовали ${fmtDec(b)} кг. Сколько килограммов муки осталось?`,
      +(a - b).toFixed(1), true
    ));
  }
  // 9. Десятичные: сложение (литры)
  {
    const a = randInt(1, 9) + randInt(1, 9) / 10;
    const b = randInt(1, 9) + randInt(1, 9) / 10;
    t.push(mkTask(
      `В одной бутылке ${fmtDec(a)} л сока, а в другой — ${fmtDec(b)} л. Сколько литров сока в двух бутылках?`,
      +(a + b).toFixed(1), true
    ));
  }
  // 10. Десятичные: вычитание (ткань)
  {
    const b = randInt(1, 5) + randInt(1, 9) / 10;
    const a = +(b + randInt(1, 4) + randInt(1, 9) / 10).toFixed(1);
    t.push(mkTask(
      `Из куска ткани длиной ${fmtDec(a)} м отрезали ${fmtDec(b)} м. Сколько метров ткани осталось?`,
      +(a - b).toFixed(1), true
    ));
  }
  // 11. Десятичные: умножение на 10
  {
    const a = randInt(1, 9) + randInt(1, 9) / 10;
    t.push(mkTask(
      `В одной коробке ${fmtDec(a)} кг печенья. Сколько килограммов печенья в 10 таких коробках?`,
      +(a * 10).toFixed(1), true
    ));
  }
  // 12. Десятичные: умножение на 100
  {
    const a = randInt(1, 9) + randInt(1, 9) / 10;
    t.push(mkTask(
      `В одной коробке ${fmtDec(a)} кг печенья. Сколько килограммов печенья в 100 таких коробках?`,
      +(a * 100).toFixed(1), true
    ));
  }
  // 13. Десятичные: деление на 10
  {
    const q = randInt(1, 9) + randInt(1, 9) / 10;
    const total = +(q * 10).toFixed(1);
    t.push(mkTask(
      `${fmtDec(total)} кг сахара разложили в 10 одинаковых пакетов. Сколько килограммов сахара в одном пакете?`,
      +q.toFixed(1), true
    ));
  }
  // 14. Десятичные: умножение (цена)
  {
    const a = randInt(10, 99) + randInt(1, 9) / 10;
    const b = randInt(2, 5);
    t.push(mkTask(
      `Один килограмм конфет стоит ${fmtDec(a)} рублей. Сколько рублей стоят ${b} кг конфет?`,
      +(a * b).toFixed(1), true
    ));
  }

  return t;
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
      { id: 'task10', name: 'Задачи до 10', icon: '📝', pool: () => poolTask1(10) },
      { id: 'task20', name: 'Задачи до 20', icon: '📝', pool: () => poolTask1(20) },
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
      { id: 'task100', name: 'Задачи до 100', icon: '📝', pool: () => poolTask2() },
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
      { id: 'task3', name: 'Задачи на умножение и деление', icon: '📝', pool: () => poolTask3() },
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
      { id: 'task4', name: 'Задачи на движение и другие', icon: '📝', pool: () => poolTask4() },
    ],
    5: [
      { id: 'decimal', name: 'Десятичные дроби (+ и −)', icon: '🔢', gen: () => genDecimal() },
      { id: 'decimal_md', name: 'Десятичные дроби (× и ÷ на 10, 100)', icon: '🔢', gen: () => genDecimalMulDiv10() },
      { id: 'task5', name: 'Задачи на дроби и проценты', icon: '📝', pool: () => poolTask5() },
    ],
  },
};
