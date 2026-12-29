/* Petly app: draws the screens and handles taps, keys and saving. All rules live in core.js. */
(function () {
  'use strict';
  var C = window.PetlyCore, I = window.PetlyI18n;
  var DATA_KEY = 'petly.data', PREFS_KEY = 'petly.prefs';
  var state, prefs, lang;
  var undoStack = [], toastTimer, lastFocus;
  var ui = { pet: null, petTab: 'care', histType: '', costPet: '', sitter: null, showLater: false, banner: null };

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function t(k, v) { return I.t(lang, k, v); }
  function today() { return C.todayISO(); }
  function now() { return Date.now(); }
  function nowMinutes() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function locale() { return I.LANGS[lang].locale; }

  /* ---------- Saving ---------- */

  function loadAll() {
    try { prefs = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {}; } catch (e) { prefs = {}; }
    lang = I.LANGS[prefs.lang] ? prefs.lang : I.detect(navigator.languages || [navigator.language || 'en']);
    try { state = C.loadState(JSON.parse(localStorage.getItem(DATA_KEY) || 'null')); } catch (e) { state = C.emptyState(); }
  }
  function save() {
    try { localStorage.setItem(DATA_KEY, JSON.stringify(state)); return true; } catch (e) { toast(t('saveFailed')); return false; }
  }
  function savePrefs() { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) {} }

  // Every change goes through here: keep a copy for undo, apply, save, redraw and say what happened.
  function change(msg, fn) {
    var before = JSON.stringify(state);
    try { fn(); } catch (e) { state = C.loadState(JSON.parse(before)); toast(t('err_' + e.message) !== 'err_' + e.message ? t('err_' + e.message) : t('somethingWrong')); return false; }
    undoStack.push(before);
    if (undoStack.length > 30) undoStack.shift();
    save();
    render();
    if (msg) toast(msg, true);
    return true;
  }
  function undo() {
    if (!undoStack.length) return;
    state = C.loadState(JSON.parse(undoStack.pop()));
    save();
    render();
    toast(t('undone'));
  }

  /* ---------- Formatting ---------- */

  function dateObj(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function fmtDate(iso, long) {
    if (!iso) return '';
    var d = dateObj(iso), o = { day: 'numeric', month: long ? 'long' : 'short' };
    if (iso.slice(0, 4) !== today().slice(0, 4)) o.year = 'numeric';
    if (long) o.weekday = 'long';
    return d.toLocaleDateString(locale(), o);
  }
  function fmtTime(ms) { return new Date(ms).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }); }
  function fmtHHMM(hhmm) { var m = C.minutes(hhmm); var d = new Date(2000, 0, 1, Math.floor(m / 60), m % 60); return fmtTime(d.getTime()); }
  function fmtDateTime(ms) { return fmtDate(C.todayISO(new Date(ms))) + ', ' + fmtTime(ms); }
  function fmtMonth(ym) { var p = ym.split('-'); return new Date(+p[0], +p[1] - 1, 1).toLocaleDateString(locale(), { month: 'short' }); }
  function num(n, dp) { return Number(n).toLocaleString(locale(), { maximumFractionDigits: dp === undefined ? 1 : dp }); }
  function money(n) {
    try { return Number(n).toLocaleString(locale(), { style: 'currency', currency: state.settings.currency, maximumFractionDigits: n % 1 ? 2 : 0 }); }
    catch (e) { return num(n, 2) + ' ' + state.settings.currency; }
  }
  function weight(kg) { var u = state.settings.weightUnit; return num(C.fromKg(kg, u), kg < 1 ? 2 : 1) + ' ' + t('unit_' + u); }
  function amountText(meal) {
    var f = meal.foodId && C.foodById(state, meal.foodId);
    var parts = [];
    if (meal.amount) parts.push(f && f.unit === 'piece' ? t('piecesN', { n: meal.amount }) : num(meal.amount) + ' ' + t('unit_g'));
    if (f) parts.push(f.name);
    if (meal.text) parts.push(meal.text);
    return parts.join(' · ');
  }
  function stockText(f, v) { return f.unit === 'piece' ? t('piecesN', { n: Math.round(v) }) : v >= 1000 ? num(v / 1000, 2) + ' ' + t('unit_kgFood') : num(v, 0) + ' ' + t('unit_g'); }
  function whenText(days) {
    if (days < 0) return t('daysLate', { n: -days });
    if (days === 0) return t('dueToday');
    if (days === 1) return t('tomorrow');
    return t('inDays', { n: days });
  }
  function everyText(every) { return t('every_' + every.unit, { n: every.n }); }
  function careName(c) { return c.kind === 'custom' ? c.name : (c.name || t('kind_' + c.kind)); }
  function logName(e) {
    if (e.type === 'care') return e.kind === 'custom' || e.name ? e.name || t('kind_custom') : t('kind_' + e.kind);
    if (e.type === 'dose' || e.type === 'food') return e.name || t('type_' + e.type);
    return t('type_' + e.type);
  }
  function ageText(a) {
    if (!a) return '';
    if (a.years === 0 && a.months === 0) return t('weeksN', { n: Math.floor(a.days / 7) });
    if (a.years === 0) return t('monthsN', { n: a.months });
    if (a.years < 3 && a.months) return t('yearsMonths', { y: t('yearsN', { n: a.years }), m: t('monthsN', { n: a.months }) });
    return t('yearsN', { n: a.years });
  }
  function petName(id) { var p = C.petById(state, id); return p ? p.name : ''; }

  /* ---------- Icons ---------- */

  var P = {
    cat: '<path d="M5 9l1-5 4 3h4l4-3 1 5c1 2 1 4 0 6-1 3-4 5-7 5s-6-2-7-5c-1-2-1-4 0-6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9.5" cy="12.5" r="1.1" fill="currentColor"/><circle cx="14.5" cy="12.5" r="1.1" fill="currentColor"/><path d="M11 15.5h2l-1 1z" fill="currentColor"/>',
    dog: '<path d="M7 6c2-2 8-2 10 0l3 2-1 5-2-1v3c0 3-2 5-5 5s-5-2-5-5v-3l-2 1-1-5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="10" cy="12" r="1.1" fill="currentColor"/><circle cx="14" cy="12" r="1.1" fill="currentColor"/><ellipse cx="12" cy="15.6" rx="1.6" ry="1.1" fill="currentColor"/>',
    rabbit: '<path d="M9.5 10C8 7 8 3 9.5 2.5S12 6 11.5 9.5M14.5 10c1.5-3 1.5-7 0-7.5S12 6 12.5 9.5" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="15" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="10" cy="14" r="1" fill="currentColor"/><circle cx="14" cy="14" r="1" fill="currentColor"/>',
    bird: '<path d="M4 13c2 0 3-1 4-3 1-3 3-5 6-5 2 0 3 1 4 2l3 1-3 1c0 5-3 9-9 9H5l2-2c-2-1-3-2-3-3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="14.5" cy="8" r="1" fill="currentColor"/>',
    small: '<ellipse cx="12" cy="14" rx="8" ry="6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="7" cy="8" r="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="17" cy="8" r="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="9.5" cy="13" r="1" fill="currentColor"/><circle cx="14.5" cy="13" r="1" fill="currentColor"/>',
    fish: '<path d="M3 12c3-5 9-6 13-2l5-3v10l-5-3c-4 4-10 3-13-2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="8" cy="11" r="1" fill="currentColor"/>',
    turtle: '<path d="M5 15c0-4 3-8 7-8s7 4 7 8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M19 13h2.5M3 15h18M7 15l-1 3M17 15l1 3M9 11l3-2 3 2-3 3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
    other: '<circle cx="7" cy="10" r="2" fill="currentColor"/><circle cx="10.5" cy="6.5" r="2" fill="currentColor"/><circle cx="14.5" cy="6.5" r="2" fill="currentColor"/><circle cx="18" cy="10" r="2" fill="currentColor"/><path d="M12.5 11c3 0 5 4 5 6s-2 3-5 2.2c-3 .8-5-.2-5-2.2s2-6 5-6z" fill="currentColor"/>',
    syringe: '<path d="M14 4l6 6M17 7l-9 9-3 1 1-3 9-9M11 10l3 3M4 20l2-2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    pill: '<rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-35 12 12)" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 9.5l4 5" stroke="currentColor" stroke-width="1.8"/>',
    drop: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    scissors: '<circle cx="6.5" cy="17" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.5" cy="17" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 15.3L17 4M15.5 15.3L7 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    comb: '<path d="M3 9h18v3H3zM5 12v6M8 12v6M11 12v6M14 12v6M17 12v6M20 12v4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    bath: '<path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM6 12V6a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="15" cy="7" r="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="18" cy="9" r="1" fill="currentColor"/>',
    tooth: '<path d="M7 3c2 0 3 1 5 1s3-1 5-1c3 0 4 3 3 6-1 2-1 4-2 8-.5 2-2 3-3 1l-1-4c-.3-1-1.7-1-2 0l-1 4c-1 2-2.5 1-3-1-1-4-1-6-2-8-1-3 0-6 3-6z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    steth: '<path d="M6 3v6a4 4 0 0 0 8 0V3M10 13v2a5 5 0 0 0 10 0v-2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="20" cy="11" r="2" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    box: '<path d="M3 10h18l-2 9H5zM7 10l2-5M17 10l-2-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>',
    home: '<path d="M4 11l8-7 8 7v9H4zM9 20v-6h6v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    sparkle: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 3v4M17 5h4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>',
    wave: '<path d="M3 8c3-3 6 3 9 0s6 3 9 0M3 13c3-3 6 3 9 0s6 3 9 0M3 18c3-3 6 3 9 0s6 3 9 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 15h9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>',
    funnel: '<path d="M3 4h18l-7 8v7l-4 2v-9z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    bulb: '<path d="M9 17h6M10 21h4M12 3a6 6 0 0 0-4 10.5c1 1 1 2 1 3.5h6c0-1.5 0-2.5 1-3.5A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    bowl: '<path d="M3 11h18a9 7 0 0 1-18 0zM8 20h8M9 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    bag: '<path d="M6 7h12l1 14H5zM9 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    scale: '<rect x="3" y="4" width="18" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 9a5 5 0 0 1 8 0l-3 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    note: '<path d="M5 3h10l4 4v14H5zM15 3v4h4M8 12h8M8 16h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>',
    coin: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5 1-2.5 2s1 1.6 2.5 2 2.5 1 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6.5V8M12 16v1.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    alert: '<path d="M12 3l10 18H2zM12 10v4M12 17.5v.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    clock: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    cake: '<path d="M4 20h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2zM4 15c2 1.5 4 1.5 5.3 0 1.4 1.5 4 1.5 5.4 0 1.3 1.5 3.3 1.5 5.3 0M12 11V8M12 5.5c-.8-.8-.8-1.7 0-2.5.8.8.8 1.7 0 2.5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>',
    more: '<circle cx="6" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="18" cy="12" r="1.7" fill="currentColor"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>',
    plus: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'
  };
  var KIND_ICON = { vaccine: 'syringe', rabies: 'syringe', deworm: 'pill', flea: 'drop', nails: 'scissors', brush: 'comb', bath: 'bath', teeth: 'tooth',
    checkup: 'steth', litter: 'box', cage: 'home', deepclean: 'sparkle', water: 'wave', watertest: 'flask', filter: 'funnel', lamp: 'bulb', custom: 'star' };
  var TYPE_ICON = { care: 'check', vet: 'steth', weight: 'scale', note: 'note', expense: 'coin', symptom: 'alert', dose: 'pill', food: 'bag' };
  function icon(name, cls) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[name] || P.star) + '</svg>'; }
  function avatar(p, size) {
    var c = C.COLORS[p.color % C.COLORS.length];
    var inner = p.photo ? '<img src="' + esc(p.photo) + '" alt="">' : icon(p.species);
    return '<span class="avatar' + (size ? ' ' + size : '') + '" style="--c:' + c + '">' + inner + '</span>';
  }

  /* ---------- Routing ---------- */

  function route() {
    var h = (location.hash || '#/').slice(2).split('/');
    if (h[0] === 'pet' && h[1]) return { name: 'pet', id: decodeURIComponent(h[1]), tab: h[2] || 'care' };
    if (['pets', 'costs', 'sitter'].indexOf(h[0]) >= 0) return { name: h[0] };
    return { name: 'today' };
  }

  function render() {
    var r = route();
    $$('.tabs a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-route') === (r.name === 'pet' ? 'pets' : r.name)); a.toggleAttribute('aria-current', a.classList.contains('on')); });
    var html;
    if (r.name === 'pet') {
      var p = C.petById(state, r.id);
      html = p ? renderPet(p, r.tab) : '<div class="empty">' + esc(t('petGone')) + ' <a href="#/pets">' + esc(t('tabPets')) + '</a></div>';
    } else if (r.name === 'pets') html = renderPets();
    else if (r.name === 'costs') html = renderCosts();
    else if (r.name === 'sitter') html = renderSitter();
    else html = renderToday();
    $('#view').innerHTML = html;
    var fab = $('#fab');
    var hasPets = C.activePets(state).length > 0;
    fab.hidden = !hasPets || r.name === 'sitter';
    var fabPets = r.name === 'pets';
    fab.setAttribute('data-act', fabPets ? 'add-pet' : 'log');
    $('#fab-label').textContent = t(fabPets ? 'addPet' : 'logSomething');
    var due = C.dueCount(state, today(), now());
    var badge = $('#due-badge');
    badge.hidden = !due;
    badge.textContent = due > 99 ? '99+' : String(due);
    document.title = (due ? '(' + due + ') ' : '') + t('pageTitle');
    if (r.name === 'pet') drawAfterPet();
  }

  /* ---------- Today ---------- */

  function filterPets() {
    var all = C.activePets(state);
    var ids = (prefs.filter || []).filter(function (id) { return C.petById(state, id) && !C.petById(state, id).archived; });
    return ids.length && ids.length < all.length ? ids : null;
  }
  function petChips(selected, act) {
    var pets = C.activePets(state);
    if (pets.length < 2) return '';
    return '<div class="chip-row" role="group" aria-label="' + esc(t('showPets')) + '"><button class="chip' + (!selected ? ' on' : '') + '" data-act="' + act + '" data-id="" aria-pressed="' + !selected + '">' + esc(t('allPets')) + '</button>' +
      pets.map(function (p) {
        var on = selected && selected.indexOf(p.id) >= 0;
        return '<button class="chip pet-chip' + (on ? ' on' : '') + '" data-act="' + act + '" data-id="' + esc(p.id) + '" aria-pressed="' + !!on + '">' + avatar(p, 'xs') + esc(p.name) + '</button>';
      }).join('') + '</div>';
  }

  function greeting() {
    var h = new Date().getHours();
    return t(h < 5 ? 'helloNight' : h < 12 ? 'helloMorning' : h < 18 ? 'helloAfternoon' : 'helloEvening');
  }

  function renderWelcome() {
    return '<section class="welcome"><div class="welcome-art">' + welcomeArt() + '</div><h1>' + esc(t('welcomeTitle')) + '</h1><p class="lead">' + esc(t('welcomeHint')) + '</p>' +
      '<ul class="pitch"><li>' + esc(t('pitch1')) + '</li><li>' + esc(t('pitch2')) + '</li><li>' + esc(t('pitch3')) + '</li><li>' + esc(t('pitch4')) + '</li></ul>' +
      '<div class="row center"><button class="btn primary big" data-act="add-pet">' + icon('plus') + esc(t('addFirstPet')) + '</button><button class="btn big" data-act="sample">' + esc(t('trySample')) + '</button></div>' +
      '<p class="muted small">' + esc(t('privacyNote')) + '</p></section>';
  }
  function welcomeArt() {
    return '<svg viewBox="0 0 320 170" role="img" aria-label="' + esc(t('welcomeTitle')) + '"><rect x="10" y="20" width="300" height="140" rx="26" fill="var(--accent-soft)"/>' +
      '<g transform="translate(50 52) scale(3.2)" color="var(--accent)">' + P.cat + '</g><g transform="translate(190 52) scale(3.2)" color="var(--teal)">' + P.dog + '</g>' +
      '<g transform="translate(140 18) scale(1.8)" color="var(--rose)">' + P.heart + '</g>' +
      '<rect x="128" y="118" width="64" height="26" rx="13" fill="var(--card)"/><path d="M146 131l6 6 12-12" fill="none" stroke="var(--good)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function renderToday() {
    var pets = C.activePets(state);
    if (!pets.length) return renderWelcome();
    var sel = filterPets(), td = today(), nw = now();
    var g = C.agenda(state, td, nw, sel);
    var meals = C.mealsOn(state, td, nowMinutes(), sel);
    var open = g.overdue.length + g.today.length + meals.filter(function (m) { return !m.fed; }).length;
    var html = '<div class="page-head"><div><h1>' + esc(greeting()) + '</h1><p class="muted">' + esc(fmtDate(td, true)) + ' · ' +
      esc(open ? t('openToday', { n: open }) : t('allDoneToday')) + '</p></div></div>';
    html += petChips(sel, 'filter');
    html += birthdays(sel);
    if (meals.length) {
      var fedN = meals.filter(function (m) { return m.fed; }).length;
      html += '<section class="panel"><div class="section-row"><h2 class="section-title">' + icon('bowl') + esc(t('mealsToday')) + '</h2><span class="pill' + (fedN === meals.length ? ' good' : '') + '">' + esc(t('fedOf', { a: fedN, b: meals.length })) + '</span></div><ul class="list">' +
        meals.map(mealRow).join('') + '</ul></section>';
    }
    var block = function (key, list, cls) {
      if (!list.length) return '';
      return '<section class="group ' + cls + '"><h2 class="section-title">' + esc(t(key)) + ' <span class="count">' + list.length + '</span></h2><ul class="list cards">' + list.map(agendaRow).join('') + '</ul></section>';
    };
    var any = g.overdue.length || g.today.length || g.soon.length;
    html += block('groupOverdue', g.overdue, 'bad') + block('groupToday', g.today, 'today') + block('groupSoon', g.soon, 'soon');
    if (!any) html += '<div class="empty">' + icon('check', 'big-check') + '<p>' + esc(t('nothingDue')) + '</p></div>';
    if (g.later.length) {
      var shown = ui.showLater ? g.later : g.later.slice(0, 4);
      html += '<section class="group later"><h2 class="section-title">' + esc(t('groupLater')) + ' <span class="count">' + g.later.length + '</span></h2><ul class="list cards">' + shown.map(agendaRow).join('') + '</ul>' +
        (g.later.length > shown.length ? '<button class="link" data-act="show-later">' + esc(t('showAllN', { n: g.later.length })) + '</button>' : '') + '</section>';
    }
    if (!meals.length) html += '<p class="muted small center">' + esc(t('noMealsHint')) + '</p>';
    return html;
  }

  function birthdays(sel) {
    var td = today();
    var out = C.activePets(state).filter(function (p) { return !sel || sel.indexOf(p.id) >= 0; }).map(function (p) {
      var b = C.nextBirthday(p.birth, td);
      return b && b.days <= 14 && !p.birthGuess ? { p: p, b: b } : null;
    }).filter(Boolean);
    return out.map(function (x) {
      return '<div class="notice">' + icon('cake') + '<span>' + esc(x.b.days === 0 ? t('birthdayToday', { name: x.p.name, n: x.b.turns }) : t('birthdaySoon', { name: x.p.name, n: x.b.turns, date: fmtDate(x.b.date) })) + '</span></div>';
    }).join('');
  }

  function mealRow(m) {
    var p = C.petById(state, m.meal.petId);
    var who = m.fed ? t('fedAt', { time: fmtTime(m.fed.at) }) + (m.fed.by ? ' · ' + m.fed.by : '') : (m.late ? t('lateMeal') : '');
    return '<li class="meal' + (m.fed ? ' done' : '') + (m.late ? ' late' : '') + '">' + avatar(p, 'sm') +
      '<div class="grow"><strong>' + esc(fmtHHMM(m.meal.time)) + ' · ' + esc(p.name) + '</strong><small>' + esc(amountText(m.meal) || t('meal')) + (who ? ' · ' + esc(who) : '') + '</small></div>' +
      '<button class="tick' + (m.fed ? ' on' : '') + '" data-act="' + (m.fed ? 'unfeed' : 'feed') + '" data-id="' + esc(m.meal.id) + '" aria-pressed="' + !!m.fed + '" aria-label="' + esc(t(m.fed ? 'markNotFed' : 'markFed') + ': ' + p.name + ' ' + fmtHHMM(m.meal.time)) + '">' + icon('check') + '</button></li>';
  }

  function agendaRow(x) {
    var p = C.petById(state, x.petId);
    var title, sub, actions, ic;
    if (x.type === 'care') {
      ic = KIND_ICON[x.item.kind];
      title = careName(x.item);
      sub = x.never ? t('neverLogged') : whenText(x.days) + ' · ' + fmtDate(x.date);
      actions = '<button class="btn sm primary" data-act="care-done" data-id="' + esc(x.item.id) + '">' + esc(t('done')) + '</button>' +
        '<button class="icon-btn sm" data-act="care-more" data-id="' + esc(x.item.id) + '" aria-label="' + esc(t('moreFor', { what: title })) + '" title="' + esc(t('more')) + '">' + icon('more') + '</button>';
    } else if (x.type === 'dose') {
      ic = 'pill';
      title = x.item.name + (x.item.dose ? ' · ' + x.item.dose : '');
      sub = (x.status.late ? t('doseLate') + ' · ' : '') + fmtDateTime(x.at) + ' · ' + t('doseOf', { a: x.status.next + 1, b: x.status.total });
      actions = '<button class="btn sm primary" data-act="dose-give" data-id="' + esc(x.item.id) + '">' + esc(t('given')) + '</button>' +
        '<button class="btn sm" data-act="dose-skip" data-id="' + esc(x.item.id) + '">' + esc(t('skipDose')) + '</button>';
    } else {
      ic = 'bag';
      var st = x.status;
      title = t('buyFood', { food: x.item.name });
      sub = st.state === 'out' ? t('foodOut') : t('foodLeftDays', { n: st.daysLeft }) + ' · ' + t('runsOut', { date: fmtDate(st.runOut) });
      actions = '<button class="btn sm primary" data-act="food-refill" data-id="' + esc(x.item.id) + '">' + esc(t('bought')) + '</button>';
    }
    var names = x.pets ? x.pets.map(petName).join(', ') : p.name;
    return '<li class="task ' + x.type + '">' + avatar(p, 'sm') + '<span class="kind-ic">' + icon(ic) + '</span>' +
      '<div class="grow"><strong>' + esc(title) + '</strong><small>' + esc(names) + ' · ' + esc(sub) + '</small></div><div class="task-actions">' + actions + '</div></li>';
  }

  /* ---------- Pets ---------- */

  function renderPets() {
    var td = today();
    var pets = C.activePets(state), gone = state.pets.filter(function (p) { return p.archived; });
    var html = '<div class="page-head"><div><h1>' + esc(t('yourPets')) + '</h1><p class="muted">' + esc(t('petsN', { n: pets.length })) + '</p></div>' +
      '<button class="btn primary" data-act="add-pet">' + icon('plus') + esc(t('addPet')) + '</button></div>';
    if (!pets.length) html += '<div class="empty">' + esc(t('noPets')) + '</div>';
    html += '<ul class="pet-grid">' + pets.map(function (p) {
      var a = C.age(p.birth, td), hy = C.humanYears(p.species, a), stage = C.lifeStage(p.species, a);
      var g = C.agenda(state, td, now(), [p.id]);
      var next = g.overdue[0] || g.today[0] || g.soon[0] || g.later[0];
      var w = C.weightTrend(C.weights(state, p.id), 30);
      var nextText = next ? (next.type === 'care' ? careName(next.item) : next.type === 'dose' ? next.item.name : t('buyFood', { food: next.item.name })) + ' · ' + (next.never ? t('neverLogged') : whenText(next.days)) : t('nothingPlanned');
      return '<li><a class="pet-card" href="#/pet/' + encodeURIComponent(p.id) + '" style="--c:' + C.COLORS[p.color] + '">' + avatar(p, 'lg') +
        '<div class="grow"><strong>' + esc(p.name) + '</strong><small>' + esc(t('species_' + p.species)) + (p.breed ? ' · ' + esc(p.breed) : '') + '</small>' +
        (a ? '<small>' + esc((p.birthGuess ? '≈ ' : '') + ageText(a)) + (hy ? ' · ' + esc(t('humanYears', { n: hy })) : '') + '</small>' : '') +
        '<div class="row tight">' + (stage ? '<span class="pill">' + esc(t(stage === 'young' ? 'stage_young_' + (p.species === 'dog' || p.species === 'cat' ? p.species : 'other') : 'stage_' + stage)) + '</span>' : '') +
        (w ? '<span class="pill">' + icon('scale') + esc(weight(w.latest)) + '</span>' : '') + '</div>' +
        '<small class="next ' + (next ? next.days < 0 ? 'bad' : next.days === 0 ? 'today' : '' : '') + '">' + esc(nextText) + '</small></div></a></li>';
    }).join('') + '</ul>';
    if (gone.length) {
      html += '<details class="panel"><summary>' + esc(t('archivedN', { n: gone.length })) + '</summary><ul class="list">' + gone.map(function (p) {
        return '<li>' + avatar(p, 'sm') + '<div class="grow"><strong>' + esc(p.name) + '</strong><small>' + esc(t('species_' + p.species)) + '</small></div>' +
          '<button class="btn sm" data-act="unarchive" data-id="' + esc(p.id) + '">' + esc(t('bringBack')) + '</button><a class="btn sm" href="#/pet/' + encodeURIComponent(p.id) + '/history">' + esc(t('tabHistory')) + '</a></li>';
      }).join('') + '</ul></details>';
    }
    return html;
  }

  var PET_TABS = ['care', 'food', 'meds', 'weight', 'history'];
  function renderPet(p, tab) {
    if (PET_TABS.indexOf(tab) < 0) tab = 'care';
    var td = today(), a = C.age(p.birth, td), hy = C.humanYears(p.species, a), b = C.nextBirthday(p.birth, td);
    var facts = [t('species_' + p.species) + (p.breed ? ' · ' + p.breed : '')];
    if (p.sex) facts.push(t('sex_' + p.sex) + (p.neutered ? ' · ' + t(p.sex === 'f' ? 'spayed' : 'neutered') : ''));
    if (a) facts.push((p.birthGuess ? '≈ ' : '') + ageText(a) + (hy ? ' (' + t('humanYears', { n: hy }) + ')' : ''));
    if (b && !p.birthGuess) facts.push(b.days === 0 ? t('birthdayTodayShort') : t('birthdayIn', { date: fmtDate(b.date), n: b.turns }));
    if (p.chip) facts.push(t('chipShort', { chip: p.chip }));
    var html = '<a class="back" href="#/pets">' + esc(t('tabPets')) + '</a>' +
      '<div class="pet-head panel" style="--c:' + C.COLORS[p.color] + '">' + avatar(p, 'xl') + '<div class="grow"><h1>' + esc(p.name) + (p.archived ? ' <span class="pill">' + esc(t('archived')) + '</span>' : '') + '</h1>' +
      '<ul class="facts">' + facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' + (p.notes ? '<p class="muted small notes">' + esc(p.notes) + '</p>' : '') + '</div>' +
      '<div class="head-tools"><button class="icon-btn" data-act="edit-pet" data-id="' + esc(p.id) + '" aria-label="' + esc(t('editPet')) + '" title="' + esc(t('editPet')) + '">' + icon('edit') + '</button></div></div>';
    html += '<nav class="subtabs" aria-label="' + esc(p.name) + '">' + PET_TABS.map(function (k) {
      return '<a href="#/pet/' + encodeURIComponent(p.id) + '/' + k + '"' + (k === tab ? ' class="on" aria-current="page"' : '') + '>' + esc(t('tab' + k[0].toUpperCase() + k.slice(1))) + '</a>';
    }).join('') + '</nav>';
    html += ({ care: petCare, food: petFood, meds: petMeds, weight: petWeight, history: petHistory })[tab](p);
    return html;
  }

  function petCare(p) {
    var td = today();
    var items = state.care.filter(function (c) { return c.petId === p.id; }).map(function (c) { return { c: c, st: C.careStatus(c, td) }; })
      .sort(function (a, b) { return (a.c.active ? 0 : 1) - (b.c.active ? 0 : 1) || (a.st.next < b.st.next ? -1 : a.st.next > b.st.next ? 1 : 0); });
    var never = items.filter(function (x) { return x.st.never && x.c.active; }).length;
    var have = {};
    items.forEach(function (x) { have[x.c.kind] = true; });
    var missing = C.carePlanFor(p.species).filter(function (x) { return !have[x.kind]; });
    var html = '<section class="panel"><div class="section-row"><h2 class="section-title">' + esc(t('carePlan')) + '</h2><div class="row"><button class="btn sm" data-act="add-care" data-id="' + esc(p.id) + '">' + icon('plus') + esc(t('addCare')) + '</button>' +
      (missing.length ? '<button class="btn sm" data-act="add-suggested" data-id="' + esc(p.id) + '">' + esc(t('addSuggestedN', { n: missing.length })) + '</button>' : '') + '</div></div>';
    if (never) html += '<p class="notice soft">' + esc(t('setLastHint', { n: never })) + '</p>';
    if (!items.length) html += '<div class="empty small">' + esc(t('noCare')) + '</div>';
    html += '<ul class="list">' + items.map(function (x) {
      var c = x.c, st = x.st;
      var state_ = !c.active ? 'off' : st.state;
      return '<li class="care-row ' + state_ + '"><span class="kind-ic">' + icon(KIND_ICON[c.kind]) + '</span><div class="grow"><strong>' + esc(careName(c)) + '</strong><small>' + esc(everyText(c.every)) +
        (c.last ? ' · ' + esc(t('lastDone', { date: fmtDate(c.last) })) : '') + '</small></div>' +
        '<span class="pill ' + state_ + '">' + esc(!c.active ? t('paused') : st.never ? t('neverLogged') : whenText(st.days)) + '</span>' +
        '<div class="task-actions">' + (c.active ? '<button class="btn sm primary" data-act="care-done" data-id="' + esc(c.id) + '">' + esc(t('done')) + '</button>' : '') +
        '<button class="icon-btn sm" data-act="edit-care" data-id="' + esc(c.id) + '" aria-label="' + esc(t('editWhat', { what: careName(c) })) + '" title="' + esc(t('edit')) + '">' + icon('edit') + '</button></div></li>';
    }).join('') + '</ul><p class="muted small">' + esc(t('vetFirst')) + '</p></section>';
    return html;
  }

  function petFood(p) {
    var td = today();
    var meals = C.mealsFor(state, p.id);
    var html = '<section class="panel"><div class="section-row"><h2 class="section-title">' + esc(t('mealPlan')) + '</h2><button class="btn sm" data-act="add-meal" data-id="' + esc(p.id) + '">' + icon('plus') + esc(t('addMeal')) + '</button></div>';
    if (!meals.length) html += '<div class="empty small">' + esc(t('noMeals')) + '</div>';
    html += '<ul class="list">' + meals.map(function (m) {
      var fed = C.fedOn(state, m.id, td);
      return '<li><span class="time">' + esc(fmtHHMM(m.time)) + '</span><div class="grow"><strong>' + esc(amountText(m) || t('meal')) + '</strong>' + (fed ? '<small>' + esc(t('fedAt', { time: fmtTime(fed.at) }) + (fed.by ? ' · ' + fed.by : '')) + '</small>' : '') + '</div>' +
        '<button class="tick' + (fed ? ' on' : '') + '" data-act="' + (fed ? 'unfeed' : 'feed') + '" data-id="' + esc(m.id) + '" aria-pressed="' + !!fed + '" aria-label="' + esc(t(fed ? 'markNotFed' : 'markFed') + ': ' + fmtHHMM(m.time)) + '">' + icon('check') + '</button>' +
        '<button class="icon-btn sm" data-act="edit-meal" data-id="' + esc(m.id) + '" aria-label="' + esc(t('editWhat', { what: fmtHHMM(m.time) })) + '">' + icon('edit') + '</button></li>';
    }).join('') + '</ul></section>';
    var used = {};
    meals.forEach(function (m) { if (m.foodId) used[m.foodId] = true; });
    var foods = state.foods.filter(function (f) { return used[f.id]; });
    var others = state.foods.filter(function (f) { return !used[f.id]; });
    html += '<section class="panel"><div class="section-row"><h2 class="section-title">' + esc(t('foodStock')) + '</h2><button class="btn sm" data-act="add-food" data-id="' + esc(p.id) + '">' + icon('plus') + esc(t('addFood')) + '</button></div>';
    if (!foods.length) html += '<div class="empty small">' + esc(t('noFoodLinked')) + '</div>';
    html += '<ul class="food-list">' + foods.map(function (f) { return foodCard(f, p.id); }).join('') + '</ul>';
    if (others.length) html += '<p class="muted small">' + esc(t('otherFoods')) + ' ' + others.map(function (f) { return '<button class="link" data-act="edit-food" data-id="' + esc(f.id) + '">' + esc(f.name) + '</button>'; }).join(' ') + '</p>';
    return html + '</section>';
  }
  function foodCard(f, petId) {
    var st = C.foodStatus(state, f, today());
    var users = C.foodUsers(state, f.id);
    var pct = f.packSize > 0 ? Math.min(100, Math.round(100 * st.left / f.packSize)) : st.left > 0 ? 100 : 0;
    var line = st.state === 'unknown' ? t('foodNoUse') : st.state === 'out' ? t('foodOut') : t('foodLeftDays', { n: st.daysLeft }) + ' · ' + t('runsOut', { date: fmtDate(st.runOut) });
    return '<li class="food ' + st.state + '"><div class="row between"><strong>' + esc(f.name) + '</strong><span class="pill ' + (st.state === 'ok' ? 'good' : st.state === 'unknown' ? '' : 'bad') + '">' + esc(stockText(f, st.left)) + '</span></div>' +
      '<span class="bar ' + (st.state === 'low' || st.state === 'out' ? 'danger' : '') + '"><i style="width:' + pct + '%"></i></span>' +
      '<small>' + esc(line) + (st.use ? ' · ' + esc(t('perDay', { amount: stockText(f, st.use) })) : '') + (users.length > 1 ? ' · ' + esc(t('sharedBy', { names: users.map(function (u) { return u.name; }).join(', ') })) : '') + '</small>' +
      (st.state === 'low' || st.state === 'out' ? '<small class="bad">' + esc(t('buyBy', { date: fmtDate(st.buyBy) })) + '</small>' : '') +
      '<div class="row"><button class="btn sm primary" data-act="food-refill" data-id="' + esc(f.id) + '" data-pet="' + esc(petId || '') + '">' + esc(t('boughtPack')) + '</button>' +
      '<button class="btn sm" data-act="food-count" data-id="' + esc(f.id) + '">' + esc(t('countLeft')) + '</button>' +
      '<button class="icon-btn sm" data-act="edit-food" data-id="' + esc(f.id) + '" aria-label="' + esc(t('editWhat', { what: f.name })) + '">' + icon('edit') + '</button></div></li>';
  }

  function petMeds(p) {
    var nw = now();
    var meds = state.meds.filter(function (m) { return m.petId === p.id; }).map(function (m) { return { m: m, st: C.medStatus(m, nw) }; });
    var running = meds.filter(function (x) { return !x.st.done; }), done = meds.filter(function (x) { return x.st.done; });
    var html = '<section class="panel"><div class="section-row"><h2 class="section-title">' + esc(t('medsRunning')) + '</h2><button class="btn sm" data-act="add-med" data-id="' + esc(p.id) + '">' + icon('plus') + esc(t('addMed')) + '</button></div>';
    if (!running.length) html += '<div class="empty small">' + esc(t('noMeds')) + '</div>';
    html += running.map(function (x) { return medCard(x.m, x.st); }).join('');
    html += '<p class="muted small">' + esc(t('medsVet')) + '</p></section>';
    if (done.length) html += '<details class="panel"><summary>' + esc(t('medsFinishedN', { n: done.length })) + '</summary>' + done.map(function (x) { return medCard(x.m, x.st); }).join('') + '</details>';
    return html;
  }
  function medCard(m, st) {
    var pct = Math.round(100 * (st.given + st.skipped) / st.total);
    var doses = '';
    for (var i = 0; i < st.total; i++) {
      var r = null;
      for (var k = 0; k < m.given.length; k++) if (m.given[k].i === i) r = m.given[k];
      var cls = r ? r.skip ? 'skip' : 'given' : i === st.next ? 'next' : '';
      var label = fmtDateTime(C.doseTime(m, i)) + ': ' + (r ? (r.skip ? t('skipped') : t('givenAt', { time: fmtTime(r.at) }) + (r.by ? ' · ' + r.by : '')) : i === st.next ? t('nextDose') : t('notYet'));
      doses += '<li class="' + cls + '">' + (r ? '<button class="dose-dot" data-act="dose-undo" data-id="' + esc(m.id) + '" data-n="' + i + '" title="' + esc(label + ' · ' + t('tapToUndo')) + '" aria-label="' + esc(label + ' · ' + t('tapToUndo')) + '"></button>' : '<span class="dose-dot" title="' + esc(label) + '" role="img" aria-label="' + esc(label) + '"></span>') + '</li>';
    }
    return '<div class="med' + (st.done ? ' done' : '') + (st.late ? ' late' : '') + '"><div class="row between"><div><strong>' + esc(m.name) + '</strong>' + (m.dose ? ' <span class="muted">' + esc(m.dose) + '</span>' : '') +
      '<small class="block">' + esc(t('everyHours', { n: m.everyHours })) + ' · ' + esc(t('forDays', { n: m.days })) + ' · ' + esc(t('dosesGiven', { a: st.given, b: st.total })) + '</small></div>' +
      '<button class="icon-btn sm" data-act="edit-med" data-id="' + esc(m.id) + '" aria-label="' + esc(t('editWhat', { what: m.name })) + '">' + icon('edit') + '</button></div>' +
      '<span class="bar"><i style="width:' + pct + '%"></i></span><ul class="doses" aria-label="' + esc(t('doseList')) + '">' + doses + '</ul>' +
      (st.done ? '<small>' + esc(t('courseDone', { date: fmtDate(C.todayISO(new Date(st.endsAt))) })) + '</small>' :
        '<div class="row between"><small class="' + (st.late ? 'bad' : '') + '">' + esc((st.late ? t('doseLate') + ' · ' : '') + t('nextDoseAt', { when: fmtDateTime(st.at) })) + '</small>' +
        '<div class="row"><button class="btn sm primary" data-act="dose-give" data-id="' + esc(m.id) + '">' + esc(t('given')) + '</button><button class="btn sm" data-act="dose-skip" data-id="' + esc(m.id) + '">' + esc(t('skipDose')) + '</button></div></div>') +
      (m.text ? '<p class="muted small">' + esc(m.text) + '</p>' : '') + '</div>';
  }

  function petWeight(p) {
    var u = state.settings.weightUnit;
    var series = C.weights(state, p.id), tr = C.weightTrend(series, 30);
    var html = '<section class="panel"><div class="section-row"><h2 class="section-title">' + esc(t('weightTitle')) + '</h2></div>' +
      '<form class="row weigh" id="weigh-form" data-pet="' + esc(p.id) + '"><label class="grow">' + esc(t('newWeight', { unit: t('unit_' + u) })) + '<input id="weigh-val" inputmode="decimal" autocomplete="off" required></label>' +
      '<label>' + esc(t('date')) + '<input type="date" id="weigh-date" value="' + today() + '" max="' + today() + '"></label><button class="btn primary" type="submit">' + esc(t('add')) + '</button></form>';
    if (tr) {
      html += '<div class="tiles"><div class="tile"><b>' + esc(weight(tr.latest)) + '</b><span>' + esc(t('latestOn', { date: fmtDate(tr.date) })) + '</span></div>';
      if (tr.change !== null) {
        var sign = tr.change > 0 ? '+' : tr.change < 0 ? '−' : '';
        html += '<div class="tile"><b class="' + (Math.abs(tr.pct) >= 10 ? 'bad' : '') + '">' + sign + esc(weight(Math.abs(tr.change))) + '</b><span>' + esc(t('changeSince', { date: fmtDate(tr.from), pct: (tr.pct > 0 ? '+' : '') + num(tr.pct) })) + '</span></div>';
      }
      html += '<div class="tile"><b>' + series.length + '</b><span>' + esc(t('weighingsN', { n: series.length })) + '</span></div></div>';
      if (tr.change !== null && Math.abs(tr.pct) >= 10 && tr.span <= 90) html += '<p class="notice">' + icon('alert') + esc(t('bigChange')) + '</p>';
    }
    if (series.length >= 2) html += '<div class="chart-box">' + weightChart(series) + '</div>';
    else if (!series.length) html += '<div class="empty small">' + esc(t('noWeights')) + '</div>';
    html += '<ul class="list">' + series.slice().reverse().map(function (e) {
      return '<li><span class="time">' + esc(fmtDate(e.date)) + '</span><div class="grow"><strong>' + esc(weight(e.value)) + '</strong>' + (e.text ? '<small>' + esc(e.text) + '</small>' : '') + '</div>' +
        '<button class="icon-btn sm" data-act="del-log" data-id="' + esc(e.id) + '" aria-label="' + esc(t('deleteWhat', { what: fmtDate(e.date) })) + '">' + icon('trash') + '</button></li>';
    }).join('') + '</ul></section>';
    return html;
  }
  function weightChart(series) {
    var u = state.settings.weightUnit;
    var W = 640, H = 220, L = 46, R = 14, T = 14, B = 30;
    var xs = series.map(function (e) { return C.daysBetween(series[0].date, e.date); });
    var ys = series.map(function (e) { return C.fromKg(e.value, u); });
    var span = Math.max(1, xs[xs.length - 1]);
    var lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys);
    var pad = Math.max((hi - lo) * 0.15, hi * 0.03, 0.1);
    lo = Math.max(0, lo - pad); hi += pad;
    var X = function (d) { return L + (W - L - R) * d / span; };
    var Y = function (v) { return T + (H - T - B) * (1 - (v - lo) / (hi - lo)); };
    var grid = '';
    for (var i = 0; i <= 3; i++) {
      var v = lo + (hi - lo) * i / 3;
      grid += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '"/><text class="axis" x="' + (L - 6) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end">' + num(v, v < 10 ? 1 : 0) + '</text>';
    }
    var pts = xs.map(function (x, k) { return X(x).toFixed(1) + ',' + Y(ys[k]).toFixed(1); });
    var labels = '<text class="axis" x="' + L + '" y="' + (H - 8) + '">' + esc(fmtDate(series[0].date)) + '</text><text class="axis" x="' + (W - R) + '" y="' + (H - 8) + '" text-anchor="end">' + esc(fmtDate(series[series.length - 1].date)) + '</text>';
    var dots = xs.map(function (x, k) { return '<circle cx="' + X(x).toFixed(1) + '" cy="' + Y(ys[k]).toFixed(1) + '" r="4"><title>' + esc(fmtDate(series[k].date) + ': ' + weight(series[k].value)) + '</title></circle>'; }).join('');
    return '<svg class="chart line" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('weightChart')) + '" dir="ltr">' + grid + '<polyline points="' + pts.join(' ') + '"/>' + dots + labels + '</svg>';
  }

  var HIST_TYPES = ['', 'care', 'vet', 'weight', 'dose', 'note', 'symptom', 'costs'];
  function petHistory(p) {
    var type = HIST_TYPES.indexOf(ui.histType) >= 0 ? ui.histType : '';
    var list = C.history(state, p.id, type || null);
    var html = '<section class="panel"><div class="section-row"><h2 class="section-title">' + esc(t('tabHistory')) + '</h2><div class="row">' +
      ['vet', 'note', 'symptom', 'expense'].map(function (k) { return '<button class="btn sm" data-act="log-type" data-id="' + k + '" data-pet="' + esc(p.id) + '">' + icon(TYPE_ICON[k]) + esc(t('type_' + k)) + '</button>'; }).join('') + '</div></div>' +
      '<div class="chip-row">' + HIST_TYPES.map(function (k) {
        return '<button class="chip' + (k === type ? ' on' : '') + '" data-act="hist-type" data-id="' + k + '" aria-pressed="' + (k === type) + '">' + esc(t(k ? 'hist_' + k : 'hist_all')) + '</button>';
      }).join('') + '</div>';
    if (!list.length) html += '<div class="empty small">' + esc(t('noHistory')) + '</div>';
    html += '<ul class="timeline">' + list.slice(0, 200).map(logRow).join('') + '</ul>';
    if (list.length > 200) html += '<p class="muted small">' + esc(t('olderInCsv')) + '</p>';
    return html + '</section>';
  }
  function logRow(e, showPet) {
    var bits = [];
    if (e.type === 'weight') bits.push(weight(e.value));
    if (e.cost) bits.push(money(e.cost) + ' · ' + t('cat_' + e.category));
    if (e.by) bits.push(t('byName', { name: e.by }));
    return '<li class="log ' + e.type + '"><span class="kind-ic">' + icon(e.type === 'care' ? KIND_ICON[e.kind] || 'check' : TYPE_ICON[e.type]) + '</span><div class="grow"><strong>' + esc(logName(e)) + (showPet === true ? ' · ' + esc(petName(e.petId)) : '') + '</strong>' +
      '<small>' + esc(fmtDate(e.date)) + (bits.length ? ' · ' + esc(bits.join(' · ')) : '') + '</small>' + (e.text ? '<p>' + esc(e.text) + '</p>' : '') + '</div>' +
      '<button class="icon-btn sm" data-act="del-log" data-id="' + esc(e.id) + '" aria-label="' + esc(t('deleteWhat', { what: logName(e) + ' ' + fmtDate(e.date) })) + '">' + icon('trash') + '</button></li>';
  }

  function drawAfterPet() {
    var f = $('#weigh-form');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = C.parseNum($('#weigh-val').value);
      if (!(v > 0)) { $('#weigh-val').setAttribute('aria-invalid', 'true'); toast(t('err_weight')); return; }
      var kg = C.toKg(v, state.settings.weightUnit), id = f.getAttribute('data-pet');
      change(t('weightSaved', { name: petName(id), w: weight(kg) }), function () { C.addLog(state, { petId: id, type: 'weight', date: $('#weigh-date').value || today(), value: kg }); });
    });
  }

  /* ---------- Costs ---------- */

  function renderCosts() {
    var td = today();
    var pets = state.pets;
    var petId = ui.costPet && C.petById(state, ui.costPet) ? ui.costPet : '';
    var sum = C.costSummary(state, td, petId || null);
    var html = '<div class="page-head"><div><h1>' + esc(t('costsTitle')) + '</h1><p class="muted">' + esc(t('costsHint')) + '</p></div>' +
      '<button class="btn primary" data-act="log-type" data-id="expense">' + icon('plus') + esc(t('addExpense')) + '</button></div>';
    if (pets.length > 1) html += '<div class="chip-row"><button class="chip' + (!petId ? ' on' : '') + '" data-act="cost-pet" data-id="" aria-pressed="' + !petId + '">' + esc(t('allPets')) + '</button>' + pets.map(function (p) {
      return '<button class="chip pet-chip' + (petId === p.id ? ' on' : '') + '" data-act="cost-pet" data-id="' + esc(p.id) + '" aria-pressed="' + (petId === p.id) + '">' + avatar(p, 'xs') + esc(p.name) + '</button>';
    }).join('') + '</div>';
    html += '<div class="tiles"><div class="tile"><b>' + esc(money(sum.thisMonth)) + '</b><span>' + esc(t('thisMonth')) + '</span></div><div class="tile"><b>' + esc(money(sum.year)) + '</b><span>' + esc(t('thisYear', { y: td.slice(0, 4) })) + '</span></div>' +
      '<div class="tile"><b>' + esc(money(sum.perMonth)) + '</b><span>' + esc(t('perMonthAvg')) + '</span></div></div>';
    var list = C.history(state, petId || null, 'costs');
    if (!list.length) return html + '<div class="empty">' + esc(t('noCosts')) + '</div>';
    html += '<section class="panel"><h2 class="section-title">' + esc(t('last12')) + '</h2>' + barChart(sum.months) + '</section>';
    var cats = Object.keys(sum.byCategory).sort(function (a, b) { return sum.byCategory[b] - sum.byCategory[a]; });
    if (cats.length) {
      var max = sum.byCategory[cats[0]];
      html += '<div class="grid2"><section class="panel"><h2 class="section-title">' + esc(t('byCategory', { y: td.slice(0, 4) })) + '</h2><ul class="hbars">' + cats.map(function (k) {
        return '<li><span>' + esc(t('cat_' + k)) + '</span><span class="bar"><i style="width:' + Math.round(100 * sum.byCategory[k] / max) + '%"></i></span><b>' + esc(money(sum.byCategory[k])) + '</b></li>';
      }).join('') + '</ul></section>';
      var ps = Object.keys(sum.byPet);
      if (!petId && ps.length > 1) {
        var pmax = Math.max.apply(null, ps.map(function (k) { return sum.byPet[k]; }));
        html += '<section class="panel"><h2 class="section-title">' + esc(t('byPet', { y: td.slice(0, 4) })) + '</h2><ul class="hbars">' + ps.sort(function (a, b) { return sum.byPet[b] - sum.byPet[a]; }).map(function (k) {
          var p = C.petById(state, k);
          return '<li><span>' + esc(p ? p.name : '') + '</span><span class="bar" style="--c:' + (p ? C.COLORS[p.color] : '') + '"><i style="width:' + Math.round(100 * sum.byPet[k] / pmax) + '%"></i></span><b>' + esc(money(sum.byPet[k])) + '</b></li>';
        }).join('') + '</ul></section>';
      }
      html += '</div>';
    }
    html += '<section class="panel"><div class="section-row"><h2 class="section-title">' + esc(t('recentCosts')) + '</h2><button class="btn sm" data-act="export-csv">' + esc(t('exportCsv')) + '</button></div><ul class="timeline">' + list.slice(0, 30).map(function (e) { return logRow(e, true); }).join('') + '</ul></section>';
    return html;
  }
  function barChart(months) {
    var W = 640, H = 200, L = 8, R = 8, T = 18, B = 28;
    var max = Math.max.apply(null, months.map(function (m) { return m.total; })) || 1;
    var bw = (W - L - R) / months.length;
    var bars = months.map(function (m, i) {
      var h = (H - T - B) * m.total / max, x = L + i * bw + 4, y = H - B - h;
      return '<g><rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (bw - 8).toFixed(1) + '" height="' + Math.max(h, m.total ? 2 : 0).toFixed(1) + '" rx="4"' + (i === months.length - 1 ? ' class="now"' : '') + '><title>' + esc(fmtMonth(m.month) + ' ' + m.month.slice(0, 4) + ': ' + money(m.total)) + '</title></rect>' +
        '<text class="axis" x="' + (x + (bw - 8) / 2).toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle">' + esc(fmtMonth(m.month)) + '</text></g>';
    }).join('');
    return '<svg class="chart bars" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('last12')) + '" dir="ltr">' + bars + '</svg>';
  }

  /* ---------- Sitter sheet ---------- */

  function sitterDefaults() {
    var s = ui.sitter;
    if (!s) {
      s = ui.sitter = { from: C.addDays(today(), 1), to: C.addDays(today(), 3), pets: C.activePets(state).map(function (p) { return p.id; }), extra: prefs.sitterNote || '' };
    }
    s.pets = s.pets.filter(function (id) { return C.petById(state, id); });
    return s;
  }
  function renderSitter() {
    var pets = C.activePets(state);
    if (!pets.length) return '<div class="page-head"><div><h1>' + esc(t('sitterTitle')) + '</h1></div></div><div class="empty">' + esc(t('noPets')) + '</div>';
    var s = sitterDefaults();
    var html = '<div class="page-head"><div><h1>' + esc(t('sitterTitle')) + '</h1><p class="muted">' + esc(t('sitterHint')) + '</p></div></div>' +
      '<section class="panel no-print"><div class="grid2"><label>' + esc(t('awayFrom')) + '<input type="date" id="sit-from" value="' + s.from + '"></label><label>' + esc(t('awayTo')) + '<input type="date" id="sit-to" value="' + s.to + '" min="' + s.from + '"></label></div>' +
      '<div class="chip-row">' + pets.map(function (p) {
        var on = s.pets.indexOf(p.id) >= 0;
        return '<button class="chip pet-chip' + (on ? ' on' : '') + '" data-act="sit-pet" data-id="' + esc(p.id) + '" aria-pressed="' + on + '">' + avatar(p, 'xs') + esc(p.name) + '</button>';
      }).join('') + '</div><label class="block-label">' + esc(t('sitterExtra')) + '<textarea id="sit-extra" rows="3" placeholder="' + esc(t('sitterExtraPh')) + '">' + esc(s.extra) + '</textarea></label>' +
      '<div class="row"><button class="btn primary" data-act="sit-share">' + esc(t('share')) + '</button><button class="btn" data-act="sit-copy">' + esc(t('copy')) + '</button><button class="btn" data-act="print">' + esc(t('print')) + '</button></div></section>';
    html += '<article class="panel sheet" id="sheet">' + sitterHTML() + '</article>';
    return html;
  }
  function sitterData() {
    var s = sitterDefaults();
    var from = s.from <= s.to ? s.from : s.to, to = s.from <= s.to ? s.to : s.from;
    return { from: from, to: to, plan: C.sitterPlan(state, s.pets, from, to, now()), extra: s.extra };
  }
  // The sheet as lines: [kind, text], so the same content can be drawn on screen or shared as text.
  function sitterLines() {
    var d = sitterData(), out = [];
    out.push(['h1', t('sheetTitle', { from: fmtDate(d.from), to: fmtDate(d.to) })]);
    if (!d.plan.length) out.push(['p', t('pickPets')]);
    d.plan.forEach(function (x) {
      var p = x.pet, a = C.age(p.birth, today());
      out.push(['h2', p.name + ' · ' + t('species_' + p.species) + (a ? ' · ' + ageText(a) : '')]);
      if (x.meals.length) {
        out.push(['h3', t('sheetMeals')]);
        x.meals.forEach(function (m) { out.push(['li', fmtHHMM(m.time) + ': ' + (amountText(m) || t('meal'))]); });
      }
      if (x.doses.length) {
        out.push(['h3', t('sheetMeds')]);
        x.doses.forEach(function (dd) { out.push(['li', fmtDateTime(dd.at) + ': ' + dd.med.name + (dd.med.dose ? ', ' + dd.med.dose : '') + (dd.med.text ? ' (' + dd.med.text + ')' : '')]); });
      }
      if (x.careDue.length) {
        out.push(['h3', t('sheetCare')]);
        x.careDue.forEach(function (c) { out.push(['li', (c.date < d.from ? t('alreadyDue') : fmtDate(c.date)) + ': ' + careName(c.item)]); });
      }
      x.short.forEach(function (f) { out.push(['warn', t('sheetFoodShort', { food: f.food.name, date: fmtDate(f.status.runOut) })]); });
      if (p.notes) out.push(['p', t('sheetNotes') + ': ' + p.notes]);
      if (p.chip) out.push(['p', t('chipShort', { chip: p.chip })]);
    });
    var v = state.settings.vet;
    if (v.name || v.phone || v.address) {
      out.push(['h2', t('sheetVet')]);
      [v.name, v.phone, v.address].forEach(function (x) { if (x) out.push(['p', x]); });
    }
    if (d.extra.trim()) { out.push(['h2', t('sheetExtra')]); out.push(['p', d.extra.trim()]); }
    return out;
  }
  function sitterHTML() {
    var html = '', inList = false;
    sitterLines().forEach(function (l) {
      if (l[0] !== 'li' && inList) { html += '</ul>'; inList = false; }
      if (l[0] === 'li') { if (!inList) { html += '<ul>'; inList = true; } html += '<li>' + esc(l[1]) + '</li>'; }
      else if (l[0] === 'warn') html += '<p class="notice">' + icon('alert') + esc(l[1]) + '</p>';
      else html += '<' + l[0] + '>' + esc(l[1]) + '</' + l[0] + '>';
    });
    return html + (inList ? '</ul>' : '');
  }
  function sitterText() {
    return sitterLines().map(function (l) {
      if (l[0] === 'h1') return l[1].toUpperCase();
      if (l[0] === 'h2') return '\n' + l[1];
      if (l[0] === 'h3') return l[1] + ':';
      if (l[0] === 'li') return '- ' + l[1];
      if (l[0] === 'warn') return '! ' + l[1];
      return l[1];
    }).join('\n') + '\n\n' + t('sheetFooter');
  }

  /* ---------- Dialogs ---------- */

  function openDialog(title, body, onOpen) {
    lastFocus = document.activeElement;
    $('#dialog-title').textContent = title;
    // A fresh body each time, so listeners from an earlier dialog never run again.
    var old = $('#dialog-body'), fresh = old.cloneNode(false);
    old.parentNode.replaceChild(fresh, old);
    fresh.innerHTML = body;
    $('#dialog').hidden = false;
    $('#backdrop').hidden = false;
    document.body.classList.add('locked');
    if (onOpen) onOpen(fresh);
    var first = $('[autofocus]', fresh) || $('input, select, textarea, button:not([disabled])', fresh);
    (first || $('#dialog-x')).focus();
  }
  function closeDialog() {
    $('#dialog').hidden = true;
    $('#backdrop').hidden = true;
    document.body.classList.remove('locked');
    if (lastFocus && document.body.contains(lastFocus)) lastFocus.focus();
  }
  // A dialog with a form: `fields` is HTML, `submit` gets the form and returns false to keep it open.
  function formDialog(title, fields, okLabel, submit, extra) {
    openDialog(title, '<form id="dlg-form" novalidate>' + fields + '<p class="error" id="dlg-error" role="alert"></p><div class="row between actions">' + (extra || '<span></span>') +
      '<div class="row"><button class="btn" type="button" data-act="close">' + esc(t('cancel')) + '</button><button class="btn primary" type="submit">' + esc(okLabel) + '</button></div></div></form>', function (body) {
      var form = $('#dlg-form', body);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var r;
        try { r = submit(form); } catch (err) { r = t('err_' + err.message) !== 'err_' + err.message ? t('err_' + err.message) : t('somethingWrong'); }
        if (typeof r === 'string') { $('#dlg-error', body).textContent = r; return; }
        if (r !== false) closeDialog();
      });
    });
  }
  function confirmDialog(title, hint, okLabel, onOk) {
    openDialog(title, '<p class="muted">' + esc(hint) + '</p><div class="row end actions"><button class="btn" data-act="close">' + esc(t('cancel')) + '</button><button class="btn danger" id="confirm-ok">' + esc(okLabel) + '</button></div>', function (body) {
      $('#confirm-ok', body).addEventListener('click', function () { closeDialog(); onOk(); });
    });
  }
  function val(form, name) { var el = form.elements[name]; return el ? (el.type === 'checkbox' ? el.checked : String(el.value).trim()) : ''; }
  function opts(list, current) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(current) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function byField(current) {
    var h = state.settings.household;
    if (!h.length) return '';
    var pick = current !== undefined ? current : prefs.lastBy || '';
    return '<label>' + esc(t('whoDid')) + '<select name="by">' + opts([['', t('nobodySaid')]].concat(h.map(function (n) { return [n, n]; })), pick) + '</select></label>';
  }
  function rememberBy(form) { if (form.elements.by) { prefs.lastBy = val(form, 'by'); savePrefs(); } return val(form, 'by'); }
  function petSelect(current) {
    var pets = C.activePets(state);
    if (pets.length < 2) return '<input type="hidden" name="pet" value="' + esc((pets[0] || {}).id || '') + '">';
    return '<label>' + esc(t('pet')) + '<select name="pet">' + opts(pets.map(function (p) { return [p.id, p.name]; }), current || (filterPets() || [])[0] || pets[0].id) + '</select></label>';
  }

  function petDialog(p) {
    var isNew = !p;
    p = p || { name: '', species: 'cat', breed: '', sex: '', neutered: false, birth: '', birthGuess: false, color: state.pets.length % C.COLORS.length, chip: '', notes: '', photo: null };
    var photo = p.photo;
    var fields = '<div class="photo-pick"><span id="photo-preview">' + avatar(p, 'xl') + '</span><div class="row"><label class="btn sm file">' + esc(t(photo ? 'changePhoto' : 'addPhoto')) + '<input type="file" id="photo-file" accept="image/*"></label>' +
      '<button class="btn sm" type="button" id="photo-clear"' + (photo ? '' : ' hidden') + '>' + esc(t('removePhoto')) + '</button></div></div>' +
      '<label>' + esc(t('petName')) + '<input name="name" value="' + esc(p.name) + '" maxlength="40" autocomplete="off" required autofocus></label>' +
      '<div class="grid2"><label>' + esc(t('species')) + '<select name="species">' + opts(C.SPECIES.map(function (k) { return [k, t('species_' + k)]; }), p.species) + '</select></label>' +
      '<label>' + esc(t('breed')) + ' <small class="muted">' + esc(t('optional')) + '</small><input name="breed" value="' + esc(p.breed) + '" maxlength="40"></label>' +
      '<label>' + esc(t('sex')) + '<select name="sex">' + opts([['', t('sex_')], ['f', t('sex_f')], ['m', t('sex_m')]], p.sex) + '</select></label>' +
      '<label>' + esc(t('birthDate')) + '<input type="date" name="birth" value="' + esc(p.birth || '') + '" max="' + today() + '"></label></div>' +
      '<label class="check"><input type="checkbox" name="guess"' + (p.birthGuess ? ' checked' : '') + '><span>' + esc(t('birthGuess')) + '</span></label>' +
      '<label class="check"><input type="checkbox" name="neutered"' + (p.neutered ? ' checked' : '') + '><span>' + esc(t('neuteredQ')) + '</span></label>' +
      '<fieldset class="colors"><legend>' + esc(t('colour')) + '</legend>' + C.COLORS.map(function (c, i) {
        return '<label><input type="radio" name="color" value="' + i + '"' + (i === p.color ? ' checked' : '') + '><span style="--c:' + c + '" aria-label="' + esc(t('colourN', { n: i + 1 })) + '"></span></label>';
      }).join('') + '</fieldset>' +
      '<label>' + esc(t('chip')) + ' <small class="muted">' + esc(t('optional')) + '</small><input name="chip" value="' + esc(p.chip) + '" maxlength="30" autocomplete="off"></label>' +
      '<label>' + esc(t('petNotes')) + ' <small class="muted">' + esc(t('optional')) + '</small><textarea name="notes" rows="2" maxlength="500" placeholder="' + esc(t('petNotesPh')) + '">' + esc(p.notes) + '</textarea></label>' +
      (isNew ? '<label class="check"><input type="checkbox" name="plan" checked><span>' + esc(t('startPlan')) + '<small class="muted">' + esc(t('startPlanHint')) + '</small></span></label>' : '');
    var extra = isNew ? '' : '<div class="row"><button class="btn sm" type="button" id="pet-archive">' + esc(t(p.archived ? 'bringBack' : 'archive')) + '</button><button class="btn sm danger" type="button" id="pet-delete">' + esc(t('delete')) + '</button></div>';
    formDialog(t(isNew ? 'addPet' : 'editPet'), fields, t(isNew ? 'addPet' : 'save'), function (form) {
      var name = val(form, 'name');
      if (!name) return t('err_name');
      var data = { name: name, species: val(form, 'species'), breed: val(form, 'breed'), sex: val(form, 'sex'), birth: val(form, 'birth') || null, birthGuess: val(form, 'guess'),
        neutered: val(form, 'neutered'), color: +($('[name="color"]:checked', form) || { value: 0 }).value, chip: val(form, 'chip'), notes: val(form, 'notes'), photo: photo };
      if (data.birth && data.birth > today()) return t('err_future');
      if (isNew) {
        var made;
        change(t('petAdded', { name: name }), function () { made = C.addPet(state, data, { plan: val(form, 'plan') }); });
        if (made) location.hash = '#/pet/' + encodeURIComponent(made.id) + '/care';
      } else {
        change(t('saved'), function () {
          var fresh = C.loadState({ pets: [Object.assign({}, p, data)] }).pets[0];
          Object.assign(C.petById(state, p.id), fresh, { id: p.id, created: p.created, archived: p.archived });
        });
      }
    }, extra);
    var body = $('#dialog-body');
    var refresh = function () { var tmp = Object.assign({}, p, { photo: photo, species: $('[name="species"]', body).value, color: +($('[name="color"]:checked', body) || { value: 0 }).value }); $('#photo-preview', body).innerHTML = avatar(tmp, 'xl'); $('#photo-clear', body).hidden = !photo; };
    $('[name="species"]', body).addEventListener('change', refresh);
    $$('[name="color"]', body).forEach(function (r) { r.addEventListener('change', refresh); });
    $('#photo-clear', body).addEventListener('click', function () { photo = null; refresh(); });
    $('#photo-file', body).addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      shrinkPhoto(file, function (data) { if (data) { photo = data; refresh(); } else toast(t('photoFailed')); });
    });
    if (!isNew) {
      $('#pet-archive', body).addEventListener('click', function () {
        closeDialog();
        change(t(p.archived ? 'petBack' : 'petArchived', { name: p.name }), function () { C.petById(state, p.id).archived = !p.archived; });
      });
      $('#pet-delete', body).addEventListener('click', function () {
        closeDialog();
        confirmDialog(t('deletePetQ', { name: p.name }), t('deletePetHint'), t('delete'), function () {
          change(t('petDeleted', { name: p.name }), function () { C.removePet(state, p.id); location.hash = '#/pets'; });
        });
      });
    }
  }
  // Photos are cut to a square and made small, so they fit in the browser's storage.
  function shrinkPhoto(file, done) {
    var rd = new FileReader();
    rd.onerror = function () { done(null); };
    rd.onload = function () {
      var img = new Image();
      img.onerror = function () { done(null); };
      img.onload = function () {
        try {
          var size = 256, cv = document.createElement('canvas');
          cv.width = cv.height = size;
          var ctx = cv.getContext('2d');
          if (!ctx) { done(null); return; }
          var s = Math.min(img.width, img.height);
          ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
          done(cv.toDataURL('image/jpeg', 0.82));
        } catch (e) { done(null); }
      };
      img.src = rd.result;
    };
    rd.readAsDataURL(file);
  }

  function careDialog(c, petId) {
    var isNew = !c;
    var pet = C.petById(state, isNew ? petId : c.petId);
    c = c || { kind: '', name: '', every: { n: 1, unit: 'month' }, last: null, next: null, active: true };
    var kinds = Object.keys(C.KIND_CATEGORY);
    var plan = {};
    C.carePlanFor(pet.species).forEach(function (x) { plan[x.kind] = x.every; });
    var start = c.kind || (kinds.filter(function (k) { return plan[k]; })[0] || 'custom');
    var every = isNew ? plan[start] || { n: 1, unit: 'month' } : c.every;
    var fields = '<label>' + esc(t('careKind')) + '<select name="kind">' + opts(kinds.map(function (k) { return [k, t('kind_' + k) + (plan[k] ? '' : ' ·')]; }), start) + '</select></label>' +
      '<label id="care-name-wrap">' + esc(t('careName')) + '<input name="name" value="' + esc(c.name) + '" maxlength="50" placeholder="' + esc(t('careNamePh')) + '"></label>' +
      '<div class="grid2"><label>' + esc(t('repeatEvery')) + '<input name="n" inputmode="numeric" value="' + every.n + '"></label><label>&nbsp;<select name="unit">' + opts(C.UNITS.map(function (u) { return [u, t('unitName_' + u)]; }), every.unit) + '</select></label>' +
      '<label>' + esc(t('lastDoneQ')) + '<input type="date" name="last" value="' + esc(c.last || '') + '" max="' + today() + '"></label>' +
      '<label>' + esc(t('nextDueQ')) + '<input type="date" name="next" value="' + esc(c.next || '') + '"></label></div><p class="muted small">' + esc(t('nextDueHint')) + '</p>' +
      (isNew ? '' : '<label class="check"><input type="checkbox" name="active"' + (c.active ? ' checked' : '') + '><span>' + esc(t('activeQ')) + '</span></label>') +
      '<p class="muted small">' + esc(t('vetFirst')) + '</p>';
    var extra = isNew ? '' : '<button class="btn sm danger" type="button" id="care-delete">' + esc(t('delete')) + '</button>';
    formDialog(isNew ? t('addCareFor', { name: pet.name }) : careName(c), fields, t(isNew ? 'add' : 'save'), function (form) {
      var n = C.parseNum(val(form, 'n'));
      if (!(n >= 1 && n <= 999 && n % 1 === 0)) return t('err_every');
      var data = { petId: pet.id, kind: val(form, 'kind'), name: val(form, 'kind') === 'custom' ? val(form, 'name') : '', every: { n: n, unit: val(form, 'unit') }, last: val(form, 'last') || null, next: val(form, 'next') || null };
      if (data.kind === 'custom' && !data.name) return t('err_name');
      if (data.last && data.last > today()) return t('err_future');
      if (isNew) change(t('careAdded', { what: data.name || t('kind_' + data.kind) }), function () { C.addCare(state, data); });
      else change(t('saved'), function () {
        var cur = C.careById(state, c.id);
        cur.kind = data.kind; cur.name = data.name; cur.every = data.every; cur.last = data.last; cur.next = data.next; cur.active = val(form, 'active');
      });
    }, extra);
    var body = $('#dialog-body');
    var kindSel = $('[name="kind"]', body);
    var sync = function (first) {
      $('#care-name-wrap', body).hidden = kindSel.value !== 'custom';
      if (!first && isNew && plan[kindSel.value]) { $('[name="n"]', body).value = plan[kindSel.value].n; $('[name="unit"]', body).value = plan[kindSel.value].unit; }
    };
    kindSel.addEventListener('change', function () { sync(false); });
    sync(true);
    if (!isNew) $('#care-delete', body).addEventListener('click', function () {
      closeDialog();
      change(t('careDeleted', { what: careName(c) }), function () { state.care = state.care.filter(function (x) { return x.id !== c.id; }); });
    });
  }

  function addSuggested(petId) {
    var p = C.petById(state, petId), have = {};
    state.care.forEach(function (c) { if (c.petId === petId) have[c.kind] = true; });
    var missing = C.carePlanFor(p.species).filter(function (x) { return !have[x.kind]; });
    var fields = '<p class="muted">' + esc(t('suggestedHint')) + '</p><ul class="pick-list">' + missing.map(function (x) {
      return '<li><label class="check"><input type="checkbox" name="k_' + x.kind + '" checked><span>' + esc(t('kind_' + x.kind)) + '<small class="muted">' + esc(everyText(x.every)) + '</small></span></label>' +
        '<label class="sr" for="last_' + x.kind + '">' + esc(t('lastDoneQ')) + '</label><input type="date" id="last_' + x.kind + '" name="last_' + x.kind + '" max="' + today() + '" title="' + esc(t('lastDoneQ')) + '"></li>';
    }).join('') + '</ul><p class="muted small">' + esc(t('vetFirst')) + '</p>';
    formDialog(t('suggestedFor', { name: p.name }), fields, t('add'), function (form) {
      var picked = missing.filter(function (x) { return val(form, 'k_' + x.kind); });
      if (!picked.length) return t('err_pickOne');
      change(t('careAddedN', { n: picked.length }), function () {
        picked.forEach(function (x) { C.addCare(state, { petId: petId, kind: x.kind, every: x.every, last: val(form, 'last_' + x.kind) || null }); });
      });
    });
  }

  function doneDialog(c) {
    var p = C.petById(state, c.petId);
    var fields = '<p class="muted">' + esc(p.name) + ' · ' + esc(everyText(c.every)) + '</p><div class="grid2"><label>' + esc(t('date')) + '<input type="date" name="date" value="' + today() + '" max="' + today() + '"></label>' +
      '<label>' + esc(t('costQ', { cur: state.settings.currency })) + ' <small class="muted">' + esc(t('optional')) + '</small><input name="cost" inputmode="decimal" autocomplete="off"></label></div>' +
      byField() + '<label>' + esc(t('note')) + ' <small class="muted">' + esc(t('optional')) + '</small><input name="text" maxlength="200" placeholder="' + esc(t('doneNotePh')) + '"></label>';
    formDialog(careName(c), fields, t('done'), function (form) {
      var cost = val(form, 'cost');
      if (cost && !(C.parseNum(cost) !== null && C.parseNum(cost) >= 0)) return t('err_cost');
      var by = rememberBy(form);
      var date = val(form, 'date') || today();
      if (date > today()) return t('err_future');
      change(null, function () { C.markCareDone(state, c.id, { date: date, cost: cost, by: by, text: val(form, 'text') }, now()); });
      var cur = C.careById(state, c.id);
      toast(t('careDoneToast', { what: careName(c), name: p.name, date: fmtDate(C.careNext(cur, today())) }), true);
    });
  }

  function careMore(c) {
    var p = C.petById(state, c.petId);
    var next = C.careNext(c, today());
    var body = '<p class="muted">' + esc(p.name) + ' · ' + esc(whenText(C.daysBetween(today(), next))) + '</p><div class="menu-list">' +
      [[1, 'snooze1'], [3, 'snooze3'], [7, 'snooze7']].map(function (x) { return '<button class="btn" data-act="snooze" data-id="' + esc(c.id) + '" data-n="' + x[0] + '">' + icon('clock') + esc(t(x[1])) + '</button>'; }).join('') +
      '<button class="btn" data-act="skip-once" data-id="' + esc(c.id) + '">' + esc(t('skipOnce', { date: fmtDate(C.addInterval(next < today() ? today() : next, c.every)) })) + '</button>' +
      '<button class="btn" data-act="edit-care" data-id="' + esc(c.id) + '">' + icon('edit') + esc(t('edit')) + '</button>' +
      '<a class="btn" href="#/pet/' + encodeURIComponent(p.id) + '/care" data-act="close">' + esc(t('openPet', { name: p.name })) + '</a></div>';
    openDialog(careName(c), body);
  }

  function mealDialog(m, petId) {
    var isNew = !m;
    var pet = C.petById(state, isNew ? petId : m.petId);
    m = m || { time: '08:00', amount: null, foodId: (state.foods[0] || {}).id || '', text: '' };
    var fields = '<div class="grid2"><label>' + esc(t('time')) + '<input type="time" name="time" value="' + esc(m.time) + '" required></label>' +
      '<label>' + esc(t('food')) + '<select name="food">' + opts([['', t('noFoodPicked')]].concat(state.foods.map(function (f) { return [f.id, f.name]; })), m.foodId || '') + '</select></label>' +
      '<label>' + esc(t('amount')) + ' <small class="muted" id="amount-unit"></small><input name="amount" inputmode="decimal" value="' + esc(m.amount === null ? '' : m.amount) + '" autocomplete="off"></label>' +
      '<label>' + esc(t('note')) + ' <small class="muted">' + esc(t('optional')) + '</small><input name="text" value="' + esc(m.text) + '" maxlength="80" placeholder="' + esc(t('mealNotePh')) + '"></label></div>' +
      (state.foods.length ? '' : '<p class="muted small">' + esc(t('addFoodFirst')) + '</p>');
    var extra = isNew ? '' : '<button class="btn sm danger" type="button" id="meal-delete">' + esc(t('delete')) + '</button>';
    formDialog(isNew ? t('addMealFor', { name: pet.name }) : t('editMeal'), fields, t(isNew ? 'add' : 'save'), function (form) {
      var amount = val(form, 'amount');
      if (amount && !(C.parseNum(amount) > 0)) return t('err_amount');
      if (C.minutes(val(form, 'time')) === null) return t('err_time');
      var data = { petId: pet.id, time: val(form, 'time'), amount: amount, foodId: val(form, 'food') || null, text: val(form, 'text') };
      if (isNew) change(t('mealAdded', { time: fmtHHMM(data.time) }), function () { C.addMeal(state, data); });
      else change(t('saved'), function () {
        var fresh = C.addMeal(state, data);
        state.meals.pop();
        var cur = state.meals.filter(function (x) { return x.id === m.id; })[0];
        cur.time = fresh.time; cur.amount = fresh.amount; cur.foodId = fresh.foodId; cur.text = fresh.text;
      });
    }, extra);
    var body = $('#dialog-body');
    var sync = function () { var f = C.foodById(state, $('[name="food"]', body).value); $('#amount-unit', body).textContent = f && f.unit === 'piece' ? t('unitPieces') : t('unit_g'); };
    $('[name="food"]', body).addEventListener('change', sync);
    sync();
    if (!isNew) $('#meal-delete', body).addEventListener('click', function () {
      closeDialog();
      change(t('mealDeleted'), function () { state.meals = state.meals.filter(function (x) { return x.id !== m.id; }); state.feedings = state.feedings.filter(function (x) { return x.mealId !== m.id; }); });
    });
  }

  function foodDialog(f, petId) {
    var isNew = !f;
    f = f || { name: '', unit: 'g', packSize: '', price: '', left: '', dailyUse: null };
    var cur = isNew ? null : C.foodStatus(state, f, today());
    var fields = '<label>' + esc(t('foodName')) + '<input name="name" value="' + esc(f.name) + '" maxlength="50" required autofocus placeholder="' + esc(t('foodNamePh')) + '"></label>' +
      '<div class="grid2"><label>' + esc(t('measuredIn')) + '<select name="unit">' + opts([['g', t('unitGrams')], ['piece', t('unitPieces')]], f.unit) + '</select></label>' +
      '<label>' + esc(t('packSize')) + '<input name="pack" inputmode="decimal" value="' + esc(f.packSize || '') + '" autocomplete="off"></label>' +
      '<label>' + esc(t('packPrice', { cur: state.settings.currency })) + ' <small class="muted">' + esc(t('optional')) + '</small><input name="price" inputmode="decimal" value="' + esc(f.price || '') + '" autocomplete="off"></label>' +
      '<label>' + esc(t('leftNow')) + '<input name="left" inputmode="decimal" value="' + esc(cur ? cur.left : f.left) + '" autocomplete="off"></label>' +
      '<label>' + esc(t('dailyUseQ')) + ' <small class="muted">' + esc(t('optional')) + '</small><input name="daily" inputmode="decimal" value="' + esc(f.dailyUse || '') + '" autocomplete="off" placeholder="' + esc(t('dailyUsePh')) + '"></label></div>' +
      '<p class="muted small">' + esc(t('foodHint')) + '</p>' +
      (isNew && petId ? '<label class="check"><input type="checkbox" name="link" checked><span>' + esc(t('linkMeals', { name: petName(petId) })) + '</span></label>' : '');
    var extra = isNew ? '' : '<button class="btn sm danger" type="button" id="food-delete">' + esc(t('delete')) + '</button>';
    formDialog(t(isNew ? 'addFood' : 'editFood'), fields, t(isNew ? 'add' : 'save'), function (form) {
      var name = val(form, 'name');
      if (!name) return t('err_name');
      var pack = C.parseNum(val(form, 'pack') || '0'), price = C.parseNum(val(form, 'price') || '0'), left = C.parseNum(val(form, 'left') || '0'), daily = val(form, 'daily') ? C.parseNum(val(form, 'daily')) : null;
      if (pack === null || pack < 0 || price === null || price < 0 || left === null || left < 0 || (daily !== null && !(daily > 0))) return t('err_amount');
      var data = { name: name, unit: val(form, 'unit'), packSize: pack, price: price, left: left, dailyUse: daily };
      if (isNew) change(t('foodAdded', { food: name }), function () {
        var made = C.addFood(state, data, today());
        made.leftOn = today();
        if (val(form, 'link')) state.meals.forEach(function (m) { if (m.petId === petId && !m.foodId) m.foodId = made.id; });
      });
      else change(t('saved'), function () {
        var x = C.foodById(state, f.id);
        x.name = name; x.unit = data.unit; x.packSize = pack; x.price = price; x.dailyUse = daily;
        if (cur === null || left !== cur.left) { x.left = left; x.leftOn = today(); }
      });
    }, extra);
    if (!isNew) $('#food-delete', $('#dialog-body')).addEventListener('click', function () {
      closeDialog();
      change(t('foodDeleted', { food: f.name }), function () { C.removeFood(state, f.id); });
    });
  }
  function refillDialog(f, petId) {
    var users = C.foodUsers(state, f.id);
    petId = petId || (users[0] || {}).id || (C.activePets(state)[0] || {}).id;
    var fields = '<p class="muted">' + esc(t('refillHint', { size: f.packSize ? stockText(f, f.packSize) : '?' })) + '</p><label>' + esc(t('howManyPacks')) + '<input name="packs" inputmode="numeric" value="1" autocomplete="off"></label>' +
      (f.price > 0 ? '<label class="check"><input type="checkbox" name="cost" checked><span>' + esc(t('addToCosts', { price: money(f.price) })) + '</span></label>' : '');
    formDialog(t('boughtWhat', { food: f.name }), fields, t('save'), function (form) {
      var n = C.parseNum(val(form, 'packs'));
      if (!(n > 0)) return t('err_amount');
      if (!(f.packSize > 0)) return t('err_noPack');
      change(t('refilled', { food: f.name }), function () { C.refillFood(state, f.id, n, today(), val(form, 'cost') ? petId : null, now()); });
    });
  }
  function countDialog(f) {
    var st = C.foodStatus(state, f, today());
    var fields = '<p class="muted">' + esc(t('countHint', { left: stockText(f, st.left) })) + '</p><label>' + esc(t('leftNow')) + ' <small class="muted">' + esc(f.unit === 'piece' ? t('unitPieces') : t('unit_g')) + '</small><input name="left" inputmode="decimal" value="' + esc(Math.round(st.left)) + '" autocomplete="off"></label>';
    formDialog(t('countWhat', { food: f.name }), fields, t('save'), function (form) {
      var n = C.parseNum(val(form, 'left'));
      if (n === null || n < 0) return t('err_amount');
      change(t('saved'), function () { C.setFoodLeft(state, f.id, n, today()); });
    });
  }

  function medDialog(m, petId) {
    var isNew = !m;
    var pet = C.petById(state, isNew ? petId : m.petId);
    var startD = new Date(isNew ? Math.ceil(now() / 1800e3) * 1800e3 : m.start);
    var time = ('0' + startD.getHours()).slice(-2) + ':' + ('0' + startD.getMinutes()).slice(-2);
    m = m || { name: '', dose: '', everyHours: 12, days: 7, text: '' };
    var every = [[4, t('everyHours', { n: 4 })], [6, t('everyHours', { n: 6 })], [8, t('everyHours', { n: 8 })], [12, t('everyHours', { n: 12 })], [24, t('onceADay')], [48, t('everyOtherDay')], [168, t('onceAWeek')]];
    if (!every.some(function (x) { return x[0] === m.everyHours; })) every.push([m.everyHours, t('everyHours', { n: m.everyHours })]);
    var fields = '<label>' + esc(t('medName')) + '<input name="name" value="' + esc(m.name) + '" maxlength="60" required autofocus placeholder="' + esc(t('medNamePh')) + '"></label>' +
      '<div class="grid2"><label>' + esc(t('dose')) + ' <small class="muted">' + esc(t('optional')) + '</small><input name="dose" value="' + esc(m.dose) + '" maxlength="40" placeholder="' + esc(t('dosePh')) + '"></label>' +
      '<label>' + esc(t('howOften')) + '<select name="every">' + opts(every, m.everyHours) + '</select></label>' +
      '<label>' + esc(t('forHowLong')) + '<input name="days" inputmode="numeric" value="' + m.days + '" autocomplete="off"></label>' +
      '<label>' + esc(t('firstDose')) + '<input type="date" name="date" value="' + C.todayISO(startD) + '"></label>' +
      '<label>' + esc(t('time')) + '<input type="time" name="time" value="' + time + '"></label></div>' +
      '<label>' + esc(t('note')) + ' <small class="muted">' + esc(t('optional')) + '</small><input name="text" value="' + esc(m.text) + '" maxlength="120" placeholder="' + esc(t('medNotePh')) + '"></label>' +
      '<p class="muted small" id="med-sum"></p><p class="muted small">' + esc(t('medsVet')) + '</p>';
    var extra = isNew ? '' : '<button class="btn sm danger" type="button" id="med-delete">' + esc(t('delete')) + '</button>';
    var read = function (form) {
      var start = new Date(val(form, 'date') + 'T' + (val(form, 'time') || '08:00') + ':00').getTime();
      return { petId: pet.id, name: val(form, 'name'), dose: val(form, 'dose'), everyHours: +val(form, 'every'), days: C.parseNum(val(form, 'days')), start: start, text: val(form, 'text') };
    };
    formDialog(isNew ? t('addMedFor', { name: pet.name }) : m.name, fields, t(isNew ? 'add' : 'save'), function (form) {
      var data = read(form);
      if (!data.name) return t('err_name');
      if (!(data.days >= 1 && data.days <= 365 && data.days % 1 === 0)) return t('err_days');
      if (!isFinite(data.start)) return t('err_start');
      if (isNew) change(t('medAdded', { what: data.name }), function () { C.addMed(state, data); });
      else change(t('saved'), function () {
        var fresh = C.addMed(state, data);
        state.meds.pop();
        var cur = C.medById(state, m.id);
        cur.name = fresh.name; cur.dose = fresh.dose; cur.everyHours = fresh.everyHours; cur.days = fresh.days; cur.start = fresh.start; cur.text = fresh.text;
        // Doses already ticked stay ticked; ones past the new end are dropped.
        var total = C.doseCount(cur);
        cur.given = cur.given.filter(function (g) { return g.i < total; });
      });
    }, extra);
    var body = $('#dialog-body');
    var sum = function () {
      var d = read($('#dlg-form', body));
      if (!(d.days >= 1) || !isFinite(d.start)) { $('#med-sum', body).textContent = ''; return; }
      var n = Math.max(1, Math.floor(d.days * 24 / d.everyHours));
      $('#med-sum', body).textContent = t('medSummary', { n: n, end: fmtDateTime(d.start + (n - 1) * d.everyHours * 3600e3) });
    };
    $$('input, select', body).forEach(function (el) { el.addEventListener('input', sum); el.addEventListener('change', sum); });
    sum();
    if (!isNew) $('#med-delete', body).addEventListener('click', function () {
      closeDialog();
      change(t('medDeleted', { what: m.name }), function () { state.meds = state.meds.filter(function (x) { return x.id !== m.id; }); });
    });
  }
  function doseDialog(m, skip) {
    var p = C.petById(state, m.petId), st = C.medStatus(m, now());
    if (st.done) return;
    if (skip || !state.settings.household.length) {
      var ts = now(), who = skip ? '' : prefs.lastBy || '';
      change(t(skip ? 'doseSkipped' : 'doseGiven', { what: m.name, name: p.name }), function () { C.giveDose(m, ts, who, skip); C.addLog(state, { petId: p.id, type: 'dose', medId: m.id, name: m.name, date: today(), text: skip ? t('skipped') : m.dose, by: who }, ts); });
      return;
    }
    formDialog(m.name, '<p class="muted">' + esc(p.name) + ' · ' + esc(t('doseOf', { a: st.next + 1, b: st.total })) + ' · ' + esc(fmtDateTime(st.at)) + '</p>' + byField(), t('given'), function (form) {
      var by = rememberBy(form);
      var ts = now();
      change(t('doseGiven', { what: m.name, name: p.name }), function () { C.giveDose(m, ts, by); C.addLog(state, { petId: p.id, type: 'dose', medId: m.id, name: m.name, date: today(), text: m.dose, by: by }, ts); });
    });
  }

  var LOG_KINDS = ['weight', 'vet', 'expense', 'note', 'symptom'];
  function logDialog(type, petId) {
    if (LOG_KINDS.indexOf(type) < 0) type = 'note';
    var u = state.settings.weightUnit;
    var fields = '<div class="seg" role="radiogroup" aria-label="' + esc(t('whatToLog')) + '">' + LOG_KINDS.map(function (k) {
      return '<label><input type="radio" name="type" value="' + k + '"' + (k === type ? ' checked' : '') + '><span>' + icon(TYPE_ICON[k]) + esc(t('type_' + k)) + '</span></label>';
    }).join('') + '</div>' + petSelect(petId) +
      '<div class="grid2"><label>' + esc(t('date')) + '<input type="date" name="date" value="' + today() + '" max="' + today() + '"></label>' +
      '<label data-for="weight">' + esc(t('newWeight', { unit: t('unit_' + u) })) + '<input name="value" inputmode="decimal" autocomplete="off"></label>' +
      '<label data-for="vet expense">' + esc(t('costQ', { cur: state.settings.currency })) + ' <small class="muted" data-for="vet">' + esc(t('optional')) + '</small><input name="cost" inputmode="decimal" autocomplete="off"></label>' +
      '<label data-for="expense">' + esc(t('category')) + '<select name="category">' + opts(C.CATEGORIES.map(function (k) { return [k, t('cat_' + k)]; }), 'food') + '</select></label></div>' +
      '<label>' + esc(t('details')) + ' <small class="muted" data-for="weight vet expense">' + esc(t('optional')) + '</small><textarea name="text" rows="2" maxlength="500"></textarea></label>' + byField();
    formDialog(t('logSomething'), fields, t('save'), function (form) {
      var ty = ($('[name="type"]:checked', form) || {}).value || 'note';
      var pid = val(form, 'pet');
      if (!C.petById(state, pid)) return t('err_pet');
      var date = val(form, 'date') || today();
      if (date > today()) return t('err_future');
      var data = { petId: pid, type: ty, date: date, text: val(form, 'text'), by: rememberBy(form) };
      if (ty === 'weight') { var w = C.parseNum(val(form, 'value')); if (!(w > 0)) return t('err_weight'); data.value = C.toKg(w, u); }
      if (ty === 'vet' || ty === 'expense') {
        var cost = val(form, 'cost');
        if (cost && !(C.parseNum(cost) > 0)) return t('err_cost');
        if (ty === 'expense' && !cost) return t('err_cost');
        data.cost = cost; data.category = ty === 'vet' ? 'vet' : val(form, 'category');
      }
      if ((ty === 'note' || ty === 'symptom') && !data.text) return t('err_text');
      change(t('logged', { what: t('type_' + ty), name: petName(pid) }), function () { C.addLog(state, data, now()); });
    });
    var body = $('#dialog-body');
    var sync = function () {
      var ty = ($('[name="type"]:checked', body) || {}).value;
      $$('[data-for]', body).forEach(function (el) { el.hidden = el.getAttribute('data-for').split(' ').indexOf(ty) < 0; });
      var ta = $('[name="text"]', body);
      ta.placeholder = t('logPh_' + ty);
    };
    $$('[name="type"]', body).forEach(function (r) { r.addEventListener('change', sync); });
    sync();
  }

  function settingsDialog() {
    var s = state.settings, v = s.vet;
    var currencies = ['DZD', 'EUR', 'USD', 'GBP', 'CAD', 'MAD', 'TND', 'EGP', 'SAR', 'AED', 'QAR', 'TRY', 'CHF'];
    if (currencies.indexOf(s.currency) < 0) currencies.unshift(s.currency);
    var body = '<div class="settings"><div class="grid2"><label>' + esc(t('language')) + '<select id="set-lang">' + opts(Object.keys(I.LANGS).map(function (k) { return [k, I.LANGS[k].name]; }), lang) + '</select></label>' +
      '<label>' + esc(t('theme')) + '<select id="set-theme">' + opts(['system', 'light', 'dark'].map(function (k) { return [k, t('theme_' + k)]; }), prefs.theme || 'system') + '</select></label>' +
      '<label>' + esc(t('currency')) + '<select id="set-cur">' + opts(currencies.map(function (c) { return [c, c]; }), s.currency) + '</select></label>' +
      '<label>' + esc(t('weightUnit')) + '<select id="set-wu">' + opts([['kg', t('unit_kg')], ['lb', t('unit_lb')]], s.weightUnit) + '</select></label>' +
      '<label>' + esc(t('leadDays')) + '<input id="set-lead" inputmode="numeric" value="' + s.leadDays + '"></label></div>' +
      '<label>' + esc(t('household')) + '<input id="set-house" value="' + esc(s.household.join(', ')) + '" placeholder="' + esc(t('householdPh')) + '"><small class="muted">' + esc(t('householdHint')) + '</small></label>' +
      '<h3 class="mini-title">' + esc(t('vetContact')) + '</h3><div class="grid2"><label>' + esc(t('vetName')) + '<input id="set-vname" value="' + esc(v.name) + '" maxlength="60"></label>' +
      '<label>' + esc(t('vetPhone')) + '<input id="set-vphone" type="tel" value="' + esc(v.phone) + '" maxlength="30"></label></div>' +
      '<label>' + esc(t('vetAddress')) + '<input id="set-vaddr" value="' + esc(v.address) + '" maxlength="120"></label>' +
      '<div class="row end"><button class="btn primary" data-act="save-settings">' + esc(t('save')) + '</button></div>' +
      '<h3 class="mini-title">' + esc(t('yourData')) + '</h3><p class="muted small">' + esc(t('privacyNote')) + '</p><div class="row wrap gap">' +
      '<button class="btn" data-act="export">' + esc(t('backup')) + '</button><label class="btn file">' + esc(t('restore')) + '<input type="file" id="restore-file" accept="application/json,.json"></label>' +
      '<button class="btn" data-act="export-csv"' + (state.log.length ? '' : ' disabled') + '>' + esc(t('exportCsv')) + '</button>' +
      '<button class="btn" data-act="export-ics"' + (state.care.length ? '' : ' disabled') + '>' + esc(t('exportIcs')) + '</button>' +
      '<button class="btn danger" data-act="erase"' + (state.pets.length ? '' : ' disabled') + '>' + esc(t('eraseAll')) + '</button></div>' +
      '<h3 class="mini-title">' + esc(t('shortcuts')) + '</h3><p class="muted small">' + esc(t('shortcutsList')) + '</p></div>';
    openDialog(t('settings'), body, function (b) {
      $('#set-lang', b).addEventListener('change', function (e) { closeDialog(); setLang(e.target.value); settingsDialog(); });
      $('#set-theme', b).addEventListener('change', function (e) { prefs.theme = e.target.value; savePrefs(); applyTheme(); });
      $('#restore-file', b).addEventListener('change', function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        var rd = new FileReader();
        rd.onload = function () {
          var data;
          try { data = JSON.parse(rd.result); } catch (err) { toast(t('restoreBad')); return; }
          var next = C.loadState(data);
          if (!next.pets.length) { toast(t('restoreBad')); return; }
          closeDialog();
          change(t('restored', { n: next.pets.length }), function () { state = next; });
        };
        rd.readAsText(file);
      });
    });
  }
  function saveSettings() {
    var b = $('#dialog-body');
    var lead = C.parseNum($('#set-lead', b).value);
    if (lead === null || lead < 0 || lead > 30 || lead % 1) { toast(t('err_lead')); return; }
    closeDialog();
    change(t('saved'), function () {
      var s = state.settings;
      s.currency = $('#set-cur', b).value;
      s.weightUnit = $('#set-wu', b).value;
      s.leadDays = Math.round(lead);
      s.household = $('#set-house', b).value.split(/[,،;]/).map(function (x) { return x.trim(); }).filter(Boolean).filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(0, 12);
      s.vet = { name: $('#set-vname', b).value.trim(), phone: $('#set-vphone', b).value.trim(), address: $('#set-vaddr', b).value.trim() };
    });
  }

  /* ---------- Sample data ---------- */

  function loadSample() {
    var s = I.sample(lang), td = today(), day = 864e5;
    var ago = function (n) { return C.addDays(td, -n); };
    change(t('sampleLoaded'), function () {
      var st = state;
      st.settings.household = s.household.slice();
      var cat = C.addPet(st, { name: s.cat, species: 'cat', breed: s.catBreed, sex: 'f', neutered: true, birth: C.addDays(C.addMonths(td, -40), 12), color: 0, notes: s.catNotes, chip: '250269604123456' }, { plan: true });
      var dog = C.addPet(st, { name: s.dog, species: 'dog', breed: s.dogBreed, sex: 'm', neutered: false, birth: C.addMonths(td, -103), color: 1, notes: s.dogNotes });
      var fish = C.addPet(st, { name: s.fish, species: 'fish', color: 4, birth: C.addMonths(td, -14), birthGuess: true }, { plan: true });
      var lastFor = { vaccine: ago(300), rabies: ago(300), deworm: ago(80), flea: ago(27), nails: ago(21), brush: ago(5), litter: ago(6), checkup: ago(330), water: ago(7), watertest: ago(10), filter: ago(20) };
      st.care.forEach(function (c) { c.last = lastFor[c.kind] || null; });
      C.carePlanFor('dog').forEach(function (x) { C.addCare(st, { petId: dog.id, kind: x.kind, every: x.every, last: { vaccine: ago(200), rabies: ago(200), deworm: ago(70), flea: ago(33), nails: ago(24), brush: ago(3), bath: ago(40), teeth: ago(5), checkup: ago(200) }[x.kind] }); });
      var catFood = C.addFood(st, { name: s.catFood, unit: 'g', packSize: 2000, price: 2600, left: 1100 }, ago(15));
      catFood.leftOn = ago(15);
      var dogFood = C.addFood(st, { name: s.dogFood, unit: 'g', packSize: 10000, price: 9500, left: 6200 }, ago(4));
      dogFood.leftOn = ago(4);
      var flakes = C.addFood(st, { name: s.fishFood, unit: 'piece', packSize: 200, price: 450, left: 160 }, ago(5));
      flakes.leftOn = ago(5);
      [['08:00', 30], ['19:00', 30]].forEach(function (m) { C.addMeal(st, { petId: cat.id, time: m[0], amount: m[1], foodId: catFood.id }); });
      [['07:30', 250], ['18:30', 250]].forEach(function (m) { C.addMeal(st, { petId: dog.id, time: m[0], amount: m[1], foodId: dogFood.id }); });
      C.addMeal(st, { petId: fish.id, time: '09:00', amount: 2, foodId: flakes.id });
      var mealIds = st.meals.map(function (m) { return m; });
      var nm = nowMinutes();
      mealIds.forEach(function (m, k) { if (C.minutes(m.time) < nm - 30) C.feed(st, m.id, td, s.household[k % 2], new Date(td + 'T' + m.time + ':00').getTime() + 6e5); });
      [[ago(300), 3.6], [ago(210), 3.9], [ago(120), 4.1], [ago(60), 4.2], [ago(20), 4.4]].forEach(function (w) { C.addLog(st, { petId: cat.id, type: 'weight', date: w[0], value: w[1] }); });
      [[ago(200), 21.5], [ago(110), 22.4], [ago(45), 23.0], [ago(6), 23.6]].forEach(function (w) { C.addLog(st, { petId: dog.id, type: 'weight', date: w[0], value: w[1] }); });
      var start = new Date(ago(2) + 'T08:00:00').getTime();
      var drops = C.addMed(st, { petId: dog.id, name: s.medName, dose: s.medDose, everyHours: 12, days: 7, start: start, text: s.medNote });
      for (var i = 0; i < 5 && C.doseTime(drops, i) < now() - 3600e3; i++) C.giveDose(drops, C.doseTime(drops, i) + 9e5, s.household[i % 2]);
      C.addLog(st, { petId: dog.id, type: 'vet', date: ago(2), cost: 3500, category: 'vet', text: s.vetNote, by: s.household[0] });
      C.addLog(st, { petId: dog.id, type: 'symptom', date: ago(3), text: s.symptom });
      C.addLog(st, { petId: cat.id, type: 'note', date: ago(9), text: s.catNote });
      for (var k = 1; k <= 10; k++) {
        C.addLog(st, { petId: cat.id, type: 'food', name: s.catFood, foodId: catFood.id, date: C.addDays(C.addMonths(td, -k), 3), cost: 2600, category: 'food' });
        if (k % 2) C.addLog(st, { petId: dog.id, type: 'food', name: s.dogFood, foodId: dogFood.id, date: C.addDays(C.addMonths(td, -k), 6), cost: 9500, category: 'food' });
      }
      C.addLog(st, { petId: cat.id, type: 'expense', date: ago(40), cost: 1800, category: 'supplies', text: s.litterBuy });
      C.addLog(st, { petId: dog.id, type: 'expense', date: ago(75), cost: 2500, category: 'grooming', text: s.groomer });
      C.addLog(st, { petId: fish.id, type: 'expense', date: ago(130), cost: 4200, category: 'supplies', text: s.tank });
      C.markCareDone(st, st.care.filter(function (c) { return c.petId === cat.id && c.kind === 'vaccine'; })[0].id, { date: ago(300), cost: 4000 }, day);
      st.settings.vet = { name: s.vetName, phone: '', address: '' };
    });
  }

  /* ---------- Small helpers ---------- */

  function download(name, type, text) {
    var blob = new Blob([text], { type: type });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function copyText(text) {
    var ok = function () { toast(t('copied')); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, function () { fallbackCopy(text, ok); });
    else fallbackCopy(text, ok);
  }
  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast(t('copyFailed')); }
    document.body.removeChild(ta);
  }
  function toast(msg, canUndo) {
    var el = $('#toast');
    $('#toast-msg').textContent = msg;
    $('#toast-undo').hidden = !canUndo;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, canUndo ? 6000 : 2600);
  }
  function isDark() {
    if (prefs.theme === 'dark') return true;
    if (prefs.theme === 'light') return false;
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }
  function applyTheme() {
    var root = document.documentElement;
    if (prefs.theme === 'light' || prefs.theme === 'dark') root.dataset.theme = prefs.theme; else delete root.dataset.theme;
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark() ? '#1d1712' : '#c2410c');
  }
  function applyLang() {
    var root = document.documentElement;
    root.lang = lang;
    root.dir = I.LANGS[lang].dir;
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    $$('[data-i18n-title]').forEach(function (el) { el.setAttribute('title', t(el.getAttribute('data-i18n-title'))); });
    var sel = $('#lang');
    sel.innerHTML = opts(Object.keys(I.LANGS).map(function (k) { return [k, I.LANGS[k].name]; }), lang);
    var desc = $('meta[name="description"]');
    if (desc) desc.setAttribute('content', t('metaDescription'));
  }
  function setLang(l) {
    lang = l;
    prefs.lang = l;
    savePrefs();
    applyLang();
    render();
  }

  /* ---------- Events ---------- */

  function onClick(e) {
    var b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    var act = b.getAttribute('data-act');
    var id = b.getAttribute('data-id');
    var td = today();
    switch (act) {
      case 'close': closeDialog(); break;
      case 'sample': loadSample(); break;
      case 'add-pet': e.preventDefault(); petDialog(null); break;
      case 'edit-pet': petDialog(C.petById(state, id)); break;
      case 'unarchive': change(t('petBack', { name: petName(id) }), function () { C.petById(state, id).archived = false; }); break;
      case 'log': e.preventDefault(); logDialog('weight', route().name === 'pet' ? route().id : null); break;
      case 'log-type': logDialog(id, b.getAttribute('data-pet') || (route().name === 'pet' ? route().id : null)); break;
      case 'filter': {
        if (!id) prefs.filter = [];
        else {
          var f = (filterPets() || []).slice(), k = f.indexOf(id);
          if (k >= 0) f.splice(k, 1); else f.push(id);
          prefs.filter = f;
        }
        savePrefs(); render(); break;
      }
      case 'show-later': ui.showLater = true; render(); break;
      case 'feed': {
        var m = state.meals.filter(function (x) { return x.id === id; })[0];
        if (!m) break;
        var by = prefs.lastBy || '';
        change(t('fedToast', { name: petName(m.petId), time: fmtHHMM(m.time) }), function () { C.feed(state, id, td, by, now()); });
        break;
      }
      case 'unfeed': change(t('unfedToast'), function () { C.unfeed(state, id, td); }); break;
      case 'care-done': { var c = C.careById(state, id); if (c) doneDialog(c); break; }
      case 'care-more': { var c2 = C.careById(state, id); if (c2) careMore(c2); break; }
      case 'snooze': {
        var c3 = C.careById(state, id), n = +b.getAttribute('data-n');
        closeDialog();
        change(t('snoozed', { what: careName(c3), date: fmtDate(C.addDays(td, n)) }), function () { C.snoozeCare(C.careById(state, id), n, td); });
        break;
      }
      case 'skip-once': {
        var c4 = C.careById(state, id);
        var from = C.careNext(c4, td);
        var to = C.addInterval(from < td ? td : from, c4.every);
        closeDialog();
        change(t('skippedTo', { what: careName(c4), date: fmtDate(to) }), function () { C.setCareNext(C.careById(state, id), to); });
        break;
      }
      case 'edit-care': { var c5 = C.careById(state, id); if (c5) { closeDialog(); careDialog(c5); } break; }
      case 'add-care': careDialog(null, id); break;
      case 'add-suggested': addSuggested(id); break;
      case 'add-meal': mealDialog(null, id); break;
      case 'edit-meal': mealDialog(state.meals.filter(function (x) { return x.id === id; })[0]); break;
      case 'add-food': foodDialog(null, id); break;
      case 'edit-food': { var fd = C.foodById(state, id); if (fd) foodDialog(fd); break; }
      case 'food-refill': { var fr = C.foodById(state, id); if (fr) refillDialog(fr, b.getAttribute('data-pet')); break; }
      case 'food-count': { var fc = C.foodById(state, id); if (fc) countDialog(fc); break; }
      case 'add-med': medDialog(null, id); break;
      case 'edit-med': { var md = C.medById(state, id); if (md) medDialog(md); break; }
      case 'dose-give': { var mg = C.medById(state, id); if (mg) doseDialog(mg, false); break; }
      case 'dose-skip': { var ms = C.medById(state, id); if (ms) doseDialog(ms, true); break; }
      case 'dose-undo': {
        var i = +b.getAttribute('data-n');
        change(t('doseUndone'), function () {
          var md2 = C.medById(state, id), rec = md2.given.filter(function (g) { return g.i === i; })[0];
          C.undoDose(md2, i);
          // The history line for that dose goes too.
          if (rec) state.log = state.log.filter(function (en) { return !(en.type === 'dose' && en.medId === id && en.at === rec.at); });
        });
        break;
      }
      case 'del-log': change(t('deleted'), function () { C.deleteLog(state, id); }); break;
      case 'hist-type': ui.histType = id; render(); break;
      case 'cost-pet': ui.costPet = id; render(); break;
      case 'sit-pet': {
        var s = sitterDefaults(), j = s.pets.indexOf(id);
        if (j >= 0) s.pets.splice(j, 1); else s.pets.push(id);
        render(); break;
      }
      case 'sit-share':
        if (navigator.share) navigator.share({ title: t('sitterTitle'), text: sitterText() }).catch(function () {});
        else copyText(sitterText());
        break;
      case 'sit-copy': copyText(sitterText()); break;
      case 'print': window.print(); break;
      case 'save-settings': saveSettings(); break;
      case 'export':
        download('petly-backup-' + td + '.json', 'application/json', JSON.stringify(Object.assign({ app: 'petly', exported: new Date().toISOString() }, state)));
        break;
      case 'export-csv':
        download('petly-' + td + '.csv', 'text/csv', C.toCSV(state, [t('csvDate'), t('csvPet'), t('csvType'), t('csvWhat'), t('csvWeight'), t('csvCost'), t('csvCategory'), t('csvBy'), t('csvNote')], function (en) {
          return logName(en);
        }));
        break;
      case 'export-ics':
        download('petly-care.ics', 'text/calendar', C.toICS(state, td, function (c, p) { return p.name + ': ' + careName(c); }));
        break;
      case 'erase':
        closeDialog();
        confirmDialog(t('eraseQ'), t('eraseHint'), t('eraseAll'), function () {
          change(t('erased'), function () { var st = state.settings; state = C.emptyState(); state.settings = st; location.hash = '#/'; });
        });
        break;
    }
  }

  function onInput(e) {
    var el = e.target;
    if (el.id === 'sit-extra') { sitterDefaults().extra = el.value; prefs.sitterNote = el.value; savePrefs(); var sh = $('#sheet'); if (sh) sh.innerHTML = sitterHTML(); }
  }
  function onChange(e) {
    var el = e.target;
    if (el.id === 'sit-from' || el.id === 'sit-to') {
      var s = sitterDefaults();
      if (C.isISO(el.value)) s[el.id === 'sit-from' ? 'from' : 'to'] = el.value;
      if (s.to < s.from) s.to = s.from;
      render();
      var again = $('#' + el.id); if (again) again.focus();
    }
  }

  function init() {
    loadAll();
    applyLang();
    applyTheme();
    render();
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    document.addEventListener('input', onInput);
    $('#lang').addEventListener('change', function (e) { setLang(e.target.value); });
    $('#theme-btn').addEventListener('click', function () { prefs.theme = isDark() ? 'light' : 'dark'; savePrefs(); applyTheme(); });
    $('#settings-btn').addEventListener('click', settingsDialog);
    $('#dialog-x').addEventListener('click', closeDialog);
    $('#backdrop').addEventListener('click', closeDialog);
    $('#toast-undo').addEventListener('click', function () { $('#toast').hidden = true; undo(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('#dialog').hidden) { closeDialog(); return; }
      if (e.key === 'Tab' && !$('#dialog').hidden) {
        var f = $$('#dialog button:not([disabled]), #dialog input:not([type="hidden"]), #dialog select, #dialog textarea, #dialog a[href]').filter(function (x) { return x.offsetParent !== null || x.id === 'dialog-x'; });
        if (f.length) {
          if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
          else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
        }
        return;
      }
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.ctrlKey || e.metaKey || e.altKey || !$('#dialog').hidden) return;
      var k = e.key.toLowerCase();
      if (k === 't') location.hash = '#/';
      else if (k === 'p') location.hash = '#/pets';
      else if (k === 'c') location.hash = '#/costs';
      else if (k === 's') location.hash = '#/sitter';
      else if (k === 'n') { e.preventDefault(); petDialog(null); }
      else if (k === 'l' && C.activePets(state).length) { e.preventDefault(); logDialog('weight', route().name === 'pet' ? route().id : null); }
      else if (k === 'z' && undoStack.length) undo();
    });
    window.addEventListener('hashchange', function () { ui.showLater = false; render(); window.scrollTo(0, 0); });
    window.addEventListener('storage', function (e) { if (e.key === DATA_KEY) { loadAll(); render(); } });
    // A new day, or a meal time passing, changes what is due: redraw when the app comes back and every few minutes.
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && $('#dialog').hidden) render(); });
    setInterval(function () { if ($('#dialog').hidden && document.visibilityState !== 'hidden' && !$('#view').contains(document.activeElement)) render(); }, 5 * 60e3);
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      if (mq.addEventListener) mq.addEventListener('change', applyTheme);
    }
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {});
  }

  init();
})();
