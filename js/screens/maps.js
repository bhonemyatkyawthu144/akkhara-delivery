/* ==========================================================
   I-series · Map: Explore, Place detail, Favorite places
   ========================================================== */
const KIND_LABEL = { hotel: 'Hotels', food: 'Food', shop: 'Shops', hospital: 'Hospitals' };
const isFav = id => st.favorites.some(f => f.id === id);
function visiblePlaces() { const f = st.mapFilter; return DATA.places.filter(p => f.cats.includes(p.kind) && p.km <= (f.km >= 10 ? 99 : f.km * 3.2) && (!f.open || p.open) && (!f.favs || isFav(p.id))); }
function mapFilterSheet(after) {
  const f = JSON.parse(JSON.stringify(st.mapFilter));
  const count = () => DATA.places.filter(p => f.cats.includes(p.kind) && p.km <= (f.km >= 10 ? 99 : f.km * 3.2) && (!f.open || p.open) && (!f.favs || isFav(p.id))).length * 2;
  sheet({
    title: 'Filter places', right: `<button class="link" data-ov-act="reset" data-keep="1">Reset</button>`,
    body: `<span class="label">Category</span><div class="chips" data-cats>${Object.entries({ ...KIND_LABEL, food: 'Restaurants' }).map(([k, l]) => UI.chip(l, { on: f.cats.includes(k), act: 'cat', v: k, icon: { hotel: 'building-2', food: 'utensils', shop: 'shopping-bag', hospital: 'hospital' }[k] })).join('')}</div>
      <div class="sec">Distance <small data-km>Within ${f.km} km</small></div>
      <input type="range" min="1" max="10" value="${f.km}" data-range aria-label="Distance" style="width:100%;accent-color:var(--navy);height:28px">
      <div class="hstack" style="justify-content:space-between;font-size:12px;color:var(--muted)"><span>1 km</span><span>10 km</span></div>
      <div class="list mt">${UI.row({ icon: 'clock', tile: 'round', title: 'Open now', sub: 'Hide closed places', end: UI.toggle(f.open, 'tg', { v: 'open', label: 'Open now' }) })}${UI.row({ icon: 'heart', tile: 'round', title: 'Only favorites', sub: 'Places you saved', end: UI.toggle(f.favs, 'tg', { v: 'favs', label: 'Only favorites' }) })}</div>`,
    actions: [{ label: `Show ${count()} Places`, id: 'mf-cta', run: () => { st.mapFilter = f; after ? after() : refresh(); } }],
    mount(el, ov) { const r = $('[data-range]', ov.el); r.addEventListener('input', () => { f.km = +r.value; $('[data-km]', ov.el).textContent = `Within ${f.km} km`; upd(ov); }); },
    acts: {
      cat(el, e, ov) { const k = el.dataset.v; f.cats = f.cats.includes(k) ? f.cats.filter(x => x !== k) : [...f.cats, k]; el.classList.toggle('on'); upd(ov); },
      tg(el, e, ov) { f[el.dataset.v] = !f[el.dataset.v]; el.classList.toggle('on'); upd(ov); },
      reset(el, ov) { Object.assign(f, { cats: ['hotel', 'food', 'shop', 'hospital'], km: 3, open: true, favs: false }); $$('[data-cats] .chip', ov.el).forEach(c => c.classList.add('on')); $('[data-range]', ov.el).value = 3; $('[data-km]', ov.el).textContent = 'Within 3 km'; $$('.toggle', ov.el).forEach(t => t.classList.toggle('on', t.dataset.v === 'open')); upd(ov); return false; },
    },
  });
  function upd(ov) { const n = count(); const b = $('#mf-cta', ov.el); b.textContent = n ? `Show ${n} Places` : 'No places match'; b.disabled = !n; }
}

/* ---------------- I1 · Explore ---------------- */
screen('i1', {
  title: 'Map · explore', group: 'I', parent: 'b1',
  render(p) {
    const vis = visiblePlaces(), sel = DATA.places.find(x => x.id === p.sel) || vis.find(x => x.id === 'ssl') || vis[0];
    const quick = [['hotel', 'Hotels', 'building-2'], ['food', 'Food', 'utensils'], ['shop', 'Shops', 'shopping-bag'], ['hospital', 'Hospitals', 'hospital']];
    const allOn = st.mapFilter.cats.length === 4;
    return `${MAP.view({ me: [168, 382], pois: DATA.places.map(x => ({ ...x, on: sel && x.id === sel.id, hide: !vis.includes(x), cls: isFav(x.id) ? 'amber' : '' })) })}
      <div class="map-top" style="flex-wrap:wrap">${UI.ib('chevron-left', { back: true, cls: 'float' })}<div class="search glass grow" style="height:48px"><span>${ic('search')}</span><input placeholder="Search on map" aria-label="Search on map" id="ms" value="${esc(p.q || '')}"><button class="icon-btn sm" data-act="filter" aria-label="Filters" style="box-shadow:none">${ic('sliders-horizontal')}</button></div>
        <div class="chips scroll" style="width:100%;margin:6px -20px 0;padding:2px 20px">${quick.map(([k, l, i]) => `<button class="chip ${!allOn && st.mapFilter.cats.includes(k) ? 'on' : ''}" data-act="qcat" data-v="${k}" style="box-shadow:var(--sh-2),inset 0 0 0 1px var(--line)">${ic(i)}${l}</button>`).join('')}</div></div>
      <div class="map-fab" style="bottom:${sel ? 176 : 40}px">${UI.ib('heart', { go: 'i3', cls: 'float', label: 'Favorite places' })}${UI.ib('locate-fixed', { act: 'me', cls: 'float solid', label: 'My location' })}</div>
      ${sel ? `<button class="card tap fade-up" data-go="i2" data-p='{"id":"${sel.id}"}' style="position:absolute;left:16px;right:16px;bottom:34px;z-index:12;display:flex;gap:14px;align-items:center;text-align:left;box-shadow:var(--sh-3),inset 0 0 0 1px var(--line)">
          <span class="ph" style="width:76px;flex:none;border-radius:14px;aspect-ratio:1">${ART.place(sel.kind)}</span>
          <span class="grow"><b style="display:block;font:700 16px var(--font-display)">${sel.name}</b><span class="muted" style="font-size:13px;display:block">${sel.cat} · ${sel.km} km · ${sel.open ? '<span style="color:var(--success)">Open</span>' : '<span style="color:var(--error)">Closed</span>'}</span><span style="font-size:13px" class="hstack gap-s">${ic('star').replace('class="ic ', 'style="width:14px;height:14px;fill:var(--amber);color:var(--amber)" class="ic ')}<b>${sel.rating}</b><span class="muted">(${sel.reviews})</span></span></span>
          <span class="icon-btn solid" data-act="dir" data-v="${sel.id}" aria-label="Directions">${ic('navigation')}</span></button>` : `<div class="card" style="position:absolute;left:16px;right:16px;bottom:34px;z-index:12;text-align:center">No places match your filters. <button class="link" data-act="filter">Adjust filters</button></div>`}`;
  },
  mount(el) {
    const i = $('#ms', el);
    i.addEventListener('keydown', e => { if (e.key === 'Enter') { const q = i.value.toLowerCase(); const hit = DATA.places.find(x => (x.name + x.addr + x.cat).toLowerCase().includes(q)); if (hit) { cur().params.sel = hit.id; cur().params.q = i.value; st.mapFilter.cats = Object.keys(KIND_LABEL); refresh(); } else toast(`No places found for “${esc(i.value)}”`, { tone: 'err' }); } });
    if (!st.perms.loc) later(() => askPerm('loc'), 500);
  },
  on: {
    poi(el) { cur().params.sel = el.dataset.v; refresh(); },
    qcat(el) { const k = el.dataset.v, all = st.mapFilter.cats.length === 4; st.mapFilter.cats = all ? [k] : st.mapFilter.cats.includes(k) ? (st.mapFilter.cats.length === 1 ? Object.keys(KIND_LABEL) : st.mapFilter.cats.filter(x => x !== k)) : [...st.mapFilter.cats, k]; cur().params.sel = null; refresh(); },
    filter() { mapFilterSheet(() => { cur().params.sel = null; refresh(); }); },
    me() { const ok = () => toast('Centered on your location · Kamayut', { icon: 'locate-fixed', ms: 1500 }); st.perms.loc ? ok() : askPerm('loc', ok); },
    dir(el, e) { e.stopPropagation(); directions(el.dataset.v); },
  },
});
function directions(id) {
  const p = DATA.places.find(x => x.id === id);
  sheet({ title: `Directions to ${p.name}`, body: `<div class="list">${[['scooter', 'Motorbike', `${Math.round(p.km * 3 + 2)} min`], ['car', 'Car', `${Math.round(p.km * 4 + 3)} min`], ['users', 'Walk', `${Math.round(p.km * 13)} min`]].map(([i, t, m]) => UI.row({ icon: i, tile: 'round', title: t, sub: `${p.km} km via ${p.km > 3 ? 'Pyay Rd' : 'Bogyoke Rd'}`, end: `<span class="end"><b>${m}</b></span>` })).join('')}</div>`, actions: [{ label: 'Send a Package Here', icon: 'package', run: () => { sendHere(p); } }] });
}
function sendHere(p) { st.draft = Object.assign(newDraft(), { pickup: `Current location · ${st.user.township}`, dropoff: `${p.name}, ${p.addr.split(',')[0]}` }); go('d1', {}, { anim: 'up' }); toast(`Drop-off set to ${p.name}`, { icon: 'navigation' }); }

/* ---------------- I2 · Place detail ---------------- */
screen('i2', {
  title: 'Map · place detail', group: 'I', parent: 'i1',
  render(p) {
    const pl = DATA.places.find(x => x.id === (p.id || 'rth')), fav = st.favorites.find(f => f.id === pl.id);
    return `${MAP.view({ me: [118, 352], pois: [{ ...pl, on: true }].map(x => ({ ...x, x: 236, y: 270 })) })}
      <div class="map-top">${UI.ib('chevron-left', { back: true, cls: 'float' })}<span class="grow"></span>${UI.ib('heart', { act: 'fav', cls: cx('float', fav && 'on'), label: fav ? 'Remove from favorites' : 'Save to favorites' })}</div>
      <div class="dock" style="height:auto">
        <div class="grab"></div>
        <div class="body" style="padding-top:16px">
          <div class="hstack" style="align-items:flex-start"><span class="ph" style="width:86px;flex:none;border-radius:18px;aspect-ratio:1">${ART.place(pl.kind)}</span><div class="grow"><h2 class="h2" style="font-size:22px">${pl.name}</h2><p class="muted" style="margin:2px 0 6px;font-size:13.5px">${pl.cat} · ${esc(pl.addr)}</p><span class="hstack gap-s" style="font-size:13.5px">${UI.mini(pl.rating)}<b>${pl.rating}</b><span class="muted">· ${pl.km} km · ${Math.round(pl.km * 3 + 2)} min</span></span></div></div>
          <div class="chips mt">${pl.open ? UI.pill('Open now', 'ok', 'check') : UI.pill('Closed', 'err', 'x')}${UI.pill(pl.hours, '', 'clock')}</div>
          <div class="grid4 mt">${[['navigation', 'Directions', 'dir', true], ['package', 'Send here', 'send'], ['phone', 'Call', 'call'], ['share-2', 'Share', 'share']].map(([i, l, a, on]) => `<button class="qcard ${on ? 'on' : ''}" data-act="${a}" style="padding:14px 6px">${ic(i)}${l}</button>`).join('')}</div>
          <button class="card soft tap row mt" data-act="note" style="width:100%;text-align:left;padding:12px 14px;min-height:0">${ic('sticky-note')}<span class="ti"><b style="font-weight:500;white-space:normal">${fav && fav.note ? `“${esc(fav.note)}”` : '<span class="muted">Add a private note for drivers…</span>'}</b></span>${ic('pencil')}</button>
        </div>
      </div>`;
  },
  on: {
    fav() { const id = cur().params.id || 'rth'; if (isFav(id)) { st.favorites = st.favorites.filter(f => f.id !== id); toast('Removed from favorites', { icon: 'heart' }); } else { st.favorites.unshift({ id, note: '' }); toast('Saved to favorites', { icon: 'heart', action: { label: 'View', run: () => go('i3') } }); } refresh(); },
    dir() { directions(cur().params.id || 'rth'); },
    send() { sendHere(DATA.places.find(x => x.id === (cur().params.id || 'rth'))); },
    call() { const pl = DATA.places.find(x => x.id === (cur().params.id || 'rth')); callModal(pl.name, pl.name.split(' ').map(w => w[0]).slice(0, 2).join(''), pl.phone); },
    share() { const pl = DATA.places.find(x => x.id === (cur().params.id || 'rth')); try { navigator.clipboard.writeText(`${pl.name} · ${pl.addr} — akkhara.app/p/${pl.id}`).catch(() => {}); } catch (e) {} toast('Place link copied', { icon: 'copy' }); },
    note() { noteSheet(cur().params.id || 'rth'); },
  },
});
function noteSheet(id) {
  const pl = DATA.places.find(x => x.id === id); let f = st.favorites.find(x => x.id === id);
  sheet({
    title: 'Note for drivers', sub: `Shown when you send to ${pl.name}.`, body: UI.area({ id: 'pn', value: f ? f.note : '', ph: 'e.g. Use the side gate for drop-offs', rows: 3, max: 120, counter: true }),
    actions: [{ label: 'Save Note', run: (b, ov) => { const v = $('#pn', ov.el).value.trim(); if (!f) { f = { id, note: '' }; st.favorites.unshift(f); } f.note = v; refresh(); toast(v ? 'Note saved' : 'Note removed', { icon: 'sticky-note' }); } }],
  });
}

/* ---------------- I3 · Favorite places ---------------- */
screen('i3', {
  title: 'Map · favorite places', group: 'I', parent: 'i1',
  render(p) {
    const f = p.f || 'All', map = { Food: 'food', Hotels: 'hotel', Shops: 'shop', Hospitals: 'hospital' };
    const list = st.favorites.map(x => ({ ...x, pl: DATA.places.find(y => y.id === x.id) })).filter(x => f === 'All' || x.pl.kind === map[f]);
    return `${UI.bar({ title: 'Favorite Places', right: UI.ib('plus', { act: 'add', label: 'Add place' }) })}
      <main class="body">
        ${UI.chips(['All', 'Food', 'Hotels', 'Shops', 'Hospitals'], f, 'f', { scroll: true })}
        ${list.length ? `<div class="stack mt">${list.map(x => `<div class="card" style="margin:0;padding:14px">
            <div class="hstack"><button class="hstack grow tap" data-go="i2" data-p='{"id":"${x.id}"}' style="text-align:left"><span class="tile round">${ic(x.pl.icon)}</span><span class="grow"><b style="display:block;font-size:15.5px">${x.pl.name}</b><span class="muted" style="font-size:13px">${x.pl.cat} · ${esc(x.pl.addr)}</span></span></button>${UI.ib('heart', { act: 'unfav', cls: 'sm on', label: `Remove ${x.pl.name}`, id: 'fv-' + x.id }).replace('<button', `<button data-v="${x.id}"`)}</div>
            ${x.note ? `<button class="card soft tap row" data-act="note" data-v="${x.id}" style="width:100%;margin-top:10px;padding:8px 12px;min-height:0;text-align:left">${ic('sticky-note')}<span class="ti"><b style="font-weight:500;font-size:14px;white-space:normal">“${esc(x.note)}”</b></span></button>`
            : `<button class="card dashed tap" data-act="note" data-v="${x.id}" style="width:100%;margin-top:10px;padding:10px 12px;color:var(--muted);font-size:14px;display:flex;gap:8px;align-items:center">${ic('plus')}No note yet — add one</button>`}</div>`).join('')}</div>`
        : UI.empty({ art: `<div class="tile lg round" style="width:80px;height:80px;margin-bottom:14px;background:var(--error-soft);color:var(--error)">${ic('heart')}</div>`, title: 'No favorites yet', text: 'Tap the heart on any place to save it here.', action: UI.btn('Explore Map', { go: 'i1', cls: 'auto', icon: 'map' }) })}
      </main>`;
  },
  on: {
    f(el) { cur().params.f = el.dataset.v; refresh(); },
    unfav(el) { const id = el.dataset.v, idx = st.favorites.findIndex(f => f.id === id), item = st.favorites[idx]; st.favorites.splice(idx, 1); refresh(); toast(`${DATA.places.find(p => p.id === id).name} removed`, { icon: 'heart', pos: 'bottom', action: { label: 'Undo', run: () => { st.favorites.splice(idx, 0, item); refresh(); } } }); },
    note(el) { noteSheet(el.dataset.v); },
    add() { sheet({ title: 'Add a favorite', body: `<div class="list">${DATA.places.filter(p => !isFav(p.id)).map(p => UI.row({ icon: p.icon, tile: 'round', title: p.name, sub: `${p.cat} · ${p.addr}`, act: 'addFav', v: p.id, end: ic('plus') })).join('')}</div>`, acts: { addFav(el, e, ov) { st.favorites.unshift({ id: el.dataset.v, note: '' }); closeOv(ov); refresh(); toast('Added to favorites', { icon: 'heart' }); } } }); },
  },
});
