'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const I = require('../i18n.js');
const C = require('../core.js');

const langs = Object.keys(I.LANGS);
const en = I.STRINGS.en;
const holes = (v) => (typeof v === 'object' ? Object.values(v).join(' ') : v).match(/\{\w+\}/g) || [];

test('every language has every string, with the same placeholders', () => {
  for (const lang of langs) {
    const table = I.STRINGS[lang];
    assert.deepEqual(Object.keys(table).sort(), Object.keys(en).sort(), lang);
    for (const key of Object.keys(en)) {
      assert.equal(typeof table[key], typeof en[key], `${lang}.${key}`);
      const want = new Set(holes(en[key]).filter((h) => h !== '{n}'));
      const got = new Set(holes(table[key]).filter((h) => h !== '{n}'));
      assert.deepEqual([...got].sort(), [...want].sort(), `${lang}.${key}`);
      if (typeof en[key] === 'object') assert.ok(table[key].other, `${lang}.${key} needs an "other" form`);
      const text = typeof table[key] === 'object' ? table[key].other : table[key];
      assert.ok(String(text).trim(), `${lang}.${key} is empty`);
    }
  }
});

test('Arabic plurals cover every form the language uses', () => {
  for (const [key, v] of Object.entries(I.STRINGS.ar)) {
    if (typeof v !== 'object') continue;
    for (const form of ['zero', 'one', 'two', 'few', 'many', 'other']) assert.ok(v[form], `ar.${key}.${form}`);
  }
});

test('plural forms follow each language', () => {
  assert.equal(I.t('en', 'petsN', { n: 1 }), '1 pet');
  assert.equal(I.t('en', 'every_week', { n: 2 }), 'every 2 weeks');
  assert.equal(I.t('en', 'every_month', { n: 1 }), 'every month');
  assert.equal(I.t('fr', 'yearsN', { n: 0 }), '0 an');
  assert.equal(I.t('fr', 'every_month', { n: 3 }), 'tous les 3 mois');
  assert.equal(I.t('fr', 'petsN', { n: 4 }), '4 animaux');
  assert.equal(I.t('ar', 'every_day', { n: 2 }), 'كل يومين');
  assert.equal(I.t('ar', 'inDays', { n: 5 }), 'بعد 5 أيام');
  assert.equal(I.t('ar', 'daysLate', { n: 11 }), 'متأخر 11 يومًا');
  assert.equal(I.t('ar', 'petsN', { n: 1 }), 'حيوان واحد');
  assert.equal(I.t('en', 'careDoneToast', { what: 'Bath', name: 'Rex', date: '5 Jan' }), 'Bath done for Rex. Next: 5 Jan');
});

test('missing keys fall back to English, then to the key itself', () => {
  assert.equal(I.t('xx', 'save'), 'Save');
  assert.equal(I.t('fr', 'no_such_key'), 'no_such_key');
  assert.equal(I.t('ar', 'petAdded', { name: 'مشمش' }), 'أُضيف مشمش');
});

test('language and example pets suit the person', () => {
  assert.equal(I.detect(['ar-DZ', 'fr']), 'ar');
  assert.equal(I.detect(['de-DE', 'fr-CA']), 'fr');
  assert.equal(I.detect(['de']), 'en');
  const keys = Object.keys(I.sample('en')).sort();
  for (const lang of langs) {
    const s = I.sample(lang);
    assert.deepEqual(Object.keys(s).sort(), keys, lang);
    assert.equal(s.household.length, 2, lang);
    for (const k of keys) assert.ok(String(s[k]).trim(), `${lang}.${k}`);
  }
  // A copy, so the page cannot change the table by accident.
  I.sample('en').household.push('x');
  assert.equal(I.sample('en').household.length, 2);
});

test('every kind of pet, care, log entry, category and problem has words in every language', () => {
  for (const lang of langs) {
    const s = I.STRINGS[lang];
    for (const k of C.SPECIES) assert.ok(s['species_' + k], `${lang}.species_${k}`);
    for (const k of Object.keys(C.KIND_CATEGORY)) assert.ok(s['kind_' + k], `${lang}.kind_${k}`);
    for (const k of C.CATEGORIES) assert.ok(s['cat_' + k], `${lang}.cat_${k}`);
    for (const k of C.UNITS) { assert.ok(s['every_' + k], `${lang}.every_${k}`); assert.ok(s['unitName_' + k], `${lang}.unitName_${k}`); }
  }
  // Every problem core.js can throw has a message.
  const src = fs.readFileSync(path.join(__dirname, '..', 'core.js'), 'utf8');
  const thrown = [...src.matchAll(/throw new Error\('(\w+)'\)/g)].map((m) => m[1]);
  assert.ok(thrown.length > 5);
  for (const e of thrown) assert.ok(en['err_' + e], 'err_' + e);
});

test('every string the page asks for exists, and none is left unused', () => {
  const root = path.join(__dirname, '..');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const used = new Set();
  for (const m of app.matchAll(/\bt\('([a-zA-Z0-9_]+)'(?!\s*\+)/g)) used.add(m[1]);
  for (const m of app.matchAll(/'([a-zA-Z0-9_]+)'/g)) if (m[1] in en) used.add(m[1]);
  for (const m of html.matchAll(/data-i18n(?:-title|-aria)?="(\w+)"/g)) used.add(m[1]);
  // Keys the page builds from a name.
  C.SPECIES.forEach((k) => used.add('species_' + k));
  Object.keys(C.KIND_CATEGORY).forEach((k) => used.add('kind_' + k));
  C.CATEGORIES.forEach((k) => used.add('cat_' + k));
  C.UNITS.forEach((k) => { used.add('every_' + k); used.add('unitName_' + k); });
  ['', 'f', 'm'].forEach((k) => used.add('sex_' + k));
  ['system', 'light', 'dark'].forEach((k) => used.add('theme_' + k));
  ['care', 'vet', 'weight', 'note', 'expense', 'symptom', 'dose', 'food'].forEach((k) => used.add('type_' + k));
  ['weight', 'vet', 'expense', 'note', 'symptom'].forEach((k) => used.add('logPh_' + k));
  ['kg', 'lb'].forEach((k) => used.add('unit_' + k));
  ['Care', 'Food', 'Meds', 'Weight', 'History'].forEach((k) => used.add('tab' + k));
  const thrown = [...fs.readFileSync(path.join(root, 'core.js'), 'utf8').matchAll(/throw new Error\('(\w+)'\)/g)].map((m) => m[1]);
  thrown.forEach((k) => used.add('err_' + k));
  ['young_cat', 'young_dog', 'young_other', 'adult', 'senior'].forEach((k) => used.add('stage_' + k));
  ['care', 'vet', 'weight', 'dose', 'note', 'symptom', 'costs'].forEach((k) => used.add('hist_' + k));
  for (let i = 1; i <= 4; i++) used.add('pitch' + i);
  assert.deepEqual([...used].filter((k) => !(k in en)), [], 'strings that do not exist');
  assert.deepEqual(Object.keys(en).filter((k) => !used.has(k)), [], 'strings nobody uses');
});
