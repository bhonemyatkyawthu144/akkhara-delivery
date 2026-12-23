/* ==========================================================
   G-series · History   H-series · Gift tokens
   ========================================================== */
function histTabs(curTab) { return UI.seg([{ v: 'g1', label: 'Deli Requests' }, { v: 'g2', label: 'Driver' }, { v: 'g3', label: 'Transactions' }], curTab, 'htab'); }
const histBar = () => UI.bar({ title: 'History', back: false, right: UI.ib('sliders-horizontal', { act: 'hfilter', label: 'Filter' }) });
Object.assign(ACTIONS, {
  htab(el) { if (el.dataset.v !== cur().id) reset(el.dataset.v); },
  hfilter() {
    let range = st.histRange || 'All time';
    sheet({
      title: 'Filter history', right: `<button class="link" data-ov-act="clr">Reset</button>`,
      body: `<span class="label">Date range</span><div class="chips" data-r>${['Last 7 days', 'This month', 'Last 3 months', 'All time'].map(r => UI.chip(r, { on: r === range, act: 'r' })).join('')}</div>
        <div class="sec">Payment</div><div class="chips">${['Cash', 'KBZPay', 'AYA Pay', 'Tokens'].map((r, i) => UI.chip(r, { on: i < 2, act: 'pm' })).join('')}</div>`,
      actions: [{ label: 'Apply Filters', run: () => { st.histRange = range; refresh(); toast(`Showing ${range.toLowerCase()}`, { icon: 'sliders-horizontal', ms: 1500 }); } }],
      acts: { r(el) { range = el.dataset.v; $$('[data-r] .chip', el.closest('.sheet')).forEach(c => c.classList.toggle('on', c === el)); }, pm(el) { el.classList.toggle('on'); }, clr() { st.histRange = 'All time'; refresh(); } },
    });
  },
});

/* ---------------- G1 · Delivery requests (+ P18 empty) ---------------- */
screen('g1', {
  title: 'History · delivery requests', group: 'G', tab: 'g1',
  render(p) {
    const f = p.f || 'All';
    const all = p.empty ? [] : [...(st.order ? [{ id: st.order.id, status: 'active', when: 'Today · in progress', from: shortAddr(st.order.from), to: shortAddr(st.order.to), price: st.order.price }] : []), ...st.orders];
    const list = all.filter(o => f === 'All' || o.status === f.toLowerCase());
    return `${histBar()}
      <main class="body">
        ${histTabs('g1')}
        ${all.length ? `<div class="mt">${UI.chips(['All', 'Active', 'Completed', 'Cancelled'], f, 'f', { scroll: true })}</div>
          ${list.length ? `<div class="stack mt">${list.map((o, i) => `<button class="card tap fade-up d${Math.min(i + 1, 5)}" data-act="open" data-v="${o.id}" style="width:100%;text-align:left;padding:0">
              <div class="hstack" style="padding:14px 16px"><span class="tile round ${o.status === 'active' ? 'navy' : ''}">${ic('package')}</span><span class="grow"><b style="display:block;font-size:15.5px">#${o.id}</b><span class="muted" style="font-size:12.5px">${o.when}</span></span>${UI.status(o.status)}</div>
              <div class="hstack" style="padding:12px 16px 14px;border-top:1px solid var(--line)"><span class="grow" style="font-size:14px;line-height:1.6"><span class="muted">From</span> <b style="font-weight:600">${esc(o.from)}</b><br><span class="muted">To</span> <b style="font-weight:600">${esc(o.to)}</b></span><b class="num" style="font-size:16px">${o.price ? ks(o.price) : '—'}</b></div></button>`).join('')}</div>`
          : UI.empty({ title: `No ${f.toLowerCase()} deliveries`, text: 'Try a different filter to see more of your orders.' })}`
        : UI.empty({ title: 'No deliveries yet', text: 'Your sent packages will show up here.', action: UI.btn('Send a Package', { act: 'send', cls: 'auto', icon: 'package' }) })}
        <div style="height:90px"></div>
      </main>${UI.navFoot('g1')}`;
  },
  on: {
    f(el) { cur().params.f = el.dataset.v; refresh(); },
    open(el) { if (st.order && el.dataset.v === st.order.id) return tab('tab-delivery'); go('g4', { id: el.dataset.v }); },
    send() { go('d1', {}, { anim: 'up' }); },
  },
});

/* ---------------- G2 · Driver activity ---------------- */
screen('g2', {
  title: 'History · driver activity', group: 'G', tab: 'g1',
  render(p) {
    const sel = p.sel ?? 5, max = Math.max(...DATA.driverWeek.map(d => d.v)), total = DATA.driverWeek.reduce((a, d) => a + d.v, 0);
    return `${histBar()}
      <main class="body">
        ${histTabs('g2')}
        <div class="card mt" style="padding:18px">
          <div class="hstack" style="justify-content:space-between;align-items:flex-start"><div><span class="muted" style="font-size:13px">This week</span><div style="font:800 30px/1.15 var(--font-display);letter-spacing:-.02em" class="num">${ks(total)}</div><span class="hint ok" style="margin:2px 0 0">${ic('arrow-up-right')}12% vs last week</span></div>${UI.pill('42 trips', 'info', 'check')}</div>
          <div class="bars" style="height:150px;margin-top:34px">${DATA.driverWeek.map((d, i) => `<div class="b ${i === sel ? 'on' : ''}" data-act="bar" data-v="${i}" role="button" aria-label="${ks(d.v)}"><i data-v="${ks(d.v)}" style="height:${Math.round(d.v / max * 100)}%"></i><small>${d.d}</small></div>`).join('')}</div>
        </div>
        <div class="grid2 mt"><div class="stat"><small>Online time</small><b>31 h 20 m</b></div><div class="stat"><small>Acceptance</small><b>94%</b></div></div>
        <div class="sec">Recent trips</div>
        <div class="card list" style="padding:2px 16px">${DATA.driverTrips.map(t => UI.row({ icon: 'steering', tile: 'round', title: t.route, sub: t.meta, end: `<span class="end"><b class="num" style="color:var(--success)">+${fmt(t.amt)}</b></span>`, act: 'trip' })).join('')}</div>
        <div style="height:90px"></div>
      </main>${UI.navFoot('g1')}`;
  },
  on: {
    bar(el) { cur().params.sel = +el.dataset.v; $$('.bars .b', R.el).forEach(b => b.classList.toggle('on', b === el)); },
    trip() { go('g4', { id: 'DL-2998-5002', driver: 1 }); },
  },
});

/* ---------------- G3 · Transactions ---------------- */
screen('g3', {
  title: 'History · transactions', group: 'G', tab: 'g1',
  render() {
    return `${histBar()}
      <main class="body">
        ${histTabs('g3')}
        <div class="grid2 mt"><div class="stat"><small>Spent (Dec)</small><b class="num">18,400 Ks</b></div><div class="stat navy"><small>Earned (Dec)</small><b class="num">${ks(148600)}</b></div></div>
        ${DATA.transactions.map(m => `<div class="sec">${m.month}</div><div class="card list" style="padding:2px 16px">${m.items.map(t => UI.row({ icon: t.icon, tile: 'round', title: t.title, sub: t.sub, act: 'tx', v: t.title, end: `<span class="end"><b class="num" style="color:${t.amt > 0 ? 'var(--success)' : 'var(--ink)'}">${t.amt > 0 ? '+' : '–'} ${fmt(Math.abs(t.amt))}${t.unit === 'T' ? ' T' : ''}</b></span>` })).join('')}</div>`).join('')}
        <div style="height:90px"></div>
      </main>${UI.navFoot('g1')}`;
  },
  on: {
    tx(el) {
      const t = DATA.transactions.flatMap(m => m.items).find(x => x.title === el.dataset.v);
      if (t.title.startsWith('Delivery')) return go('g4', { id: 'DL-2998-5002' });
      sheet({ title: t.title, lead: `<span class="tile round">${ic(t.icon)}</span>`, body: `<div style="text-align:center;font:800 32px var(--font-display);margin:6px 0 14px;color:${t.amt > 0 ? 'var(--success)' : 'var(--ink)'}" class="num">${t.amt > 0 ? '+' : '–'}${fmt(Math.abs(t.amt))} ${t.unit}</div><div class="card flat">${UI.kv('Status', UI.pill('Completed', 'ok', 'check'))}${UI.kv('Details', t.sub)}${UI.kv('Reference', 'TX-' + (88213 + t.title.length))}</div>`, actions: [{ label: 'Done' }] });
    },
  },
});

/* ---------------- G4 · Record detail ---------------- */
screen('g4', {
  title: 'Record detail', group: 'G', parent: 'g1',
  render(p) {
    const o = st.orders.find(x => x.id === p.id) || st.orders.find(x => x.id === 'DL-2998-5002') || DATA.orders[1];
    const tl = o.timeline || [['Order requested', o.when]];
    return `${UI.bar({ title: `Order #${o.id}`, right: UI.ib('circle-help', { go: 'j7', label: 'Get help' }) })}
      <main class="body">
        <div class="card hstack" style="justify-content:space-between"><div><span class="muted" style="font-size:12.5px">Status</span><h3 class="h3" style="font-size:18px">${o.status === 'cancelled' ? 'Cancelled' : 'Delivered'}</h3></div>${UI.status(o.status)}</div>
        <div class="card tl">${tl.map((t, i) => `<div class="tl-i ${o.status === 'cancelled' && i === tl.length - 1 ? 'todo' : 'done'}"><span class="tl-dot" style="${o.status === 'cancelled' && i === tl.length - 1 ? 'background:var(--error);box-shadow:none' : ''}">${ic(o.status === 'cancelled' && i === tl.length - 1 ? 'x' : 'check')}</span><div><b>${t[0]}</b><span>${t[1]}</span></div></div>`).join('')}</div>
        <div class="card">${UI.route(o.fromFull, o.toFull)}</div>
        <div class="card">${UI.kv('Driver', o.status === 'cancelled' ? '—' : `${tl[1] ? tl[1][0].replace('Picked up by ', '') : 'Ko Aung'} · YGN 7B-4521`)}${UI.kv('Item', `${esc(o.item)}`)}${UI.kv('Details', esc(o.meta))}${UI.kv('Vehicle · Plan', esc(o.vehicle))}${UI.kv(`Paid (${esc(o.pay)})`, `<span class="num">${o.price ? ks(o.price) : '0 Ks'}</span>`)}</div>
        ${o.status === 'completed' ? `<button class="card row tap" data-act="proof" style="width:100%;text-align:left;padding:10px 14px"><span class="ph" style="width:52px;flex:none;border-radius:12px">${ART.proof()}</span><span class="ti"><b>Proof of delivery</b><span>Photo · GPS verified</span></span>${ic('chevron-right', 'chev')}</button>` : ''}
      </main>
      <footer class="foot row">${UI.btn('Receipt', { act: 'receipt', kind: 'outline', icon: 'receipt' })}${UI.btn('Reorder', { act: 'reorder', icon: 'repeat' })}</footer>`;
  },
  on: {
    proof() { viewPhoto(null, ART.proof()); },
    receipt() {
      const o = st.orders.find(x => x.id === cur().params.id) || st.orders[0];
      sheet({ title: 'Receipt', body: `<div class="card flat" style="padding:18px"><div class="hstack" style="justify-content:space-between">${ART.logo(36)}<span class="muted" style="font-size:12.5px;text-align:right">#${o.id}<br>${o.when}</span></div><hr class="divider" style="border-top:1px dashed var(--line-strong);background:none">${UI.kv('Delivery fee', ks(Math.round(o.price / .8 / 100) * 100 - 500 > 0 ? Math.round(o.price / .8 / 100) * 100 - 500 : 3000))}${UI.kv('Plan fee', ks(500))}${UI.kv('Discount', '– ' + ks(Math.max(0, Math.round(o.price / .8 / 100) * 100 - o.price)))}<div class="kv total"><span>Total paid</span><b class="num">${ks(o.price)}</b></div><p class="hint" style="justify-content:center">${ic('mail')}Sent to ${maskEmail(st.user.email)}</p></div>`, actions: [{ label: 'Email Receipt Again', kind: 'outline', icon: 'mail', run: () => toast('Receipt sent to your email', { icon: 'mail' }) }, { label: 'Done' }] });
    },
    reorder() {
      const o = st.orders.find(x => x.id === cur().params.id) || st.orders[0];
      st.draft = Object.assign(newDraft(), { pickup: o.fromFull, dropoff: o.toFull, item: o.item, category: (o.meta || '').split(' · ')[0] || 'Other', photos: { Front: 1, Back: 1, Left: 1, Right: 1 } });
      go('d5'); toast('Order details copied · review and confirm', { icon: 'repeat' });
    },
  },
});

/* ---------------- H1 · My Tokens ---------------- */
screen('h1', {
  title: 'Gift token · my tokens', group: 'H', parent: 'b1',
  render() {
    const t = st.tokens, next = 1500, pct = Math.min(100, t / next * 100);
    return `${UI.bar({ title: 'Gift Token', right: UI.ib('history', { go: 'h3', label: 'Exchange records' }) })}
      <main class="body">
        <div class="hero fade-up">
          <div class="hstack" style="justify-content:space-between"><span class="hstack gap-s" style="font-size:14px">${ic('gift')}Your tokens</span>${UI.pill('Silver', '', 'crown').replace('class="pill "', 'class="pill" style="background:rgba(255,255,255,.14);color:#fff"')}</div>
          <div style="margin:12px 0 14px"><span style="font:800 52px/1 var(--font-display);letter-spacing:-.03em" class="num">${fmt(t)}</span> <span style="opacity:.7">tokens</span></div>
          <div class="progress amber" style="background:rgba(255,255,255,.16);height:8px"><i style="width:${pct}%"></i></div>
          <small style="display:block;margin-top:8px">${t >= next ? 'You’ve reached Gold level!' : `${fmt(next - t)} more to reach Gold level`}</small>
        </div>
        <div class="grid3 mt">${[['refresh-cw', 'Exchange', 'h2', true], ['file-text', 'Records', 'h3'], ['circle-help', 'How to earn', '']].map(([i, l, g, on]) => `<button class="qcard ${on ? 'on' : ''}" ${g ? `data-go="${g}"` : 'data-act="earn"'}>${ic(i)}${l}</button>`).join('')}</div>
        <div class="sec">Recently earned</div>
        <div class="card list" style="padding:2px 16px">${DATA.tokensEarned.map(e => UI.row({ icon: 'gift', tile: 'round amber', title: e.title, sub: e.sub, end: `<span class="end"><b class="num" style="color:var(--success)">+${e.amt}</b></span>` })).join('')}</div>
        ${st.vouchers.length ? `<div class="sec">Your vouchers</div>${st.vouchers.map(v => { const r = DATA.rewards.find(x => x.id === v); return `<div class="card hstack"><span class="tile round navy">${ic(r.icon)}</span><span class="grow"><b style="display:block">${r.title}</b><span class="muted" style="font-size:13px">Code ${r.code} · valid 30 days</span></span>${UI.btn('Use', { act: 'use', v: v, kind: 'soft', cls: 'sm' })}</div>`; }).join('')}` : ''}
      </main>`;
  },
  on: {
    earn() { sheet({ title: 'How to earn tokens', body: `<div class="list">${[['package', 'Complete a delivery', '+10 per order'], ['star', 'Rate your driver', '+20'], ['users', 'Refer a friend', '+200 when they send'], ['calendar', 'Weekend promo', '+100 for 3 weekend orders'], ['steering', 'Drive 10 trips', '+50 bonus']].map(([i, t, s]) => UI.row({ icon: i, tile: 'round amber', title: t, end: `<span class="end"><b style="color:var(--success);font-size:13.5px">${s}</b></span>` })).join('')}</div>`, actions: [{ label: 'Invite Friends', icon: 'share-2', run: () => toast('Invite link copied · AKK-MINTHU', { icon: 'copy' }) }] }); },
    use() { st.draft.voucher = 'fd'; go('d1', {}, { anim: 'up' }); toast('Free delivery voucher will be applied', { icon: 'ticket' }); },
  },
});

/* ---------------- H2 · Exchange (+ P6 confirm, P7 success) ---------------- */
screen('h2', {
  title: 'Gift token · exchange', group: 'H', parent: 'h1',
  render(p) {
    const f = p.f || 'All', sel = p.sel || 'fd', list = DATA.rewards.filter(r => f === 'All' || r.type === f), r = DATA.rewards.find(x => x.id === sel);
    return `${UI.bar({ title: 'Exchange Tokens' })}
      <main class="body">
        <div class="card hstack" style="justify-content:space-between;padding:14px 18px"><span class="muted">Available</span><b style="font:800 20px var(--font-display)" class="num">${fmt(st.tokens)} tokens</b></div>
        <div class="mt">${UI.chips(['All', 'Delivery', 'Vouchers', 'Top-up'], f, 'f', { scroll: true })}</div>
        <div class="grid2 mt">${list.map(x => { const on = x.id === sel, poor = x.cost > st.tokens; return `<button class="card tap" data-act="pick" data-v="${x.id}" style="text-align:left;padding:16px;margin:0;${on ? 'background:var(--primary);color:#fff;box-shadow:var(--sh-primary)' : ''};${poor ? 'opacity:.55' : ''}"><span class="tile" style="${on ? 'background:#fff;color:var(--navy)' : 'background:var(--surface-2)'}">${ic(x.icon)}</span><b style="display:block;font-size:15.5px;margin-top:16px">${x.title}</b><span style="font-size:12.5px;opacity:.7">${x.sub}</span><b style="display:block;margin-top:12px;font:800 17px var(--font-display);${on ? 'color:var(--amber)' : ''}">${fmt(x.cost)} T</b></button>`; }).join('')}</div>
      </main>
      <footer class="foot">${UI.btn(r.cost > st.tokens ? `Need ${fmt(r.cost - st.tokens)} more tokens` : `Exchange ${fmt(r.cost)} Tokens`, { act: 'ex', disabled: r.cost > st.tokens })}</footer>`;
  },
  on: {
    f(el) { cur().params.f = el.dataset.v; refresh(); },
    pick(el) { cur().params.sel = el.dataset.v; refresh(); },
    ex() { exchangeConfirm(DATA.rewards.find(x => x.id === (cur().params.sel || 'fd'))); },
  },
});
function exchangeConfirm(r) {
  sheet({
    lead: `<span class="tile lg navy">${ic(r.icon)}</span>`, title: `${r.title}<small style="display:block;font:500 13px var(--font-ui);color:var(--muted);margin-top:2px">${r.sub} · valid 30 days</small>`,
    body: `<div class="card flat">${UI.kv('Cost', `${fmt(r.cost)} tokens`)}${UI.kv('Balance after', `${fmt(st.tokens - r.cost)} tokens`)}</div>`,
    actions: [{ label: 'Exchange Now', run: async (b, ov) => { b.classList.add('loading'); await wait(800); closeOv(ov); st.tokens -= r.cost; if (!st.vouchers.includes(r.id)) st.vouchers.push(r.id); st.exRecords.unshift({ title: r.title, sub: `Exchanged today · ${r.code}`, amt: r.cost, st: 'Unused' }); refresh(); exchangeSuccess(r); return false; } }, { label: 'Cancel', kind: 'ghost' }],
  });
}
function exchangeSuccess(r) {
  modal({
    top: UI.burst(), title: 'Voucher unlocked!', text: `${r.title} is saved to your account and applied at checkout.`,
    body: `<div class="code-box"><span><small>Code</small><b>${r.code}</b></span><button class="btn btn-soft sm" data-act="copy" data-v="${r.code}">${ic('copy')}Copy</button></div>`,
    actions: [{ label: 'Use Now', run: () => { if (r.id === 'fd') { st.draft.voucher = 'fd'; reset('d1', {}, { under: ['b1'], anim: 'up' }); } else reset('b1'); } }, { label: 'Done', kind: 'outline' }],
  });
}
ACTIONS.copy = el => { try { navigator.clipboard.writeText(el.dataset.v).catch(() => {}); } catch (e) {} el.innerHTML = `${ic('check')}Copied`; toast(`Code ${esc(el.dataset.v)} copied`, { icon: 'copy', ms: 1500 }); };

/* ---------------- H3 · Exchange Records ---------------- */
screen('h3', {
  title: 'Gift token · exchange records', group: 'H', parent: 'h1',
  render(p) {
    const f = p.f || 'All', list = st.exRecords.filter(r => f === 'All' || r.st === f);
    const badge = s => s === 'Unused' ? UI.pill('Unused', 'info', 'dot') : s === 'Used' ? UI.pill('Used', 'ok', 'check') : UI.pill('Expired', 'err', 'x');
    return `${UI.bar({ title: 'Exchange Records' })}
      <main class="body">
        ${UI.chips(['All', 'Used', 'Unused', 'Expired'], f, 'f', { scroll: true })}
        ${list.length ? `<div class="stack mt">${list.map(r => `<div class="card hstack" style="margin:0;align-items:flex-start"><span class="tile round amber">${ic('gift')}</span><span class="grow"><b style="display:block;font-size:15px">${r.title}</b><span class="muted" style="font-size:12.5px">${r.sub}</span><div class="mt-s">${badge(r.st)}</div></span><b class="num" style="font-size:15px">–${fmt(r.amt)} T</b></div>`).join('')}</div>`
        : UI.empty({ art: `<div class="tile lg round amber" style="width:80px;height:80px;margin-bottom:14px">${ic('ticket')}</div>`, title: `No ${f.toLowerCase()} vouchers`, text: 'Exchange tokens for free deliveries and partner vouchers.', action: UI.btn('Exchange Tokens', { go: 'h2', cls: 'auto' }) })}
      </main>`;
  },
  on: { f(el) { cur().params.f = el.dataset.v; refresh(); } },
});
