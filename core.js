/* Petly core: pets, care plans, meals and food stock, medicine courses, weights and costs.
   No access to the page, so it can be tested in Node.
   Dates are plain 'YYYY-MM-DD' strings in the owner's own calendar; times are milliseconds. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PetlyCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var VERSION = 1;
  var DAY = 864e5;
  var SPECIES = ['cat', 'dog', 'rabbit', 'bird', 'small', 'fish', 'turtle', 'other'];
  var UNITS = ['day', 'week', 'month', 'year'];
  var CATEGORIES = ['food', 'vet', 'meds', 'grooming', 'supplies', 'other'];
  var COLORS = ['#ea580c', '#0d9488', '#7c3aed', '#db2777', '#2563eb', '#65a30d', '#ca8a04', '#475569'];

  // Where each kind of care lands in the costs page.
  var KIND_CATEGORY = {
    vaccine: 'vet', rabies: 'vet', deworm: 'meds', flea: 'meds', checkup: 'vet', teeth: 'vet',
    nails: 'grooming', brush: 'grooming', bath: 'grooming',
    litter: 'supplies', cage: 'supplies', deepclean: 'supplies', water: 'supplies', filter: 'supplies',
    watertest: 'supplies', lamp: 'supplies', custom: 'other'
  };

  // Starting points for a care plan. Every interval can be changed; a vet's advice comes first.
  var TEMPLATES = {
    cat: [['vaccine', 1, 'year'], ['rabies', 1, 'year'], ['deworm', 3, 'month'], ['flea', 1, 'month'],
      ['nails', 3, 'week'], ['brush', 1, 'week'], ['litter', 1, 'week'], ['checkup', 1, 'year']],
    dog: [['vaccine', 1, 'year'], ['rabies', 1, 'year'], ['deworm', 3, 'month'], ['flea', 1, 'month'],
      ['nails', 4, 'week'], ['brush', 1, 'week'], ['bath', 6, 'week'], ['teeth', 1, 'week'], ['checkup', 1, 'year']],
    rabbit: [['vaccine', 1, 'year'], ['nails', 6, 'week'], ['brush', 1, 'week'], ['cage', 1, 'week'], ['checkup', 1, 'year']],
    bird: [['cage', 1, 'week'], ['deepclean', 1, 'month'], ['nails', 2, 'month'], ['checkup', 1, 'year']],
    small: [['cage', 1, 'week'], ['deepclean', 1, 'month'], ['nails', 1, 'month'], ['checkup', 1, 'year']],
    fish: [['water', 1, 'week'], ['watertest', 2, 'week'], ['filter', 1, 'month']],
    turtle: [['water', 1, 'week'], ['filter', 1, 'month'], ['lamp', 6, 'month'], ['checkup', 1, 'year']],
    other: [['checkup', 1, 'year']]
  };
  var CORE_KINDS = { vaccine: 1, rabies: 1, checkup: 1 };

  // ---------- numbers and dates ----------

  // Reads numbers the way people type them: "1,5", "1 200", "٢٫٥", "۱۲".
  function parseNum(text) {
    if (text === null || text === undefined) return null;
    var s = String(text).trim()
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x660); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x6f0); })
      .replace(/[٫,]/g, '.').replace(/[\s\u00a0\u202f'’]/g, '').replace(/^[−–]/, '-');
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
    var n = Number(s);
    return isFinite(n) ? n : null;
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function isISO(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && fromUTC(utc(s)) === s; }
  function utc(iso) { var p = iso.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  function fromUTC(ms) { var d = new Date(ms); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function todayISO(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(iso, n) { return fromUTC(utc(iso) + Math.round(n) * DAY); }
  function daysBetween(a, b) { return Math.round((utc(b) - utc(a)) / DAY); }
  function addMonths(iso, n) {
    var p = iso.split('-'), y = +p[0], m = +p[1] - 1 + n, d = +p[2];
    y += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
    var last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return y + '-' + pad(m + 1) + '-' + pad(Math.min(d, last));
  }
  function addInterval(iso, every) {
    var n = every.n;
    if (every.unit === 'day') return addDays(iso, n);
    if (every.unit === 'week') return addDays(iso, 7 * n);
    if (every.unit === 'month') return addMonths(iso, n);
    return addMonths(iso, 12 * n);
  }
  function intervalDays(every) {
    return every.n * ({ day: 1, week: 7, month: 30.44, year: 365.25 }[every.unit] || 1);
  }
  // "08:30" -> minutes after midnight.
  function minutes(hhmm) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ''));
    return m ? (+m[1]) * 60 + (+m[2]) : null;
  }
  function round(n, dp) { var f = Math.pow(10, dp || 0); return Math.round(n * f) / f; }

  function uid(prefix) { return (prefix || 'x') + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  // ---------- state ----------

  function emptyState() {
    return {
      version: VERSION, pets: [], care: [], log: [], meals: [], feedings: [], foods: [], meds: [],
      settings: { currency: 'DZD', weightUnit: 'kg', household: [], vet: { name: '', phone: '', address: '' }, leadDays: 3 }
    };
  }

  // Accepts saved data from any earlier version, keeps what it understands and drops broken rows.
  function loadState(raw) {
    var s = emptyState();
    if (!raw || typeof raw !== 'object') return s;
    var arr = function (k) { return Array.isArray(raw[k]) ? raw[k].filter(function (x) { return x && typeof x === 'object' && x.id; }) : []; };
    s.pets = arr('pets').filter(function (p) { return typeof p.name === 'string' && p.name.trim(); }).map(function (p) {
      return {
        id: String(p.id), name: p.name.trim(), species: SPECIES.indexOf(p.species) >= 0 ? p.species : 'other',
        breed: p.breed || '', sex: p.sex === 'f' || p.sex === 'm' ? p.sex : '', neutered: !!p.neutered,
        birth: isISO(p.birth) ? p.birth : null, birthGuess: !!p.birthGuess, color: (p.color | 0) % COLORS.length,
        photo: typeof p.photo === 'string' && p.photo.indexOf('data:image/') === 0 ? p.photo : null,
        chip: p.chip || '', notes: p.notes || '', archived: !!p.archived, created: p.created || 0
      };
    });
    var petIds = {};
    s.pets.forEach(function (p) { petIds[p.id] = true; });
    var ofPet = function (x) { return petIds[x.petId]; };
    s.care = arr('care').filter(ofPet).filter(function (c) { return c.every && c.every.n > 0 && UNITS.indexOf(c.every.unit) >= 0; }).map(function (c) {
      return {
        id: String(c.id), petId: c.petId, kind: KIND_CATEGORY[c.kind] ? c.kind : 'custom', name: c.name || '',
        every: { n: Math.max(1, Math.round(c.every.n)), unit: c.every.unit },
        last: isISO(c.last) ? c.last : null, next: isISO(c.next) ? c.next : null, active: c.active !== false
      };
    });
    s.log = arr('log').filter(ofPet).filter(function (e) { return isISO(e.date); });
    s.meals = arr('meals').filter(ofPet).filter(function (m) { return minutes(m.time) !== null; });
    var mealIds = {};
    s.meals.forEach(function (m) { mealIds[m.id] = true; });
    s.feedings = Array.isArray(raw.feedings) ? raw.feedings.filter(function (f) { return f && mealIds[f.mealId] && isISO(f.date); }) : [];
    s.foods = arr('foods').filter(function (f) { return f.name; }).map(function (f) {
      return {
        id: String(f.id), name: String(f.name), unit: f.unit === 'piece' ? 'piece' : 'g', packSize: Math.max(0, +f.packSize || 0),
        price: Math.max(0, +f.price || 0), left: Math.max(0, +f.left || 0), leftOn: isISO(f.leftOn) ? f.leftOn : null,
        dailyUse: f.dailyUse > 0 ? +f.dailyUse : null
      };
    });
    s.meds = arr('meds').filter(ofPet).filter(function (m) { return m.everyHours > 0 && m.days > 0 && isFinite(m.start); });
    s.meds.forEach(function (m) { m.given = Array.isArray(m.given) ? m.given.filter(function (g) { return g && isFinite(g.i); }) : []; });
    var st = raw.settings || {};
    s.settings.currency = typeof st.currency === 'string' && /^[A-Z]{3}$/.test(st.currency) ? st.currency : 'DZD';
    s.settings.weightUnit = st.weightUnit === 'lb' ? 'lb' : 'kg';
    s.settings.household = Array.isArray(st.household) ? st.household.filter(function (h) { return typeof h === 'string' && h.trim(); }).map(function (h) { return h.trim(); }) : [];
    s.settings.vet = { name: (st.vet && st.vet.name) || '', phone: (st.vet && st.vet.phone) || '', address: (st.vet && st.vet.address) || '' };
    s.settings.leadDays = st.leadDays >= 0 && st.leadDays <= 30 ? Math.round(st.leadDays) : 3;
    return s;
  }

  // ---------- pets ----------

  function petById(state, id) { for (var i = 0; i < state.pets.length; i++) if (state.pets[i].id === id) return state.pets[i]; return null; }
  function activePets(state) { return state.pets.filter(function (p) { return !p.archived; }); }

  function addPet(state, data, opts) {
    opts = opts || {};
    var name = String(data.name || '').trim();
    if (!name) throw new Error('name');
    var pet = loadState({ pets: [Object.assign({ id: opts.id || uid('p'), color: state.pets.length }, data, { name: name })] }).pets[0];
    pet.created = opts.now || Date.now();
    state.pets.push(pet);
    if (opts.plan) carePlanFor(pet.species).forEach(function (c) {
      addCare(state, { petId: pet.id, kind: c.kind, every: c.every, last: opts.lastDone ? opts.lastDone[c.kind] || null : null });
    });
    return pet;
  }

  function removePet(state, id) {
    state.pets = state.pets.filter(function (p) { return p.id !== id; });
    var gone = {};
    state.meals.forEach(function (m) { if (m.petId === id) gone[m.id] = true; });
    ['care', 'log', 'meals', 'meds'].forEach(function (k) { state[k] = state[k].filter(function (x) { return x.petId !== id; }); });
    state.feedings = state.feedings.filter(function (f) { return !gone[f.mealId]; });
  }

  // Age from a birth date: whole years and months, and roughly how old in human years for cats and dogs.
  function age(birth, today) {
    if (!isISO(birth) || birth > today) return null;
    var b = birth.split('-').map(Number), t = today.split('-').map(Number);
    var months = (t[0] - b[0]) * 12 + (t[1] - b[1]) - (t[2] < b[2] ? 1 : 0);
    return { years: Math.floor(months / 12), months: months % 12, totalMonths: months, days: daysBetween(birth, today) };
  }
  function humanYears(species, a) {
    if (!a || (species !== 'cat' && species !== 'dog')) return null;
    var y = a.totalMonths / 12;
    if (y < 1) return Math.round(15 * y);
    if (y < 2) return Math.round(15 + 9 * (y - 1));
    return Math.round(24 + (species === 'cat' ? 4 : 5) * (y - 2));
  }
  var SENIOR = { cat: 11, dog: 8, rabbit: 5, small: 2 };
  function lifeStage(species, a) {
    if (!a) return null;
    if (a.totalMonths < 12) return 'young';
    if (SENIOR[species] && a.years >= SENIOR[species]) return 'senior';
    return 'adult';
  }
  // Days until the next birthday (0 on the day). 29 Feb counts on 28 Feb in other years.
  function nextBirthday(birth, today) {
    if (!isISO(birth)) return null;
    var y = +today.slice(0, 4), md = birth.slice(5);
    var on = function (yy) { return isISO(yy + '-' + md) ? yy + '-' + md : yy + '-02-28'; };
    var next = on(y);
    if (next < today) next = on(y + 1);
    return { date: next, days: daysBetween(today, next), turns: +next.slice(0, 4) - +birth.slice(0, 4) };
  }

  // ---------- care plan ----------

  function carePlanFor(species) {
    return (TEMPLATES[species] || TEMPLATES.other).map(function (t) { return { kind: t[0], every: { n: t[1], unit: t[2] }, core: !!CORE_KINDS[t[0]] }; });
  }

  function addCare(state, data) {
    if (!petById(state, data.petId)) throw new Error('pet');
    var c = loadState({ pets: [{ id: data.petId, name: 'x' }], care: [Object.assign({ id: uid('c') }, data)] }).care[0];
    if (!c) throw new Error('care');
    if (c.kind === 'custom' && !c.name.trim()) throw new Error('name');
    state.care.push(c);
    return c;
  }
  function careById(state, id) { for (var i = 0; i < state.care.length; i++) if (state.care[i].id === id) return state.care[i]; return null; }

  // When a care item is next due. Never done means it is due now.
  function careNext(c, today) {
    if (c.next) return c.next;
    if (c.last) return addInterval(c.last, c.every);
    return today;
  }
  function dueState(days) { return days < 0 ? 'overdue' : days === 0 ? 'today' : days <= 7 ? 'soon' : 'later'; }
  function careStatus(c, today) {
    var next = careNext(c, today), days = daysBetween(today, next);
    return { next: next, days: days, state: dueState(days), never: !c.last && !c.next };
  }

  function markCareDone(state, careId, info, now) {
    var c = careById(state, careId);
    if (!c) throw new Error('care');
    info = info || {};
    var date = isISO(info.date) ? info.date : todayISO();
    // Logging an older visit never moves the plan backwards.
    if (!c.last || date >= c.last) { c.last = date; c.next = null; }
    var e = addLog(state, { petId: c.petId, type: 'care', careId: c.id, kind: c.kind, name: c.name, date: date,
      cost: info.cost, category: info.category || KIND_CATEGORY[c.kind] || 'other', text: info.text, by: info.by }, now);
    return e;
  }
  function snoozeCare(c, days, today) { c.next = addDays(today, days); return c.next; }
  function setCareNext(c, iso) { c.next = isISO(iso) ? iso : null; }

  // ---------- log: weights, visits, notes, costs ----------

  var LOG_TYPES = ['care', 'vet', 'weight', 'note', 'expense', 'symptom', 'dose', 'food'];
  function addLog(state, data, now) {
    if (!petById(state, data.petId)) throw new Error('pet');
    if (!isISO(data.date)) throw new Error('date');
    var e = { id: uid('l'), petId: data.petId, type: LOG_TYPES.indexOf(data.type) >= 0 ? data.type : 'note', date: data.date, at: now || Date.now() };
    ['careId', 'kind', 'name', 'medId', 'foodId'].forEach(function (k) { if (data[k]) e[k] = data[k]; });
    if (data.type === 'weight') {
      if (!(data.value > 0)) throw new Error('weight');
      e.value = round(+data.value, 3);
    }
    var cost = typeof data.cost === 'number' ? data.cost : parseNum(data.cost);
    if (cost && cost > 0) { e.cost = round(cost, 2); e.category = CATEGORIES.indexOf(data.category) >= 0 ? data.category : 'other'; }
    if (data.text && String(data.text).trim()) e.text = String(data.text).trim();
    if (data.by && String(data.by).trim()) e.by = String(data.by).trim();
    if (data.type === 'expense' && !e.cost) throw new Error('cost');
    state.log.push(e);
    return e;
  }
  function deleteLog(state, id) { state.log = state.log.filter(function (e) { return e.id !== id; }); }

  function history(state, petId, type) {
    return state.log.filter(function (e) { return (!petId || e.petId === petId) && (!type || e.type === type || (type === 'costs' && e.cost)); })
      .sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (b.at || 0) - (a.at || 0); });
  }

  // Weights are stored in kg; the app shows lb if asked.
  var LB = 0.45359237;
  function toKg(v, unit) { return unit === 'lb' ? v * LB : v; }
  function fromKg(v, unit) { return unit === 'lb' ? v / LB : v; }
  function weights(state, petId) {
    return state.log.filter(function (e) { return e.petId === petId && e.type === 'weight'; })
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : (a.at || 0) - (b.at || 0); });
  }
  // The change against the last weighing at least `days` days before the latest one (or the first one).
  function weightTrend(series, days) {
    if (!series.length) return null;
    var last = series[series.length - 1], base = null;
    for (var i = series.length - 2; i >= 0; i--) {
      base = series[i];
      if (daysBetween(series[i].date, last.date) >= (days || 30)) break;
    }
    if (!base) return { latest: last.value, date: last.date, change: null };
    var change = last.value - base.value;
    return { latest: last.value, date: last.date, from: base.date, change: round(change, 3), pct: round(100 * change / base.value, 1), span: daysBetween(base.date, last.date) };
  }

  // ---------- meals, feeding and food stock ----------

  function addMeal(state, data) {
    if (!petById(state, data.petId)) throw new Error('pet');
    if (minutes(data.time) === null) throw new Error('time');
    var amount = typeof data.amount === 'number' ? data.amount : parseNum(data.amount);
    var m = { id: uid('m'), petId: data.petId, time: data.time.length === 4 ? '0' + data.time : data.time,
      amount: amount > 0 ? round(amount, 2) : null, foodId: data.foodId || null, text: (data.text || '').trim() };
    state.meals.push(m);
    return m;
  }
  function mealsFor(state, petId) {
    return state.meals.filter(function (m) { return !petId || m.petId === petId; }).sort(function (a, b) { return minutes(a.time) - minutes(b.time); });
  }
  function fedOn(state, mealId, date) {
    for (var i = 0; i < state.feedings.length; i++) if (state.feedings[i].mealId === mealId && state.feedings[i].date === date) return state.feedings[i];
    return null;
  }
  function feed(state, mealId, date, by, at) {
    if (fedOn(state, mealId, date)) return null;
    var f = { mealId: mealId, date: date, at: at || Date.now() };
    if (by) f.by = by;
    state.feedings.push(f);
    return f;
  }
  function unfeed(state, mealId, date) {
    state.feedings = state.feedings.filter(function (f) { return !(f.mealId === mealId && f.date === date); });
  }
  // Today's meals for the pets shown, with who fed them and whether the time has passed.
  function mealsOn(state, date, nowMinutes, petIds) {
    return state.meals.filter(function (m) { var p = petById(state, m.petId); return p && !p.archived && (!petIds || petIds.indexOf(m.petId) >= 0); })
      .map(function (m) {
        var f = fedOn(state, m.id, date);
        return { meal: m, fed: f, late: !f && nowMinutes !== null && nowMinutes > minutes(m.time) + 60 };
      }).sort(function (a, b) { return minutes(a.meal.time) - minutes(b.meal.time); });
  }

  function addFood(state, data, today) {
    var name = String(data.name || '').trim();
    if (!name) throw new Error('name');
    var f = loadState({ foods: [Object.assign({ id: uid('f') }, data, { name: name })] }).foods[0];
    if (f.left > 0 && !f.leftOn) f.leftOn = today;
    state.foods.push(f);
    return f;
  }
  function foodById(state, id) { for (var i = 0; i < state.foods.length; i++) if (state.foods[i].id === id) return state.foods[i]; return null; }
  // How much a day goes: what's set by hand, otherwise the sum of the meals that use this food.
  function foodDailyUse(state, food) {
    if (food.dailyUse > 0) return food.dailyUse;
    var sum = 0;
    state.meals.forEach(function (m) {
      var p = petById(state, m.petId);
      if (m.foodId === food.id && m.amount > 0 && p && !p.archived) sum += m.amount;
    });
    return round(sum, 2);
  }
  // Stock is read from the last count, less what the meals eat each day since.
  function foodStatus(state, food, today) {
    var use = foodDailyUse(state, food);
    var since = food.leftOn ? Math.max(0, daysBetween(food.leftOn, today)) : 0;
    var left = Math.max(0, round(food.left - use * since, 2));
    if (!(use > 0)) return { use: 0, left: left, daysLeft: null, runOut: null, buyBy: null, state: 'unknown' };
    var daysLeft = Math.floor(left / use + 1e-9);
    var runOut = addDays(today, daysLeft);
    var lead = state.settings.leadDays;
    var buyBy = addDays(runOut, -lead);
    var st = left <= 0 ? 'out' : daysLeft <= lead ? 'low' : 'ok';
    return { use: use, left: left, daysLeft: daysLeft, runOut: runOut, buyBy: buyBy < today ? today : buyBy, state: st };
  }
  // A new pack (or a few) goes on top of what is left now, and its price can go in the costs.
  function refillFood(state, foodId, packs, today, petId, now) {
    var f = foodById(state, foodId);
    if (!f) throw new Error('food');
    packs = packs > 0 ? packs : 1;
    var st = foodStatus(state, f, today);
    f.left = round(st.left + packs * f.packSize, 2);
    f.leftOn = today;
    var e = null;
    if (f.price > 0 && petId && petById(state, petId)) {
      e = addLog(state, { petId: petId, type: 'food', foodId: f.id, name: f.name, date: today, cost: f.price * packs, category: 'food', text: packs > 1 ? packs + ' × ' + f.name : f.name }, now);
    }
    return { food: f, entry: e };
  }
  function setFoodLeft(state, foodId, amount, today) {
    var f = foodById(state, foodId);
    if (!f || !(amount >= 0)) throw new Error('food');
    f.left = round(amount, 2); f.leftOn = today;
  }
  function foodUsers(state, foodId) {
    var seen = {}, out = [];
    state.meals.forEach(function (m) { if (m.foodId === foodId && !seen[m.petId]) { seen[m.petId] = true; var p = petById(state, m.petId); if (p) out.push(p); } });
    return out;
  }
  function removeFood(state, id) {
    state.foods = state.foods.filter(function (f) { return f.id !== id; });
    state.meals.forEach(function (m) { if (m.foodId === id) m.foodId = null; });
  }

  // ---------- medicine courses ----------

  function addMed(state, data) {
    if (!petById(state, data.petId)) throw new Error('pet');
    var name = String(data.name || '').trim();
    if (!name) throw new Error('name');
    var every = Math.round(+data.everyHours), days = Math.round(+data.days);
    if (!(every >= 1 && every <= 24 * 30)) throw new Error('every');
    if (!(days >= 1 && days <= 365)) throw new Error('days');
    if (!isFinite(data.start)) throw new Error('start');
    var m = { id: uid('d'), petId: data.petId, name: name, dose: (data.dose || '').trim(), everyHours: every, days: days, start: +data.start, given: [], text: (data.text || '').trim() };
    state.meds.push(m);
    return m;
  }
  function medById(state, id) { for (var i = 0; i < state.meds.length; i++) if (state.meds[i].id === id) return state.meds[i]; return null; }
  function doseCount(m) { return Math.max(1, Math.floor((m.days * 24) / m.everyHours)); }
  function doseTime(m, i) { return m.start + i * m.everyHours * 3600e3; }
  function doseRecord(m, i) { for (var k = 0; k < m.given.length; k++) if (m.given[k].i === i) return m.given[k]; return null; }
  // Where a course stands now: doses given, the next one, and whether it is late (over an hour past).
  function medStatus(m, now) {
    var total = doseCount(m), given = 0, skipped = 0, next = null;
    for (var i = 0; i < total; i++) {
      var r = doseRecord(m, i);
      if (r) { if (r.skip) skipped++; else given++; }
      else if (next === null) next = i;
    }
    if (next === null) return { total: total, given: given, skipped: skipped, done: true, next: null, at: null, late: false, endsAt: doseTime(m, total - 1) };
    var at = doseTime(m, next);
    return { total: total, given: given, skipped: skipped, done: false, next: next, at: at, late: now > at + 3600e3, due: now >= at - 1800e3, endsAt: doseTime(m, total - 1) };
  }
  function giveDose(m, now, by, skip) {
    var st = medStatus(m, now);
    if (st.done) return null;
    var r = { i: st.next, at: now };
    if (by) r.by = by;
    if (skip) r.skip = true;
    m.given.push(r);
    return r;
  }
  function undoDose(m, i) { m.given = m.given.filter(function (g) { return g.i !== i; }); }
  // Dose times between two moments, for the sitter sheet.
  function dosesBetween(m, fromMs, toMs) {
    var out = [];
    for (var i = 0; i < doseCount(m); i++) {
      var t = doseTime(m, i);
      if (t >= fromMs && t < toMs && !doseRecord(m, i)) out.push({ i: i, at: t });
    }
    return out;
  }

  // ---------- what needs doing ----------

  // Everything due, in four groups, for the pets shown. Meds count as due when the next dose is within a day.
  function agenda(state, today, now, petIds) {
    var groups = { overdue: [], today: [], soon: [], later: [] };
    var shown = function (petId) { var p = petById(state, petId); return p && !p.archived && (!petIds || petIds.indexOf(petId) >= 0); };
    state.care.forEach(function (c) {
      if (!c.active || !shown(c.petId)) return;
      var st = careStatus(c, today);
      groups[st.state].push({ type: 'care', item: c, petId: c.petId, date: st.next, days: st.days, never: st.never });
    });
    state.meds.forEach(function (m) {
      if (!shown(m.petId)) return;
      var st = medStatus(m, now);
      if (st.done) return;
      var date = todayISO(new Date(st.at)), days = daysBetween(today, date);
      var g = st.late ? 'overdue' : days <= 0 ? 'today' : days <= 7 ? 'soon' : 'later';
      groups[g].push({ type: 'dose', item: m, petId: m.petId, date: date, days: days, at: st.at, status: st });
    });
    state.foods.forEach(function (f) {
      var users = foodUsers(state, f.id).filter(function (p) { return shown(p.id); });
      if (!users.length) return;
      var st = foodStatus(state, f, today);
      if (st.state === 'unknown') return;
      var days = daysBetween(today, st.buyBy);
      if (st.state === 'ok' && days > 7) return;
      groups[st.state === 'out' ? 'overdue' : days <= 0 ? 'today' : 'soon'].push({ type: 'food', item: f, petId: users[0].id, pets: users.map(function (p) { return p.id; }), date: st.buyBy, days: days, status: st });
    });
    var order = function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : (a.at || 0) - (b.at || 0); };
    Object.keys(groups).forEach(function (k) { groups[k].sort(order); });
    return groups;
  }
  function dueCount(state, today, now) {
    var g = agenda(state, today, now);
    return g.overdue.length + g.today.length;
  }

  // ---------- costs ----------

  function costs(state, opts) {
    opts = opts || {};
    return state.log.filter(function (e) {
      return e.cost > 0 && (!opts.petId || e.petId === opts.petId) && (!opts.from || e.date >= opts.from) && (!opts.to || e.date <= opts.to);
    });
  }
  function sumBy(list, key) {
    var out = {};
    list.forEach(function (e) { var k = key(e); out[k] = round((out[k] || 0) + e.cost, 2); });
    return out;
  }
  // The last `months` months ending with the month of `today`, oldest first.
  function costsByMonth(state, today, months, petId) {
    var start = addMonths(today.slice(0, 7) + '-01', -(months - 1));
    var by = sumBy(costs(state, { petId: petId, from: start }), function (e) { return e.date.slice(0, 7); });
    var out = [];
    for (var i = 0; i < months; i++) { var k = addMonths(start, i).slice(0, 7); out.push({ month: k, total: by[k] || 0 }); }
    return out;
  }
  function costSummary(state, today, petId) {
    var year = today.slice(0, 4);
    var thisYear = costs(state, { petId: petId, from: year + '-01-01', to: year + '-12-31' });
    var last12 = costsByMonth(state, today, 12, petId);
    var total12 = last12.reduce(function (s, m) { return s + m.total; }, 0);
    var first = costs(state, { petId: petId }).reduce(function (min, e) { return !min || e.date < min ? e.date : min; }, null);
    var monthsTracked = first ? Math.min(12, Math.max(1, (+today.slice(0, 4) - +first.slice(0, 4)) * 12 + (+today.slice(5, 7) - +first.slice(5, 7)) + 1)) : 0;
    return {
      year: round(thisYear.reduce(function (s, e) { return s + e.cost; }, 0), 2),
      thisMonth: last12[last12.length - 1].total,
      perMonth: monthsTracked ? round(total12 / monthsTracked, 2) : 0,
      byCategory: sumBy(thisYear, function (e) { return e.category || 'other'; }),
      byPet: sumBy(thisYear, function (e) { return e.petId; }),
      months: last12
    };
  }

  // ---------- sitter sheet ----------

  // What someone looking after the pets needs between two dates: meals, doses, care that falls due and food that runs out.
  function sitterPlan(state, petIds, from, to, now) {
    var fromMs = new Date(from + 'T00:00:00').getTime(), toMs = new Date(addDays(to, 1) + 'T00:00:00').getTime();
    return petIds.map(function (id) { return petById(state, id); }).filter(Boolean).map(function (p) {
      var careDue = state.care.filter(function (c) { return c.petId === p.id && c.active; }).map(function (c) {
        return { item: c, date: careNext(c, from) };
      }).filter(function (x) { return x.date <= to; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      var doses = [];
      state.meds.forEach(function (m) { if (m.petId === p.id) dosesBetween(m, fromMs, toMs).forEach(function (d) { doses.push({ med: m, at: d.at }); }); });
      doses.sort(function (a, b) { return a.at - b.at; });
      var meals = mealsFor(state, p.id);
      var foods = [];
      meals.forEach(function (m) {
        var f = m.foodId && foodById(state, m.foodId);
        if (f && foods.indexOf(f) < 0) foods.push(f);
      });
      var short = foods.map(function (f) { return { food: f, status: foodStatus(state, f, todayISO(new Date(now || Date.now()))) }; })
        .filter(function (x) { return x.status.runOut && x.status.runOut <= to; });
      return { pet: p, meals: meals, careDue: careDue, doses: doses, short: short };
    });
  }

  // ---------- export ----------

  function icsText(s) { return String(s).replace(/[\\;,]/g, function (c) { return '\\' + c; }).replace(/\r?\n/g, '\\n'); }
  function icsFold(line) {
    var out = [], s = line;
    while (s.length > 74) { out.push(s.slice(0, 74)); s = ' ' + s.slice(74); }
    out.push(s);
    return out.join('\r\n');
  }
  // One repeating all-day event per care item, starting on its next date, with a reminder at 9 in the morning.
  function toICS(state, today, label, stamp) {
    var freq = { day: 'DAILY', week: 'WEEKLY', month: 'MONTHLY', year: 'YEARLY' };
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Petly//Pet care//EN', 'CALSCALE:GREGORIAN'];
    var dtstamp = new Date(stamp || Date.now()).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    state.care.forEach(function (c) {
      var p = petById(state, c.petId);
      if (!p || p.archived || !c.active) return;
      var next = careNext(c, today);
      if (next < today) next = today;
      var d = next.replace(/-/g, '');
      lines.push('BEGIN:VEVENT', 'UID:' + c.id + '@petly', 'DTSTAMP:' + dtstamp, 'DTSTART;VALUE=DATE:' + d,
        'DTEND;VALUE=DATE:' + addDays(next, 1).replace(/-/g, ''),
        'RRULE:FREQ=' + freq[c.every.unit] + ';INTERVAL=' + c.every.n,
        icsFold('SUMMARY:' + icsText(label(c, p))),
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT9H', icsFold('DESCRIPTION:' + icsText(label(c, p))), 'END:VALARM', 'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
  }
  function csvCell(v) { v = v === null || v === undefined ? '' : String(v); return /[",\n\r;]/.test(v) || /^[=+\-@]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  // Every log entry, newest first. `describe` turns an entry into words in the app's language.
  function toCSV(state, headers, describe) {
    var rows = [headers];
    history(state).forEach(function (e) {
      var p = petById(state, e.petId);
      rows.push([e.date, p ? p.name : '', e.type, describe(e), e.type === 'weight' ? e.value : '', e.cost || '', e.category || '', e.by || '', e.text || '']);
    });
    return rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  }

  return {
    VERSION: VERSION, SPECIES: SPECIES, UNITS: UNITS, CATEGORIES: CATEGORIES, COLORS: COLORS, TEMPLATES: TEMPLATES, KIND_CATEGORY: KIND_CATEGORY,
    parseNum: parseNum, isISO: isISO, todayISO: todayISO, addDays: addDays, addMonths: addMonths, addInterval: addInterval,
    daysBetween: daysBetween, intervalDays: intervalDays, minutes: minutes, round: round, uid: uid,
    emptyState: emptyState, loadState: loadState,
    petById: petById, activePets: activePets, addPet: addPet, removePet: removePet, age: age, humanYears: humanYears, lifeStage: lifeStage, nextBirthday: nextBirthday,
    carePlanFor: carePlanFor, addCare: addCare, careById: careById, careNext: careNext, careStatus: careStatus, dueState: dueState,
    markCareDone: markCareDone, snoozeCare: snoozeCare, setCareNext: setCareNext,
    addLog: addLog, deleteLog: deleteLog, history: history, toKg: toKg, fromKg: fromKg, weights: weights, weightTrend: weightTrend,
    addMeal: addMeal, mealsFor: mealsFor, fedOn: fedOn, feed: feed, unfeed: unfeed, mealsOn: mealsOn,
    addFood: addFood, foodById: foodById, foodDailyUse: foodDailyUse, foodStatus: foodStatus, refillFood: refillFood, setFoodLeft: setFoodLeft, foodUsers: foodUsers, removeFood: removeFood,
    addMed: addMed, medById: medById, doseCount: doseCount, doseTime: doseTime, medStatus: medStatus, giveDose: giveDose, undoDose: undoDose, dosesBetween: dosesBetween,
    agenda: agenda, dueCount: dueCount, costs: costs, costsByMonth: costsByMonth, costSummary: costSummary,
    sitterPlan: sitterPlan, toICS: toICS, toCSV: toCSV
  };
});
