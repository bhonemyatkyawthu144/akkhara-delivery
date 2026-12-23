/* ==========================================================
   B-series · Home, Search, Notifications   C-series · Profile
   ========================================================== */
function homeSkeleton() {
  const s = (w, h, r = 14, mt = 0) => `<div class="skel" style="width:${w};height:${h}px;border-radius:${r}px;margin-top:${mt}px"></div>`;
  return `<main class="body" style="padding-top:64px" aria-busy="true" aria-label="Loading">
      <div class="hstack">${s('44px', 44, 14)}<div class="grow">${s('40%', 10, 6)}${s('60%', 12, 6, 8)}</div></div>
      ${s('80%', 28, 10, 26)}${s('100%', 52, 26, 18)}${s('100%', 120, 20, 14)}
      <div class="grid4" style="margin-top:16px">${s('100%', 72, 20)}${s('100%', 72, 20)}${s('100%', 72, 20)}${s('100%', 72, 20)}</div>
      ${s('100%', 96, 20, 22)}${s('64%', 12, 6, 22)}${s('80%', 12, 6, 10)}
    </main>${UI.navFoot('b1')}`;
}
function activeOrderCard() {
  const o = st.order; if (!o) return '';
  const lbl = { searching: ['Finding a driver…', 'Usually under a minute', 20], coming: ['Ko Aung is on the way', 'Arriving at pick-up in 3 min', 40], arrived: ['Driver at pick-up', 'Hand over your package', 50], picked: ['Package picked up', 'Heading to drop-off', 65], delivering: ['Out for delivery', `Arriving at ${shortAddr(o.to)} soon`, 82], delivered: ['Delivered', 'Rate your driver', 100] }[o.phase] || ['In progress', '', 50];
  return `<button class="hero tap fade-up" data-tab="tab-delivery" style="width:100%;text-align:left;margin-top:18px;padding:18px">
      <div class="hstack"><span class="tile" style="background:rgba(255,255,255,.14);color:var(--amber)">${ic(o.phase === 'searching' ? 'search' : 'scooter')}</span><span class="grow"><small style="font-size:12px">#${o.id} · ${esc(o.vehicle.split(' · ')[0])}</small><b style="display:block;font:700 17px var(--font-display)">${lbl[0]}</b></span><span class="pill" style="background:var(--amber);color:var(--navy-900)">${o.phase === 'delivered' ? 'Rate' : 'Track'} ${ic(o.phase === 'delivered' ? 'star' : 'arrow-right')}</span></div>
      <div class="progress amber" style="margin-top:14px;background:rgba(255,255,255,.16)"><i style="width:${lbl[2]}%"></i></div><small style="display:block;margin-top:8px">${lbl[1]}</small></button>`;
}
/* ---------------- B1 · Home (+ P20 skeleton, J12 dark) ---------------- */
screen('b1', {
  title: 'Home', group: 'B', tab: 'b1',
  render(p) {
    if (!st.loaded || p.skeleton) return homeSkeleton();
    const unread = st.notifications.some(n => n.unread);
    const recent = st.orders.filter(o => o.status === 'completed').slice(0, 2);
    return `<main class="body" style="padding-top:62px">
        <div class="hstack fade-up">
          <button data-go="c1" aria-label="Profile" style="border-radius:14px">${ART.logo(44)}</button>
          <div class="grow"><span class="muted" style="font-size:13px">${T(greeting(), 'မင်္ဂလာပါ')}</span><b style="display:block;font:700 17px var(--font-display)">${esc(fullName(st.user))}</b></div>
          ${UI.ib('bell', { go: 'b3', dot: unread, label: 'Notifications' })}
          <button class="icon-btn" data-go="c1" aria-label="Profile" style="padding:0;overflow:hidden">${UI.userAv('sm')}</button>
        </div>
        <h1 class="display fade-up d1" style="margin-top:22px">${T('Where do you want<br>to send today?', 'ဒီနေ့ ဘယ်ကို<br>ပို့ချင်ပါသလဲ?')}</h1>
        <div class="search tap fade-up d1" data-go="b2" role="button" tabindex="0" style="margin-top:18px">${ic('search')}<span class="placeholder">${T('Search places, orders…', 'နေရာ၊ အော်ဒါ ရှာရန်…')}</span><button class="icon-btn sm" data-go="b2" data-p='{"filter":1}' aria-label="Filters" style="box-shadow:none;background:var(--surface-2)">${ic('sliders-horizontal')}</button></div>
        ${activeOrderCard()}
        <div class="card fade-up d2" style="margin-top:14px;padding:6px 16px">
          <button class="row tap" data-act="start" data-v="pickup" style="width:calc(100% + 16px);text-align:left;min-height:58px"><span class="tile round navy" style="width:36px;height:36px">${ic('map-pin')}</span><span class="ti"><span style="margin:0;font-size:12px">Pick-up</span><b>Current location · ${esc(st.user.township)}</b></span></button>
          <button class="row tap" data-act="start" data-v="dropoff" style="width:calc(100% + 16px);text-align:left;min-height:58px"><span class="tile round amber" style="width:36px;height:36px">${ic('navigation')}</span><span class="ti"><span style="margin:0;font-size:12px">Drop-off</span><b style="color:var(--subtle);font-weight:500">Add your destination</b></span>${ic('chevron-right', 'chev')}</button>
        </div>
        <div class="grid4 fade-up d3" style="margin-top:18px">
          <div class="qa" data-act="start" role="button" tabindex="0"><span class="sq navy">${ic('package')}</span>${T('Delivery', 'ပို့ဆောင်')}</div>
          <div class="qa" data-go="i1" role="button" tabindex="0"><span class="sq">${ic('map')}</span>${T('Map', 'မြေပုံ')}</div>
          <div class="qa" data-go="h1" role="button" tabindex="0"><span class="sq">${ic('gift')}</span>${T('Gift Token', 'လက်ဆောင်')}</div>
          <div class="qa" data-tab="tab-driver" role="button" tabindex="0"><span class="sq">${ic('steering')}</span>${T('Drive', 'ယာဉ်မောင်း')}</div>
        </div>
        <button class="card tap fade-up d4" data-act="promo" style="width:100%;text-align:left;margin-top:18px;display:flex;align-items:center;gap:14px;background:linear-gradient(120deg,var(--accent-soft),var(--surface) 80%);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--amber) 35%,transparent)">
          <span class="grow"><span class="pill amber" style="height:22px;font-size:11px">New user</span><b style="display:block;font:700 17px/1.25 var(--font-display);margin-top:6px">20% off your first 3 deliveries</b><span class="muted" style="font-size:13px">Code NEW20 · until 31 Dec</span></span>
          <span class="tile lg round" style="background:var(--navy);color:var(--amber);width:52px;height:52px">${ic('gift')}</span></button>
        ${recent.length ? `<div class="sec">Recent deliveries <button class="link" data-tab="g1">See all</button></div>
          <div class="card list" style="padding:2px 16px">${recent.map(o => UI.row({ icon: 'package', tile: 'round', title: `${o.from} → ${o.to}`, sub: `#${o.id} · ${o.when.split(' · ')[0]}`, go: 'g4', p: { id: o.id }, end: `<span class="end"><b class="num">${ks(o.price)}</b><span>Reorder</span></span>` })).join('')}</div>` : ''}
        <div style="height:90px"></div>
      </main>${UI.navFoot('b1')}`;
  },
  mount(el, p) {
    if (!st.loaded || p.skeleton) { later(() => { st.loaded = true; if (!p.stay) { cur().params.skeleton = false; refresh(); if (p.expire) sessionExpired(); if (!st.perms.notif && !p.expire && !p.stay) later(() => askPerm('notif'), 900); } }, p.stay ? 1e9 : 1300); }
    else if (p.expire) later(sessionExpired, 400);
  },
  on: {
    start(el) { st.draft = Object.assign(newDraft(), { pickup: `Current location · ${st.user.township}`, dropoff: '' }); go('d1', {}, { anim: 'up' }); if (el.dataset.v === 'dropoff') setTimeout(() => locSheet('dropoff'), 420); },
    promo() { st.draft.promo = 'NEW20'; toast('NEW20 will be applied to your next delivery', { icon: 'tag', action: { label: 'Send now', run: () => ACTIONS.homeStart() } }); },
  },
});
ACTIONS.homeStart = () => { go('d1', {}, { anim: 'up' }); };

/* ---------------- B2 · Search ---------------- */
screen('b2', {
  title: 'Search', group: 'B', parent: 'b1',
  render(p) {
    const q = p.q || '', f = p.f || 'All';
    const places = DATA.places.filter(x => (x.name + x.addr + x.cat).toLowerCase().includes(q.toLowerCase()));
    const pkg = packageDigits(q), typo = pkg.length === 8 && !validPackageNo(q);
    const orders = [...st.orders].filter(o => (pkg.length > 3 && packageDigits(o.id).includes(pkg)) || [o.id, o.from, o.to, o.item, o.via].join(' ').toLowerCase().includes(q.toLowerCase()));
    const saved = st.favorites.map(fv => DATA.places.find(x => x.id === fv.id)).filter(x => x && (x.name + x.addr).toLowerCase().includes(q.toLowerCase()));
    const placeRow = x => UI.row({ icon: x.icon, tile: 'round', title: x.name, sub: `${x.addr} · ${x.km} km`, go: 'i2', p: { id: x.id }, chev: true });
    const orderRow = o => UI.row({ icon: 'package', tile: 'round', title: `Order #${o.id}`, sub: `${o.status[0].toUpperCase() + o.status.slice(1)} · ${o.when}`, go: 'g4', p: { id: o.id }, chev: true });
    let res = '';
    if (f === 'All' || f === 'Places') res += places.slice(0, f === 'All' ? 3 : 20).map(placeRow).join('');
    if (f === 'All' || f === 'Orders') res += orders.slice(0, f === 'All' ? 2 : 20).map(orderRow).join('');
    if (f === 'Saved') res += saved.map(placeRow).join('');
    const recent = DATA.recentSearches.length ? `<div class="sec">Recent <button class="link" data-act="clearRecent">Clear</button></div><div class="card list" style="padding:2px 16px">${DATA.recentSearches.map(r => UI.row({ icon: 'clock', tile: 'round', title: r.name, sub: r.addr, act: 'recent', v: r.name })).join('')}</div>` : '';
    return `<header class="bar" style="min-height:104px">${UI.back()}<div class="search grow" style="height:48px">${ic('search')}<input id="sq" value="${esc(q)}" placeholder="Search places, orders…" aria-label="Search" autocomplete="off">${q ? `<button class="icon-btn sm" data-act="clear" aria-label="Clear" style="box-shadow:none">${ic('x')}</button>` : ''}</div></header>
      <main class="body">
        ${UI.chips(['All', 'Places', 'Orders', 'Saved'], f, 'f', { scroll: true })}
        ${q || f !== 'All' ? `<div class="sec">${q ? 'Results' : f}</div>${res ? `<div class="card list" style="padding:2px 16px">${res}</div>` : UI.empty({ art: `<div class="tile lg round soft" style="width:72px;height:72px;margin-bottom:14px">${ic('search')}</div>`, title: typo ? 'Check the package number' : 'No matches', text: typo ? `Some digits in “${esc(q)}” are wrong. Check the number and try again.` : `We couldn’t find anything for “${esc(q)}”. Try a township, street or package number.` })}${q ? recent : ''}`
        : `${recent}
           <div class="sec">Popular near you</div><div class="chips">${['Junction City', 'Hledan', 'Myanmar Plaza', 'Sule', 'Tea shop'].map(t => UI.chip(t, { act: 'recent', cls: 'sm', icon: 'arrow-up-right' })).join('')}</div>`}
      </main>`;
  },
  mount(el, p) { const i = $('#sq', el); setTimeout(() => { i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 380); if (p.filter) later(() => mapFilterSheet(() => go('i1')), 450); },
  onInput(t) { if (t.id === 'sq') { cur().params.q = t.value; clearTimeout(this._t); this._t = setTimeout(() => { refresh(); const i = $('#sq', R.el); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 180); } },
  on: {
    f(el) { cur().params.f = el.dataset.v; refresh(); },
    clear() { cur().params.q = ''; refresh(); $('#sq', R.el).focus(); },
    recent(el) { cur().params.q = el.dataset.v; refresh(); },
    clearRecent() { DATA.recentSearches.length = 0; refresh(); toast('Recent searches cleared', { icon: 'trash-2', ms: 1500 }); },
  },
});

/* ---------------- B3 · Notifications ---------------- */
screen('b3', {
  title: 'Notifications', group: 'B', parent: 'b1',
  render(p) {
    const f = p.f || 'All', list = st.notifications.filter(n => f === 'All' || n.type === f);
    const days = [...new Set(list.map(n => n.day))];
    const unread = st.notifications.filter(n => n.unread).length;
    return `${UI.bar({ title: 'Notifications', right: UI.ib('settings', { go: 'j1', label: 'Notification settings' }) })}
      <main class="body">
        ${UI.chips([{ v: 'All', label: 'All' }, { v: 'Orders', label: 'Orders' }, { v: 'Promos', label: 'Promos' }, { v: 'Account', label: 'Account' }], f, 'f', { scroll: true })}
        ${unread ? `<div class="hstack" style="justify-content:space-between;margin:14px 2px 0"><span class="muted" style="font-size:13px">${unread} unread</span><button class="link" data-act="readAll" style="font-size:13.5px">Mark all as read</button></div>` : ''}
        ${list.length ? days.map(d => `<div class="sec">${d}</div><div class="stack">${list.filter(n => n.day === d).map(n => `<button class="card tap" data-act="open" data-v="${n.id}" style="display:flex;gap:14px;text-align:left;width:100%;padding:14px;${n.unread ? 'background:linear-gradient(90deg,var(--primary-soft),var(--surface))' : ''}"><span class="tile round ${n.type === 'Orders' ? 'navy' : n.type === 'Promos' ? 'amber' : 'soft'}" style="width:44px;height:44px">${ic(n.icon)}</span><span class="grow"><span class="hstack" style="justify-content:space-between;gap:8px"><b style="font-size:15px">${n.title}</b><small class="muted" style="font-size:12px;flex:none">${n.time}</small></span><span class="muted" style="display:block;font-size:13.5px;margin-top:2px">${n.text}</span></span>${n.unread ? '<i style="width:8px;height:8px;border-radius:50%;background:var(--amber);flex:none;margin-top:6px"></i>' : ''}</button>`).join('')}</div>`).join('')
        : UI.empty({ art: `<div class="tile lg round soft" style="width:80px;height:80px;margin-bottom:14px">${ic('bell')}</div>`, title: 'You’re all caught up', text: `No ${f.toLowerCase()} notifications right now.` })}
      </main>`;
  },
  on: {
    f(el) { cur().params.f = el.dataset.v; refresh(); },
    readAll() { st.notifications.forEach(n => n.unread = false); refresh(); toast('All notifications marked as read', { ms: 1600 }); },
    open(el) {
      const n = st.notifications.find(x => x.id == el.dataset.v); n.unread = false;
      if (n.go === 'd7' || n.go === 'd8') return st.order ? tab('tab-delivery') : go('g4', { id: 'DL-2998-5002' });
      if (n.go === 'j4' && n.title.includes('login')) return modal({ icon: 'shield-alert', tone: 'warn', title: 'Was this you?', text: 'Galaxy A54 logged in from Mandalay on Monday at 9:14 PM.', actions: [{ label: 'Yes, it was me', run: () => toast('Thanks for confirming', { icon: 'shield-check' }) }, { label: 'No, secure my account', kind: 'danger-outline', run: () => go('j4') }] });
      if (n.go === 'b1') { st.draft.promo = 'NEW20'; return toast('NEW20 saved for your next delivery', { icon: 'tag' }); }
      go(n.go, n.go === 'g4' ? { id: 'DL-2998-5002' } : {});
    },
  },
});

/* ---------------- C1 · Profile ---------------- */
screen('c1', {
  title: 'Profile', group: 'C', parent: 'b1',
  render() {
    const u = st.user; st._edit = null;
    return `${UI.bar({ title: 'Profile', right: UI.ib('pencil', { go: 'c2', label: 'Edit profile' }) })}
      <main class="body">
        <div class="card" style="text-align:center;padding:24px 16px 18px;overflow:hidden">
          <div style="position:absolute;left:0;right:0;top:0;height:74px;background:linear-gradient(120deg,var(--navy),var(--navy-500));opacity:.95"></div>
          <div class="av-ring" style="position:relative;margin-top:14px">${UI.userAv('xl')}</div>
          <h2 class="h2 mt-s">${esc(fullName(u))}</h2>
          <p class="muted" style="margin:2px 0 10px;font-size:13.5px">@${esc(u.username)} · ${u.phone.slice(0, 2)}•••${u.phone.slice(-3)}</p>
          ${u.verified ? UI.pill('Verified account', 'ok', 'badge-check') : UI.pill('Verification pending', 'warn', 'clock')}
          <div class="grid3" style="margin-top:18px;text-align:center">
            <div class="stat"><small>Deliveries</small><b class="num">${24 + st.orders.filter(o => o.status === 'completed').length - 3}</b></div>
            <div class="stat"><small>Rating</small><b>4.9 <span style="color:var(--amber)">★</span></b></div>
            <button class="stat tap" data-go="h1"><small>Tokens</small><b class="num">${fmt(st.tokens)}</b></button>
          </div>
        </div>
        <div class="card"><div class="sec" style="margin:0 0 4px">Personal</div>
          ${UI.kv('Father’s name', esc(u.father))}${UI.kv('Date of birth', fmtDate(u.dob))}${UI.kv('Nationality', esc(u.nationality))}${UI.kv('NRC number', esc(u.nrc))}</div>
        <div class="card"><div class="sec" style="margin:0 0 4px">Contact & address</div>
          ${UI.kv('Email', esc(u.email))}${UI.kv('Occupation', esc(u.occupation))}${UI.kv('Division · Township', `${esc(u.division)} · ${esc(u.township)}`)}${UI.kv('Address', esc(u.address))}</div>
        <div class="card list" style="padding:2px 16px">
          ${UI.row({ icon: 'heart', tile: 'round', title: 'Favorite places', sub: `${st.favorites.length} saved`, go: 'i3', chev: true })}
          ${UI.row({ icon: 'steering', tile: 'round', title: st.driver === 'approved' ? 'Driver mode' : 'Become a driver', sub: st.driver === 'approved' ? 'Approved · 2 wheels' : st.driver === 'pending' ? 'Application under review' : 'Earn on your own schedule', act: 'driver', chev: true })}
        </div>
      </main>`;
  },
  on: { driver() { tab('tab-driver'); } },
});

/* ---------------- C2 · Edit Info ---------------- */
screen('c2', {
  title: 'Edit info', group: 'C', parent: 'c1',
  render() {
    const u = st.user, e = st._edit || (st._edit = { email: u.email, occupation: u.occupation, division: u.division, township: u.township, address: u.address });
    return `${UI.bar({ title: 'Edit Info' })}
      <main class="body">
        <div style="text-align:center;margin-bottom:18px"><button data-act="photo" style="position:relative;display:inline-block" aria-label="Change profile photo">${UI.userAv('xl')}<span class="tile round navy" style="position:absolute;right:-2px;bottom:-2px;width:34px;height:34px;box-shadow:0 0 0 3px var(--bg)">${ic('camera').replace('class="ic ', 'style="width:16px;height:16px" class="ic ')}</span></button><div><button class="link mt-s" data-act="photo" style="font-size:14px">Change profile photo</button></div></div>
        ${UI.field({ label: 'Email', id: 'e-mail', icon: 'mail', value: e.email, bind: '_edit.email', type: 'email' })}
        ${UI.select({ label: 'Occupation', icon: 'briefcase', value: e.occupation, act: 'occ' })}
        <div class="field half"><div>${UI.select({ label: 'Division', icon: 'map', value: e.division, act: 'div' })}</div><div>${UI.select({ label: 'Township', icon: 'map-pin', value: e.township, act: 'town' })}</div></div>
        ${UI.field({ label: 'Address', id: 'e-addr', icon: 'house', value: e.address, bind: '_edit.address' })}
        <div class="notice warn">${ic('triangle-alert')}<span>Name, NRC and date of birth can only be changed by support. <a class="link" data-go="j7">Contact us</a></span></div>
      </main>
      <footer class="foot">${UI.btn('Save Changes', { act: 'save' })}</footer>`;
  },
  mount() { return () => {}; },
  on: {
    photo() { sheet({ title: 'Profile photo', body: `<div class="opt" data-ov-act="cam">${ic('camera')}<span class="ti">Take photo</span></div><label class="opt" style="cursor:pointer">${ic('image')}<span class="ti">Choose from library</span><input type="file" accept="image/*" hidden data-file></label>${st.user.photo ? `<div class="opt" data-ov-act="rm" style="color:var(--error)">${ic('trash-2')}<span class="ti">Remove photo</span></div>` : ''}`, mount(el, ov) { $('[data-file]', ov.el).addEventListener('change', e => { if (e.target.files[0]) { const fr = new FileReader(); fr.onload = () => { st.user.photoUrl = fr.result; st.user.photo = true; closeOv(ov); refresh(); toast('Profile photo updated', { icon: 'image' }); }; fr.readAsDataURL(e.target.files[0]); } }); }, acts: { cam() { capturePhoto(() => { st.user.photo = true; refresh(); toast('Profile photo updated', { icon: 'camera' }); }); }, rm() { st.user.photo = false; st.user.photoUrl = null; refresh(); toast('Photo removed', { icon: 'trash-2' }); } } }); },
    occ() { pickSheet({ title: 'Occupation', items: DATA.occupations, cur: st._edit.occupation, onPick: v => { st._edit.occupation = v; refresh(); } }); },
    div() { pickSheet({ title: 'Division', items: DATA.divisions, cur: st._edit.division, onPick: v => { st._edit.division = v; refresh(); } }); },
    town() { townshipSheet(st._edit.township, v => { st._edit.township = v; refresh(); }); },
    async save(el) {
      const m = $('#e-mail', R.el); if (!/^\S+@\S+\.\S+$/.test(m.value)) return fieldError(m, 'Enter a valid email address');
      await busy(el, 900); Object.assign(st.user, st._edit); st._edit = null; back(); toast('Profile updated', { icon: 'user' });
    },
  },
});
