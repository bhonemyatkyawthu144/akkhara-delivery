/* ==========================================================
   J-series · Settings & support
   ========================================================== */
function applyPrefs() {
  const app = $('.app'); if (!app) return;
  app.dataset.theme = st.theme; app.dataset.cb = st.cbOn ? st.cb : 'off'; app.dataset.lang = st.lang;
  document.documentElement.lang = st.lang === 'my' ? 'my' : 'en';
  savePrefs();
}
function logoutConfirm() {
  modal({ icon: 'log-out', title: 'Log out?', text: 'You’ll need your passcode or Face ID to log back in.', actions: [{ label: 'Log Out', run: () => { st.authed = false; st.loaded = false; reset('a2', {}, { under: ['a1'] }); toast('You’ve been logged out', { tone: 'info', icon: 'log-out' }); } }, { label: 'Cancel', kind: 'outline' }] });
}

/* ---------------- J1 · Settings ---------------- */
screen('j1', {
  title: 'Settings', group: 'J', tab: 'j1',
  render() {
    const u = st.user;
    const row = (icon, title, sub, go) => UI.row({ icon, tile: 'round', title, sub, go, chev: true });
    return `<header class="bar" style="min-height:100px"><span class="spacer"></span><h1>${T('Settings', 'ဆက်တင်')}</h1><span class="spacer"></span></header>
      <main class="body">
        <button class="card tap hstack" data-go="c1" style="width:100%;text-align:left">${UI.userAv('')}<span class="grow"><b style="display:block;font:700 17px var(--font-display)">${esc(fullName(u))}</b><span class="muted" style="font-size:13px">${esc(u.email)}</span></span><span class="icon-btn sm" data-go="c2" aria-label="Edit profile">${ic('pencil')}</span></button>
        <div class="sec">Account</div>
        <div class="card list" style="padding:2px 16px">
          ${row('user', 'Account Information', 'Username, email, phone', 'j2')}
          ${row('globe', 'Language', st.lang === 'my' ? 'Myanmar (Unicode)' : 'English', 'j3')}
          ${row('shield', 'Account Security', 'Passcode, MFA, biometrics', 'j4')}
          ${row('contrast', 'Theme', `${st.theme === 'dark' ? 'Dark' : 'Light'} · Color blind ${st.cbOn ? 'on' : 'off'}`, 'j6')}
        </div>
        <div class="sec">Preferences</div>
        <div class="card list" style="padding:2px 16px">
          ${UI.row({ icon: 'bell', tile: 'round', title: 'Notifications', sub: st.notif ? 'Order updates, promos & tokens' : 'Off', end: UI.toggle(st.notif, 'notif', { label: 'Notifications' }) })}
          ${row('heart', 'Favorite places', `${st.favorites.length} saved`, 'i3')}
          ${row('gift', 'Gift tokens', `${fmt(st.tokens)} tokens`, 'h1')}
        </div>
        <div class="sec">Support</div>
        <div class="card list" style="padding:2px 16px">
          ${row('circle-help', 'Contact Us', 'Help, requests & guide', 'j7')}
          ${row('file-text', 'Guide', 'How Akkhara works', 'j9')}
          ${UI.row({ icon: 'log-out', tile: 'round err', title: '<span style="color:var(--error)">Log Out</span>', act: 'logout' })}
        </div>
        <p class="hint" style="justify-content:center;margin-top:18px">Akkhara Delivery v2.4.0 · Made in Yangon</p>
        <div style="height:90px"></div>
      </main>${UI.navFoot('j1')}`;
  },
  on: {
    notif(el) { if (!st.notif && !st.perms.notif) return askPerm('notif', () => { st.notif = true; refresh(); }); st.notif = !st.notif; el.classList.toggle('on', st.notif); toast(st.notif ? 'Notifications on' : 'Notifications off', { icon: 'bell', tone: 'info', ms: 1400 }); },
    logout() { logoutConfirm(); },
  },
});

/* ---------------- J2 · Account Information (+ P1, P2) ---------------- */
screen('j2', {
  title: 'Account information', group: 'J', parent: 'j1',
  render() {
    const u = st.user;
    const item = (icon, t, v, k) => `<div class="row"><span class="tile round">${ic(icon)}</span><span class="ti"><b>${t}</b><span>${esc(v)}</span></span><button class="link" data-act="edit" data-v="${k}" style="font-size:14px">Edit</button></div>`;
    return `${UI.bar({ title: 'Account Information' })}
      <main class="body">
        <div class="card list" style="padding:2px 16px">${item('user', 'Username', '@' + u.username, 'username')}${item('mail', 'Email', u.email, 'email')}${item('phone', 'Phone number', u.phone.slice(0, 2) + '•••' + u.phone.slice(-3), 'phone')}</div>
        <div class="card list" style="padding:2px 16px">${UI.row({ icon: 'log-out', tile: 'round', title: 'Log Out', sub: 'Sign out of this device', act: 'logout', chev: true })}</div>
        <button class="card tap row" data-go="j10" style="width:100%;text-align:left;padding:12px 16px;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--error) 40%,transparent);background:var(--error-soft)"><span class="tile round err" style="background:var(--surface)">${ic('trash-2')}</span><span class="ti"><b style="color:var(--error)">Delete Account</b><span class="wrap">Requires password · 7-day waiting period</span></span>${ic('chevron-right', 'chev')}</button>
      </main>`;
  },
  on: {
    logout() { logoutConfirm(); },
    edit(el) {
      const k = el.dataset.v, u = st.user, cfg = { username: ['Username', 'user', u.username, 'text'], email: ['Email', 'mail', u.email, 'email'], phone: ['Phone number', 'phone', u.phone, 'tel'] }[k];
      sheet({ title: `Edit ${cfg[0].toLowerCase()}`, sub: k === 'username' ? 'You can change your username once every 30 days.' : `We’ll send a code to confirm your new ${cfg[0].toLowerCase()}.`, body: UI.field({ id: 'ed-v', icon: cfg[1], value: cfg[2], type: cfg[3], label: cfg[0] }),
        actions: [{ label: k === 'username' ? 'Save' : 'Send Code', run: (b, ov) => { const v = $('#ed-v', ov.el).value.trim(); if (!v || (k === 'email' && !/^\S+@\S+\.\S+$/.test(v))) { fieldError($('#ed-v', ov.el), `Enter a valid ${cfg[0].toLowerCase()}`); return false; } u[k] = v.replace(/^@/, ''); refresh(); toast(k === 'username' ? 'Username updated' : `Verification code sent · ${cfg[0]} updated`, { icon: 'check' }); } }] });
    },
  },
});

/* ---------------- J3 · Language ---------------- */
screen('j3', {
  title: 'Language', group: 'J', parent: 'j1',
  render(p) {
    const sel = p.sel || st.lang;
    const opt = (v, code, name, sub) => `<div class="opt ${sel === v ? 'on' : ''}" data-act="pick" data-v="${v}" role="radio" aria-checked="${sel === v}" style="min-height:72px"><span class="av sm">${code}</span><span class="ti"><b style="font-size:16px">${name}</b><span>${sub}</span></span>${UI.radio(sel === v)}</div>`;
    return `${UI.bar({ title: 'Language' })}
      <main class="body"><p class="muted" style="margin:0 0 16px">Choose the language used across the app.</p>
        ${opt('my', 'MM', 'မြန်မာ', 'Myanmar (Unicode)')}${opt('en', 'EN', 'English', 'Default')}
        <div class="notice mt">${ic('info')}<span>Addresses and driver chat stay in the language they were written in.</span></div></main>
      <footer class="foot">${UI.btn('Save', { act: 'save', disabled: sel === st.lang })}</footer>`;
  },
  on: {
    pick(el) { cur().params.sel = el.dataset.v; refresh(); },
    async save(el) { await busy(el, 600); st.lang = cur().params.sel; applyPrefs(); back(); toast(st.lang === 'my' ? 'ဘာသာစကား ပြောင်းပြီးပါပြီ' : 'Language set to English', { icon: 'globe' }); },
  },
});

/* ---------------- J4 · Account Security ---------------- */
screen('j4', {
  title: 'Account security', group: 'J', parent: 'j1',
  render() {
    return `${UI.bar({ title: 'Account Security' })}
      <main class="body">
        <div class="card list" style="padding:2px 16px">${UI.row({ icon: 'lock', tile: 'round', title: 'Change Passcode', sub: 'Last changed 3 months ago', go: 'j5', chev: true })}${UI.row({ icon: 'circle-help', tile: 'round', title: 'Forgot Passcode', sub: 'Reset with email code', go: 'a4', chev: true })}</div>
        <div class="card list" style="padding:2px 16px">${UI.row({ icon: 'mail-check', tile: 'round', title: 'Multi-factor authentication', sub: 'Email code on new login', end: UI.toggle(st.mfa, 'mfa', { label: 'MFA' }) })}${UI.row({ icon: 'fingerprint', tile: 'round', title: 'Biometric login', sub: 'Face ID / fingerprint', end: UI.toggle(st.bio, 'bio', { label: 'Biometric login' }) })}</div>
        <div class="sec">Logged-in devices</div>
        <div class="card list" style="padding:2px 16px">${st.devices.map(d => UI.row({ icon: d.icon, tile: 'round', title: d.name, sub: d.sub, end: d.me ? UI.pill('Active', 'ok', 'dot') : `<button class="btn btn-danger-outline sm" data-act="rm" data-v="${d.id}">Remove</button>` })).join('')}</div>
      </main>`;
  },
  on: {
    mfa(el) { if (st.mfa) return modal({ icon: 'shield-alert', tone: 'warn', title: 'Turn off MFA?', text: 'Anyone with your passcode could log in from a new device without an email code.', actions: [{ label: 'Turn Off', kind: 'danger', run: () => { st.mfa = false; refresh(); toast('Multi-factor authentication off', { tone: 'info', icon: 'shield' }); } }, { label: 'Keep On', kind: 'outline' }] }); st.mfa = true; el.classList.add('on'); toast('MFA on · we’ll email a code on new logins', { icon: 'shield-check' }); },
    bio(el) { st.bio = !st.bio; el.classList.toggle('on', st.bio); toast(st.bio ? 'Face ID login enabled' : 'Face ID login disabled', { icon: 'scan-face', tone: 'info', ms: 1500 }); },
    rm(el) { const d = st.devices.find(x => x.id === el.dataset.v); modal({ icon: 'smartphone', title: `Remove ${d.name}?`, text: 'This device will be logged out immediately.', actions: [{ label: 'Remove Device', kind: 'danger', run: () => { st.devices = st.devices.filter(x => x !== d); refresh(); toast(`${d.name} logged out`, { icon: 'log-out' }); } }, { label: 'Cancel', kind: 'outline' }] }); },
  },
});

/* ---------------- J5 · Change Passcode ---------------- */
screen('j5', {
  title: 'Change passcode', group: 'J', parent: 'j4',
  render(p) {
    const reset = p.mode === 'reset';
    return `${UI.bar({ title: reset ? 'New Passcode' : 'Change Passcode' })}
      <main class="body">
        <span class="tile xl navy round">${ic('lock')}</span>
        <p class="lead" style="margin:18px 0 22px">Your new passcode must be different from the previous one.</p>
        ${reset ? '' : UI.pw({ label: 'Current passcode', id: 'cp-cur', value: '' })}
        ${UI.pw({ label: 'New passcode', id: 'cp-new', ph: 'At least 8 characters' })}
        <div id="cpm">${pwMeter('')}</div>
        ${UI.pw({ label: 'Confirm new passcode', id: 'cp-2', ph: 'Re-enter new passcode' })}
      </main>
      <footer class="foot">${UI.btn('Update Passcode', { act: 'save' })}</footer>`;
  },
  onInput(t, el) { if (t.id === 'cp-new') $('#cpm', el).innerHTML = pwMeter(t.value); },
  on: {
    async save(el) {
      const c = $('#cp-cur', R.el), n = $('#cp-new', R.el), n2 = $('#cp-2', R.el);
      if (c && !c.value) return fieldError(c, 'Enter your current passcode');
      if (c && c.value.length < 8) return fieldError(c, 'Current passcode is incorrect');
      if (n.value.length < 8 || !/\d/.test(n.value)) return fieldError(n, 'Use at least 8 characters with a number');
      if (c && n.value === c.value) return fieldError(n, 'Must be different from your current passcode');
      if (n.value !== n2.value) return fieldError(n2, 'Passcodes don’t match');
      await busy(el, 1000);
      if (cur().params.mode === 'reset') { reset('a2', {}, { under: ['a1'] }); toast('Passcode reset · log in with your new passcode', { icon: 'lock' }); }
      else { back(); toast('Passcode updated', { icon: 'shield-check' }); }
    },
  },
});

/* ---------------- J6 · Theme ---------------- */
screen('j6', {
  title: 'Theme', group: 'J', parent: 'j1',
  render() {
    const prev = dark => `<div style="height:170px;border-radius:18px;padding:14px;background:${dark ? '#0b0c26' : '#f5f6fb'};display:flex;flex-direction:column;gap:8px"><i style="height:8px;width:50%;border-radius:4px;background:${dark ? '#2a2e5a' : '#dfe1ee'}"></i><i style="height:44px;border-radius:10px;background:${dark ? '#171a3b' : '#fff'};box-shadow:inset 0 0 0 1px ${dark ? '#23264a' : '#e3e5ef'}"></i><span style="display:flex;gap:6px">${('<i style="flex:1;height:26px;border-radius:8px;background:' + (dark ? '#171a3b' : '#fff') + ';box-shadow:inset 0 0 0 1px ' + (dark ? '#23264a' : '#e3e5ef') + '"></i>').repeat(3)}</span><i style="margin-top:auto;height:18px;border-radius:9px;background:${dark ? '#4b4bf0' : '#000080'}"></i></div>`;
    const cbOpts = [['protan', 'Red blind', 'Protanopia'], ['deutan', 'Green blind', 'Deuteranopia'], ['tritan', 'Blue blind', 'Tritanopia']];
    return `${UI.bar({ title: 'Theme' })}
      <main class="body">
        <div class="grid2">${[['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => `<button class="card tap ${st.theme === v ? 'sel' : ''}" data-act="theme" data-v="${v}" style="padding:10px;margin:0">${prev(v === 'dark')}<span class="hstack" style="justify-content:center;margin-top:12px;gap:8px">${UI.radio(st.theme === v)}<b>${l}</b></span></button>`).join('')}</div>
        <div class="card mt">
          <div class="hstack"><span class="grow"><b style="display:block;font-size:16px">Color blind mode</b><span class="muted" style="font-size:13px">Adjusts status & map colors</span></span>${UI.toggle(st.cbOn, 'cb', { label: 'Color blind mode' })}</div>
          ${st.cbOn ? `<hr class="divider">${cbOpts.map(([v, t, s]) => `<div class="hstack tap" data-act="cbm" data-v="${v}" style="padding:8px 0;cursor:pointer" role="radio" aria-checked="${st.cb === v}">${UI.radio(st.cb === v)}<span class="grow"><b style="display:block;font-size:15px">${t}</b><span class="muted" style="font-size:12.5px">${s}</span></span></div>`).join('')}
          <div class="hstack mt-s" style="gap:6px">${UI.pill('Delivered', 'ok', 'check')}${UI.pill('Cancelled', 'err', 'x')}${UI.pill('Pending', 'warn', 'dot')}</div>` : ''}
        </div>
      </main>`;
  },
  on: {
    theme(el) { st.theme = el.dataset.v; applyPrefs(); refresh(); toast(`${st.theme === 'dark' ? 'Dark' : 'Light'} theme on`, { icon: st.theme === 'dark' ? 'moon' : 'sun', ms: 1400 }); },
    cb() { st.cbOn = !st.cbOn; if (st.cbOn && st.cb === 'off') st.cb = 'protan'; applyPrefs(); refresh(); },
    cbm(el) { st.cb = el.dataset.v; applyPrefs(); refresh(); },
  },
});

/* ---------------- J7 · Contact Us (+ P10 Request Sent) ---------------- */
screen('j7', {
  title: 'Contact us', group: 'J', parent: 'j1',
  render(p) {
    return `${UI.bar({ title: 'Contact Us' })}
      <main class="body">
        <div class="grid3">${[['file-text', 'Guide', 'j9', 1], ['inbox', 'My requests', 'j8'], ['phone', 'Call us', '']].map(([i, l, g, on]) => `<button class="qcard ${on ? 'on' : ''}" ${g ? `data-go="${g}"` : 'data-act="call"'}>${ic(i)}${l}</button>`).join('')}</div>
        <div class="sec">Send a request</div>
        ${UI.field({ label: 'Title', id: 'rq-t', icon: 'pencil', value: p.t ?? 'Driver didn’t call before arriving', ph: 'What do you need help with?' })}
        ${UI.area({ label: 'Description', id: 'rq-d', value: p.d ?? 'The driver arrived early and left the package with security without calling me.', ph: 'Tell us what happened, with the order ID if you have one.', max: 500, counter: true, rows: 4 })}
        <label class="card tap row" style="padding:10px 14px;cursor:pointer"><span class="tile round">${ic('upload')}</span><span class="ti"><b id="att-l">${p.att ? esc(p.att) : 'Attach photo (optional)'}</b><span>${p.att ? 'Tap to change' : 'JPG or PNG, up to 10 MB'}</span></span>${p.att ? `<span class="ph" style="width:44px;flex:none;border-radius:10px">${ART.proof()}</span>` : ic('image', 'chev')}<input type="file" accept="image/*" hidden id="att"></label>
      </main>
      <footer class="foot">${UI.btn('Send Request', { act: 'send', icon: 'send' })}</footer>`;
  },
  mount(el) { $('#att', el).addEventListener('change', e => { const f = e.target.files[0]; if (f) { Object.assign(cur().params, { att: f.name, t: $('#rq-t', el).value, d: $('#rq-d', el).value }); refresh(); } }); },
  on: {
    call() { sheet({ title: 'Call support', body: `<div class="card flat" style="text-align:center"><span class="tile lg round soft" style="margin:0 auto 10px">${ic('headphones')}</span><b style="font:800 24px var(--font-display)">09 777 000 555</b><p class="muted" style="margin:4px 0 0;font-size:13.5px">Every day · 7:00 AM – 10:00 PM · Myanmar & English</p></div>`, actions: [{ label: 'Call Now', icon: 'phone', run: () => setTimeout(() => callModal('Akkhara Support', 'AK', '09 777 000 555'), 240) }] }); },
    async send(el) {
      const t = $('#rq-t', R.el), d = $('#rq-d', R.el);
      if (!t.value.trim()) return fieldError(t, 'Add a short title');
      if (d.value.trim().length < 10) return fieldError(d, 'Please describe the issue (10+ characters)');
      await busy(el, 1000);
      const id = 'REQ-' + (1042 + st.requests.length - 2);
      st.requests.unshift({ id, title: t.value.trim(), when: 'Today', st: 'Open' });
      modal({ icon: 'check', tone: 'ok', title: 'Request sent!', text: `Ticket #${id} created. We usually reply within 24 hours.`, actions: [{ label: 'View My Requests', run: () => go('j8', {}, { replace: true }) }, { label: 'Done', kind: 'outline', run: () => back() }] });
    },
  },
});

/* ---------------- J8 · My Requests ---------------- */
screen('j8', {
  title: 'Request feedback', group: 'J', parent: 'j7',
  render(p) {
    const f = p.f || 'All', list = st.requests.filter(r => f === 'All' || r.st === f);
    return `${UI.bar({ title: 'My Requests' })}
      <main class="body">
        ${UI.chips(['All', 'Open', 'Answered'], f, 'f')}
        <div class="stack mt">${list.map(r => `<div class="card" style="margin:0">
          <div class="hstack" style="align-items:flex-start"><span class="grow"><b style="display:block;font-size:15.5px">${esc(r.title)}</b><span class="muted" style="font-size:12.5px">#${r.id} · ${r.when}</span></span>${r.st === 'Open' ? UI.pill('Open', 'warn', 'dot') : UI.pill('Answered', 'ok', 'check')}</div>
          ${r.reply ? `<div class="card soft hstack" style="margin-top:12px;align-items:flex-start;padding:12px">${UI.av('AK', 'sm')}<span><b style="display:block;font-size:13.5px">Support team</b><span style="font-size:14px;color:var(--ink-2)">${esc(r.reply)}</span></span></div>
            <div class="hstack" style="margin-top:12px;gap:8px"><span class="muted grow" style="font-size:13px">${r.helpful ? 'Thanks for your feedback!' : 'Was this helpful?'}</span>${r.helpful ? '' : `${UI.btn('Yes', { kind: r.helpful === 'y' ? 'primary' : 'outline', cls: 'sm', act: 'help', attrs: `data-v="y" data-id="${r.id}"` })}${UI.btn('No', { kind: 'outline', cls: 'sm', act: 'help', attrs: `data-v="n" data-id="${r.id}"` })}`}</div>`
          : `<div class="notice mt-s" style="font-size:13px">${ic('clock')}<span>We’ve received your request and will reply within 24 hours.</span></div>`}</div>`).join('')}</div>
      </main>`;
  },
  on: {
    f(el) { cur().params.f = el.dataset.v; refresh(); },
    help(el) { const r = st.requests.find(x => x.id === el.dataset.id); r.helpful = el.dataset.v; refresh(); if (el.dataset.v === 'n') toast('Sorry about that — we’ll follow up', { icon: 'headphones', tone: 'info' }); },
  },
});

/* ---------------- J9 · Guide ---------------- */
screen('j9', {
  title: 'Guide', group: 'J', parent: 'j7',
  render(p) {
    const c = p.c || 'Sending', q = (p.q || '').toLowerCase();
    const items = q ? Object.values(DATA.faqs).flat().filter(([a, b]) => (a + b).toLowerCase().includes(q)) : DATA.faqs[c];
    return `${UI.bar({ title: 'Guide' })}
      <main class="body">
        <div class="search">${ic('search')}<input id="gq" placeholder="Search help articles" value="${esc(p.q || '')}" aria-label="Search help articles"></div>
        <div class="grid3 mt">${[['package', 'Sending'], ['steering', 'Driving'], ['wallet', 'Payment']].map(([i, l]) => `<button class="qcard ${!q && c === l ? 'on' : ''}" data-act="cat" data-v="${l}">${ic(i)}${l}</button>`).join('')}</div>
        <div class="sec">${q ? `Results for “${esc(p.q)}”` : 'Popular questions'}</div>
        ${items.length ? items.map(([a, b], i) => `<details class="acc" ${i === 0 && !q ? 'open' : ''}><summary>${a}${ic('chevron-down')}</summary><div class="acc-b">${b}</div></details>`).join('') : UI.empty({ art: `<div class="tile lg round soft" style="width:72px;height:72px;margin-bottom:14px">${ic('search')}</div>`, title: 'No articles found', text: 'Try different words, or send us a request.', action: UI.btn('Contact Us', { go: 'j7', cls: 'auto' }) })}
      </main>`;
  },
  onInput(t) { if (t.id === 'gq') { cur().params.q = t.value; clearTimeout(this._t); this._t = setTimeout(() => { refresh(); const i = $('#gq', R.el); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 200); } },
  on: { cat(el) { cur().params.c = el.dataset.v; cur().params.q = ''; refresh(); } },
});

/* ---------------- J10 · Delete Account (+ P2) ---------------- */
screen('j10', {
  title: 'Delete account', group: 'J', parent: 'j2',
  render() {
    return `${UI.bar({ title: 'Delete Account' })}
      <main class="body">
        <span class="tile xl round err">${ic('trash-2')}</span>
        <h1 class="h1 mt">We’re sorry to see you go</h1>
        <p class="lead" style="margin-bottom:16px">Deleting your account will permanently remove:</p>
        <div class="card stack" style="gap:10px">${[['Your profile & NRC documents', 'id-card'], ['Order history and saved places', 'history'], [`${fmt(st.tokens)} unused gift tokens`, 'gift']].map(([t, i]) => `<div class="hstack" style="font-size:14.5px"><span class="tile round err" style="width:32px;height:32px">${ic('x').replace('class="ic ', 'style="width:15px;height:15px" class="ic ')}</span>${t}</div>`).join('')}</div>
        <div class="mt">${UI.pw({ label: 'Enter your password to confirm', id: 'del-pw', ph: 'Password' })}</div>
        <div class="notice warn">${ic('triangle-alert')}<span>Deleted after a 7-day waiting period. Log in before then to cancel.</span></div>
      </main>
      <footer class="foot">${UI.btn('Delete My Account', { act: 'del', kind: 'danger-outline', id: 'del-b', disabled: true })}<button class="btn btn-ghost" data-back>Keep My Account</button></footer>`;
  },
  onInput(t, el) { if (t.id === 'del-pw') $('#del-b', el).disabled = t.value.length < 1; },
  on: {
    del() {
      const pw = $('#del-pw', R.el); if (pw.value.length < 8) return fieldError(pw, 'Incorrect password');
      modal({ icon: 'trash-2', tone: 'err', title: 'Delete account?', text: 'This starts a 7-day waiting period. Your data and tokens will be removed.', actions: [{ label: 'Yes, Delete', kind: 'danger', run: () => { const d = new Date(), e = new Date(Date.now() + 7 * 864e5); st.deletion = { req: d, del: e }; go('j11', {}, { replace: true }); } }, { label: 'Keep Account', kind: 'outline' }] });
    },
  },
});

/* ---------------- J11 · Deletion Scheduled ---------------- */
screen('j11', {
  title: 'Deletion scheduled', group: 'J', parent: 'j2',
  render() {
    const d = st.deletion || { req: new Date(), del: new Date(Date.now() + 7 * 864e5) };
    const f = x => x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    return `<main class="body" style="padding-top:84px;text-align:center">
        <div class="ring"><svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="64" fill="var(--surface)" stroke="var(--surface-3)" stroke-width="10"/><circle cx="75" cy="75" r="64" fill="none" stroke="var(--error)" stroke-width="10" stroke-linecap="round" stroke-dasharray="402" stroke-dashoffset="40"/></svg><div><b>7</b><span>days left</span></div></div>
        <h1 class="h1 mt-l">Deletion scheduled</h1>
        <p class="lead">Your account will be permanently deleted on <b style="color:var(--ink)">${f(d.del)}</b>. You can cancel anytime before then.</p>
        <div class="card mt-l" style="text-align:left">${UI.kv('Requested', `${f(d.req)} · ${d.req.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`)}${UI.kv('Deletes on', f(d.del))}<div class="kv"><span>Status</span>${UI.pill('Waiting', 'warn', 'dot')}</div></div>
      </main>
      <footer class="foot">${UI.btn('Cancel Deletion', { act: 'cancel' })}<button class="btn btn-ghost" data-act="logout">Log Out</button></footer>`;
  },
  on: {
    cancel() { st.deletion = null; reset('j1'); toast('Deletion cancelled · welcome back!', { icon: 'heart' }); },
    logout() { logoutConfirm(); },
  },
});
