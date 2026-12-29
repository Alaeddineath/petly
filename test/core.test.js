'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');

const TODAY = '2026-12-29';
const at = (iso, hhmm) => new Date(iso + 'T' + (hhmm || '12:00') + ':00').getTime();
function home() {
  const s = C.emptyState();
  const mimi = C.addPet(s, { name: 'Mimi', species: 'cat', birth: '2023-05-10' }, { id: 'mimi', now: 1 });
  const rex = C.addPet(s, { name: 'Rex', species: 'dog', birth: '2018-02-01' }, { id: 'rex', now: 2 });
  return { s, mimi, rex };
}

test('numbers are read the way people type them', () => {
  assert.equal(C.parseNum('4,2'), 4.2);
  assert.equal(C.parseNum('1 200'), 1200);
  assert.equal(C.parseNum('٢٫٥'), 2.5);
  assert.equal(C.parseNum('۱۲'), 12);
  assert.equal(C.parseNum(' 7 '), 7);
  assert.equal(C.parseNum('.5'), 0.5);
  assert.equal(C.parseNum(''), null);
  assert.equal(C.parseNum('abc'), null);
  assert.equal(C.parseNum('1.2.3'), null);
});

test('dates move by days, weeks, months and years, and month ends stay inside the month', () => {
  assert.equal(C.addDays('2026-12-29', 3), '2027-01-01');
  assert.equal(C.addInterval('2026-01-31', { n: 1, unit: 'month' }), '2026-02-28');
  assert.equal(C.addInterval('2028-01-31', { n: 1, unit: 'month' }), '2028-02-29');
  assert.equal(C.addInterval('2026-11-15', { n: 3, unit: 'month' }), '2027-02-15');
  assert.equal(C.addInterval('2024-02-29', { n: 1, unit: 'year' }), '2025-02-28');
  assert.equal(C.addInterval('2026-12-01', { n: 2, unit: 'week' }), '2026-12-15');
  assert.equal(C.daysBetween('2026-12-25', '2027-01-04'), 10);
  assert.equal(C.isISO('2026-02-30'), false);
  assert.equal(C.isISO('2026-02-28'), true);
  assert.equal(C.minutes('8:30'), 510);
  assert.equal(C.minutes('25'), null);
});

test('a new pet can start with a care plan that suits its kind', () => {
  const s = C.emptyState();
  const p = C.addPet(s, { name: '  Luna ', species: 'cat' }, { plan: true, lastDone: { vaccine: '2026-03-01' } });
  assert.equal(p.name, 'Luna');
  const kinds = s.care.map((c) => c.kind);
  assert.deepEqual(kinds, ['vaccine', 'rabies', 'deworm', 'flea', 'nails', 'brush', 'litter', 'checkup']);
  assert.equal(s.care[0].last, '2026-03-01');
  assert.equal(C.careNext(s.care[0], TODAY), '2027-03-01');
  assert.ok(C.carePlanFor('fish').some((c) => c.kind === 'water'));
  assert.ok(!C.carePlanFor('fish').some((c) => c.kind === 'vaccine'));
  assert.deepEqual(C.carePlanFor('unicorn'), C.carePlanFor('other'));
  assert.throws(() => C.addPet(s, { name: ' ' }));
  assert.equal(C.addPet(s, { name: 'Odd', species: 'dragon' }).species, 'other');
});

test('ages, human years, life stages and birthdays', () => {
  assert.deepEqual(C.age('2023-05-10', TODAY).years, 3);
  assert.equal(C.age('2023-05-10', TODAY).months, 7);
  assert.equal(C.age('2026-12-30', TODAY), null);
  assert.equal(C.humanYears('cat', C.age('2025-12-29', TODAY)), 15);
  assert.equal(C.humanYears('cat', C.age('2024-12-29', TODAY)), 24);
  assert.equal(C.humanYears('cat', C.age('2016-12-29', TODAY)), 56);
  assert.equal(C.humanYears('dog', C.age('2016-12-29', TODAY)), 64);
  assert.equal(C.humanYears('rabbit', C.age('2020-01-01', TODAY)), null);
  assert.equal(C.lifeStage('cat', C.age('2026-06-01', TODAY)), 'young');
  assert.equal(C.lifeStage('dog', C.age('2017-01-01', TODAY)), 'senior');
  assert.equal(C.lifeStage('cat', C.age('2017-01-01', TODAY)), 'adult');
  assert.deepEqual(C.nextBirthday('2023-05-10', TODAY), { date: '2027-05-10', days: 132, turns: 4 });
  assert.equal(C.nextBirthday('2020-12-29', TODAY).days, 0);
  assert.equal(C.nextBirthday('2024-02-29', '2027-01-01').date, '2027-02-28');
  assert.equal(C.nextBirthday('2024-02-29', '2027-03-01').date, '2028-02-29');
});

test('care status says what is overdue, due today, soon or later', () => {
  const { s } = home();
  const flea = C.addCare(s, { petId: 'mimi', kind: 'flea', every: { n: 1, unit: 'month' }, last: '2026-11-20' });
  const nails = C.addCare(s, { petId: 'mimi', kind: 'nails', every: { n: 3, unit: 'week' }, last: '2026-12-08' });
  const vax = C.addCare(s, { petId: 'mimi', kind: 'vaccine', every: { n: 1, unit: 'year' }, last: '2026-03-01' });
  const fresh = C.addCare(s, { petId: 'rex', kind: 'bath', every: { n: 6, unit: 'week' } });
  assert.deepEqual(C.careStatus(flea, TODAY), { next: '2026-12-20', days: -9, state: 'overdue', never: false });
  assert.equal(C.careStatus(nails, TODAY).state, 'today');
  assert.equal(C.careStatus(vax, TODAY).state, 'later');
  assert.equal(C.careStatus(fresh, TODAY).state, 'today');
  assert.equal(C.careStatus(fresh, TODAY).never, true);
  assert.equal(C.careStatus(nails, '2026-12-25').state, 'soon');
  assert.throws(() => C.addCare(s, { petId: 'nobody', kind: 'flea', every: { n: 1, unit: 'month' } }));
  assert.throws(() => C.addCare(s, { petId: 'mimi', kind: 'custom', name: '', every: { n: 1, unit: 'month' } }));
});

test('marking care done moves the plan on and logs it with the cost', () => {
  const { s } = home();
  const flea = C.addCare(s, { petId: 'mimi', kind: 'flea', every: { n: 1, unit: 'month' }, last: '2026-11-20' });
  C.snoozeCare(flea, 3, TODAY);
  assert.equal(C.careNext(flea, TODAY), '2027-01-01');
  const e = C.markCareDone(s, flea.id, { date: TODAY, cost: '1 200', by: 'Sara' }, 5);
  assert.equal(flea.last, TODAY);
  assert.equal(flea.next, null);
  assert.equal(C.careNext(flea, TODAY), '2027-01-29');
  assert.deepEqual([e.type, e.kind, e.cost, e.category, e.by], ['care', 'flea', 1200, 'meds', 'Sara']);
  // An older visit logged later does not pull the plan back.
  C.markCareDone(s, flea.id, { date: '2026-10-01' });
  assert.equal(flea.last, TODAY);
  assert.equal(C.history(s, 'mimi').length, 2);
  assert.equal(C.history(s, 'mimi')[0].date, TODAY);
});

test('weights are logged in kg and trends compare against a month back', () => {
  const { s } = home();
  C.addLog(s, { petId: 'mimi', type: 'weight', date: '2026-10-01', value: 4.0 });
  C.addLog(s, { petId: 'mimi', type: 'weight', date: '2026-11-20', value: 4.2 });
  C.addLog(s, { petId: 'mimi', type: 'weight', date: '2026-12-20', value: 4.4 });
  const t = C.weightTrend(C.weights(s, 'mimi'), 30);
  assert.deepEqual([t.latest, t.change, t.from, t.span, t.pct], [4.4, 0.2, '2026-11-20', 30, 4.8]);
  assert.equal(C.weightTrend(C.weights(s, 'mimi'), 60).from, '2026-10-01');
  assert.equal(C.weightTrend([], 30), null);
  assert.equal(C.weightTrend(C.weights(s, 'mimi').slice(0, 1), 30).change, null);
  assert.equal(C.round(C.fromKg(C.toKg(10, 'lb'), 'lb'), 6), 10);
  assert.equal(C.round(C.fromKg(1, 'lb'), 2), 2.2);
  assert.throws(() => C.addLog(s, { petId: 'mimi', type: 'weight', date: TODAY, value: 0 }));
  assert.throws(() => C.addLog(s, { petId: 'mimi', type: 'expense', date: TODAY, cost: '' }));
  assert.throws(() => C.addLog(s, { petId: 'mimi', type: 'note', date: '29/12/2026' }));
});

test('meals are ticked once a day, by whoever fed them, and late ones show', () => {
  const { s } = home();
  const am = C.addMeal(s, { petId: 'mimi', time: '8:00', amount: '30' });
  const pm = C.addMeal(s, { petId: 'mimi', time: '19:00', amount: 30 });
  C.addMeal(s, { petId: 'rex', time: '07:30', amount: 200 });
  assert.equal(am.time, '08:00');
  assert.deepEqual(C.mealsFor(s).map((m) => m.time), ['07:30', '08:00', '19:00']);
  assert.ok(C.feed(s, am.id, TODAY, 'Sara', 10));
  assert.equal(C.feed(s, am.id, TODAY, 'Adam'), null);
  const day = C.mealsOn(s, TODAY, C.minutes('10:00'));
  assert.deepEqual(day.map((x) => [x.meal.time, !!x.fed, x.late]), [['07:30', false, true], ['08:00', true, false], ['19:00', false, false]]);
  assert.equal(day[1].fed.by, 'Sara');
  assert.equal(C.mealsOn(s, TODAY, 600, ['rex']).length, 1);
  C.unfeed(s, am.id, TODAY);
  assert.equal(C.fedOn(s, am.id, TODAY), null);
  assert.equal(C.fedOn(s, pm.id, TODAY), null);
  assert.throws(() => C.addMeal(s, { petId: 'mimi', time: 'noon' }));
});

test('food stock counts down with the meals and says when to buy', () => {
  const { s } = home();
  const kibble = C.addFood(s, { name: 'Cat kibble', unit: 'g', packSize: 2000, price: 2400, left: 600 }, '2026-12-20');
  C.addMeal(s, { petId: 'mimi', time: '08:00', amount: 30, foodId: kibble.id });
  C.addMeal(s, { petId: 'mimi', time: '19:00', amount: 30, foodId: kibble.id });
  assert.equal(C.foodDailyUse(s, kibble), 60);
  // 600 g on Dec 20, 9 days at 60 g leaves 60 g: one day left, buy today.
  let st = C.foodStatus(s, kibble, TODAY);
  assert.deepEqual([st.left, st.daysLeft, st.runOut, st.buyBy, st.state], [60, 1, '2026-12-30', TODAY, 'low']);
  assert.equal(C.foodStatus(s, kibble, '2027-01-05').state, 'out');
  assert.equal(C.foodStatus(s, kibble, '2026-12-21').state, 'ok');
  const r = C.refillFood(s, kibble.id, 1, TODAY, 'mimi', 9);
  assert.equal(kibble.left, 2060);
  assert.equal(kibble.leftOn, TODAY);
  assert.deepEqual([r.entry.cost, r.entry.category, r.entry.type], [2400, 'food', 'food']);
  st = C.foodStatus(s, kibble, TODAY);
  assert.deepEqual([st.daysLeft, st.runOut, st.buyBy], [34, '2027-02-01', '2027-01-29']);
  C.setFoodLeft(s, kibble.id, 120, TODAY);
  assert.equal(C.foodStatus(s, kibble, TODAY).daysLeft, 2);
  kibble.dailyUse = 40;
  assert.equal(C.foodStatus(s, kibble, TODAY).daysLeft, 3);
  assert.deepEqual(C.foodUsers(s, kibble.id).map((p) => p.name), ['Mimi']);
  const treats = C.addFood(s, { name: 'Treats', unit: 'piece', packSize: 50 }, TODAY);
  assert.equal(C.foodStatus(s, treats, TODAY).state, 'unknown');
  C.removeFood(s, kibble.id);
  assert.ok(s.meals.every((m) => m.foodId === null));
});

test('a medicine course lists its doses, marks them given or skipped and says when it ends', () => {
  const { s } = home();
  const start = at('2026-12-27', '08:00');
  const m = C.addMed(s, { petId: 'rex', name: 'Antibiotic', dose: '1 tablet', everyHours: 12, days: 5, start });
  assert.equal(C.doseCount(m), 10);
  let st = C.medStatus(m, at('2026-12-27', '08:10'));
  assert.deepEqual([st.next, st.given, st.late, st.due], [0, 0, false, true]);
  C.giveDose(m, at('2026-12-27', '08:10'), 'Adam');
  C.giveDose(m, at('2026-12-27', '20:05'));
  st = C.medStatus(m, at('2026-12-28', '10:00'));
  assert.deepEqual([st.next, st.given, st.late], [2, 2, true]);
  C.giveDose(m, at('2026-12-28', '10:00'), null, true);
  st = C.medStatus(m, at('2026-12-28', '10:00'));
  assert.deepEqual([st.next, st.given, st.skipped, st.late], [3, 2, 1, false]);
  assert.equal(st.endsAt, at('2026-12-31', '20:00'));
  C.undoDose(m, 2);
  assert.equal(C.medStatus(m, at('2026-12-28', '10:00')).next, 2);
  assert.equal(C.dosesBetween(m, at('2026-12-30', '00:00'), at('2026-12-31', '00:00')).length, 2);
  for (let i = 0; i < 20; i++) C.giveDose(m, at('2027-01-02'));
  assert.equal(C.medStatus(m, at('2027-01-02')).done, true);
  assert.equal(C.giveDose(m, at('2027-01-02')), null);
  assert.throws(() => C.addMed(s, { petId: 'rex', name: 'X', everyHours: 0, days: 3, start }));
  assert.throws(() => C.addMed(s, { petId: 'rex', name: '', everyHours: 8, days: 3, start }));
});

test('the agenda brings care, doses and food together, for all pets or a few', () => {
  const { s } = home();
  C.addCare(s, { petId: 'mimi', kind: 'flea', every: { n: 1, unit: 'month' }, last: '2026-11-20' });
  C.addCare(s, { petId: 'rex', kind: 'nails', every: { n: 4, unit: 'week' }, last: '2026-12-05' });
  C.addCare(s, { petId: 'rex', kind: 'checkup', every: { n: 1, unit: 'year' }, last: '2026-06-01' });
  const off = C.addCare(s, { petId: 'rex', kind: 'bath', every: { n: 6, unit: 'week' } });
  off.active = false;
  C.addMed(s, { petId: 'rex', name: 'Drops', everyHours: 24, days: 3, start: at(TODAY, '18:00') });
  const f = C.addFood(s, { name: 'Kibble', packSize: 1000, left: 100 }, TODAY);
  C.addMeal(s, { petId: 'mimi', time: '08:00', amount: 50, foodId: f.id });
  const g = C.agenda(s, TODAY, at(TODAY, '09:00'));
  assert.deepEqual(g.overdue.map((x) => x.type + ':' + (x.item.kind || x.item.name)), ['care:flea']);
  assert.deepEqual(g.today.map((x) => x.type).sort(), ['dose', 'food']);
  assert.deepEqual(g.soon.map((x) => x.item.kind), ['nails']);
  assert.deepEqual(g.later.map((x) => x.item.kind), ['checkup']);
  assert.equal(C.dueCount(s, TODAY, at(TODAY, '09:00')), 3);
  const rexOnly = C.agenda(s, TODAY, at(TODAY, '09:00'), ['rex']);
  assert.equal(rexOnly.overdue.length + rexOnly.today.length, 1);
  C.petById(s, 'mimi').archived = true;
  assert.equal(C.agenda(s, TODAY, at(TODAY, '09:00')).overdue.length, 0);
});

test('costs add up by month, category and pet', () => {
  const { s } = home();
  C.addLog(s, { petId: 'mimi', type: 'expense', date: '2026-12-02', cost: 2400, category: 'food' });
  C.addLog(s, { petId: 'mimi', type: 'vet', date: '2026-11-15', cost: '3 000', category: 'vet' });
  C.addLog(s, { petId: 'rex', type: 'expense', date: '2026-12-10', cost: 1500, category: 'grooming' });
  C.addLog(s, { petId: 'rex', type: 'expense', date: '2025-12-10', cost: 999, category: 'toys' });
  C.addLog(s, { petId: 'rex', type: 'note', date: '2026-12-11', text: 'Happy' });
  const sum = C.costSummary(s, TODAY);
  assert.equal(sum.year, 6900);
  assert.equal(sum.thisMonth, 3900);
  assert.deepEqual(sum.byCategory, { food: 2400, vet: 3000, grooming: 1500 });
  assert.deepEqual(sum.byPet, { mimi: 5400, rex: 1500 });
  assert.equal(sum.months.length, 12);
  assert.equal(sum.months[0].month, '2026-01');
  assert.equal(sum.perMonth, 575);
  assert.equal(C.costSummary(s, TODAY, 'rex').year, 1500);
  assert.equal(C.history(s, null, 'costs').length, 4);
  assert.equal(C.history(s, null, 'costs')[3].category, 'other');
  const empty = C.costSummary(C.emptyState(), TODAY);
  assert.deepEqual([empty.year, empty.perMonth], [0, 0]);
});

test('the sitter sheet lists meals, doses, care due and food that will run out', () => {
  const { s } = home();
  C.addCare(s, { petId: 'mimi', kind: 'litter', every: { n: 1, unit: 'week' }, last: '2026-12-27' });
  C.addCare(s, { petId: 'mimi', kind: 'vaccine', every: { n: 1, unit: 'year' }, last: '2026-03-01' });
  const f = C.addFood(s, { name: 'Kibble', packSize: 1000, left: 200 }, TODAY);
  C.addMeal(s, { petId: 'mimi', time: '19:00', amount: 30, foodId: f.id });
  C.addMeal(s, { petId: 'mimi', time: '08:00', amount: 30, foodId: f.id });
  C.addMed(s, { petId: 'mimi', name: 'Drops', everyHours: 24, days: 10, start: at('2026-12-25', '09:00') });
  const [plan] = C.sitterPlan(s, ['mimi', 'ghost'], '2027-01-02', '2027-01-05', at(TODAY));
  assert.equal(plan.pet.name, 'Mimi');
  assert.deepEqual(plan.meals.map((m) => m.time), ['08:00', '19:00']);
  assert.deepEqual(plan.careDue.map((c) => [c.item.kind, c.date]), [['litter', '2027-01-03']]);
  assert.equal(plan.doses.length, 2);
  assert.equal(plan.short.length, 1);
  assert.equal(C.sitterPlan(s, ['ghost'], TODAY, TODAY).length, 0);
});

test('calendar export repeats each care item and escapes text', () => {
  const { s } = home();
  C.addCare(s, { petId: 'mimi', kind: 'custom', name: 'Brush, then treat; done', every: { n: 2, unit: 'week' }, last: '2026-12-01' });
  C.addCare(s, { petId: 'rex', kind: 'rabies', every: { n: 1, unit: 'year' }, last: '2026-12-20' });
  const ics = C.toICS(s, TODAY, (c, p) => p.name + ': ' + (c.name || c.kind), 0);
  assert.match(ics, /DTSTART;VALUE=DATE:20261229/);
  assert.match(ics, /RRULE:FREQ=WEEKLY;INTERVAL=2/);
  assert.match(ics, /DTSTART;VALUE=DATE:20271220/);
  assert.match(ics, /RRULE:FREQ=YEARLY;INTERVAL=1/);
  assert.match(ics, /SUMMARY:Mimi: Brush\\, then treat\\; done/);
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 2);
  assert.ok(ics.split('\r\n').every((l) => l.length <= 75));
});

test('CSV export is safe to open in a spreadsheet', () => {
  const { s } = home();
  C.addLog(s, { petId: 'mimi', type: 'note', date: TODAY, text: '=SUM(A1), "quoted"' });
  C.addLog(s, { petId: 'rex', type: 'weight', date: '2026-12-01', value: 21.5 });
  const csv = C.toCSV(s, ['date', 'pet', 'type', 'what', 'weight', 'cost', 'category', 'by', 'note'], (e) => e.type);
  const lines = csv.trim().split('\r\n');
  assert.equal(lines.length, 3);
  assert.equal(lines[1], '2026-12-29,Mimi,note,note,,,,,"=SUM(A1), ""quoted"""');
  assert.equal(lines[2], '2026-12-01,Rex,weight,weight,21.5,,,,');
});

test('saved data loads safely, even when parts are broken or old', () => {
  const { s } = home();
  C.addCare(s, { petId: 'mimi', kind: 'flea', every: { n: 1, unit: 'month' } });
  const m = C.addMeal(s, { petId: 'mimi', time: '08:00', amount: 30 });
  C.feed(s, m.id, TODAY);
  const round = C.loadState(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(round, s);
  const messy = C.loadState({
    pets: [{ id: 'a', name: 'Ok', species: 'cat', photo: 'javascript:alert(1)', birth: '2026-13-01' }, { id: 'b', name: '' }, null, { name: 'no id' }],
    care: [{ id: 'c1', petId: 'a', kind: 'weird', every: { n: 2, unit: 'week' } }, { id: 'c2', petId: 'gone', kind: 'flea', every: { n: 1, unit: 'month' } }, { id: 'c3', petId: 'a', every: { n: 0, unit: 'day' } }],
    feedings: [{ mealId: 'nope', date: TODAY }],
    meds: [{ id: 'd', petId: 'a', name: 'X', everyHours: 8, days: 2, start: 5 }],
    settings: { currency: 'euro', weightUnit: 'lb', household: ['Sara', '', 3], leadDays: 99 }
  });
  assert.equal(messy.pets.length, 1);
  assert.equal(messy.pets[0].photo, null);
  assert.equal(messy.pets[0].birth, null);
  assert.deepEqual(messy.care.map((c) => [c.id, c.kind]), [['c1', 'custom']]);
  assert.equal(messy.feedings.length, 0);
  assert.deepEqual(messy.meds[0].given, []);
  assert.deepEqual([messy.settings.currency, messy.settings.weightUnit, messy.settings.household, messy.settings.leadDays], ['DZD', 'lb', ['Sara'], 3]);
  assert.deepEqual(C.loadState('nonsense'), C.emptyState());
});

test('removing a pet removes its care, meals, feedings, doses and log', () => {
  const { s } = home();
  C.addCare(s, { petId: 'mimi', kind: 'flea', every: { n: 1, unit: 'month' } });
  const m = C.addMeal(s, { petId: 'mimi', time: '08:00' });
  C.feed(s, m.id, TODAY);
  C.addLog(s, { petId: 'mimi', type: 'note', date: TODAY, text: 'x' });
  C.addMed(s, { petId: 'mimi', name: 'X', everyHours: 8, days: 2, start: 1 });
  C.addLog(s, { petId: 'rex', type: 'note', date: TODAY, text: 'stays' });
  C.removePet(s, 'mimi');
  assert.deepEqual([s.pets.length, s.care.length, s.meals.length, s.feedings.length, s.meds.length, s.log.length], [1, 0, 0, 0, 0, 1]);
});
