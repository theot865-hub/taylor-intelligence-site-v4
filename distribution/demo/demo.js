/* Distributor operations demo — deterministic timeline. Every visual is a pure
   function of the clock T, so the run can be scrubbed and captured frame by frame.
   Fictional company and figures. No network requests. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const eo = x => 1 - Math.pow(1 - clamp(x), 3);
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const pr = (t, at, d) => clamp((t - at) / d);
const lerp = (a, b, p) => a + (b - a) * p;
const fmt = (n, d = 0) => n.toLocaleString('en-CA', { minimumFractionDigits: d, maximumFractionDigits: d });
const money = (n, d = 2) => '$' + fmt(n, d);
const pct = n => fmt(n, 1) + '%';
const params = new URLSearchParams(location.search);
const REC = params.get('record') === '1';
const STEP = params.get('step') === '1';

/* ---------------- data ---------------- */
// qty, cost, price before, price after, floor %, stock DEL/CGY/MIS
const LINES = [
  ['3/8 x 1.5 gr8 bolts', 'HX-38112', 'Hex cap screw 3/8-16 x 1-1/2 Gr 8 ZP', 2400, 'ea', .412, .455, .495, 16, [14200, 3100, 8800], 99],
  ['washers to suit', 'WA-38SAE', 'Flat washer 3/8 SAE hardened', 2400, 'ea', .058, .085, .085, 20, [52000, 18400, 30100], 96],
  ['locknuts to suit', 'NL-3816', 'Nylon lock nut 3/8-16 Gr 8', 2400, 'ea', .094, .135, .135, 20, [9600, 2400, 11200], 96],
  ['1/2 wedge anchors 3-3/4', 'WG-12334', 'Wedge anchor 1/2 x 3-3/4 ZP', 600, 'ea', 1.01, 1.12, 1.26, 18, [1850, 400, 2200], 99],
  ["3/8 rod 10'", 'TR-38X10', 'Threaded rod 3/8-16 x 10 ft ZP', 120, 'ea', 9.85, 11.10, 12.05, 18, [310, 85, 240], 98],
  ['3/4 brass ball vlv (like March)', 'BV-34BR', 'Ball valve 3/4 FNPT brass full port', 48, 'ea', 15.60, 19.40, 19.40, 18, [96, 12, 140], 71],
  ['teflon tape', 'PT-12260', 'PTFE thread seal tape 1/2 x 260 in', 100, 'rl', .62, 1.05, 1.05, 25, [2200, 900, 1500], 97],
  ['4.5 cutoff wheels', 'CW-45414', 'Cut-off wheel 4-1/2 x .045 x 7/8', 250, 'ea', 1.49, 1.95, 1.95, 20, [3400, 1250, 2800], 98],
  ['flap discs 60g', 'FD-45G60', 'Flap disc 4-1/2 in 60 grit T29', 120, 'ea', 3.35, 4.45, 4.45, 20, [860, 240, 610], 98],
  ['nitrile gloves L', 'GL-NI9L', 'Nitrile coated glove, large', 30, 'dz', 23.90, 29.90, 29.90, 18, [140, 60, 95], 97],
  ['safety glasses clr', 'SG-CLAF', 'Safety glasses clear anti-fog', 60, 'ea', 2.05, 3.25, 3.25, 25, [720, 300, 480], 99],
  ['14in zip ties blk', 'CT-14BLK', 'Cable tie 14 in UV black, 100 pk', 40, 'pk', 6.40, 9.20, 9.20, 22, [510, 130, 260], 98],
  ['yellow marking paint', 'MC-580YL', 'Marking paint inverted, yellow', 72, 'cn', 4.45, 5.95, 5.95, 20, [432, 96, 288], 99],
  ["1-5/8 strut 10'", 'SS-50112', 'Strut channel 1-5/8 12 ga 10 ft HDG', 80, 'ea', 23.60, 27.45, 27.45, 18, [0, 0, 0], 99],
];
const SUB = { sku: 'SS-50112-PG', desc: 'Strut channel 1-5/8 12 ga 10 ft pre-galv', cost: 21.10 };
const BAD = [0, 3, 4];
const sumQ = f => LINES.reduce((a, l, i) => a + l[3] * f(l, i), 0);
const R0 = sumQ(l => l[6]), C0 = sumQ(l => l[5]);
const R1 = sumQ(l => l[7]), C1 = C0 - 80 * LINES[13][5] + 80 * SUB.cost;
const M0 = (R0 - C0) / R0 * 100, Mmid = (R1 - C0) / R1 * 100, M1 = (R1 - C1) / R1 * 100;
const mg = (p, c) => (p - c) / p * 100;

const ICON = {
  Inbox: '<path d="M2 9l2-6h8l2 6v4H2z M2 9h4l1 2h2l1-2h4"/>', Quotes: '<path d="M4 2h6l3 3v9H4z M6 7h5 M6 10h5"/>',
  Pricing: '<path d="M2 8l6-6h5v5l-6 6z"/><circle cx="10.5" cy="5.5" r="1"/>', Purchasing: '<path d="M2 3h2l2 8h7l1-5H5"/><circle cx="7" cy="13" r="1"/><circle cx="12" cy="13" r="1"/>',
  Orders: '<path d="M2 5l6-3 6 3v6l-6 3-6-3z M2 5l6 3 6-3 M8 8v6"/>', Rebates: '<circle cx="8" cy="8" r="6"/><path d="M8 4.5v7 M10 6H7a1 1 0 000 2h2a1 1 0 010 2H6"/>',
  Inventory: '<path d="M2 14V6l6-4 6 4v8z M6 14v-4h4v4"/>', Margin: '<path d="M2 13l4-4 3 2 5-6 M11 5h3v3"/>',
};
const NAVS = [['Inbox', '3'], ['Quotes', '41'], ['Pricing', ''], ['Purchasing', '7'], ['Orders', '18'], ['Rebates', ''], ['Inventory', ''], ['Margin', '']];
const AGENTS = ['Intake', 'Pricing', 'Purchasing', 'Order', 'Recovery', 'Reporting'];

/* ---------------- stage skeleton ---------------- */
const stage = $('#stage');
stage.innerHTML = `
<header class="top">
  <div class="brand"><i>KB</i>Kestrel Bay Supply <small>Operations console</small></div>
  <span class="pill">3 warehouses · Delta · Calgary · Mississauga</span>
  <div class="sp"></div>
  <span class="pill illus">Illustrative demo · fictional data</span>
  <span class="clock" id="clock"></span>
  <span class="who"><b>PN</b>Priya Nair</span>
</header>
<nav class="side">
  <h6>Workspace</h6>
  ${NAVS.map(([n, c]) => `<div class="nav" data-nav="${n}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">${ICON[n]}</svg>${n}<em>${c}</em></div>`).join('')}
  <div class="grow"></div>
  <h6>Agents</h6>
  ${AGENTS.map(a => `<div class="ag" data-ag="${a}"><i class="dot"></i>${a}<span>idle</span></div>`).join('')}
</nav>
<main class="main" id="main"></main>
<aside class="rail">
  <div class="rail-h"><i class="live" id="live"></i>Agent activity<span class="who2" id="railWho"></span></div>
  <div class="rail-v" id="railV"></div>
</aside>
<footer class="cap"><span class="n" id="capN"></span><span class="t" id="capT"></span><span class="c" id="capC"></span><div class="segs" id="segs"></div></footer>
<div id="end">
  <span class="pill illus" style="position:absolute;right:150px;top:84px;background:#fff;border-color:#c9b16f;color:#8a6a1c">Illustrative demo · fictional data</span>
  <div class="mono"><svg viewBox="0 0 32 32"><rect width="32" height="32" fill="#fff"/><g transform="translate(3.29 24.934) scale(.0256 -.0256)"><path d="M557 563H368V0H216V563H27V698H557Z"/><path transform="translate(584 0)" d="M382 0H50V121H140V577H50V698H382V577H292V121H382Z"/></g></svg>Taylor Intelligence</div>
  <h1>If we can’t lift your margin by <em>one point</em> in 60 days, you don’t pay.</h1>
  <p>AI agents for wholesale distributors, built and run by our team.</p>
  <div class="url">taylorintelligence.ai</div>
  <div class="fine">Illustrative demo. Fictional company and figures.</div>
</div>
<div id="ripple"></div>
<svg id="cursor" viewBox="0 0 26 26"><path d="M4 2l16 9.5-7 1.6-3.4 6.9z" fill="#fff" stroke="#0a0f0d" stroke-width="1.4" stroke-linejoin="round"/></svg>`;

/* ---------------- scene engine ---------------- */
const SC = [];
class Scene {
  constructor(o) { Object.assign(this, o); this.tr = []; this.logs = []; this.cur = []; this.clicks = []; this.waits = []; }
  q(s) { return $(s, this.el); }
  qq(s) { return $$(s, this.el); }
  fn(f) { this.tr.push(f); }
  fade(el, at, o = {}) {
    if (!el) return;
    const d = o.dur ?? .45, y = o.y ?? 10, x = o.x ?? 0;
    this.tr.push(t => {
      let p = eo(pr(t, at, d));
      if (o.out != null) p *= 1 - eo(pr(t, o.out, .3));
      el.style.opacity = p.toFixed(3);
      if (!o.flat) el.style.transform = `translate(${(x * (1 - p)).toFixed(2)}px,${(y * (1 - p)).toFixed(2)}px)`;
    });
  }
  type(el, at, cps = 55) {
    const text = el.textContent; el.textContent = '';
    const a = document.createElement('span'), b = document.createElement('span'); b.className = 'gh';
    el.append(a, b); let last = -1;
    this.tr.push(t => { const n = Math.floor(clamp((t - at) * cps, 0, text.length)); if (n !== last) { last = n; a.textContent = text.slice(0, n); b.textContent = text.slice(n); } });
  }
  count(el, a, b, at, d, f) { this.tr.push(t => { el.textContent = f(lerp(a, b, eio(pr(t, at, d)))); }); }
  cls(el, n, at, until = 1e9) { this.tr.push(t => el.classList.toggle(n, t >= at && t < until)); }
  swap(el, at, html) { const a = el.innerHTML; let s = -1; this.tr.push(t => { const v = t >= at ? 1 : 0; if (v !== s) { s = v; el.innerHTML = v ? html : a; } }); }
  hl(el, at, peak = .4, d = 1.1) { this.tr.push(t => el.style.setProperty('--hl', (t < at ? 0 : peak * eo(pr(t, at, .15)) * (1 - pr(t, at + .15, d))).toFixed(3))); }
  glow(el, at, rgb = '79,208,142', d = 1.2) { this.tr.push(t => { el.style.backgroundColor = t < at ? '' : `rgba(${rgb},${(.22 * (1 - pr(t, at, d))).toFixed(3)})`; }); }
  width(el, at, d, to) { this.tr.push(t => { el.style.width = (to * eio(pr(t, at, d))).toFixed(2) + '%'; }); }
  log(at, kind, html, res) { this.logs.push({ at, kind, html, res }); }
  human(at, done, who) { this.waits.push([at, done]); this.log(at, 'human', 'Waiting for approval: ' + who); }
  click(btn, from, at, label, o = {}) {
    this.cur.push({ t: from, x: o.x ?? 640, y: o.y ?? 470 }, { t: at - .25, el: btn }, { t: at + 1.1, el: btn });
    this.clicks.push(at);
    this.cls(btn, 'press', at, at + .16);
    this.cls(btn, 'done', at + .16);
    this.swap(btn, at + .16, label);
  }
}
const scene = o => SC.push(new Scene(o));
const head = (h, p, tag) => `<div class="sh"><h2>${h}</h2><p>${p}</p>${tag ? `<span class="chip ${tag[0]} tag">${tag[1]}</span>` : ''}</div>`;

/* ---------- 1 · quote intake ---------- */
scene({
  id: 'intake', title: 'Quote intake', nav: 'Inbox', agent: 'Intake', dur: 20, clock: 'Mon 07:42', base: [7, 42, 4], k: 4,
  sum: 'A request for quote arrives by email with a rough parts list. The intake agent reads it, matches all 14 lines to SKUs, checks stock in three warehouses and flags the one line it is unsure about.',
  caps: [[0, '7:42 a.m. A request for quote arrives by email with a rough parts list attached.'], [4, 'The intake agent reads it, matches each line to a SKU and checks stock in all three warehouses.'], [13.4, 'One line is ambiguous. The agent picks the likely match from order history and flags it for the rep.']],
  html: () => `${head('Inbox', 'quotes@kestrelbay.example', ['b', '1 new request'])}
  <div class="g1">
    <div>
      <div class="card mail" data-mail>
        <div class="mh"><div class="from"><b>DO</b><div>Dana Okafor<small>Brightwater Mechanical Ltd.</small></div><time>7:42 a.m.</time></div>
          <div class="subj">RFQ – Hillcrest job, need by Thurs</div></div>
        <div class="body"><p>Hi team,</p><p>Need pricing + lead time on the attached for the Hillcrest job. Ship to our Langley yard, need it Thursday if you can.</p><p>Anchors same as last time but 2x the qty. And the 3/4 brass ball valves, the ones we got in March.</p><p>thx, Dana</p></div>
        <div class="att"><div class="an">📎 hillcrest_takeoff_v3.pdf · scanned page</div>
          <div class="note">${['3/8 x 1.5 gr8 bolts — 2400', 'washers + locknuts to suit', '1/2 wedge anchors 3-3/4 — 2x last', "3/8 rod 10' — 120", '3/4 brass ball vlv — 48 (like March)', 'teflon tape — 100', '4.5 cutoff wheels — 250', 'flap discs 60g — 120', 'nitrile gloves L — 30 dz', 'safety glasses clr — 60', '14in zip ties blk — 40 pk', 'yellow marking paint — 72', "1-5/8 strut 10' — 80"].map(x => `<div>${x}</div>`).join('')}</div>
        </div>
      </div>
    </div>
    <div>
      <div class="card" data-ext>
        <div class="card-h">Extracted lines<small data-cnt>0 of 14</small><span class="sp"></span><span class="chip g" data-tier>Brightwater Mechanical · Tier B · C-2291</span></div>
        <table><thead><tr><th></th><th>Customer wrote</th><th>Matched SKU</th><th>Description</th><th class="num">Qty</th><th class="num">DEL</th><th class="num">CGY</th><th class="num">MIS</th><th>Match</th></tr></thead>
        <tbody>${LINES.map((l, i) => `<tr><td class="i">${i + 1}</td><td class="raw">${l[0]}</td><td class="sku"><span data-sku>${l[1]}</span></td><td class="el"><span data-d>${l[2]}</span></td><td class="num"><span data-d>${fmt(l[3])} ${l[4]}</span></td>${l[9].map(s => `<td class="num"><span data-st class="${i === 13 ? 'bad' : ''}">${fmt(s)}</span></td>`).join('')}<td><span data-m class="chip ${i === 5 ? 'y' : i === 13 ? 'r' : 'g'}">${i === 5 ? '71%' : i === 13 ? 'Out' : l[10] + '%'}</span></td></tr>`).join('')}</tbody></table>
      </div>
      <div class="sum" data-sum><div><label>Matched</label><b>14 of 14 lines</b></div><div><label>Needs rep</label><b class="warnc">1 line to confirm</b></div><div><label>Stock</label><b>13 in stock · <span class="bad">1 backordered</span></b></div><div><label>Ship-to</label><b>Langley yard · Thu</b></div></div>
      <div class="callout" data-call><div><strong>Line 6 flagged.</strong> “3/4 brass ball valve, like March” fits BV-34BR and BV-34BR-LF (lead-free). The March 11 invoice shows BV-34BR, 48 pcs. Using that and asking the rep to confirm.</div></div>
    </div>
  </div>`,
  build(s) {
    s.fade(s.q('[data-mail]'), .7, { y: 16, dur: .6 });
    s.fade(s.q('[data-ext]'), 2.6, { y: 12 });
    s.fade(s.q('[data-tier]'), 4.4, { y: 0, flat: true });
    const notes = s.qq('.note div'), map = [0, 1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const cnt = s.q('[data-cnt]');
    s.qq('tbody tr').forEach((tr, i) => {
      const at = 4.6 + i * .5;
      s.fade(tr, at, { flat: true, dur: .3 });
      s.hl(notes[map[i]], at, .45, 1);
      s.type($('[data-sku]', tr), at + .05, 40);
      $$('[data-d]', tr).forEach(e => s.fade(e, at + .22, { flat: true, dur: .3 }));
      $$('[data-st]', tr).forEach((e, j) => s.fade(e, at + .38 + j * .06, { flat: true, dur: .25 }));
      s.fade($('[data-m]', tr), at + .55, { flat: true, dur: .25 });
      if (i === 5) s.glow(tr, 13.6, '227,179,82', 2.4);
      if (i === 13) s.glow(tr, 15.2, '240,119,106', 2.4);
    });
    s.fn(t => { cnt.textContent = Math.round(clamp((t - 4.6) / .5 + 1, 0, 14)) + ' of 14'; });
    s.fade(s.q('[data-sum]'), 12.2);
    s.fade(s.q('[data-call]'), 13.8);
    s.log(1.5, 'think', 'New email in quotes@ from <strong>Brightwater Mechanical</strong>. Classified as a request for quote.');
    s.log(2.3, 'tool', 'mail.read(id="msg_8f21", attachments=true)', '1 attachment · handwritten scan');
    s.log(3.1, 'tool', 'doc.extract(file="hillcrest_takeoff_v3.pdf")', '13 written lines → 14 items');
    s.log(4.1, 'tool', 'crm.account("Brightwater Mechanical")', 'Tier B · contract C-2291 · Net 30');
    s.log(5.2, 'tool', 'catalog.match(lines=14, history="24 mo")', '13 exact · 1 fuzzy');
    s.log(6.6, 'tool', 'erp.stock(skus=14, whs=["DEL","CGY","MIS"])', '13 in stock · 1 backordered');
    s.log(8.6, 'think', '“2x last” on the anchors: the last order was 300 pcs on Sep 18, so quantity is set to <strong>600</strong>.');
    s.log(11.9, 'ok', '14 of 14 lines matched to SKUs.');
    s.log(13.6, 'warn', 'Line 6 fits two valve SKUs. Using the March item and flagging it for Priya.');
    s.log(15.2, 'warn', 'Line 14: strut channel is backordered 19 days. Asking the pricing agent for an equivalent.');
    s.log(17, 'think', 'Handing 14 lines to the <strong>Pricing agent</strong>.');
  }
});

/* ---------- 2 · margin guard ---------- */
scene({
  id: 'margin', title: 'Margin guard', nav: 'Quotes', agent: 'Pricing', dur: 21, clock: 'Mon 07:44', base: [7, 42, 44], k: 5.2,
  sum: 'The pricing agent applies the customer’s contract tier, corrects three lines priced under their margin floor and swaps a backordered item for an in-stock equivalent. The rep approves on one screen and the quote goes out about two minutes after the request.',
  caps: [[0, 'The pricing agent applies this customer’s contract tier and checks every line against its margin floor.'], [5.2, 'Three lines were last quoted before two cost increases. The agent corrects them and swaps the backordered item for an in-stock equivalent.'], [12.4, 'The rep reviews one screen and approves. Nothing reaches the customer without a person signing off.']],
  html: () => `${head('Quote Q-48817', 'Brightwater Mechanical · Hillcrest job · Tier B', ['y', 'Draft'])}
  <div class="kpis" style="grid-template-columns:repeat(4,1fr)">
    <div class="kpi"><label>Quote total</label><div class="v" data-k1></div><div class="d" data-k1d></div></div>
    <div class="kpi"><label>Gross margin</label><div class="v" data-k2></div><div class="d" data-k2d></div></div>
    <div class="kpi"><label>Margin dollars</label><div class="v" data-k3></div><div class="d" data-k3d></div></div>
    <div class="kpi"><label>Time since request</label><div class="v" data-k4></div><div class="d">Typical for this desk: next business day</div></div>
  </div>
  <div class="card"><table><thead><tr><th></th><th>SKU</th><th>Description</th><th class="num">Qty</th><th class="num">Cost</th><th class="num">Price</th><th class="num">Ext.</th><th class="num">Margin</th><th class="num">Floor</th><th>Agent note</th></tr></thead>
  <tbody>${LINES.map((l, i) => `<tr><td class="i">${i + 1}</td><td class="sku" data-sku>${l[1]}</td><td data-desc>${l[2]}</td><td class="num">${fmt(l[3])}</td><td class="num" data-cost>${fmt(l[5], l[5] < 1 ? 3 : 2)}</td><td class="num" data-price>${fmt(l[6], l[6] < 1 ? 3 : 2)}</td><td class="num" data-ext>${fmt(l[3] * l[6], 2)}</td><td class="num" data-mg>${pct(mg(l[6], l[5]))}</td><td class="num">${l[8]}%</td><td><span class="chip" data-note style="opacity:0"></span></td></tr>`).join('')}</tbody></table></div>
  <div class="bar" data-bar><div class="tx">Ready for review: <strong>3 price corrections</strong>, <strong>1 substitution</strong>, <strong>1 item to confirm</strong> with the customer (valve type).</div><span class="btn">Edit quote</span><span class="btn p" data-ok>Approve &amp; send</span></div>
  <div class="toast" data-toast><b>Quote Q-48817 sent</b> · 7:44 a.m. · 2 min 07 s after the request <span>· typical for this desk: next business day</span></div>`,
  build(s) {
    const rows = s.qq('tbody tr');
    const k1 = s.q('[data-k1]'), k2 = s.q('[data-k2]'), k3 = s.q('[data-k3]'), k4 = s.q('[data-k4]');
    rows.forEach((tr, i) => {
      const l = LINES[i], m = $('[data-mg]', tr), note = $('[data-note]', tr), bad = BAD.includes(i);
      s.fade(tr, .4 + i * .04, { flat: true, dur: .3 });
      const chk = 2.9 + i * .16;
      s.cls(m, bad || i === 13 ? 'bad' : 'good', chk, bad ? 7.3 + BAD.indexOf(i) * .6 : i === 13 ? 9.8 : 1e9);
      if (bad) {
        const at = 7.3 + BAD.indexOf(i) * .6, d = l[7] < 1 ? 3 : 2;
        s.glow(tr, 5.4, '240,119,106', 1.8);
        s.swap($('[data-price]', tr), at, `<s>${fmt(l[6], d)}</s> <span class="good">${fmt(l[7], d)}</span>`);
        s.swap($('[data-ext]', tr), at, fmt(l[3] * l[7], 2));
        s.swap(m, at, pct(mg(l[7], l[5])));
        s.cls(m, 'good', at);
        s.glow(tr, at, '79,208,142', 1.4);
        note.textContent = 'Raised to tier floor'; note.classList.add('g'); s.fade(note, at + .1, { flat: true });
      } else if (i === 13) {
        s.glow(tr, 5.4, '240,119,106', 1.8);
        s.swap($('[data-sku]', tr), 9.8, SUB.sku);
        s.swap($('[data-desc]', tr), 9.8, SUB.desc);
        s.swap($('[data-cost]', tr), 9.8, `<s>${fmt(l[5], 2)}</s> <span class="good">${fmt(SUB.cost, 2)}</span>`);
        s.swap(m, 9.8, pct(mg(l[7], SUB.cost)));
        s.cls(m, 'good', 9.8);
        s.glow(tr, 9.8, '79,208,142', 1.6);
        note.textContent = 'In-stock equivalent · DEL 140'; note.classList.add('g'); s.fade(note, 9.9, { flat: true });
        const pre = document.createElement('span'); pre.className = 'chip r'; pre.textContent = 'Backordered 19 d'; pre.style.position = 'absolute'; note.before(pre);
        s.fade(pre, 1.2, { flat: true, out: 9.7 });
      } else if (i === 5) { note.textContent = 'Confirm valve type'; note.classList.add('y'); s.fade(note, 1.2, { flat: true }); }
    });
    const stg = t => { const a = eio(pr(t, 7.3, 1.9)), b = eio(pr(t, 9.8, 1)); return [lerp(R0, R1, a), lerp(lerp(M0, Mmid, a), M1, b) - (b ? 0 : 0), lerp(lerp(R0 - C0, R1 - C0, a), R1 - C1, b)]; };
    s.fn(t => {
      const [r, m, d] = stg(t);
      k1.textContent = money(r); k2.textContent = pct(m); k3.textContent = money(d);
      k2.classList.toggle('bad', t >= 5.4 && t < 7.3); k2.classList.toggle('good', t >= 10.8);
      const sec = Math.round(Math.min(127, 38 + t * 5.5)); k4.textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
      k4.classList.toggle('good', sec >= 127);
    });
    s.swap(s.q('[data-k1d]'), 9.2, `was ${money(R0)}`);
    s.swap(s.q('[data-k2d]'), 10.8, `was ${pct(M0)} · <span class="good">+${fmt(M1 - M0, 1)} pts</span>`);
    s.swap(s.q('[data-k3d]'), 10.8, `<span class="good">+${money(R1 - C1 - (R0 - C0))}</span> on this quote`);
    s.fade(s.q('[data-bar]'), 12.4);
    s.click(s.q('[data-ok]'), 13.6, 15.9, 'Approved ✓', { x: 700, y: 520 });
    s.fade(s.q('[data-toast]'), 16.5, { y: 14, flat: false });
    s.fn(t => { const e = s.q('[data-toast]'), p = eo(pr(t, 16.5, .45)); e.style.transform = `translate(-50%,${(14 * (1 - p)).toFixed(2)}px)`; });
    s.swap(s.q('.sh .tag'), 16.2, 'Sent 7:44 a.m.'); s.cls(s.q('.sh .tag'), 'g', 16.2);
    s.log(.8, 'think', 'Pricing 14 lines for Brightwater Mechanical.');
    s.log(1.6, 'tool', 'pricing.contract(account="BRW-0412")', 'Tier B · matrix M-07 · floors by product class');
    s.log(2.8, 'tool', 'pricing.last_quoted(skus=14)', '3 lines last quoted Mar 2025');
    s.log(4.1, 'tool', 'cost.current(skus=14)', '2 supplier increases on fasteners since then');
    s.log(5.4, 'warn', '3 lines are under their margin floor at the old price: HX-38112, WG-12334, TR-38X10.');
    s.log(7.2, 'tool', 'pricing.reprice(lines=[1,4,5], rule="tier floor")', `+${money(R1 - R0)} on the quote, inside the contract matrix`);
    s.log(9.1, 'tool', 'catalog.equivalents(sku="SS-50112", in_stock=true)', 'SS-50112-PG pre-galv · same load table · DEL 140');
    s.log(10.3, 'think', 'Pre-galvanized strut meets the same spec, ships today and costs less. Price to the customer stays the same.');
    s.log(11.6, 'ok', `Quote margin ${pct(M0)} → ${pct(M1)}. Every change is listed for review.`);
    s.human(12.6, 16.1, 'Priya Nair, inside sales');
    s.log(16.2, 'ok', 'Approved by Priya Nair. Quote Q-48817 sent to Dana Okafor.');
    s.log(17.2, 'tool', 'erp.quote.save(id="Q-48817", valid_days=14)', 'saved · follow-up set for Wednesday');
  }
});

/* ---------- 3 · supplier cost change ---------- */
const COST = [
  ['HX-12212', 'Hex cap screw 1/2-13 x 2 Gr 8', .96, 1.022, 1.14, 16, 1.22],
  ['HX-58312', 'Hex cap screw 5/8-11 x 3 Gr 8', 2.14, 2.279, 2.52, 16, 2.72],
  ['WG-58412', 'Wedge anchor 5/8 x 4-1/2 ZP', 1.88, 1.955, 2.26, 18, 2.39],
  ['TR-12X10', 'Threaded rod 1/2-13 x 10 ft ZP', 16.40, 17.466, 19.80, 18, 21.30],
  ['SS-38114', 'Socket cap screw 3/8 x 1-1/4 18-8', .71, .774, .89, 20, .97],
  ['NL-1213S', 'Nylon lock nut 1/2-13 18-8', .33, .36, .41, 20, .45],
  ['CB-38X4', 'Carriage bolt 3/8-16 x 4 ZP', .52, .554, .63, 16, .66],
];
scene({
  id: 'cost', title: 'Supplier cost change', nav: 'Purchasing', agent: 'Purchasing', dur: 18, clock: 'Mon 09:15', base: [9, 15, 2], k: 6,
  sum: 'A vendor price-increase notice arrives as a PDF. The purchasing agent stages the new costs, finds every SKU, open quote and contract that would fall under floor, and drafts the price updates and customer notices for a manager to approve.',
  caps: [[0, '9:15 a.m. A supplier sends a price increase notice as a PDF.'], [3, 'The purchasing agent stages the new costs and finds every SKU, open quote and contract that would fall under floor.'], [11, 'It drafts the price file, revised quotes and customer notices. The purchasing manager approves before anything changes.']],
  html: () => `${head('Supplier cost change', 'Corbel Fastening Systems · effective Jan 4', ['y', 'Needs review'])}
  <div class="g3">
    <div class="paper" data-paper>
      <div class="ph"><div><h4>CORBEL FASTENING SYSTEMS</h4>Price adjustment notice</div><div style="text-align:right">Notice 2027-01<br>Page 1 of 3</div></div>
      <p>To our distribution partners,</p>
      <p>Due to continued increases in raw material and freight costs, the following adjustments take effect on all orders shipped on or after <b class="hl" data-h>January 4</b>.</p>
      <table><thead><tr><th>Product group</th><th>Adjustment</th></tr></thead><tbody>
        <tr><td>Carbon steel fasteners</td><td><span class="hl" data-h>+6.5%</span></td></tr>
        <tr><td>Anchors and concrete products</td><td><span class="hl" data-h>+4.0%</span></td></tr>
        <tr><td>Stainless fasteners</td><td><span class="hl" data-h>+9.0%</span></td></tr></tbody></table>
      <p style="margin-top:10px">Open orders acknowledged before the effective date will be honoured at current pricing. A revised price file is attached.</p>
      <p>Thank you for your continued business.</p>
      <p style="color:#6b6f63">Attachments: Corbel_price_file_2027.xlsx (1,284 rows)</p>
    </div>
    <div>
      <div class="kpis" style="grid-template-columns:repeat(4,1fr)">
        <div class="kpi"><label>SKUs with new cost</label><div class="v" data-a>0</div><div class="d">staged, not yet live</div></div>
        <div class="kpi"><label>Under floor today</label><div class="v" data-b>0</div><div class="d">of 1,284</div></div>
        <div class="kpi"><label>Open quotes affected</label><div class="v" data-c>0</div><div class="d">$64,180 quoted</div></div>
        <div class="kpi"><label>Contract customers</label><div class="v" data-d>0</div><div class="d">4 allow 30 days’ notice</div></div>
      </div>
      <div class="card" data-tbl><div class="card-h">Most exposed SKUs<small>7 of 212</small><span class="sp"></span><span class="chip">Sorted by annual volume</span></div>
        <table><thead><tr><th>SKU</th><th>Description</th><th class="num">Old cost</th><th class="num">New cost</th><th class="num">Sell</th><th class="num">Margin after</th><th class="num">Floor</th><th class="num">New sell</th></tr></thead>
        <tbody>${COST.map(c => `<tr><td class="sku">${c[0]}</td><td>${c[1]}</td><td class="num">${fmt(c[2], c[2] < 1 ? 3 : 2)}</td><td class="num"><span data-nc class="warnc">${fmt(c[3], 3)}</span></td><td class="num">${fmt(c[4], 2)}</td><td class="num"><span data-ma class="bad">${pct(mg(c[4], c[3]))}</span></td><td class="num">${c[5]}%</td><td class="num"><span data-ps class="good">${fmt(c[6], 2)}</span></td></tr>`).join('')}</tbody></table></div>
      <div class="two">
        <div class="card" data-l1><div class="card-h">Open quotes to revise<small>9</small></div><div class="list"><div><code>Q-48790</code>Ardent Millwright<span class="sp"></span>$18,420</div><div><code>Q-48802</code>Selkirk Fabrication<span class="sp"></span>$11,960</div><div><code>Q-48811</code>Northfield Civil<span class="sp"></span>$9,315</div><div style="color:var(--muted)">6 more</div></div></div>
        <div class="card" data-l2><div class="card-h">Contract customers<small>17</small></div><div class="list"><div><span class="chip g">4</span>Allow 30 days’ notice<span class="sp"></span>notices drafted</div><div><span class="chip y">13</span>Fixed until renewal<span class="sp"></span>dates flagged</div><div style="color:var(--muted)">Earliest renewal: Feb 1</div><div style="color:var(--muted)">Margin at risk if unchanged: $86,400 a year</div></div></div>
      </div>
      <div class="bar" data-bar><div class="tx">Drafted: price file for <strong>212 SKUs</strong> effective Jan 4, <strong>9 revised quotes</strong>, notices to <strong>4 contract customers</strong>.</div><span class="btn">Review changes</span><span class="btn p" data-ok>Approve price update</span></div>
    </div>
  </div>
  <div class="toast" data-toast><b>Price update scheduled for Jan 4</b> · 212 SKUs · 4 customer notices queued <span>· prices move on the same day the new cost lands</span></div>`,
  build(s) {
    s.fade(s.q('[data-paper]'), .6, { y: 16, dur: .6 });
    s.qq('[data-h]').forEach((e, i) => s.fn(t => e.style.setProperty('--hl', (t < 2 + i * .3 ? 0 : .55 * eo(pr(t, 2 + i * .3, .2))).toFixed(2))));
    s.qq('.kpi').forEach((e, i) => s.fade(e, 2.6 + i * .1));
    s.count(s.q('[data-a]'), 0, 1284, 3.3, 1.6, v => fmt(Math.round(v)));
    s.count(s.q('[data-b]'), 0, 212, 5.7, 1.4, v => fmt(Math.round(v)));
    s.cls(s.q('[data-b]'), 'bad', 5.7);
    s.count(s.q('[data-c]'), 0, 9, 7.9, .7, v => fmt(Math.round(v)));
    s.count(s.q('[data-d]'), 0, 17, 8.9, .7, v => fmt(Math.round(v)));
    s.fade(s.q('[data-tbl]'), 4.4);
    $$('tbody tr', s.q('[data-tbl]')).forEach((tr, i) => {
      s.fade(tr, 4.7 + i * .12, { flat: true, dur: .3 });
      s.fade($('[data-nc]', tr), 5.1 + i * .12, { flat: true, dur: .3 });
      s.fade($('[data-ma]', tr), 6 + i * .14, { flat: true, dur: .3 });
      s.fade($('[data-ps]', tr), 10.3 + i * .14, { flat: true, dur: .3 });
      s.glow(tr, 10.3 + i * .14, '79,208,142', 1.2);
    });
    s.fade(s.q('[data-l1]'), 8); s.fade(s.q('[data-l2]'), 9);
    s.fade(s.q('[data-bar]'), 11.6);
    s.click(s.q('[data-ok]'), 12.8, 14.9, 'Approved ✓', { x: 760, y: 430 });
    s.fn(t => { const e = s.q('[data-toast]'), p = eo(pr(t, 15.5, .45)); e.style.opacity = p; e.style.transform = `translate(-50%,${(14 * (1 - p)).toFixed(2)}px)`; });
    s.swap(s.q('.sh .tag'), 15.1, 'Scheduled'); s.cls(s.q('.sh .tag'), 'g', 15.1);
    s.log(.8, 'think', 'New email in purchasing@ from <strong>Corbel Fastening Systems</strong>: price adjustment notice.');
    s.log(1.7, 'tool', 'doc.extract(file="Corbel_price_notice_2027.pdf")', '3 product groups · effective Jan 4 · +4.0% to +9.0%');
    s.log(3.1, 'tool', 'erp.cost.stage(vendor="CORBEL", effective="2027-01-04")', '1,284 SKUs staged with new cost');
    s.log(5.5, 'tool', 'pricing.floor_check(skus=1284)', '212 SKUs fall under floor at today’s sell price');
    s.log(7.7, 'tool', 'erp.quotes.open(skus=212)', '9 open quotes · $64,180 quoted');
    s.log(8.7, 'tool', 'contracts.search(skus=212)', '17 customers · 4 allow adjustment with 30 days’ notice');
    s.log(10, 'think', 'Proposing new sell prices at each SKU’s floor, rounded to the price matrix.');
    s.log(11.1, 'ok', 'Drafted: price file, 9 revised quotes, 4 customer notices.');
    s.human(11.9, 15, 'Marcus Lee, purchasing manager');
    s.log(15.1, 'ok', 'Approved by Marcus Lee. Changes scheduled for Jan 4.');
  }
});

/* ---------- 4 · order entry ---------- */
scene({
  id: 'order', title: 'Order entry', nav: 'Orders', agent: 'Order', dur: 17, clock: 'Tue 10:31', base: [10, 31, 8], k: 5,
  sum: 'The customer’s purchase order arrives by email. The order agent keys it into the ERP, compares it with the quote and catches a wrong price, a quantity typo and a different ship-to before anything is picked.',
  caps: [[0, 'Next morning the customer’s purchase order arrives by email. The order agent keys it into the ERP.'], [5.2, 'It compares the PO with the quote line by line and finds three differences before anything is picked.'], [9.4, 'One email settles all three. The customer confirms and the order is released.']],
  html: () => `${head('Sales order SO-120934', 'Brightwater Mechanical · PO 77140 · from quote Q-48817', ['y', 'Draft'])}
  <div class="g4">
    <div class="paper" data-paper style="grid-row:1/3;align-self:start">
      <div class="ph"><div><h4>PURCHASE ORDER</h4>Brightwater Mechanical Ltd.</div><div style="text-align:right"><b>PO 77140</b><br>Terms Net 30</div></div>
      <p><b>Vendor:</b> Kestrel Bay Supply<br><b>Ship to:</b> <span class="hl" data-h3>Abbotsford shop, 2210 Riverside Rd</span><br><b>Required:</b> Thursday<br><b>Reference:</b> your quote Q-48817</p>
      <table><thead><tr><th>#</th><th>Item</th><th>Qty</th><th>Price</th></tr></thead><tbody>
        <tr><td>1</td><td>HX-38112</td><td>2400</td><td>0.495</td></tr><tr><td>2</td><td>WA-38SAE</td><td>2400</td><td>0.085</td></tr><tr><td>3</td><td>NL-3816</td><td>2400</td><td>0.135</td></tr>
        <tr><td>4</td><td>WG-12334</td><td>600</td><td><span class="hl" data-h1>1.12</span></td></tr><tr><td>5</td><td>TR-38X10</td><td><span class="hl" data-h2>12</span></td><td>12.05</td></tr>
        <tr><td>6</td><td>BV-34BR</td><td>48</td><td>19.40</td></tr><tr><td>7</td><td>PT-12260</td><td>100</td><td>1.05</td></tr><tr><td>8</td><td>CW-45414</td><td>250</td><td>1.95</td></tr>
        <tr><td colspan="4" style="color:#6b6f63">… 6 more lines</td></tr></tbody></table>
      <p style="margin-top:10px;color:#6b6f63">Authorized by D. Okafor</p>
    </div>
    <div class="card" data-form><div class="card-h">ERP · order entry<span class="sp"></span><small data-st>keying</small></div>
      <div class="form">
        <div class="fld w"><label>Customer</label><div class="in"><span data-f>BRW-0412 · Brightwater Mechanical Ltd.</span></div></div>
        <div class="fld"><label>Customer PO</label><div class="in"><span data-f>77140</span></div></div>
        <div class="fld"><label>Quote reference</label><div class="in"><span data-f>Q-48817</span></div></div>
        <div class="fld w"><label>Ship-to</label><div class="in"><span data-f>Abbotsford shop · 2210 Riverside Rd</span></div></div>
        <div class="fld"><label>Required</label><div class="in"><span data-f>Thursday</span></div></div>
        <div class="fld"><label>Terms</label><div class="in"><span data-f>Net 30</span></div></div>
        <div class="prog"><div class="pl"><span>Order lines keyed</span><span data-pl>0 of 14</span></div><div class="trk"><b data-pb></b></div></div>
      </div></div>
    <div class="card" data-chk><div class="card-h">Checks against quote Q-48817</div>
      <div class="chk">
        <div class="c"><i>✓</i><div><b>Account, terms and tax match</b></div></div>
        <div class="c"><i>✓</i><div><b>11 of 14 lines match</b> price and quantity</div></div>
        <div class="c w"><i>▲</i><div><b>Line 4 price</b> · PO $1.12, quote $1.26<small>PO used the old price. Difference $84.00</small></div></div>
        <div class="c w"><i>▲</i><div><b>Line 5 quantity</b> · PO 12, quote 120<small>Takeoff called for 120 lengths. Likely a typo</small></div></div>
        <div class="c w"><i>▲</i><div><b>Ship-to</b> · PO Abbotsford shop, quote Langley yard<small>Different site from the original request</small></div></div>
      </div></div>
    <div style="grid-column:2/4">
      <div class="card draft" data-draft><div class="card-h">Draft reply to Dana Okafor<small>Re: PO 77140</small><span class="sp"></span><span class="btn" style="height:32px">Edit</span><span class="btn p" style="height:32px" data-ok>Send to Dana</span></div>
        <div class="body"><p>Hi Dana, thanks for the PO. Three things to confirm before we release it:</p><p>1. Wedge anchors are $1.26 on quote Q-48817. The PO shows $1.12.</p><p>2. Threaded rod: the PO shows 12 lengths. The quote was for 120.</p><p>3. Ship-to: Abbotsford shop or the Langley yard?</p></div></div>
      <div class="reply" data-reply><div><b>Dana Okafor replied 10:39 a.m.</b> “Good catch. 120 rod, Langley yard, and $1.26 is right.”</div><span class="sp"></span><span class="chip g">SO-120934 released to Delta warehouse</span></div>
    </div>
  </div>`,
  build(s) {
    s.fade(s.q('[data-paper]'), .6, { y: 16, dur: .6 });
    s.fade(s.q('[data-form]'), 1.2);
    s.qq('[data-f]').forEach((e, i) => s.type(e, 1.7 + i * .5, 60));
    const pl = s.q('[data-pl]');
    s.width(s.q('[data-pb]'), 4.7, 2.2, 100);
    s.fn(t => { pl.textContent = Math.round(14 * eio(pr(t, 4.7, 2.2))) + ' of 14'; });
    s.swap(s.q('[data-st]'), 7, 'saved as draft');
    s.fade(s.q('[data-chk]'), 5);
    const at = [5.5, 6.2, 7, 7.8, 8.6];
    s.qq('.chk .c').forEach((e, i) => s.fade(e, at[i], { y: 6 }));
    ['h1', 'h2', 'h3'].forEach((h, i) => { const e = s.q(`[data-${h}]`); s.fn(t => e.style.setProperty('--hl', (t < at[i + 2] ? 0 : .6 * eo(pr(t, at[i + 2], .2))).toFixed(2))); });
    s.fade(s.q('[data-draft]'), 9.6);
    s.click(s.q('[data-ok]'), 10.5, 12.2, 'Sent ✓', { x: 820, y: 360 });
    s.fade(s.q('[data-reply]'), 13.7);
    s.swap(s.q('.sh .tag'), 12.4, 'On hold · awaiting customer'); s.cls(s.q('.sh .tag'), 'b', 12.4, 14.6);
    s.swap(s.q('.sh .tag'), 14.6, 'Released'); s.cls(s.q('.sh .tag'), 'g', 14.6);
    s.log(.8, 'think', 'New email in orders@: <strong>PO 77140</strong> from Brightwater Mechanical.');
    s.log(1.4, 'tool', 'doc.extract(file="PO_77140.pdf")', '14 lines · ship-to · required date');
    s.log(2.4, 'tool', 'erp.order.create(account="BRW-0412", po="77140")', 'SO-120934 opened as draft');
    s.log(4.6, 'tool', 'erp.order.add_lines(so="SO-120934", lines=14)', '14 lines keyed');
    s.log(5.4, 'tool', 'quote.compare(so="SO-120934", quote="Q-48817")', '11 match · 3 differences');
    s.log(7, 'warn', 'Line 4 price is below the quoted price.');
    s.log(7.8, 'warn', 'Line 5 quantity is one tenth of the quote.');
    s.log(8.6, 'warn', 'Ship-to differs from the quote.');
    s.log(9.4, 'think', 'Holding the order and drafting one email with all three questions.');
    s.human(10.3, 12.3, 'Priya Nair, inside sales');
    s.log(12.4, 'ok', 'Sent to Dana Okafor. Order on hold.');
    s.log(13.7, 'tool', 'mail.read(id="msg_91c4")', 'customer confirmed all three');
    s.log(14.6, 'ok', 'SO-120934 corrected and released to the Delta warehouse.');
  }
});

/* ---------- 5 · recovery ---------- */
const REB = [['Corbel Fastening', 'Volume rebate, tier 2', 'Q4', 8420, 'Jan 15', 0], ['Marlowe Abrasives', 'Ship-and-debit', 'Nov', 3115, 'Dec 31', 1], ['Fenwick Flow Controls', 'Special pricing agreement', 'Oct–Nov', 5960, 'Jan 31', 0], ['Ostrander Safety', 'Growth rebate', '2026', 4280, 'Feb 28', 0], ['Halvard Strut', 'Co-op marketing', 'H2', 1250, 'Dec 31', 1], ['Marlowe Abrasives', 'Price protection', 'Nov', 845, 'Jan 10', 0]];
const IDLE = [['PF-2SS316', '2 in SS316 pipe fittings, assorted', 41200, 264, 9], ['VF-112BR', '1-1/2 in bronze gate valves', 33400, 233, 7], ['HD-M20A4', 'M20 A4 stainless hardware', 27900, 301, 5], ['PP-RESP6', 'Half-mask respirators', 27150, 198, 4], ['AB-7ZIRC', '7 in zirconia fibre discs', 18650, 212, 6]];
scene({
  id: 'recover', title: 'Money left on the table', nav: 'Rebates', agent: 'Recovery', dur: 16, clock: 'Wed 13:20', base: [13, 20, 5], k: 6,
  sum: 'A weekly sweep finds unclaimed vendor rebates and chargebacks and files them before they expire, then matches slow-moving stock to customers who bought similar items and drafts offers for reps to review.',
  caps: [[0, 'A weekly sweep checks vendor rebate and chargeback programs against actual sales.'], [5.6, 'Six unclaimed amounts are filed, two of them days before their deadline.'], [7.4, 'Slow-moving stock is matched to customers who bought similar items. Reps review the offers before they go out.']],
  html: () => `${head('Recovery', 'Vendor programs and idle inventory · weekly sweep')}
  <div class="g5">
    <div class="card" data-c1><div class="card-h">Vendor rebates and chargebacks<small>6 unclaimed</small></div>
      <table><thead><tr><th>Vendor</th><th>Program</th><th>Period</th><th class="num">Claim</th><th>Deadline</th><th>Status</th></tr></thead>
      <tbody>${REB.map(r => `<tr><td style="color:var(--text)">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td class="num">${money(r[3], 0)}</td><td class="${r[5] ? 'warnc' : ''}">${r[4]}${r[5] ? ' · soon' : ''}</td><td><span class="chip y" data-s>Found</span></td></tr>`).join('')}</tbody></table>
      <div class="tot"><div><label>Claims filed</label><b class="good" data-t1>$0</b></div><div><label>Expiring this month</label><b class="warnc">2</b></div><span class="sp"></span><span class="chip" data-f1>Confirmations saved to each vendor file</span></div></div>
    <div class="card" data-c2><div class="card-h">Slow-moving stock<small>no movement in 180+ days</small></div>
      <table><thead><tr><th>SKU</th><th>Item</th><th class="num">On hand</th><th class="num">Idle</th><th class="num">Buyers</th><th>Offers</th></tr></thead>
      <tbody>${IDLE.map(r => `<tr><td class="sku">${r[0]}</td><td>${r[1]}</td><td class="num">${money(r[2], 0)}</td><td class="num">${r[3]} d</td><td class="num"><span data-b class="good">${r[4]}</span></td><td><span class="chip g" data-a>Drafted</span></td></tr>`).join('')}</tbody></table>
      <div class="tot"><div><label>Idle stock, 412 SKUs</label><b data-t2>$0</b></div><div><label>Matched buyers</label><b class="good" data-t3>0</b></div><span class="sp"></span><span class="chip">Top 5 shown</span></div></div>
  </div>
  <div class="bar" data-bar><div class="tx"><strong>31 offers drafted</strong> for customers who bought comparable items in the last 12 months, each priced above the cost floor. Account reps review before anything is sent.</div><span class="btn p" data-ok>Send to reps for review</span></div>
  <div class="toast" data-toast><b>31 draft offers routed to account reps</b> <span>· 6 rebate claims filed · $23,870</span></div>`,
  build(s) {
    s.fade(s.q('[data-c1]'), .6); s.fade(s.q('[data-c2]'), 6.8);
    $$('tbody tr', s.q('[data-c1]')).forEach((tr, i) => {
      s.fade(tr, 2 + i * .35, { flat: true, dur: .3 });
      const c = $('[data-s]', tr); s.swap(c, 6.1 + i * .22, 'Filed'); s.cls(c, 'g', 6.1 + i * .22); s.cls(c, 'y', 0, 6.1 + i * .22);
      s.glow(tr, 6.1 + i * .22, '79,208,142', 1.2);
    });
    s.count(s.q('[data-t1]'), 0, 23870, 6.1, 1.5, v => money(Math.round(v), 0));
    s.fade(s.q('[data-f1]'), 7.6, { flat: true });
    $$('tbody tr', s.q('[data-c2]')).forEach((tr, i) => {
      s.fade(tr, 7.5 + i * .25, { flat: true, dur: .3 });
      s.fade($('[data-b]', tr), 8.8 + i * .22, { flat: true, dur: .3 });
      s.fade($('[data-a]', tr), 10.1 + i * .2, { flat: true, dur: .3 });
    });
    s.count(s.q('[data-t2]'), 0, 148300, 7.5, 1.3, v => money(Math.round(v), 0));
    s.count(s.q('[data-t3]'), 0, 31, 8.8, 1.2, v => fmt(Math.round(v)));
    s.fade(s.q('[data-bar]'), 11.2);
    s.click(s.q('[data-ok]'), 11.9, 13.4, 'Routed ✓', { x: 700, y: 560 });
    s.fn(t => { const e = s.q('[data-toast]'), p = eo(pr(t, 13.9, .45)); e.style.opacity = p; e.style.transform = `translate(-50%,${(14 * (1 - p)).toFixed(2)}px)`; });
    s.log(.8, 'think', 'Weekly sweep: vendor programs and idle inventory.');
    s.log(1.6, 'tool', 'rebates.programs(active=true)', '23 vendor programs · 6 with unclaimed amounts');
    s.log(3, 'tool', 'erp.sales(by="vendor", period="program")', 'eligible sales matched to each program’s rules');
    s.log(4.6, 'warn', '2 claims expire within 14 days.');
    s.log(5.9, 'tool', 'rebates.file(claims=6)', '6 claims filed · $23,870 · confirmations saved');
    s.log(7.3, 'tool', 'inventory.idle(days=180)', '412 SKUs · $148,300 on hand');
    s.log(8.6, 'tool', 'sales.similar_buyers(skus=412, months=12)', '31 customers bought comparable items');
    s.log(10, 'think', 'Drafting one offer per customer, priced above the cost floor.');
    s.human(11.3, 13.5, 'sales team review');
    s.log(13.6, 'ok', '31 draft offers routed to account reps.');
  }
});

/* ---------- 6 · scoreboard ---------- */
const BRK = [['Floor enforcement on quotes', .46], ['Supplier cost pass-through', .34], ['In-stock substitutions', .21], ['Rebates and chargebacks recovered', .19], ['Order errors avoided', .10]];
const PTS = (() => { const a = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (let i = 0; i <= 60; i++) { const p = i / 60; a.push(22.4 + 1.3 * (p * p * (3 - 2 * p)) + (i === 0 || i === 60 ? 0 : (rnd() - .5) * .16)); } return a; })();
scene({
  id: 'score', title: 'Margin scoreboard', nav: 'Margin', agent: 'Reporting', dur: 22, clock: 'Day 60', base: [8, 0, 0], k: 3, endAt: 13.6,
  sum: 'Sixty days in, gross margin is up 1.3 points in this illustration, with each part traced to logged agent actions: floor enforcement, cost pass-through, substitutions, recovered rebates and avoided order errors.',
  caps: [[0, 'Sixty days in. Gross margin for the period against the prior 60 days.'], [4.6, 'Each part of the lift is traced to logged agent actions, so the number can be audited.'], [9, 'People approved every price change along the way.']],
  html: () => {
    const W = 720, H = 470, x = i => 46 + i / 60 * (W - 66), y = v => (H - 42) - (v - 22.2) / 1.8 * (H - 90);
    const d = PTS.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
    const grid = [22.5, 23, 23.5].map(v => `<line x1="46" x2="${W - 20}" y1="${y(v)}" y2="${y(v)}" stroke="#22302a"/><text x="38" y="${y(v) + 4}" text-anchor="end" fill="#566860" font-size="11" font-family="monospace">${v.toFixed(1)}</text>`).join('');
    return `${head('Margin scoreboard', 'Trailing 60 days against the prior 60 days', ['g', 'Illustrative'])}
  <div class="g6">
    <div class="card" data-ch><div class="card-h">Gross margin %<small>all branches</small></div>
      <div class="chart"><div class="big"><b data-big>+0.0</b><span>points of gross margin</span></div>
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fd08e" stop-opacity=".28"/><stop offset="1" stop-color="#4fd08e" stop-opacity="0"/></linearGradient><clipPath id="cp"><rect data-clip x="0" y="0" width="0" height="${H}"/></clipPath></defs>
        ${grid}<line x1="46" x2="${W - 20}" y1="${y(22.4)}" y2="${y(22.4)}" stroke="#7f928a" stroke-dasharray="4 5"/><text x="${W - 22}" y="${y(22.4) + 16}" text-anchor="end" fill="#7f928a" font-size="11.5">Baseline 22.4%</text>
        <g clip-path="url(#cp)"><path d="${d} L${x(60)} ${H - 42} L${x(0)} ${H - 42} Z" fill="url(#gf)"/><path d="${d}" fill="none" stroke="#4fd08e" stroke-width="2.6" stroke-linejoin="round"/></g>
        <circle data-dot r="5" fill="#4fd08e" stroke="#0a0f0d" stroke-width="2"/>
        <text x="46" y="${H - 14}" fill="#566860" font-size="11.5">Day 0</text><text x="${x(30)}" y="${H - 14}" text-anchor="middle" fill="#566860" font-size="11.5">Day 30</text><text x="${W - 20}" y="${H - 14}" text-anchor="end" fill="#566860" font-size="11.5">Day 60</text>
      </svg></div></div>
    <div class="card" data-bk><div class="card-h">Where it came from<small>margin points</small></div>
      <div class="brk">${BRK.map(b => `<div class="r"><div class="l"><span>${b[0]}</span><b>+${b[1].toFixed(2)}</b></div><div class="trk"><i></i></div></div>`).join('')}
      <div class="sumr"><span>Total lift</span><b>22.4% → 23.7% · +1.30</b></div></div></div>
  </div>
  <div class="kpis" style="grid-template-columns:repeat(4,1fr);margin-top:14px">
    <div class="kpi"><label>Quotes prepared</label><div class="v">1,912</div><div class="d">across 3 branches</div></div>
    <div class="kpi"><label>Median time to quote</label><div class="v">3 min</div><div class="d">was 19 hours</div></div>
    <div class="kpi"><label>Orders keyed</label><div class="v">2,340</div><div class="d">147 differences caught before picking</div></div>
    <div class="kpi"><label>Price changes approved by a person</label><div class="v">100%</div><div class="d">agents draft, people decide</div></div>
  </div>
  <div class="foot">Illustrative figures for a fictional distributor. Actual results depend on your data, product mix and starting margin.</div>`; },
  build(s) {
    const clip = s.q('[data-clip]'), dot = s.q('[data-dot]'), big = s.q('[data-big]');
    const W = 720, H = 470, x = i => 46 + i / 60 * (W - 66), y = v => (H - 42) - (v - 22.2) / 1.8 * (H - 90);
    s.fade(s.q('[data-ch]'), .5); s.fade(s.q('[data-bk]'), 4.2);
    s.fn(t => { const p = eio(pr(t, 1.4, 4.2)), f = p * 60, i = Math.min(59, Math.floor(f)), v = lerp(PTS[i], PTS[i + 1], f - i); clip.setAttribute('width', x(f).toFixed(1)); dot.setAttribute('cx', x(f).toFixed(1)); dot.setAttribute('cy', y(v).toFixed(1)); big.textContent = '+' + (v - 22.4 < 0 ? 0 : v - 22.4).toFixed(1); });
    s.qq('.brk .r').forEach((r, i) => { s.fade(r, 5 + i * .55, { y: 6 }); s.width($('i', r), 5.1 + i * .55, .8, BRK[i][1] / .46 * 100); });
    s.fade(s.q('.sumr'), 8, { y: 6 });
    s.qq('.kpi').forEach((e, i) => s.fade(e, 8.8 + i * .3));
    s.fade(s.q('.foot'), 10, { flat: true });
    s.log(.8, 'think', '60-day margin report for Kestrel Bay Supply.');
    s.log(1.6, 'tool', 'erp.margin(period="60d", baseline="prior 60d")', '22.4% → 23.7% gross margin');
    s.log(4.3, 'tool', 'margin.attribute(sources=5)', 'each point traced to logged agent actions');
    BRK.forEach((b, i) => s.log(5.1 + i * .55, 'ok', `${b[0]}: +${b[1].toFixed(2)}`));
    s.log(9, 'think', 'Every price change in this period was approved by a person.');
    s.log(10.2, 'ok', 'Report sent to the owner and branch managers.');
  }
});

/* ---------------- mount ---------------- */
const main = $('#main'), railV = $('#railV'), segs = $('#segs');
let acc = 0;
const pad = n => String(n).padStart(2, '0');
SC.forEach((s, i) => {
  s.i = i; s.start = acc; acc += s.dur;
  s.el = document.createElement('section'); s.el.className = 'scene'; s.el.innerHTML = s.html(); main.append(s.el);
  s.build(s);
  s.logs.sort((a, b) => a.at - b.at);
  s.rail = document.createElement('div'); s.rail.className = 'rail-l';
  s.logs.forEach(l => {
    const sec = s.base[0] * 3600 + s.base[1] * 60 + s.base[2] + Math.round(l.at * s.k);
    const e = document.createElement('div'); e.className = 'le ' + l.kind;
    e.innerHTML = `<time>${pad(Math.floor(sec / 3600))}:${pad(Math.floor(sec / 60) % 60)}:${pad(sec % 60)}</time><div class="b">${l.kind === 'tool' ? `<span class="fnn">${l.html}</span><span class="r">→ ${l.res}</span>` : l.html}</div>`;
    s.rail.append(e); l.el = e;
    s.fade(e, l.at, { y: 8, dur: .35 });
    if (l.kind === 'tool') { s.type($('.fnn', e), l.at + .05, 110); s.fade($('.r', e), l.at + .55, { flat: true, dur: .3 }); }
  });
  railV.append(s.rail);
  segs.insertAdjacentHTML('beforeend', '<i><b></b></i>');
});
const TOTAL = acc;
const segB = $$('#segs b');
const end = $('#end'), cursor = $('#cursor'), ripple = $('#ripple');
const navs = $$('.nav'), ags = $$('.ag');
const clock = $('#clock'), railWho = $('#railWho'), live = $('#live'), capN = $('#capN'), capT = $('#capT'), capC = $('#capC');

function measure() { // rail scroll offsets; layout is stable because typed text reserves its space
  const vh = railV.clientHeight;
  SC.forEach(s => { let prev = 0; s.logs.forEach(l => { const need = Math.max(0, l.el.offsetTop + l.el.offsetHeight + 16 - vh); l.d = need - prev; prev = need; }); });
}

/* ---------------- render ---------------- */
let scale = 1, T = 0, playing = false, lastScene = -1, lastCap = '';
function pos(k) {
  if (!k.el) return [k.x + 216, k.y + 60];
  const r = k.el.getBoundingClientRect(), s = stage.getBoundingClientRect();
  return [(r.left - s.left + r.width * .5) / scale, (r.top - s.top + r.height * .6) / scale];
}
function render() {
  T = clamp(T, 0, TOTAL);
  let si = SC.findIndex(s => T < s.start + s.dur); if (si < 0) si = SC.length - 1;
  const s = SC[si], t = T - s.start, lastS = si === SC.length - 1;
  SC.forEach((o, i) => {
    const v = i === si ? Math.min(eo(pr(t, 0, .5)), lastS ? 1 : 1 - eo(pr(t, o.dur - .35, .35))) : 0;
    o.el.style.opacity = v.toFixed(3); o.rail.style.opacity = v.toFixed(3);
  });
  for (const f of s.tr) f(t);
  let sc = 0; for (const l of s.logs) sc += l.d * eo(pr(t, l.at, .4));
  s.rail.style.transform = `translateY(${(-sc).toFixed(1)}px)`;
  if (si !== lastScene) {
    lastScene = si;
    navs.forEach(n => n.classList.toggle('on', n.dataset.nav === s.nav));
    railWho.textContent = s.agent + ' agent'; capN.textContent = `${si + 1} / ${SC.length}`; capT.textContent = s.title;
    clock.textContent = s.clock; $('#mTitle').textContent = `${si + 1}. ${s.title}`; $('#mSum').textContent = s.sum;
    $$('#chapters button').forEach((b, i) => b.setAttribute('aria-current', i === si));
  }
  const waiting = s.waits.some(w => t >= w[0] && t < w[1]);
  ags.forEach(a => { const on = a.dataset.ag === s.agent; a.classList.toggle('work', on && !waiting); a.classList.toggle('wait', on && waiting); a.lastElementChild.textContent = on ? (waiting ? 'approval' : 'working') : 'idle'; });
  let cap = s.caps[0][1]; for (const c of s.caps) if (t >= c[0]) cap = c[1];
  if (cap !== lastCap) { lastCap = cap; capC.textContent = cap; $('#mCap').textContent = cap; }
  capC.style.opacity = Math.min(...s.caps.map(c => t < c[0] ? 1 : .25 + .75 * eo(pr(t, c[0], .5)))).toFixed(2);
  SC.forEach((o, i) => { segB[i].style.width = (clamp((T - o.start) / o.dur) * 100).toFixed(1) + '%'; });
  live.style.opacity = (.4 + .6 * Math.abs(Math.sin(T * 2.6))).toFixed(2);
  // cursor
  const K = s.cur; let cv = 0;
  if (K.length && t >= K[0].t - .3 && t <= K[K.length - 1].t + .4) {
    cv = Math.min(eo(pr(t, K[0].t - .3, .3)), 1 - eo(pr(t, K[K.length - 1].t, .4)));
    let a = K[0], b = K[0]; for (let i = 0; i < K.length - 1; i++) if (t >= K[i].t) { a = K[i]; b = K[i + 1]; }
    const pa = pos(a), pb = pos(b), p = eio(pr(t, a.t, Math.max(.01, b.t - a.t)));
    const cx = lerp(pa[0], pb[0], p), cy = lerp(pa[1], pb[1], p) - Math.sin(p * Math.PI) * 26;
    cursor.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px)`;
    ripple.style.left = pb[0].toFixed(1) + 'px'; ripple.style.top = pb[1].toFixed(1) + 'px';
  }
  cursor.style.opacity = cv.toFixed(2);
  let rp = 0, ro = 0; for (const c of s.clicks) if (t >= c && t < c + .6) { rp = pr(t, c, .6); ro = 1 - rp; }
  ripple.style.opacity = ro.toFixed(2); ripple.style.transform = `scale(${(.3 + rp * .9).toFixed(2)})`;
  // end card
  const ev = s.endAt != null ? eo(pr(t, s.endAt, .9)) : 0;
  end.style.opacity = ev.toFixed(3);
  $$('#end .mono,#end h1,#end p,#end .url,#end .fine').forEach((e, i) => { const p = s.endAt != null ? eo(pr(t, s.endAt + .35 + i * .22, .8)) : 0; e.style.opacity = p.toFixed(3); e.style.transform = `translateY(${(18 * (1 - p)).toFixed(1)}px)`; });
  // controls
  if (!scrubbing) scrub.value = Math.round(T / TOTAL * 1000);
  timeEl.textContent = `${Math.floor(T / 60)}:${pad(Math.floor(T % 60))} / ${Math.floor(TOTAL / 60)}:${pad(Math.floor(TOTAL % 60))}`;
}

/* ---------------- layout / controls ---------------- */
const vp = $('#viewport'), scrub = $('#scrub'), timeEl = $('#time'), bPlay = $('#bPlay');
let scrubbing = false;
function fit() {
  const mobile = innerWidth <= 900 && !REC;
  if (mobile) vp.style.height = Math.round(Math.min(innerWidth * 1080 / 1920, Math.max(160, innerHeight - $('#controls').offsetHeight))) + 'px'; else vp.style.height = '';
  const w = vp.clientWidth, h = vp.clientHeight;
  scale = Math.min(w / 1920, h / 1080);
  stage.style.transform = `translate(${((w - 1920 * scale) / 2).toFixed(1)}px,${((h - 1080 * scale) / 2).toFixed(1)}px) scale(${scale})`;
}
const chap = $('#chapters');
SC.forEach((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span>${i + 1}</span><span class="ct">. ${s.title}</span>`; b.setAttribute('aria-label', `Chapter ${i + 1}: ${s.title}`); b.addEventListener('click', () => { T = s.start + .01; render(); }); chap.append(b); });
$('#staticList').innerHTML = SC.map(s => `<li><b>${s.title}</b>${s.sum}</li>`).join('');

let prevNow = 0;
function tick(now) {
  if (playing) { T += Math.min(.1, (now - prevNow) / 1000); if (T >= TOTAL) { T = TOTAL; setPlay(false); } render(); }
  prevNow = now; requestAnimationFrame(tick);
}
function setPlay(p) { playing = p; bPlay.textContent = p ? 'Pause' : (T >= TOTAL ? 'Play again' : 'Play'); bPlay.setAttribute('aria-label', bPlay.textContent); }
bPlay.addEventListener('click', () => { if (T >= TOTAL) T = 0; setPlay(!playing); });
$('#bReplay').addEventListener('click', () => { T = 0; setPlay(true); });
scrub.addEventListener('input', () => { scrubbing = true; T = scrub.value / 1000 * TOTAL; render(); });
scrub.addEventListener('change', () => { scrubbing = false; });
document.addEventListener('keydown', e => {
  if (e.target.closest('button,input,a')) return;
  if (e.code === 'Space') { e.preventDefault(); bPlay.click(); }
  else if (e.code === 'ArrowRight') { T += 5; render(); } else if (e.code === 'ArrowLeft') { T -= 5; render(); }
});
addEventListener('resize', () => { fit(); measure(); render(); });

function start(auto) {
  document.body.classList.remove('static-on'); $('#static').hidden = true;
  fit(); measure(); render(); setPlay(auto);
}
if (REC) document.body.classList.add('rec');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches && !REC && params.get('autoplay') !== '1';
const ready = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
ready.then(() => {
  if (reduce) { document.body.classList.add('static-on'); $('#static').hidden = false; $('#bAnyway').addEventListener('click', () => start(true)); fit(); measure(); render(); setPlay(false); }
  else start(!STEP);
  requestAnimationFrame(tick);
  window.__demo = { total: TOTAL, scenes: SC.map(s => ({ id: s.id, title: s.title, start: s.start, dur: s.dur })), seek(v) { setPlay(false); T = v; render(); }, play() { setPlay(true); } };
});
})();
