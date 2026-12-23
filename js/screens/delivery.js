/* ==========================================================
   D-series · Customer delivery flow
   D1 Set Locations → D2 Item → D3 Vehicle & Plan → D4 Schedule
   → D5 Review → D6 Finding Driver → D7 Driver on the Way → D8 Delivered
   ========================================================== */
const RT = {
  d1: { route: [[108, 352], [108, 268], [204, 254], [236, 196], [300, 172]], pick: [108, 352], drop: [300, 172], me: [108, 352] },
  d7: { route: [[92, 440], [92, 340], [200, 328], [232, 262], [300, 236]], pick: [92, 440], drop: [300, 236], approach: [[262, 404], [196, 420], [140, 432], [92, 440]] },
  d6: { radar: [195, 300], pick: [195, 300] },
};
const SLOT_LABEL = { '9–11 AM': '9–11 AM', '11–1 PM': '11 AM–1 PM', '2–4 PM': '2–4 PM', '4–6 PM': '4–6 PM' };
const SLOT_START = { '9–11 AM': 9, '11–1 PM': 11, '2–4 PM': 14, '4–6 PM': 16 };
const isoDay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const parseIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
function whenLabel(d = st.draft) {
  if (d.when === 'now') return d.plan === 'fast' ? 'Now · within 30 min' : 'Today · by 6 PM';
  const dt = parseIso(d.date || isoDay(new Date(Date.now() + 864e5)));
  return `${dt.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })} · ${SLOT_LABEL[d.slot]}`;
}
const photoCount = () => Object.values(st.draft.photos).filter(Boolean).length;
// "No. 12, Pyay Rd, Kamayut" → "No. 12, Pyay Rd"; "Junction City, Bogyoke Rd" → "Junction City"
const shortAddr = s => { const p = (s || '').split(',').map(x => x.trim()); return /^No\.?\s*\d/i.test(p[0]) && p[1] ? `${p[0]}, ${p[1]}` : p[0]; };

/* ---------- Location search sheet ---------- */
function locSheet(which) {
  const isPick = which === 'pickup';
  const rows = (q = '') => {
    const res = DATA.places.filter(p => (p.name + p.addr).toLowerCase().includes(q.toLowerCase()));
    return (isPick && !q ? UI.row({ icon: 'locate-fixed', tile: 'round soft', title: 'Use current location', sub: 'Kamayut · accurate to 12 m', act: 'locPick', v: 'Current location · Kamayut' }) : '') +
      (!q ? Object.values(DATA.savedPlaces).map(s => UI.row({ icon: s.label === 'Home' ? 'house' : 'briefcase', tile: 'round', title: s.label, sub: s.addr, act: 'locPick', v: s.addr })).join('') : '') +
      (res.map(p => UI.row({ icon: p.icon, tile: 'round', title: p.name, sub: `${p.addr} · ${p.km} km`, act: 'locPick', v: `${p.name}, ${p.addr.split(',')[0]}` })).join('') ||
        `<div class="empty" style="padding:24px 0">${''}<h3 style="font-size:16px">No places found</h3><p style="margin-bottom:0">Try a street, township or landmark.</p></div>`);
  };
  sheet({
    title: isPick ? 'Pick-up location' : 'Where to?',
    body: `<div class="search" style="margin-bottom:6px">${ic('search')}<input placeholder="Search street, place or township" aria-label="Search location" data-q autofocus></div><div class="list" data-rows style="max-height:380px;overflow:auto">${rows()}</div>`,
    acts: {
      input(t, e, ov) { if (t.matches('[data-q]')) $('[data-rows]', ov.el).innerHTML = rows(t.value); },
      locPick(el, e, ov) { st.draft[which] = el.dataset.v; closeOv(ov); refresh(); toast(`${isPick ? 'Pick-up' : 'Drop-off'} set`, { icon: 'map-pin', ms: 1600 }); },
    },
  });
}

/* ---------- Photo capture (shared with driver flow) ---------- */
function capturePhoto(onDone) {
  const run = () => {
    const ov = sheet({
      title: 'Take photo', close: true,
      body: `<div class="cam" style="height:300px;margin:0;display:grid;place-items:center;background:#14152a"><div style="width:62%;opacity:.95">${ART.box('Right')}</div>
        <i class="corner" style="top:16px;left:16px;border-right:0;border-bottom:0;border-radius:10px 0 0 0"></i><i class="corner" style="top:16px;right:16px;border-left:0;border-bottom:0;border-radius:0 10px 0 0"></i><i class="corner" style="bottom:16px;left:16px;border-right:0;border-top:0;border-radius:0 0 0 10px"></i><i class="corner" style="bottom:16px;right:16px;border-left:0;border-top:0;border-radius:0 0 10px 0"></i>
        <span class="pill" style="position:absolute;top:14px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.5);color:#fff">${ic('scan-line')}Align the item inside the frame</span></div>`,
      foot: `<div style="display:flex;align-items:center;justify-content:center;gap:40px"><button class="icon-btn" data-ov-close aria-label="Cancel">${ic('x')}</button><button data-ov-act="shoot" aria-label="Take photo" style="width:74px;height:74px;border-radius:50%;box-shadow:0 0 0 4px var(--primary);border:5px solid var(--surface);background:var(--primary)"></button><button class="icon-btn" data-ov-act="flip" data-keep="1" aria-label="Switch camera">${ic('refresh-cw')}</button></div>`,
      acts: { shoot() { onDone(); }, flip() { toast('Switched camera', { tone: 'info', icon: 'refresh-cw', ms: 1200 }); return false; } },
    });
    return ov;
  };
  st.perms.cam ? run() : askPerm('cam', run);
}
function viewPhoto(side, art) {
  modal({ title: side ? `${side} photo` : 'Proof of delivery', top: `<div style="border-radius:20px;overflow:hidden;height:220px;margin:-8px -4px 16px">${art || ART.box(side)}</div>`, text: side ? 'Visible to your driver for pick-up verification.' : `Taken at Junction City · ${clockIn(-2)} · GPS verified`, actions: [{ label: 'Done' }] });
}

/* ================= D1 · Set Locations ================= */
screen('d1', {
  title: 'Set locations', group: 'D',
  render() {
    const d = st.draft, has = d.pickup && d.dropoff;
    return `${MAP.view(has ? { route: RT.d1.route, pick: RT.d1.pick, drop: RT.d1.drop } : { me: RT.d1.me })}
      <div class="map-top">${UI.ib('chevron-left', { back: true, cls: 'float', label: 'Back' })}<span class="grow"></span>${UI.ib('locate-fixed', { act: 'locate', cls: 'float', label: 'Use my location' })}</div>
      <div class="dock" style="height:53%">
        <div class="grab"></div>
        <div class="body">
          ${UI.steps(5, 1)}
          <div class="hstack" style="justify-content:space-between;margin:6px 0 14px"><h2 class="h2">Send a package</h2>${UI.pill('Step 1 of 5', 'info')}</div>
          <div class="card flat" style="padding:6px 6px 6px 0;display:flex;align-items:center">
            <div style="flex:1">
              <button class="row tap" data-act="editLoc" data-v="pickup" style="width:100%;text-align:left;margin:0;min-height:56px;padding:6px 12px"><span class="tile round soft" style="width:34px;height:34px">${ic('map-pin')}</span><span class="ti"><span style="margin:0;font-size:12px">Pick-up</span><b>${esc(d.pickup || 'Set pick-up location')}</b></span></button>
              <div style="height:1px;background:var(--line);margin-left:58px"></div>
              <button class="row tap" data-act="editLoc" data-v="dropoff" style="width:100%;text-align:left;margin:0;min-height:56px;padding:6px 12px"><span class="tile round amber" style="width:34px;height:34px">${ic('navigation')}</span><span class="ti"><span style="margin:0;font-size:12px">Drop-off</span><b style="${d.dropoff ? '' : 'color:var(--subtle);font-weight:500'}">${esc(d.dropoff || 'Where should it go?')}</b></span></button>
            </div>
            <button class="icon-btn sm" data-act="swap" aria-label="Swap pick-up and drop-off" style="margin-right:6px">${ic('repeat')}</button>
          </div>
          <div class="sec">Saved places</div>
          <div class="chips">${UI.chip('Home', { icon: 'house', act: 'saved', v: 'home', on: d.dropoff === DATA.savedPlaces.home.addr })}${UI.chip('Work', { icon: 'briefcase', act: 'saved', v: 'work', on: d.dropoff === DATA.savedPlaces.work.addr })}${UI.chip('Add place', { icon: 'plus', act: 'addPlace' })}</div>
          <div class="sec">Suggested</div>
          <div class="list">${DATA.places.slice(0, 3).map(p => UI.row({ icon: p.icon, tile: 'round', title: p.name, sub: `${p.addr} · ${p.km} km`, act: 'suggest', v: `${p.name}, ${p.addr.split(',')[0]}`, chev: true })).join('')}</div>
        </div>
        <footer class="foot">${UI.btn('Confirm Locations', { act: 'next', disabled: !has, iconR: 'arrow-right' })}</footer>
      </div>`;
  },
  mount() { if (!st.perms.loc) later(() => askPerm('loc', () => { st.draft.pickup = 'Current location · Kamayut'; refresh(); toast('Location found · Kamayut', { icon: 'locate-fixed' }); }), 700); },
  on: {
    editLoc(el) { locSheet(el.dataset.v); },
    swap() { const d = st.draft; if (!d.dropoff) return toast('Add a drop-off first', { tone: 'info', icon: 'navigation' }); [d.pickup, d.dropoff] = [d.dropoff, d.pickup]; refresh(); },
    saved(el) { st.draft.dropoff = DATA.savedPlaces[el.dataset.v].addr; refresh(); },
    suggest(el) { st.draft.dropoff = el.dataset.v; refresh(); },
    addPlace() { addPlaceSheet(); },
    locate() { const ok = () => { st.draft.pickup = 'Current location · Kamayut'; refresh(); toast('Pick-up set to your location', { icon: 'locate-fixed' }); }; st.perms.loc ? ok() : askPerm('loc', ok); },
    next() { go('d2'); },
  },
});
function addPlaceSheet(onSave) {
  sheet({
    title: 'Save a place', body: UI.field({ label: 'Name', id: 'np-name', ph: 'e.g. Grandma’s house', icon: 'bookmark' }) + UI.field({ label: 'Address', id: 'np-addr', ph: 'Street, ward, township', icon: 'map-pin' }) + `<div class="chips">${['Home', 'Work', 'Family', 'Other'].map((x, i) => UI.chip(x, { on: i === 2, act: 'npTag', cls: 'sm' })).join('')}</div>`,
    actions: [{ label: 'Save Place', run: (b, ov) => { const n = $('#np-name', ov.el).value.trim(), a = $('#np-addr', ov.el).value.trim(); if (!n || !a) { if (!n) fieldError($('#np-name', ov.el), 'Give this place a name'); if (!a) fieldError($('#np-addr', ov.el), 'Enter an address'); return false; } onSave ? onSave(n, a) : (st.draft.dropoff = `${a}`, refresh()); toast(`“${esc(n)}” saved to your places`, { icon: 'heart' }); } }],
    acts: { npTag(el) { $$('.chip', el.parentElement).forEach(c => c.classList.toggle('on', c === el)); } },
  });
}

/* ================= D2 · Item Details ================= */
screen('d2', {
  title: 'Item details', group: 'D', parent: 'd1',
  render() {
    const d = st.draft, n = photoCount();
    return `${UI.bar({ title: 'Item Details' })}
      <main class="body">
        ${UI.stepper(5, 2, 'What are you sending?')}
        ${UI.field({ label: 'Item name', id: 'item', bind: 'draft.item', value: d.item, icon: 'package', ph: 'e.g. Phone (boxed), documents' })}
        <span class="label">Category</span>
        ${UI.chips(DATA.categories.map(c => ({ v: c.id, label: c.id, icon: c.icon })), d.category, 'cat')}
        <div class="field half mt">
          <div>${UI.select({ label: 'Size', icon: 'ruler', value: d.size, act: 'size' })}</div>
          <div>${UI.select({ label: 'Weight', icon: 'weight', value: d.weight, act: 'weight' })}</div>
        </div>
        <div class="sec" style="margin-top:4px">4 side photos <small class="num" id="pc">${n} / 4</small></div>
        <div class="photos" id="photos">${['Front', 'Back', 'Left', 'Right'].map(s => UI.photoTile(s, d.photos[s], { rm: 'rmPhoto' })).join('')}</div>
        <div class="hint" id="ph-hint">${ic('info')}Drivers check these photos at pick-up.</div>
        <div class="card flat mt" style="display:flex;align-items:center;gap:14px">
          <span class="tile round warn">${ic('triangle-alert')}</span><span class="grow"><b style="display:block;font-size:15px">Fragile item</b><span class="muted" style="font-size:13px">Driver will handle with care</span></span>${UI.toggle(d.fragile, 'fragile', { label: 'Fragile item' })}
        </div>
      </main>
      <footer class="foot">${UI.btn('Continue', { act: 'next', iconR: 'arrow-right' })}</footer>`;
  },
  on: {
    cat(el) { st.draft.category = el.dataset.v; $$('[data-act="cat"]', R.el).forEach(c => c.classList.toggle('on', c === el)); },
    size() { sheet({ title: 'Package size', body: DATA.sizes.map(s => `<div class="opt ${s.id === st.draft.size ? 'on' : ''}" data-ov-act="pick" data-v="${s.id}">${UI.radio(s.id === st.draft.size)}<span class="ti">${s.id}<span>${s.sub}</span></span></div>`).join(''), acts: { pick(el) { st.draft.size = el.dataset.v; refresh(); } } }); },
    weight() { pickSheet({ title: 'Approximate weight', items: DATA.weights, cur: st.draft.weight, onPick: v => { st.draft.weight = v; const kg = parseFloat(v.replace('~', '')); const veh = DATA.vehicles.find(x => x.id === st.draft.vehicle); if (kg > veh.max) { st.draft.vehicle = DATA.vehicles.find(x => x.max >= kg).id; toast(`Vehicle changed to ${DATA.vehicles.find(x => x.id === st.draft.vehicle).name} for this weight`, { tone: 'info', icon: 'truck' }); } refresh(); } }); },
    fragile(el) { st.draft.fragile = !st.draft.fragile; el.classList.toggle('on', st.draft.fragile); },
    addPhoto(el) {
      const side = el.dataset.v;
      capturePhoto(() => { st.draft.photos[side] = 1; refresh(); const t = $(`.ph[data-v="${side}"]`, R.el); t && t.classList.add('flash'); toast(`${side} photo added`, { icon: 'camera', ms: 1400 }); });
    },
    rmPhoto(el, e) { e.stopPropagation(); st.draft.photos[el.dataset.v] = 0; refresh(); },
    viewPhoto(el) { viewPhoto(el.dataset.v); },
    next() {
      const name = $('#item', R.el);
      if (!st.draft.item.trim()) { fieldError(name, 'Tell the driver what you’re sending'); name.focus(); return; }
      if (photoCount() < 4) { const h = $('#ph-hint', R.el); h.className = 'hint err'; h.innerHTML = `${ic('circle-alert')}Add all 4 side photos to continue (${photoCount()}/4).`; $('#photos', R.el).animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 260); return; }
      go('d3');
    },
  },
});

/* ================= D3 · Vehicle & Plan ================= */
screen('d3', {
  title: 'Vehicle & plan', group: 'D', parent: 'd2',
  render() {
    const d = st.draft, kg = parseFloat(d.weight.replace('~', '')), price = priceFor(d.vehicle, d.plan);
    return `${UI.bar({ title: 'Choose Vehicle' })}
      <main class="body">
        ${UI.stepper(5, 3, 'Vehicle & plan')}
        <span class="label">Delivery plan</span>
        ${UI.seg([{ v: 'fast', label: 'Fast', icon: 'zap' }, { v: 'normal', label: 'Normal', icon: 'clock' }], d.plan, 'plan')}
        <div class="hint" style="margin-bottom:18px">${d.plan === 'fast' ? `${ic('zap')}Picked up within 30 min · +500 Ks` : `${ic('clock')}Picked up today · delivered same day`}</div>
        <span class="label">Vehicle</span>
        <div class="stack">${DATA.vehicles.map(v => { const tooHeavy = kg > v.max, sel = v.id === d.vehicle; return `<button class="card vcard tap ${sel ? 'sel' : ''}" data-act="veh" data-v="${v.id}" ${tooHeavy ? 'disabled style="opacity:.5"' : ''} style="text-align:left;width:100%"><span class="tile">${ic(v.icon)}</span><span class="grow"><b style="display:block;font-size:16px">${v.name}</b><span class="muted" style="font-size:13px">${v.cap} · ${tooHeavy ? 'Too light for this item' : `${v.eta} min away`}</span></span><span style="text-align:right"><b class="num" style="display:block;font-size:16px">${ks(priceFor(v.id, d.plan))}</b>${sel ? `<span class="pill navy" style="height:22px;margin-top:4px;font-size:11px">${ic('check')}Selected</span>` : ''}</span></button>`; }).join('')}</div>
        <div class="notice mt">${ic('info')}<span>Price includes distance (6.4 km) and plan fee. Promo codes are applied at review.</span></div>
      </main>
      <footer class="foot">${UI.btn(`Continue · ${ks(price)}`, { act: 'next' })}</footer>`;
  },
  on: {
    plan(el) { st.draft.plan = el.dataset.v; refresh(); },
    veh(el) { st.draft.vehicle = el.dataset.v; refresh(); },
    next() { go('d4'); },
  },
});

/* ================= D4 · Date, Time & Note ================= */
let calView = null;
function calendarHTML() {
  const d = st.draft, t0 = today0(), max = new Date(t0); max.setDate(max.getDate() + 45);
  if (!calView) { const s = parseIso(d.date); calView = { y: s.getFullYear(), m: s.getMonth() }; }
  const first = new Date(calView.y, calView.m, 1), off = (first.getDay() + 6) % 7, n = new Date(calView.y, calView.m + 1, 0).getDate();
  const canPrev = calView.y > t0.getFullYear() || calView.m > t0.getMonth();
  const canNext = new Date(calView.y, calView.m + 1, 1) <= max;
  let cells = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<span class="dow">${x}</span>`).join('') + '<span></span>'.repeat(off);
  for (let i = 1; i <= n; i++) {
    const dt = new Date(calView.y, calView.m, i), id = isoDay(dt), dis = dt < t0 || dt > max;
    cells += `<button class="${cx(id === d.date && 'on', +dt === +t0 && 'today')}" data-act="day" data-v="${id}" ${dis ? 'disabled' : ''} aria-label="${dt.toDateString()}">${i}</button>`;
  }
  return `<div class="card cal"><div class="cal-h"><b>${first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</b><span class="hstack gap-s">${UI.ib('chevron-left', { act: 'calPrev', cls: 'sm', label: 'Previous month' }).replace('<button', `<button ${canPrev ? '' : 'disabled style="opacity:.35"'}`)}${UI.ib('chevron-right', { act: 'calNext', cls: 'sm', label: 'Next month' }).replace('<button', `<button ${canNext ? '' : 'disabled style="opacity:.35"'}`)}</span></div><div class="cal-g">${cells}</div></div>`;
}
screen('d4', {
  title: 'Date, time & note', group: 'D', parent: 'd3',
  render() {
    const d = st.draft;
    if (!d.date) { const t = new Date(); t.setDate(t.getDate() + 1); d.date = isoDay(t); }
    const isToday = d.date === isoDay(new Date()), h = new Date().getHours();
    return `${UI.bar({ title: 'Schedule' })}
      <main class="body">
        ${UI.stepper(5, 4, 'When & notes')}
        ${UI.seg([{ v: 'now', label: 'Send now', icon: 'zap' }, { v: 'schedule', label: 'Schedule', icon: 'calendar' }], d.when, 'when')}
        <div class="mt">${d.when === 'schedule' ? `${calendarHTML()}
          <div class="sec">Pick-up window <small>${parseIso(d.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}</small></div>
          <div class="slots">${DATA.slots.map(s => `<button class="chip ${s === d.slot ? 'on' : ''}" data-act="slot" data-v="${s}" ${isToday && h >= SLOT_START[s] ? 'disabled' : ''}>${s}</button>`).join('')}</div>`
        : `<div class="card" style="display:flex;gap:14px;align-items:center"><span class="tile lg ${d.plan === 'fast' ? 'navy' : 'soft'}">${ic(d.plan === 'fast' ? 'zap' : 'clock')}</span><span class="grow"><b style="display:block;font-size:16px">${d.plan === 'fast' ? 'Pick-up within 30 min' : 'Pick-up today'}</b><span class="muted" style="font-size:13.5px">${d.plan === 'fast' ? '3 drivers nearby in Kamayut' : 'A driver will collect before 6 PM'}</span></span></div>`}</div>
        <div class="sec">Note for driver <small>Optional</small></div>
        ${UI.area({ id: 'note', bind: 'draft.note', value: d.note, ph: 'Gate code, landmark, who to ask for…', max: 200, rows: 2, icon: 'sticky-note', counter: true })}
        <div class="chips">${['Please call before arriving.', 'Leave at reception', 'Ring the bell twice'].map(x => UI.chip(x, { act: 'qnote', cls: 'sm' })).join('')}</div>
      </main>
      <footer class="foot">${UI.btn('Continue', { act: 'next', iconR: 'arrow-right' })}</footer>`;
  },
  on: {
    when(el) { st.draft.when = el.dataset.v; refresh(); },
    day(el) { st.draft.date = el.dataset.v; const h = new Date().getHours(); if (el.dataset.v === isoDay(new Date()) && h >= SLOT_START[st.draft.slot]) st.draft.slot = DATA.slots.find(s => SLOT_START[s] > h) || st.draft.slot; refresh(); },
    calPrev() { calView.m--; if (calView.m < 0) { calView.m = 11; calView.y--; } refresh(); },
    calNext() { calView.m++; if (calView.m > 11) { calView.m = 0; calView.y++; } refresh(); },
    slot(el) { st.draft.slot = el.dataset.v; $$('[data-act="slot"]', R.el).forEach(c => c.classList.toggle('on', c === el)); },
    qnote(el) { const t = $('#note', R.el); t.value = el.textContent; st.draft.note = t.value; $('[data-count="note"]', R.el).textContent = t.value.length; },
    next() { if (st.draft.when === 'schedule' && st.draft.date === isoDay(new Date()) && new Date().getHours() >= SLOT_START[st.draft.slot]) return toast('Pick a time window that hasn’t passed', { tone: 'err' }); go('d5'); },
  },
  mount() { const s = parseIso(st.draft.date || isoDay(new Date())); if (!calView) calView = { y: s.getFullYear(), m: s.getMonth() }; },
});

/* ================= D5 · Review & Price ================= */
screen('d5', {
  title: 'Review & price', group: 'D', parent: 'd4',
  render() {
    const d = st.draft, q = quote(), pay = DATA.payments.find(p => p.id === d.payment);
    return `${UI.bar({ title: 'Review Order' })}
      <main class="body">
        ${UI.stepper(5, 5, 'Review & confirm')}
        <div class="card">${UI.route(d.pickup, d.dropoff || 'Junction City, Bogyoke Rd', { edit: 'editRoute' })}</div>
        <div class="card" style="display:flex;gap:14px;align-items:center">
          <div class="ph" style="width:64px;flex:none" data-act="viewPhoto" data-v="Front">${ART.box('Front')}</div>
          <div class="grow"><b style="display:block;font-size:16px">${esc(d.item)}</b><span class="muted" style="font-size:13px">${d.category} · ${d.size} · ${d.weight}${d.fragile ? ' · Fragile' : ''}</span><div class="mt-s">${UI.pill('4 photos', 'ok', 'check')}</div></div>
          <button class="link" data-act="editItem">Edit</button>
        </div>
        <div class="card">
          <div class="kv"><span>Vehicle · Plan</span><b>${q.vehicle.name} · ${d.plan === 'fast' ? 'Fast' : 'Normal'} <button class="link" data-act="editVeh" style="margin-left:6px">Edit</button></b></div>
          <div class="kv"><span>Pick-up time</span><b>${whenLabel()} <button class="link" data-act="editWhen" style="margin-left:6px">Edit</button></b></div>
          ${d.note ? `<div class="kv"><span>Note</span><b style="font-weight:500;max-width:60%">“${esc(d.note)}”</b></div>` : ''}
          <hr class="divider">
          <div class="kv"><span>Delivery fee · 6.4 km</span><b class="num">${ks(q.fee)}</b></div>
          ${q.fast ? `<div class="kv"><span>Fast plan</span><b class="num">${ks(q.fast)}</b></div>` : ''}
          ${q.promo ? `<div class="kv"><span>${q.promoLabel}</span><b class="num neg">– ${ks(q.promo)}</b></div>` : ''}
          <div class="kv total"><span>Total</span><b class="num">${ks(q.total)}</b></div>
        </div>
        <button class="card row tap" data-act="promo" style="width:100%;text-align:left;padding:12px 16px">
          <span class="tile round amber">${ic('tag')}</span><span class="ti"><b>${d.voucher === 'fd' ? 'Free delivery voucher' : d.promo ? `${d.promo} applied` : 'Add promo or voucher'}</b><span>${d.voucher || d.promo ? 'Tap to change' : `${st.vouchers.length ? st.vouchers.length + ' voucher available' : 'Codes, gift token vouchers'}`}</span></span>${ic('chevron-right', 'chev')}
        </button>
        <button class="card row tap" data-act="payment" style="width:100%;text-align:left;padding:12px 16px">
          <span class="tile round soft">${ic(pay.icon)}</span><span class="ti"><b>${pay.name}</b><span>Change payment method</span></span>${ic('chevron-right', 'chev')}
        </button>
        <p class="hint" style="justify-content:center;margin-top:16px">${ic('shield-check')}<span>Insured up to 300,000 Ks<br>Free to cancel until a driver accepts, then 500 Ks</span></p>
      </main>
      <footer class="foot">${UI.btn(`Confirm & Request`, { act: 'confirm', icon: 'send' })}</footer>`;
  },
  on: {
    editRoute() { go('d1'); }, editItem() { go('d2'); }, editVeh() { go('d3'); }, editWhen() { go('d4'); },
    viewPhoto(el) { viewPhoto(el.dataset.v); },
    promo() { promoSheet(); },
    payment() { paymentSheet(() => refresh()); },
    confirm() { confirmPayment(); },
  },
});
function promoSheet() {
  const d = st.draft;
  sheet({
    title: 'Promo & vouchers',
    body: `<div class="field"><div class="input">${ic('tag')}<input id="pc-in" placeholder="Enter promo code" value="${d.promo || ''}" style="text-transform:uppercase" aria-label="Promo code"><button class="btn btn-soft sm" data-ov-act="apply" data-keep="1">Apply</button></div></div>
      <div class="sec">Available</div>
      <div class="opt ${d.promo === 'NEW20' && !d.voucher ? 'on' : ''}" data-ov-act="use" data-v="NEW20">${UI.radio(d.promo === 'NEW20' && !d.voucher)}<span class="ti">NEW20 · 20% off<span>New user · first 3 deliveries</span></span></div>
      ${st.vouchers.includes('fd') ? `<div class="opt ${d.voucher === 'fd' ? 'on' : ''}" data-ov-act="use" data-v="fd">${UI.radio(d.voucher === 'fd')}<span class="ti">Free delivery voucher<span>From gift tokens · any 2-wheel order</span></span></div>` : `<div class="opt" data-ov-act="tokens">${ic('gift')}<span class="ti">Exchange gift tokens<span>You have ${fmt(st.tokens)} tokens</span></span>${ic('chevron-right')}</div>`}
      <div class="opt ${!d.promo && !d.voucher ? 'on' : ''}" data-ov-act="use" data-v="">${UI.radio(!d.promo && !d.voucher)}<span class="ti">No promo</span></div>`,
    acts: {
      use(el) { const v = el.dataset.v; d.voucher = v === 'fd' ? 'fd' : null; d.promo = v === 'NEW20' ? 'NEW20' : (v === 'fd' ? d.promo : null); if (v === 'fd' && d.vehicle !== 'bike') { d.vehicle = 'bike'; toast('Voucher applies to 2 wheels — vehicle updated', { tone: 'info' }); } refresh(); },
      tokens() { go('h2'); },
      apply(el, ov) { const i = $('#pc-in', ov.el), v = i.value.trim().toUpperCase(); if (v === 'NEW20') { d.promo = 'NEW20'; d.voucher = null; closeOv(ov); refresh(); toast('Promo NEW20 applied · 20% off'); } else { fieldError(i, v ? `“${esc(v)}” isn’t a valid code` : 'Enter a code'); } return false; },
    },
  });
}
function paymentSheet(after) {
  sheet({
    title: 'Payment method',
    body: DATA.payments.map(p => `<div class="opt ${p.id === st.draft.payment ? 'on' : ''}" data-ov-act="pay" data-v="${p.id}"><span class="tile round" style="${p.color ? `background:${p.color};color:#fff` : ''}">${ic(p.icon)}</span><span class="ti">${p.name}<span>${p.sub}</span></span>${UI.radio(p.id === st.draft.payment)}</div>`).join(''),
    acts: { pay(el) { const p = DATA.payments.find(x => x.id === el.dataset.v); if (p.sub === 'Tap to link') { toast(`${p.name} linked`, { icon: 'smartphone' }); p.sub = 'Linked · 09 •••• 214'; } st.draft.payment = p.id; after && after(); } },
  });
}
function confirmPayment() {
  const q = quote(), pay = DATA.payments.find(p => p.id === st.draft.payment);
  modal({
    icon: pay.id === 'cash' ? 'banknote' : 'smartphone', title: `Confirm ${ks(q.total)}?`,
    text: pay.id === 'cash' ? 'Pay cash to the driver at pick-up. You’ll get a receipt by email.' : `We’ll charge ${pay.name} once a driver accepts. You’ll get a receipt by email.`,
    body: `<div class="input disabled" style="height:48px">${ic(pay.icon)}<span style="font-weight:600;color:var(--ink)">${pay.name}</span></div>`,
    actions: [
      { label: 'Confirm & Request', run: () => placeOrder() },
      { label: 'Change Method', kind: 'outline', run: () => setTimeout(() => paymentSheet(() => { refresh(); confirmPayment(); }), 240) },
    ],
  });
}
function placeOrder() {
  const d = st.draft, q = quote();
  st.order = { id: newPackageNo(), phase: 'searching', from: d.pickup, to: d.dropoff || 'Junction City, Bogyoke Rd', price: q.total, item: d.item, meta: `${d.category} · ${d.size} · ${d.weight}`, vehicle: `${q.vehicle.name} · ${d.plan === 'fast' ? 'Fast' : 'Normal'}`, pay: DATA.payments.find(p => p.id === d.payment).name, plan: d.plan, vid: d.vehicle, rating: 0, tags: [] };
  if (d.voucher === 'fd') { st.vouchers = st.vouchers.filter(v => v !== 'fd'); const r = st.exRecords.find(x => x.st === 'Unused' && x.title === 'Free delivery'); r && (r.st = 'Used'); }
  reset('d6', {}, { under: ['b1'], anim: 'up' });
}

/* ================= D6 · Finding a Driver ================= */
screen('d6', {
  title: 'Finding a driver', group: 'D',
  render(p) {
    const o = st.order || { id: 'DL-4827-3918', from: st.draft.pickup, to: st.draft.dropoff || 'Junction City, Bogyoke Rd', plan: st.draft.plan };
    const none = p.none;
    return `${MAP.view({ radar: RT.d6.radar, pick: RT.d6.pick, radarPaused: none, orders: none ? [] : [] , extra: none ? '' : `<div class="mk mk-drv" style="left:70px;top:170px;opacity:.55;transform:translate(-50%,-50%) scale(.7)">${ic('bike')}</div><div class="mk mk-drv" style="left:320px;top:410px;opacity:.55;transform:translate(-50%,-50%) scale(.7)">${ic('bike')}</div>` })}
      <div class="map-top">${UI.ib('x', { act: 'cancel', cls: 'float', label: 'Cancel request' })}<span class="grow"></span>${UI.pkgPill(o.id)}</div>
      <div class="dock" id="dock" style="height:auto">
        <div class="grab"></div>
        <div class="body" style="padding-top:16px;text-align:center" id="d6b">
          ${none ? `<div class="m-ic" style="width:64px;height:64px;margin:0 auto 12px;border-radius:50%;display:grid;place-items:center;background:var(--warning-soft);color:var(--warning)">${ic('steering', '')}</div>
            <h2 class="h2">No drivers available</h2><p class="lead" style="font-size:14px">All drivers near Kamayut are busy. Try again in a few minutes or switch to the Normal plan.</p>`
          : `<h2 class="h2">Finding a driver near you…</h2><p class="lead" style="font-size:14px;margin-top:4px">This usually takes less than a minute</p>
            <div class="steps" style="max-width:220px;margin:14px auto 18px" id="seek">${'<i></i>'.repeat(5)}</div>`}
          <div class="card flat" style="text-align:left;margin-top:${none ? 16 : 0}px">${UI.route(o.from, o.to)}</div>
        </div>
        <footer class="foot">${none ? UI.btn('Try Again', { act: 'retry', icon: 'refresh-cw' }) + (o.plan === 'fast' ? UI.btn('Switch to Normal Plan', { act: 'normal', kind: 'outline' }) : '') : UI.btn('Cancel Request', { act: 'cancel', kind: 'outline' })}</footer>
      </div>`;
  },
  mount(el, p) {
    if (p.none) return;
    if (!st.order) { st.order = { id: 'DL-4827-3918', phase: 'searching', from: st.draft.pickup, to: st.draft.dropoff || 'Junction City, Bogyoke Rd', price: quote().total, item: st.draft.item, meta: 'Electronics · Small · ~2 kg', vehicle: '2 wheels · Fast', pay: 'Cash on pick-up', plan: st.draft.plan, vid: 'bike', tags: [] }; }
    const bars = $$('#seek i', el); let i = 0;
    const tick = () => { if (i < bars.length) { bars[i].classList.add('cur'); i++; later(tick, 900); } };
    later(tick, 200);
    later(() => {
      const b = $('#d6b', el); if (!b) return;
      b.innerHTML = `<div class="fade-up">${UI.burst('navy')}<h2 class="h2 mt">Driver found!</h2><p class="lead" style="font-size:14px;margin-top:4px">Ko Aung accepted your order</p>
        <div class="card flat mt" style="display:flex;align-items:center;gap:12px;text-align:left">${UI.av('KA')}<span class="grow"><b style="display:block">${DATA.driver.name}</b><span class="muted" style="font-size:13px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${drvRide()} · <b style="color:var(--amber-700)">★</b> ${DATA.driver.rating}</span></span>${UI.pill(DATA.driver.plate, 'info')}</div></div>`;
      $('.foot', el).innerHTML = '';
      st.order.phase = 'coming';
      st.notifications.unshift({ id: Date.now(), type: 'Orders', icon: 'scooter', title: 'Driver assigned', text: 'Ko Aung is heading to your pick-up.', time: 'now', day: 'Today', unread: true, go: 'd7' });
      later(() => go('d7', {}, { replace: true, anim: 'fade' }), 1900);
    }, 5200);
  },
  on: {
    cancel() { cancelOrder(); },
    retry() { go('d6', {}, { replace: true, anim: 'fade' }); },
    normal() { st.draft.plan = 'normal'; if (st.order) { st.order.plan = 'normal'; st.order.vehicle = st.order.vehicle.replace('Fast', 'Normal'); st.order.price = Math.max(0, st.order.price - 400); } toast('Switched to Normal plan · price updated', { icon: 'clock' }); go('d6', {}, { replace: true, anim: 'fade' }); },
  },
});
function cancelOrder() {
  const assigned = st.order && st.order.phase !== 'searching';
  modal({
    icon: 'triangle-alert', tone: 'warn', title: 'Cancel this order?',
    text: assigned ? 'Your driver is already on the way. A 500 Ks cancellation fee applies.' : 'We’re still finding your driver, so there’s no fee to cancel now.',
    actions: [
      { label: 'Cancel Order', kind: 'danger', run: () => { const o = st.order; if (o) st.orders.unshift({ id: o.id, status: 'cancelled', when: 'Today · ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), from: shortAddr(o.from), to: shortAddr(o.to), fromFull: o.from, toFull: o.to, price: 0, item: o.item, meta: o.meta, pay: o.pay, vehicle: o.vehicle, timeline: [['Order requested', 'Today'], ['Cancelled by you', 'Just now']] }); st.order = null; reset('b1'); toast(assigned ? 'Order cancelled · 500 Ks fee applied' : 'Order cancelled · no fee charged', { icon: 'x' }); } },
      { label: 'Keep Order', kind: 'outline' },
    ],
  });
}

/* ================= D7 · Driver on the Way ================= */
const PHASES = ['coming', 'arrived', 'picked', 'delivering', 'delivered'];
const PH_UI = {
  coming: { top: 'Picking up at', title: 'The driver will arrive in', step: 1 },
  arrived: { top: 'Driver is at', title: 'Ko Aung has arrived', step: 1 },
  picked: { top: 'Item picked up from', title: 'Package collected', step: 2 },
  delivering: { top: 'Delivering to', title: 'Arriving at drop-off in', step: 3 },
  delivered: { top: 'Delivered to', title: 'Delivered', step: 4 },
};
screen('d7', {
  title: 'Driver on the way', group: 'D',
  render() {
    const o = st.order || (st.order = { id: 'DL-4827-3918', phase: 'coming', from: st.draft.pickup, to: st.draft.dropoff || 'Junction City, Bogyoke Rd', price: quote().total, item: st.draft.item, meta: 'Electronics · Small · ~2 kg', vehicle: '2 wheels · Fast', pay: 'Cash on pick-up', plan: 'fast', vid: 'bike', tags: [] });
    if (o.phase === 'searching') o.phase = 'coming';
    const ph = PH_UI[o.phase] || PH_UI.coming, beforePick = ['coming', 'arrived'].includes(o.phase);
    const drvAt = beforePick ? (o.phase === 'arrived' ? RT.d7.pick : RT.d7.approach[0]) : (o.phase === 'picked' ? RT.d7.pick : RT.d7.pick);
    const labels = ['Assigned', 'On the way', 'Picked up', 'Delivering', 'Delivered'];
    return `${MAP.view({ route: RT.d7.route, pick: RT.d7.pick, drop: RT.d7.drop, approach: beforePick ? RT.d7.approach : null, driver: drvAt, driverIcon: o.vid === 'car' ? 'car' : o.vid === 'box' ? 'truck' : 'bike' })}
      <div class="map-top"><div class="glass hstack" style="flex:1;border-radius:24px;padding:8px 8px 8px 8px;gap:10px">${UI.ib('chevron-left', { act: 'home', label: 'Back to Home', cls: 'sm' })}<span class="grow"><span class="muted" style="display:block;font-size:12px" id="d7top">${ph.top}</span><b style="display:block;font-size:15px" id="d7addr">${esc(shortAddr(beforePick ? o.from : o.to))}</b></span><button class="pill info" data-act="share" style="height:34px">${ic('share-2')}Share</button></div></div>
      <div class="dock" style="height:auto">
        <div class="grab"></div>
        <div class="body" style="padding-top:4px">
          <div class="card flat hstack" style="padding:8px 14px;justify-content:space-between"><span class="grow"><b style="display:block;font-size:15px" id="d7title">${ph.title}</b><button class="pkg-copy" data-act="copyNo" aria-label="Copy package number ${o.id}">Package <b class="num">#${o.id}</b>${ic('copy')}</button></span><span class="pill navy num" id="d7eta" style="${['arrived', 'picked'].includes(o.phase) ? 'display:none' : ''}">${o.phase === 'delivering' ? '18 min' : '3 min'}</span>${o.phase === 'arrived' ? UI.pill('At pick-up', 'ok', 'map-pin') : o.phase === 'picked' ? UI.pill('Picked up', 'ok', 'package-check') : ''}</div>
          <div class="hstack mt-s" style="gap:6px;margin:12px 2px 4px" id="d7steps">${labels.map((l, i) => `<div style="flex:1;text-align:center"><i style="display:block;height:5px;border-radius:3px;background:${i <= ph.step ? 'var(--primary)' : 'var(--surface-3)'};transition:background .4s"></i><small style="display:block;font-size:10.5px;margin-top:6px;color:${i === ph.step ? 'var(--ink)' : 'var(--muted)'};font-weight:${i === ph.step ? 650 : 500}">${l}</small></div>`).join('')}</div>
          <div class="card mt-s" style="padding:14px">
            <div class="hstack">${UI.av('KA')}<span class="grow"><b style="display:block;font-size:16px">${DATA.driver.name}</b><span class="muted" style="font-size:13px">${drvRide()}</span></span><span class="pill" style="box-shadow:inset 0 0 0 1.5px var(--ink);background:none;font-weight:700;letter-spacing:.02em">${DATA.driver.plate}</span></div>
            <div class="hstack" style="justify-content:space-between;margin:12px 0"><span class="hstack gap-s" style="font-size:13.5px">${UI.mini(5)}<b>${DATA.driver.rating}</b><span class="muted">· ${DATA.driver.trips} trips</span></span><b class="num" style="font-size:17px">${ks(o.price)}</b></div>
            <div class="hstack gap-s">${UI.btn('Chat with driver', { act: 'chat', icon: 'message-circle', cls: 'md' })}${UI.ib('phone', { act: 'call', label: 'Call driver' })}</div>
          </div>
          ${beforePick ? `<button class="btn btn-ghost mt-s" data-act="cancel" style="color:var(--error);font-size:14px">Cancel order</button>` : `<div class="hint" style="justify-content:center;margin-top:12px">${ic('shield-check')}Trip is GPS-tracked · ${esc(o.item)}</div>`}
        </div>
      </div>`;
  },
  mount(el) {
    const o = st.order; const set = (id, v) => { const x = $('#' + id, el); x && (x.textContent = v); };
    const runPhase = () => {
      if (o.phase === 'coming') {
        const stop = MAP.follow(el, 'approach', 'drv', { dur: 8000, onTick: f => set('d7eta', `${Math.max(1, Math.ceil(3 * (1 - f)))} min`), onDone: () => { o.phase = 'arrived'; toast('Ko Aung has arrived at pick-up', { icon: 'map-pin' }); refresh(); } });
        el._stops.push(stop);
      } else if (o.phase === 'arrived') later(() => { o.phase = 'picked'; toast('Package picked up · on the way to drop-off', { icon: 'package-check' }); refresh(); }, 3200);
      else if (o.phase === 'picked') later(() => { o.phase = 'delivering'; refresh(); }, 1800);
      else if (o.phase === 'delivering') {
        const stop = MAP.follow(el, 'route', 'drv', { dur: 10000, onTick: f => set('d7eta', `${Math.max(1, Math.ceil(18 * (1 - f)))} min`), onDone: () => { o.phase = 'delivered'; st.notifications.unshift({ id: Date.now(), type: 'Orders', icon: 'check', title: 'Package delivered', text: `Order #${o.id} was delivered.`, time: 'now', day: 'Today', unread: true, go: 'd8' }); later(() => go('d8', {}, { replace: true, anim: 'fade' }), 600); } });
        el._stops.push(stop);
      } else if (o.phase === 'delivered') later(() => go('d8', {}, { replace: true, anim: 'fade' }), 400);
    };
    el._stops = []; runPhase();
    return () => el._stops.forEach(f => f());
  },
  on: {
    home() { reset('b1'); toast('Tracking continues in the background', { tone: 'info', icon: 'scooter', tap: () => tab('tab-delivery') }); },
    chat() { chatSheet('Ko Aung', 'KA', ['Hi, I’m Ko Aung. I’ll be at Pyay Rd in about 3 minutes.'], ['I’m waiting at the gate', 'Please call when you arrive', 'Thank you!']); },
    call() { callModal('Ko Aung', 'KA', DATA.driver.phone); },
    cancel() { cancelOrder(); },
    copyNo() { try { navigator.clipboard.writeText(st.order.id).catch(() => {}); } catch (e) {} toast('Package number copied', { icon: 'copy', ms: 1500 }); },
    share() { try { navigator.clipboard.writeText('https://akkhara.app/t/' + trackKey(st.order)).catch(() => {}); } catch (e) {} toast('Live tracking link copied', { icon: 'copy' }); },
  },
});
function chatSheet(name, init, msgs, quick) {
  const now = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const log = msgs.map(m => ({ me: false, t: m, at: now() }));
  const draw = ov => { const box = $('[data-log]', ov.el); box.innerHTML = log.map(m => `<div class="bubble ${m.me ? 'me' : 'them'}">${esc(m.t)}<time>${m.at}</time></div>`).join(''); box.scrollTop = 1e5; };
  const send = (ov, t) => { if (!t.trim()) return; log.push({ me: true, t, at: now() }); draw(ov); const box = $('[data-log]', ov.el); box.insertAdjacentHTML('beforeend', '<div class="typing" data-typing><i></i><i></i><i></i></div>'); box.scrollTop = 1e5; setTimeout(() => { log.push({ me: false, t: /call/i.test(t) ? 'Sure, I’ll call you when I’m outside.' : /gate/i.test(t) ? 'Got it — see you at the gate.' : 'Okay, noted!', at: now() }); ov.el.isConnected && draw(ov); }, 1500); };
  sheet({
    title: name, lead: UI.av(init, 'sm'), sub: 'Usually replies in under a minute',
    body: `<div data-log style="height:260px;overflow:auto;padding:4px 0"></div><div class="chips scroll" style="margin-top:8px">${quick.map(q => UI.chip(q, { act: 'q', cls: 'sm' })).join('')}</div>`,
    foot: `<div class="search" style="padding-right:6px">${ic('message-circle')}<input placeholder="Message ${esc(name)}…" data-msg aria-label="Message"><button class="icon-btn sm solid" data-ov-act="send" data-keep="1" aria-label="Send">${ic('send-horizontal')}</button></div>`,
    mount(el, ov) { draw(ov); const i = $('[data-msg]', ov.el); i.addEventListener('keydown', e => { if (e.key === 'Enter') { send(ov, i.value); i.value = ''; } }); },
    acts: { q(el, e, ov) { send(ov, el.textContent); }, send(el, ov) { const i = $('[data-msg]', ov.el); send(ov, i.value); i.value = ''; return false; } },
  });
}
function callModal(name, init, number) {
  let s = 0, iv;
  modal({
    top: `<div class="av-ring" style="margin-bottom:14px">${UI.av(init, 'lg')}</div>`, title: name, text: `<span data-cs>Calling ${number}…</span>`,
    body: `<div class="hstack" style="justify-content:center;gap:18px;margin-top:6px">${UI.ib('mic', { act: 'mute', label: 'Mute' })}${UI.ib('volume-2', { act: 'spk', label: 'Speaker' })}</div>`,
    actions: [{ label: 'End Call', kind: 'danger', icon: 'phone' }],
    mount(el) { iv = setInterval(() => { s++; const x = $('[data-cs]', el); if (!x) return clearInterval(iv); if (s >= 2) x.textContent = `On call · 00:${String(s - 2).padStart(2, '0')}`; }, 1000); },
    onClose() { clearInterval(iv); },
  });
}
Object.assign(ACTIONS, { mute(el) { el.classList.toggle('solid'); }, spk(el) { el.classList.toggle('solid'); } });

/* ================= D8 · Delivered & Rate ================= */
screen('d8', {
  title: 'Delivered & rate', group: 'D',
  render() {
    const o = st.order || { id: 'DL-4827-3918', price: 2800, to: 'Junction City, Bogyoke Rd', from: 'No. 12, Pyay Rd, Kamayut', rating: 0, tags: [] };
    const r = o.rating || 0, tags = o.tags || [];
    const time = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    return `<main class="body" style="padding-top:70px;text-align:center">
        ${UI.burst()}
        <h1 class="h1 mt">Package delivered!</h1>
        <p class="lead" style="margin-top:6px">Delivered to Ma Thida at ${time}<br>#${o.id}</p>
        <button class="card row tap mt" data-act="proof" style="width:100%;text-align:left;padding:10px 14px"><span class="ph" style="width:58px;flex:none;border-radius:12px">${ART.proof()}</span><span class="ti"><span style="margin:0">Proof of delivery</span><b>Photo at ${esc(shortAddr(o.to))}</b></span>${ic('chevron-right', 'chev')}</button>
        <div class="card" style="margin-top:12px;text-align:center">
          <div style="display:flex;justify-content:center">${UI.av('KA', 'lg')}</div>
          <h3 class="h3 mt-s">How was Ko Aung?</h3><p class="muted" style="font-size:13.5px;margin:4px 0 10px">Your rating helps keep the service great</p>
          ${UI.stars(r)}
          <div class="mt-s" style="font:600 13px var(--font-ui);color:var(--amber-700);height:18px" id="rlabel">${['', 'Poor', 'Could be better', 'Okay', 'Good', 'Excellent!'][r]}</div>
          <div class="chips mt-s" style="justify-content:center">${['On time', 'Careful', 'Friendly', 'Fast', 'Polite'].map(t => UI.chip(t, { on: tags.includes(t), act: 'tag', cls: 'sm' })).join('')}</div>
          ${r && r < 4 ? `<div class="mt">${UI.area({ id: 'rv', ph: 'What could be better? (optional)', rows: 2, max: 200 })}</div>` : ''}
        </div>
        <div class="kv mt" style="padding:4px 4px"><span>Total paid · ${esc(o.pay || 'Cash on pick-up')}</span><b class="num">${ks(o.price)}</b></div>
      </main>
      <footer class="foot">${UI.btn('Submit Rating', { act: 'submit', disabled: !r })}<button class="btn btn-ghost" data-act="skip">Skip</button></footer>`;
  },
  on: {
    rate(el) { const o = st.order || (st.order = { id: 'DL-4827-3918', price: 2800, to: 'Junction City', from: 'Pyay Rd', tags: [] }); o.rating = +el.dataset.v; refresh(); const b = $$('.stars button', R.el)[o.rating - 1]; b && b.classList.add('pop'); },
    tag(el) { const o = st.order || (st.order = { tags: [] }); o.tags = o.tags || []; const t = el.dataset.v; o.tags = o.tags.includes(t) ? o.tags.filter(x => x !== t) : [...o.tags, t]; el.classList.toggle('on'); },
    proof() { viewPhoto(null, ART.proof()); },
    async submit(el) { await busy(el, 700); finishOrder(true); },
    skip() { finishOrder(false); },
  },
});
function finishOrder(rated) {
  const o = st.order;
  if (o) st.orders.unshift({ id: o.id, status: 'completed', when: 'Today · ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), from: shortAddr(o.from), to: shortAddr(o.to), fromFull: o.from, toFull: o.to, price: o.price, item: o.item || 'Phone (boxed)', meta: o.meta || 'Electronics · Small · ~2 kg', pay: o.pay || 'Cash', vehicle: o.vehicle || '2 wheels · Fast', timeline: [['Order requested', 'Today'], ['Picked up by Ko Aung', 'Today'], ['Delivered to Ma Thida', 'Just now']] });
  st.order = null; st.draft = newDraft(); calView = null;
  if (rated) { st.tokens += 20; }
  reset('b1');
  toast(rated ? 'Thanks for rating! +20 tokens added' : 'Delivery saved to your history', { icon: rated ? 'gift' : 'check' });
}
