/* ==========================================================
   UI kit: helpers, components, art, map, router, overlays
   ========================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const fmt = n => Math.round(n).toLocaleString('en-US');
const ks = n => `${fmt(n)} Ks`;
const cx = (...a) => a.filter(Boolean).join(' ');
const attr = o => Object.entries(o || {}).filter(([, v]) => v !== undefined && v !== null && v !== false).map(([k, v]) => v === true ? k : `${k}="${esc(v)}"`).join(' ');
const wait = ms => new Promise(r => setTimeout(r, ms));
// Clock time `min` minutes from now, e.g. "10:36 AM".
const clockIn = (min = 0) => new Date(Date.now() + min * 60000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const initials = u => (u.first[0] + (u.last[0] || '')).toUpperCase();
const fullName = u => `${u.first} ${u.last}`;
const maskEmail = e => e.replace(/^(.{2}).*(@.*)$/, '$1•••••$2');
const fmtDate = iso => { if (!iso) return ''; const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
const T = (en, my) => (st.lang === 'my' && my ? my : en);

/* ---------------- Components ---------------- */
const UI = {
  back: (label = 'Back') => `<button class="icon-btn" data-back aria-label="${label}">${ic('chevron-left')}</button>`,
  bar({ title = '', back = true, right = '', left = '', cls = '' } = {}) {
    return `<header class="bar ${cls}">${left || (back ? UI.back() : '<span class="spacer"></span>')}<h1>${title}</h1>${right || '<span class="spacer"></span>'}</header>`;
  },
  btn(label, o = {}) {
    const a = { class: cx('btn', `btn-${o.kind || 'primary'}`, o.cls), 'data-act': o.act, 'data-go': o.go, 'data-p': o.p ? JSON.stringify(o.p) : null, id: o.id, disabled: o.disabled, type: 'button', 'data-back': o.back };
    return `<button ${attr(a)} ${o.attrs || ''}>${o.icon ? ic(o.icon) : ''}<span>${label}</span>${o.iconR ? ic(o.iconR) : ''}</button>`;
  },
  ib(icon, o = {}) {
    const a = { class: cx('icon-btn', o.cls), 'data-act': o.act, 'data-go': o.go, 'aria-label': o.label || icon, 'data-back': o.back, id: o.id, 'data-p': o.p ? JSON.stringify(o.p) : null };
    return `<button ${attr(a)}>${ic(icon)}${o.dot ? '<i class="dot"></i>' : ''}</button>`;
  },
  field(o = {}) {
    const inp = { id: o.id, type: o.type || 'text', value: o.value ?? '', placeholder: o.ph, 'data-bind': o.bind, inputmode: o.inputmode, autocomplete: o.ac || 'off', maxlength: o.max, readonly: o.readonly, 'aria-label': o.label || o.ph };
    return `<div class="field ${o.fcls || ''}">${o.label ? `<label class="label" for="${o.id || ''}">${o.label}</label>` : ''}
      <div class="input ${cx(o.err && 'err', o.ok && 'ok', o.disabled && 'disabled', o.cls)}">${o.icon ? ic(o.icon) : ''}<input ${attr(inp)} ${o.attrs || ''}>${o.unit ? `<span class="unit">${o.unit}</span>` : ''}${o.trail || ''}</div>
      ${o.err ? `<div class="hint err">${ic('circle-alert')}${o.err}</div>` : o.hint ? `<div class="hint ${o.hintCls || ''}">${o.hint}</div>` : ''}</div>`;
  },
  pw(o = {}) { return UI.field({ ...o, type: 'password', icon: o.icon || 'lock', trail: `<button class="trail" data-act="peek" aria-label="Show password">${ic('eye')}</button>` }); },
  select(o = {}) {
    return `<div class="field ${o.fcls || ''}">${o.label ? `<span class="label">${o.label}</span>` : ''}
      <div class="input select tap" data-act="${o.act}" ${o.p ? `data-p='${esc(JSON.stringify(o.p))}'` : ''} role="button" tabindex="0" id="${o.id || ''}">${o.icon ? ic(o.icon) : ''}<span class="val ${o.value ? '' : 'empty'}">${esc(o.value || o.ph || 'Select')}</span>${ic('chevron-down')}</div>
      ${o.err ? `<div class="hint err">${ic('circle-alert')}${o.err}</div>` : ''}</div>`;
  },
  area(o = {}) {
    return `<div class="field">${o.label ? `<label class="label" for="${o.id}">${o.label}</label>` : ''}<div class="input area">${o.icon ? ic(o.icon) : ''}<textarea id="${o.id}" data-bind="${o.bind || ''}" placeholder="${esc(o.ph || '')}" maxlength="${o.max || 500}" rows="${o.rows || 3}">${esc(o.value || '')}</textarea></div>${o.counter ? `<div class="hint counter" style="justify-content:flex-end"><span data-count="${o.id}">${(o.value || '').length}</span>&nbsp;/ ${o.max || 500}</div>` : ''}</div>`;
  },
  chip(label, o = {}) { return `<button ${attr({ class: cx('chip', o.on && 'on', o.cls), 'data-act': o.act, 'data-v': o.v ?? label, type: 'button', 'aria-pressed': o.on ? 'true' : 'false' })}>${o.icon ? ic(o.icon) : ''}${label}${o.count != null ? `<span class="count">${o.count}</span>` : ''}</button>`; },
  chips(items, cur, act, o = {}) { return `<div class="chips ${o.scroll ? 'scroll' : ''} ${o.cls || ''}">${items.map(it => { const v = typeof it === 'string' ? it : it.v; const l = typeof it === 'string' ? it : it.label; return UI.chip(l, { on: Array.isArray(cur) ? cur.includes(v) : cur === v, act, v, icon: it.icon, cls: o.chipCls }); }).join('')}</div>`; },
  seg(items, cur, act, o = {}) {
    const i = Math.max(0, items.findIndex(x => x.v === cur)), n = items.length;
    return `<div class="seg ${o.cls || ''}" role="tablist"><span class="knob" style="left:calc(4px + ${i} * (100% - 8px) / ${n});width:calc((100% - 8px) / ${n})"></span>${items.map(x => `<button class="${x.v === cur ? 'on' : ''}" data-act="${act}" data-v="${x.v}" role="tab" aria-selected="${x.v === cur}">${x.icon ? ic(x.icon) : ''}${x.label}</button>`).join('')}</div>`;
  },
  toggle(on, act, o = {}) { return `<button class="toggle ${on ? 'on' : ''} ${o.cls || ''}" data-act="${act}" ${o.v ? `data-v="${o.v}"` : ''} role="switch" aria-checked="${!!on}" aria-label="${o.label || 'Toggle'}"></button>`; },
  check(label, o = {}) { return `<label class="check ${o.cls || ''}"><input type="checkbox" ${o.checked ? 'checked' : ''} ${o.id ? `id="${o.id}"` : ''} ${o.bind ? `data-bind="${o.bind}"` : ''} ${o.act ? `data-chg="${o.act}"` : ''} ${o.v ? `data-v="${o.v}"` : ''}><span class="box">${ic('check')}</span><span>${label}</span></label>`; },
  radio(on) { return `<span class="radio ${on ? 'on' : ''}"></span>`; },
  steps(n, cur) { return `<div class="steps">${Array.from({ length: n }, (_, i) => `<i class="${i < cur - 1 ? 'done' : i === cur - 1 ? 'cur' : ''}"></i>`).join('')}</div>`; },
  stepper(n, cur, label, pkg) { return UI.steps(n, cur) + `<div class="step-label${pkg ? ' with-pkg' : ''}"><span>Step ${cur} of ${n} · <b>${label}</b></span>${pkg ? `<b class="num">#${pkg}</b>` : ''}</div>`; },
  pkgPill(id) { return `<span class="pill glass" style="height:40px;padding:0 14px;font-size:13.5px">${ic('package')}#${id}</span>`; },
  pill(t, k = '', icon) { return `<span class="pill ${k}">${icon === 'dot' ? '<i class="dotm"></i>' : icon ? ic(icon) : ''}${t}</span>`; },
  status(s) { return s === 'active' ? UI.pill('Active', 'info live', 'dot') : s === 'completed' ? UI.pill('Completed', 'ok', 'check') : s === 'cancelled' ? UI.pill('Cancelled', 'err', 'x') : UI.pill(s); },
  av(t, cls = '') { return `<span class="av ${cls}">${t}</span>`; },
  userAv(cls = '') { return st.user.photo ? `<span class="av ${cls}">${st.user.photoUrl ? `<img src="${esc(st.user.photoUrl)}" alt="">` : ART.portrait()}</span>` : UI.av(initials(st.user), cls); },
  route(from, to, o = {}) {
    return `<div class="route"><div class="stop"><small>${o.fl || 'Pick-up · Product location'}</small><b>${esc(from)}</b>${o.edit ? `<button class="link edit" data-act="${o.edit}">Edit</button>` : ''}</div><div class="stop to"><small>${o.tl || 'Drop-off · Delivery location'}</small><b>${esc(to || 'Add your destination')}</b></div></div>`;
  },
  kv(k, v, cls = '') { return `<div class="kv ${cls}"><span>${k}</span><b>${v}</b></div>`; },
  row(o) {
    const tag = o.act || o.go ? 'button' : 'div';
    const a = { class: cx('row', (o.act || o.go) && 'tap', o.cls), 'data-act': o.act, 'data-go': o.go, 'data-v': o.v, 'data-p': o.p ? JSON.stringify(o.p) : null, style: tag === 'button' ? 'width:calc(100% + 16px);text-align:left' : null };
    return `<${tag} ${attr(a)}>${o.lead || (o.icon ? `<span class="tile ${o.tile || 'round'}">${ic(o.icon)}</span>` : '')}<span class="ti"><b>${o.title}</b>${o.sub ? `<span class="${o.wrap ? 'wrap' : ''}">${o.sub}</span>` : ''}</span>${o.end || ''}${o.chev ? ic('chevron-right', 'chev') : ''}</${tag}>`;
  },
  tabbar(active) {
    const tabs = [['b1', 'house', T('Home', 'ပင်မ')], ['tab-delivery', 'package', T('Delivery', 'ပို့ဆောင်')], ['tab-driver', 'steering', T('Driver', 'ယာဉ်မောင်း')], ['g1', 'history', T('History', 'မှတ်တမ်း')], ['j1', 'settings', T('Settings', 'ဆက်တင်')]];
    return `<nav class="tabbar" aria-label="Main">${tabs.map(([id, i, l]) => `<button class="${id === active ? 'on' : ''}" data-tab="${id}" aria-label="${l}" ${id === active ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span>${id === 'tab-delivery' && st.order && active !== id ? '<i class="tdot"></i>' : ''}</button>`).join('')}</nav>`;
  },
  navFoot(active, over) { return `<footer class="foot nav ${over ? 'overmap' : ''}">${UI.tabbar(active)}</footer>`; },
  empty(o) { return `<div class="empty fade-up">${o.art || ART.emptyBox()}<h3>${o.title}</h3><p>${o.text}</p>${o.action || ''}</div>`; },
  stars(n, act = 'rate') { return `<div class="stars" role="radiogroup" aria-label="Rating">${[1, 2, 3, 4, 5].map(i => `<button class="${i <= n ? 'on' : ''}" data-act="${act}" data-v="${i}" aria-label="${i} star">${ic('star')}</button>`).join('')}</div>`; },
  mini(n) { return `<span class="mini-stars">${[1, 2, 3, 4, 5].map(i => ic('star', i <= Math.round(n) ? '' : 'off')).join('')}</span>`; },
  burst(cls = '') { const dots = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2; return `<i style="--x:${Math.cos(a) * 80}px;--y:${Math.sin(a) * 80}px;background:${i % 2 ? 'var(--amber)' : 'var(--navy-500)'}"></i>`; }).join(''); return `<div class="success-burst">${dots}<div class="c ${cls}">${ic('check')}</div></div>`; },
  photoTile(side, has, o = {}) { return has ? `<div class="ph" data-act="${o.view || 'viewPhoto'}" data-v="${side}">${ART.box(side)}<span class="tag">${side}</span>${o.rm ? `<button class="x" data-act="${o.rm}" data-v="${side}" aria-label="Remove ${side} photo">${ic('x')}</button>` : ''}</div>` : `<button class="ph add" data-act="${o.add || 'addPhoto'}" data-v="${side}">${ic('camera')}${side}</button>`; },
};

/* ---------------- Illustrations (inline SVG) ---------------- */
const ART = {
  logo(s = 44, o = {}) {
    return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" aria-label="Akkhara Delivery"><defs><linearGradient id="lg${s}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${o.light ? '#ffffff' : '#1c1ca3'}"/><stop offset="1" stop-color="${o.light ? '#e5e5f7' : '#000066'}"/></linearGradient></defs><rect width="48" height="48" rx="14" fill="url(#lg${s})"/><path d="M13 35 24 12l11 23" fill="none" stroke="${o.light ? '#000080' : '#fff'}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M17.5 27.5h9" stroke="${o.light ? '#000080' : '#fff'}" stroke-width="4.2" stroke-linecap="round"/><circle cx="33" cy="27.5" r="4.2" fill="#ffb020"/></svg>`;
  },
  box(side = 'Front') {
    const v = { Front: [0, '#c9925a', '#b07a45', '#e0ae74'], Back: [1, '#c38a52', '#a9733f', '#d9a56b'], Left: [2, '#bb844d', '#d6a066', '#a26c3a'], Right: [3, '#c38c55', '#a46f3d', '#ddab70'] }[side] || [0, '#c9925a', '#b07a45', '#e0ae74'];
    const [k, front, sideC, top] = v;
    const bg = ['#e9e4dc', '#e4e0e8', '#e6e2da', '#e2e6e9'][k];
    return `<svg class="art" viewBox="0 0 100 108" preserveAspectRatio="xMidYMid slice"><rect width="100" height="108" fill="${bg}"/><rect y="72" width="100" height="36" fill="#d8d0c4" opacity=".7"/><ellipse cx="50" cy="84" rx="34" ry="6" fill="#000" opacity=".12"/>
      <path d="M22 40 50 30l28 10-28 10z" fill="${top}"/><path d="M22 40v34l28 10V50z" fill="${k % 2 ? sideC : front}"/><path d="M78 40v34L50 84V50z" fill="${k % 2 ? front : sideC}"/>
      <path d="M36 35 64 45v8" stroke="#e8d3b4" stroke-width="5" fill="none" opacity=".85"/>
      ${k === 0 ? '<rect x="28" y="56" width="15" height="10" rx="1.5" fill="#fff" opacity=".92" transform="skewY(19)" transform-origin="28 56"/><path d="M30 60h10M30 63h7" stroke="#000080" stroke-width="1.2" transform="skewY(19)" transform-origin="28 56"/>' : ''}
      ${k === 1 ? '<rect x="56" y="58" width="16" height="9" rx="1.5" fill="#e0383e" opacity=".9" transform="skewY(-19)" transform-origin="56 58"/><text x="58" y="64.5" font-size="4.6" font-weight="700" fill="#fff" font-family="Inter,sans-serif" transform="skewY(-19)" transform-origin="56 58">FRAGILE</text>' : ''}
      ${k === 2 ? '<path d="M30 58l12 4M30 64l9 3" stroke="#7a4e25" stroke-width="1.4" opacity=".5"/>' : ''}
      ${k === 3 ? '<path d="M60 60l10-4M60 66l7-3" stroke="#7a4e25" stroke-width="1.4" opacity=".5"/>' : ''}</svg>`;
  },
  place(kind = 'food') {
    const P = {
      food: ['#f3c98b', '#c8682f', `<rect x="18" y="58" width="64" height="5" rx="2" fill="#6b3a1e"/><path d="M38 44h18v8a9 9 0 0 1-18 0z" fill="#fff"/><path d="M56 46h4a4 4 0 0 1 0 8h-3" stroke="#fff" stroke-width="2.4" fill="none"/><path d="M43 30c0 4 4 4 4 8M49 30c0 4 4 4 4 8" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/><circle cx="26" cy="54" r="6" fill="#7aa05a"/><circle cx="72" cy="53" r="5" fill="#e8b04a"/>`],
      hotel: ['#9fb9e8', '#28307a', `<rect x="28" y="22" width="44" height="58" rx="2" fill="#eef1fa"/>${[0, 1, 2, 3, 4].map(r => [0, 1, 2, 3].map(c => `<rect x="${32 + c * 10}" y="${27 + r * 9}" width="6" height="5" rx="1" fill="${(r + c) % 3 ? '#9fb3dd' : '#ffd27a'}"/>`).join('')).join('')}<rect x="44" y="70" width="12" height="10" fill="#28307a"/>`],
      shop: ['#ffd9a0', '#000080', `<rect x="18" y="38" width="64" height="40" rx="2" fill="#fff"/><path d="M14 38h72l-6-12H20z" fill="#000080"/><path d="M20 38v5h12v-5M44 38v5h12v-5M68 38v5h12v-5" fill="#ffb020"/><rect x="26" y="50" width="20" height="18" rx="1.5" fill="#cfe0f5"/><rect x="54" y="50" width="20" height="28" rx="1.5" fill="#9fb3dd"/>`],
      hospital: ['#bfe3d6', '#16614a', `<rect x="24" y="30" width="52" height="50" rx="2" fill="#fff"/><rect x="44" y="38" width="12" height="4" rx="1" fill="#e0383e"/><rect x="48" y="34" width="4" height="12" rx="1" fill="#e0383e"/>${[0, 1].map(r => [0, 1, 2, 3].map(c => `<rect x="${29 + c * 12}" y="${52 + r * 10}" width="7" height="6" rx="1" fill="#a9cfe0"/>`).join('')).join('')}`],
    }[kind] || [];
    return `<svg class="art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block"><defs><linearGradient id="pg${kind}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P[0]}"/><stop offset="1" stop-color="${P[1]}"/></linearGradient></defs><rect width="100" height="100" fill="url(#pg${kind})"/><circle cx="80" cy="18" r="10" fill="#fff" opacity=".35"/>${P[2]}<rect y="80" width="100" height="20" fill="#000" opacity=".12"/></svg>`;
  },
  proof() {
    return `<svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block"><rect width="120" height="120" fill="#cdd5e6"/><rect x="0" y="80" width="120" height="40" fill="#a7a39b"/><rect x="18" y="14" width="84" height="70" fill="#7f93b8"/><rect x="22" y="18" width="37" height="62" fill="#b8cbe8"/><rect x="61" y="18" width="37" height="62" fill="#a9bfe2"/><path d="M28 24l20 50M66 24l18 44" stroke="#fff" stroke-width="3" opacity=".35"/><text x="60" y="11" font-size="6" font-weight="700" text-anchor="middle" fill="#000080" font-family="Inter,sans-serif">JUNCTION CITY</text><g transform="translate(40 66)"><path d="M0 12 20 4l20 8-20 8z" fill="#e0ae74"/><path d="M0 12v20l20 8V20z" fill="#c9925a"/><path d="M40 12v20l-20 8V20z" fill="#b07a45"/><path d="M10 8l20 8v5" stroke="#efdcbf" stroke-width="3" fill="none"/></g></svg>`;
  },
  portrait() { return `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="#ffd27a"/><circle cx="40" cy="32" r="14" fill="#8a5a3b"/><path d="M14 80c2-18 13-26 26-26s24 8 26 26z" fill="#000080"/><path d="M26 28c2-12 26-14 28 2-6-5-18-6-28-2z" fill="#2b1b12"/></svg>`; },
  emptyBox() { return `<svg class="art" viewBox="0 0 150 130"><ellipse cx="75" cy="116" rx="48" ry="8" fill="var(--surface-3)"/><path d="M30 50 75 32l45 18-45 18z" fill="var(--navy-100)"/><path d="M30 50v46l45 18V68z" fill="var(--navy-200)"/><path d="M120 50v46l-45 18V68z" fill="var(--navy-300)"/><path d="M52 41l45 18v12" stroke="var(--amber)" stroke-width="8" fill="none"/><circle cx="122" cy="26" r="10" fill="var(--amber-100)"/><path d="M118 26h8M122 22v8" stroke="var(--amber)" stroke-width="2.5" stroke-linecap="round"/><circle cx="24" cy="30" r="5" fill="var(--navy-100)"/></svg>`; },
  noWifi() { return `<svg viewBox="0 0 160 140" width="160" height="140"><circle cx="80" cy="70" r="66" fill="var(--primary-soft)"/><rect x="38" y="38" width="84" height="64" rx="16" fill="var(--surface)" stroke="var(--line-strong)" stroke-width="2"/><g fill="none" stroke="var(--navy)" stroke-width="5" stroke-linecap="round"><path d="M56 66a34 34 0 0 1 48 0" opacity=".35"/><path d="M64 76a22 22 0 0 1 32 0" opacity=".6"/><circle cx="80" cy="88" r="2" fill="var(--navy)"/><path d="M54 52l52 46" stroke="var(--error)"/></g><circle cx="122" cy="40" r="15" fill="var(--error)"/><path d="M116 34l12 12M128 34l-12 12" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`; },
  qr() {
    let s = ''; let seed = 7; const r = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) { const fin = (x < 7 && y < 7) || (x > 17 && y < 7) || (x < 7 && y > 17); if (!fin && r() > .52) s += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }
    const f = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="none" stroke="#000052" stroke-width="1" transform="translate(.5 .5)" style="transform-box:fill-box"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
    return `<svg viewBox="-1 -1 27 27" style="width:100%;height:100%" fill="#000052" shape-rendering="crispEdges">${s}<rect x="0.5" y="0.5" width="6" height="6" fill="none" stroke="#000052"/><rect x="18.5" y="0.5" width="6" height="6" fill="none" stroke="#000052"/><rect x="0.5" y="18.5" width="6" height="6" fill="none" stroke="#000052"/><rect x="2" y="2" width="3" height="3"/><rect x="20" y="2" width="3" height="3"/><rect x="2" y="20" width="3" height="3"/><rect x="10" y="10" width="5" height="5" rx="1" fill="#ffb020"/></svg>`;
  },
};

/* ---------------- Map ---------------- */
const MAP = (() => {
  let base = null;
  function build() {
    const W = 390, H = 844;
    let minor = '';
    for (let x = -400; x <= 800; x += 54) minor += `M${x} -300V1150`;
    for (let y = -300; y <= 1150; y += 62) minor += `M-400 ${y}H800`;
    let blocks = ''; let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let x = -400; x <= 760; x += 54) for (let y = -300; y <= 1100; y += 62) { if (r() > .55) { const w = 16 + r() * 18, h = 14 + r() * 26; blocks += `<rect x="${x + 8 + r() * (38 - w)}" y="${y + 8 + r() * (46 - h)}" width="${w}" height="${h}" rx="3"/>`; } }
    const majors = [
      ['pyay', 'M70 -20 C 95 140, 120 260, 150 420 S 210 700, 236 880', 'Pyay Rd'],
      ['bogyoke', 'M-20 318 C 90 280, 190 352, 300 318 S 380 296, 420 300', 'Bogyoke Aung San Rd'],
      ['kabaraye', 'M420 96 C 330 150, 290 214, 250 288 S 160 470, 118 600', 'Kabar Aye Pagoda Rd'],
      ['insein', 'M30 -20 C 36 200, 22 420, 44 640', 'Insein Rd'],
      ['strand', 'M-20 742 C 110 712, 260 760, 420 726', 'Strand Rd'],
      ['sule', 'M200 -20 C 210 120, 232 210, 268 330 S 330 520, 360 660', 'Sule Pagoda Rd'],
    ];
    const majorEdges = majors.map(m => `<path d="${m[1]}" stroke="var(--map-road-edge)" stroke-width="15" fill="none" stroke-linecap="round"/>`).join('');
    const majorFill = majors.map(m => `<path id="rd-${m[0]}" d="${m[1]}" stroke="var(--map-major)" stroke-width="11" fill="none" stroke-linecap="round"/>`).join('');
    const labels = majors.map((m, i) => `<text class="lbl big" dy="3.5"><textPath href="#rd-${m[0]}" startOffset="${[32, 62, 30, 46, 40, 58][i]}%">${m[2]}</textPath></text>`).join('');
    base = `<rect width="${W}" height="${H}" fill="var(--map-land)"/>
      <g transform="rotate(-12 195 422)"><g fill="var(--map-block)">${blocks}</g><path d="${minor}" stroke="var(--map-road)" stroke-width="7" fill="none"/></g>
      <path d="M-10 790 C 90 760, 240 800, 400 770 V 860 H -10 Z" fill="var(--map-water)"/>
      <path d="M-30 470 C 40 450, 86 500, 80 548 S 30 620, -30 610 Z" fill="var(--map-water)"/>
      <rect x="238" y="372" width="78" height="54" rx="14" fill="var(--map-park)" transform="rotate(-12 277 399)"/>
      <rect x="300" y="40" width="70" height="44" rx="12" fill="var(--map-park)" transform="rotate(-12 335 62)"/>
      <rect x="120" y="610" width="60" height="44" rx="12" fill="var(--map-park)" transform="rotate(-12 150 632)"/>
      ${majorEdges}${majorFill}${labels}
      <text class="lbl" x="6" y="530">Inya Lake</text><text class="lbl" x="250" y="402">People's Park</text><text class="lbl" x="150" y="818">Yangon River</text>`;
    return base;
  }
  const pathD = pts => { if (!pts || !pts.length) return ''; let d = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 1; i < pts.length; i++) d += ` L${pts[i][0]} ${pts[i][1]}`; return d; };
  const pin = (c = '#000080') => `<svg viewBox="0 0 42 52"><path d="M21 51s-17-16.4-17-29A17 17 0 0 1 38 22c0 12.6-17 29-17 29z" fill="${c}"/><circle cx="21" cy="21" r="7.5" fill="#ffb020"/><circle cx="21" cy="21" r="3.2" fill="${c}"/></svg>`;
  function view(o = {}) {
    const route = o.route ? `<path d="${pathD(o.route)}" stroke="var(--navy)" stroke-opacity=".18" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path id="${o.rid || 'route'}" d="${pathD(o.route)}" stroke="var(--navy)" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round" ${o.dash ? 'stroke-dasharray="2 12"' : ''}/>` : '';
    const approach = o.approach ? `<path id="approach" d="${pathD(o.approach)}" stroke="var(--navy-500)" stroke-width="4" fill="none" stroke-dasharray="1 9" stroke-linecap="round" stroke-linejoin="round"/>` : '';
    const mk = (x, y, cls, inner = '', extra = '') => `<div class="mk ${cls}" style="left:${x}px;top:${y}px" ${extra}>${inner}</div>`;
    let m = '';
    if (o.radar) m += `<div class="radar ${o.radarPaused ? 'paused' : ''}" style="left:${o.radar[0]}px;top:${o.radar[1]}px"><span class="sweep"></span><i></i><i></i><i></i></div>`;
    if (o.pick) m += mk(o.pick[0], o.pick[1], 'mk-pick');
    if (o.drop) m += mk(o.drop[0], o.drop[1], 'mk-drop', pin());
    if (o.me) m += mk(o.me[0], o.me[1], 'mk-me');
    if (o.driver) m += mk(o.driver[0], o.driver[1], 'mk-drv', ic(o.driverIcon || 'bike'), 'id="drv"');
    (o.pois || []).forEach(p => { m += mk(p.x, p.y, cx('mk-poi', p.on && 'on', p.hide && 'hide', p.cls), ic(p.icon), `data-act="${o.poiAct || 'poi'}" data-v="${p.id}" role="button" aria-label="${esc(p.name)}"`); });
    (o.orders || []).forEach(p => { m += mk(p.x, p.y, cx('mk-order', p.on && 'on'), ic('package'), `data-act="${o.orderAct || 'pickOrder'}" data-v="${p.id}" role="button" aria-label="Order ${p.id}"`); });
    return `<div class="map" aria-hidden="${o.hidden ? 'true' : 'false'}"><svg class="base" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">${base || build()}${approach}${route}</svg>${m}${o.extra || ''}</div>`;
  }
  /* Move a marker along an SVG path */
  function follow(scr, pathId, mkId, { dur = 6000, from = 0, to = 1, onTick, onDone } = {}) {
    const p = scr.querySelector('#' + pathId), mk = scr.querySelector('#' + mkId);
    if (!p || !mk) return () => {};
    const L = p.getTotalLength(); let t0 = null, raf = 0, dead = false;
    const step = ts => {
      if (dead) return; if (!t0) t0 = ts;
      const k = Math.min(1, (ts - t0) / dur), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      const f = from + (to - from) * e, pt = p.getPointAtLength(L * f);
      mk.style.left = pt.x + 'px'; mk.style.top = pt.y + 'px';
      onTick && onTick(f, k);
      if (k < 1) raf = requestAnimationFrame(step); else onDone && onDone();
    };
    raf = requestAnimationFrame(step);
    return () => { dead = true; cancelAnimationFrame(raf); };
  }
  return { view, follow, pin };
})();

/* ---------------- Router ---------------- */
const SCREENS = {};
const ACTIONS = {};
const screen = (id, def) => { SCREENS[id] = Object.assign({ id }, def); };
const R = { stack: [], el: null, root: null, busy: false, listeners: [] };

function mountScreen(id, params, anim) {
  const def = SCREENS[id]; if (!def) { console.warn('No screen', id); return; }
  const old = R.el;
  if (old && old._cleanup) { try { old._cleanup(); } catch (e) {} }
  const el = document.createElement('section');
  el.className = 'scr'; el.dataset.screen = id; el.setAttribute('aria-label', def.title || id);
  el.innerHTML = def.render(params || {});
  R.root.appendChild(el); R.el = el;
  const app = $('.app'); app.dataset.sb = typeof def.sb === 'function' ? def.sb(params) : (def.sb || '');
  if (anim && anim !== 'none' && old) {
    el.classList.add('in-' + anim); old.classList.add('out-' + anim);
    const done = () => { old.remove(); el.classList.remove('in-' + anim); };
    setTimeout(done, anim === 'fade' ? 230 : 390);
  } else if (old) old.remove();
  const timers = []; el._t = timers;
  const c = def.mount && def.mount(el, params || {});
  el._cleanup = () => { timers.forEach(clearTimeout); typeof c === 'function' && c(); };
  try { history.replaceState(null, '', '#' + id); } catch (e) {}
  R.listeners.forEach(f => f(id));
}
function go(id, params = {}, o = {}) {
  closeAll();
  const entry = { id, params };
  if (o.replace) R.stack[R.stack.length - 1] = entry; else R.stack.push(entry);
  mountScreen(id, params, o.anim || 'push');
}
function reset(id, params = {}, o = {}) { closeAll(); R.stack = [...(o.under || []).map(x => ({ id: x, params: {} })), { id, params }]; mountScreen(id, params, o.anim || 'fade'); }
function back() {
  if (OV.length) { const top = OV[OV.length - 1]; if (top.dismiss !== false) closeOv(); return; }
  if (R.stack.length > 1) { R.stack.pop(); const e = R.stack[R.stack.length - 1]; mountScreen(e.id, e.params, 'pop'); }
  else if (R.stack[0] && R.stack[0].id !== 'b1' && st.authed) reset('b1');
}
function refresh() {
  const e = R.stack[R.stack.length - 1]; if (!e) return;
  const keep = $$('.body, .sheet-b', R.el).map(b => b.scrollTop);
  mountScreen(e.id, e.params, 'none');
  $$('.body, .sheet-b', R.el).forEach((b, i) => b.scrollTop = keep[i] || 0);
}
const cur = () => R.stack[R.stack.length - 1] || {};
const later = (fn, ms) => { const t = setTimeout(fn, ms); R.el && R.el._t && R.el._t.push(t); return t; };
function tab(id) {
  if (id === 'tab-delivery') { if (st.order) return reset(st.order.phase === 'searching' ? 'd6' : st.order.phase === 'delivered' ? 'd8' : 'd7', {}, { under: ['b1'] }); return go('d1', {}, { anim: 'up' }); }
  if (id === 'tab-driver') { return reset(st.driver === 'approved' ? 'f1' : st.driver === 'pending' ? 'e4' : 'e1'); }
  reset(id);
}

/* ---------------- Overlays ---------------- */
const OV = [];
function openOv(html, o = {}) {
  const layer = $('.overlays');
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:absolute;inset:0;pointer-events:none';
  wrap.innerHTML = (o.scrim === false ? '' : '<div class="scrim" data-ov-scrim></div>') + html;
  layer.appendChild(wrap);
  const ov = { el: wrap, acts: o.acts || {}, dismiss: o.dismiss !== false, onClose: o.onClose };
  OV.push(ov);
  o.mount && o.mount(wrap.lastElementChild, ov);
  const f = wrap.querySelector('[autofocus]'); f && setTimeout(() => f.focus(), 350);
  return ov;
}
function closeOv(ov = OV[OV.length - 1]) {
  if (!ov) return; const i = OV.indexOf(ov); if (i < 0) return; OV.splice(i, 1);
  $$('.scrim, .modal, .sheet', ov.el).forEach(x => x.classList.add('closing'));
  setTimeout(() => ov.el.remove(), 220);
  ov.onClose && ov.onClose();
}
function closeAll() { while (OV.length) closeOv(); }
function modal(o) {
  const acts = {}; (o.actions || []).forEach((a, i) => acts['m' + i] = a.run || (() => {}));
  const html = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(o.title)}">
    ${o.icon ? `<div class="m-ic ${o.tone || ''} ${o.big ? 'lg' : ''}">${ic(o.icon)}</div>` : ''}${o.top || ''}
    <h3>${o.title}</h3>${o.text ? `<p>${o.text}</p>` : ''}${o.body || ''}
    <div class="m-act">${(o.actions || []).map((a, i) => `<button class="btn btn-${a.kind || 'primary'} ${a.cls || ''}" data-ov-act="m${i}" ${a.autofocus ? 'autofocus' : ''}>${a.icon ? ic(a.icon) : ''}${a.label}</button>`).join('')}</div></div>`;
  return openOv(html, { acts, dismiss: o.dismiss, mount: o.mount, onClose: o.onClose });
}
function sheet(o) {
  const acts = Object.assign({}, o.acts || {}); (o.actions || []).forEach((a, i) => acts['s' + i] = a.run || (() => {}));
  const html = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(o.title || 'Sheet')}"><div class="grab"></div>
    ${o.title ? `<div class="sheet-h">${o.lead || ''}<h3>${o.title}</h3>${o.right || (o.close !== false ? `<button class="icon-btn sm" data-ov-close aria-label="Close">${ic('x')}</button>` : '')}</div>` : ''}
    ${o.sub ? `<p class="sheet-sub">${o.sub}</p>` : ''}<div class="sheet-b">${o.body || ''}</div>
    ${(o.actions || []).length ? `<div class="sheet-f ${o.row ? 'row' : ''}">${o.actions.map((a, i) => `<button class="btn btn-${a.kind || 'primary'} ${a.cls || ''}" data-ov-act="s${i}" ${a.id ? `id="${a.id}"` : ''} ${a.disabled ? 'disabled' : ''}>${a.icon ? ic(a.icon) : ''}${a.label}</button>`).join('')}</div>` : o.foot ? `<div class="sheet-f">${o.foot}</div>` : '<div style="height:28px"></div>'}</div>`;
  return openOv(html, { acts, dismiss: o.dismiss, mount: o.mount, onClose: o.onClose });
}
let toastEl = null, toastT = 0;
function toast(text, o = {}) {
  if (toastEl) { toastEl.remove(); clearTimeout(toastT); }
  const el = document.createElement('div');
  el.className = cx('toast', o.tone || 'ok', o.pos === 'bottom' && 'bottom'); el.setAttribute('role', 'status');
  el.innerHTML = `<span class="t-ic">${ic(o.icon || (o.tone === 'err' ? 'triangle-alert' : o.tone === 'warn' ? 'bell' : o.tone === 'info' ? 'info' : 'check'))}</span><span class="t-tx">${text}</span>${o.action ? `<button class="t-act">${o.action.label}</button>` : ''}`;
  $('.app').appendChild(el); toastEl = el;
  if (o.action) el.querySelector('.t-act').onclick = () => { hide(); o.action.run(); };
  if (o.tap) { el.style.cursor = 'pointer'; el.onclick = e => { if (!e.target.closest('.t-act')) { hide(); o.tap(); } }; }
  function hide() { el.classList.add('closing'); setTimeout(() => el.remove(), 220); if (toastEl === el) toastEl = null; }
  toastT = setTimeout(hide, o.ms || 2800);
  return hide;
}

/* ---------------- Event delegation ---------------- */
function parseP(el) { try { return el.dataset.p ? JSON.parse(el.dataset.p) : {}; } catch (e) { return {}; } }
function findAct(name, inOv) {
  if (inOv && inOv.acts[name]) return inOv.acts[name];
  const def = SCREENS[cur().id];
  return (def && def.on && def.on[name]) || ACTIONS[name];
}
function bindEvents(app) {
  app.addEventListener('click', e => {
    const t = e.target;
    const ovWrap = t.closest('.overlays > div'); const ov = ovWrap && OV.find(o => o.el === ovWrap);
    if (t.closest('[data-ov-scrim]')) { if (ov && ov.dismiss) closeOv(ov); return; }
    if (t.closest('[data-ov-close]')) { closeOv(ov); return; }
    const oa = t.closest('[data-ov-act]');
    if (oa && ov) { const fn = ov.acts[oa.dataset.ovAct]; const r = fn && fn(oa, ov); if (r !== false && !oa.dataset.keep) closeOv(ov); return; }
    const b = t.closest('[data-back]'); if (b) { back(); return; }
    const tb = t.closest('[data-tab]'); if (tb) { tab(tb.dataset.tab); return; }
    const g = t.closest('[data-go]'); if (g && !g.disabled) { go(g.dataset.go, parseP(g)); return; }
    const a = t.closest('[data-act]');
    if (a && !a.disabled) { const fn = findAct(a.dataset.act, ov); if (fn) { e.preventDefault(); fn(a, e, ov); } else console.warn('No action', a.dataset.act); }
  });
  app.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.bind) setPath(t.dataset.bind, t.type === 'checkbox' ? t.checked : t.value);
    if (t.id && document.querySelector(`[data-count="${t.id}"]`)) document.querySelector(`[data-count="${t.id}"]`).textContent = t.value.length;
    const inp = t.closest('.input'); if (inp && inp.classList.contains('err')) { inp.classList.remove('err'); const h = inp.parentElement.querySelector('.hint.err'); h && h.remove(); }
    const ovWrap = t.closest('.overlays > div'); const ov = ovWrap && OV.find(o => o.el === ovWrap);
    if (ov && ov.acts.input) return ov.acts.input(t, e, ov);
    const def = SCREENS[cur().id]; def && def.onInput && def.onInput(t, R.el);
  });
  app.addEventListener('change', e => {
    const t = e.target;
    if (t.type === 'checkbox' && t.dataset.bind) setPath(t.dataset.bind, t.checked);
    if (t.dataset.chg) { const fn = findAct(t.dataset.chg); fn && fn(t, e); }
    const def = SCREENS[cur().id]; def && def.onInput && def.onInput(t, R.el);
  });
  app.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches('[role="button"]')) { e.preventDefault(); e.target.click(); }
  });
}
function setPath(p, v) { const k = p.split('.'); let o = st; k.slice(0, -1).forEach(x => o = o[x]); o[k[k.length - 1]] = v; }
function getPath(p) { return p.split('.').reduce((o, k) => o && o[k], st); }

/* Shared actions */
Object.assign(ACTIONS, {
  peek(el) { const i = el.closest('.input').querySelector('input'); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; el.innerHTML = ic(show ? 'eye-off' : 'eye'); },
  notReady() { toast('Coming soon', { tone: 'info' }); },
});
function setBusy(btn, on = true) { if (!btn) return; btn.classList.toggle('loading', on); btn.disabled = false; }
async function busy(btn, ms = 900) { setBusy(btn, true); await wait(ms); if (btn.isConnected) setBusy(btn, false); }
function fieldError(inputEl, msg) {
  const box = inputEl.closest('.input'); box.classList.add('err');
  const f = box.parentElement; const old = f.querySelector('.hint'); old && old.remove();
  box.insertAdjacentHTML('afterend', `<div class="hint err">${ic('circle-alert')}${msg}</div>`);
}

/* Shared sheets */
function pickSheet({ title, items, cur, onPick, search, cta }) {
  let sel = cur;
  const list = (q = '') => items.filter(x => x.toLowerCase().includes(q.toLowerCase())).map(x => `<div class="pick ${x === sel ? 'on' : ''}" data-ov-act="pick" data-keep="1" data-v="${esc(x)}" role="option" aria-selected="${x === sel}">${esc(x)}<span class="ck">${ic('check')}</span></div>`).join('') || `<p class="muted" style="text-align:center;padding:24px 0">No results for “${esc(q)}”</p>`;
  const ov = sheet({
    title, body: `${search ? `<div class="search" style="margin-bottom:8px">${ic('search')}<input placeholder="${search}" aria-label="${search}" data-sheet-q autofocus></div>` : ''}<div data-list style="max-height:300px;overflow:auto">${list()}</div>`,
    actions: cta ? [{ label: cta(sel), id: 'pickCta', run: () => onPick(sel) }] : [],
    acts: {
      pick(el, ov) { sel = el.dataset.v; $$('.pick', ov.el).forEach(p => { p.classList.toggle('on', p.dataset.v === sel); p.setAttribute('aria-selected', p.dataset.v === sel); }); if (cta) { $('#pickCta', ov.el).textContent = cta(sel); return false; } onPick(sel); closeOv(ov); return false; },
      input(t, e, ov) { if (t.matches('[data-sheet-q]')) $('[data-list]', ov.el).innerHTML = list(t.value); },
    },
  });
  // Bring the current choice into view (e.g. Kamayut part-way down the township list).
  const on = $('.pick.on', ov.el), box = $('[data-list]', ov.el);
  if (on && box) box.scrollTop = Math.max(0, on.offsetTop - box.offsetTop - box.clientHeight / 2 + on.offsetHeight / 2);
  return ov;
}
