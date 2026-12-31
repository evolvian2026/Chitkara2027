// Slide engine for the weekly decks (pptxgenjs), shared by Tier 3 and Tier 1 (src/tier1/slides).
// Every text box is measured with Calibri metrics (calibri-widths.json, taken from Carlito, which has the same widths)
// and given the largest font size that fits. If text cannot fit at the minimum readable size, the build fails with
// a message naming the slide, so a deck never ships with cut-off or overflowing text. Each slide's blocks are also
// checked for overlaps and for staying inside the safe area.
const pptxgen = require('pptxgenjs');
const path = require('path');
const React = require('react');
const RDS = require('react-dom/server');
const sharp = require('sharp');
const ART = require('./illustrations');
const WID = require('./calibri-widths.json');

// ---------- geometry ----------
const SW = 13.333, SH = 7.5, M = 0.6, CW = SW - 2 * M;
const TITLE_Y = 0.42, TITLE_H = 0.78, CT = 1.45, CB = 6.72;
const LH = 1.22; // Calibri line height in em
const FONT = 'Calibri', MONO = 'Consolas';

// ---------- text measurement ----------
function charW(ch, bold, mono) {
  if (mono) return 602;
  const t = bold ? WID.bold : WID.regular;
  return t[ch] !== undefined ? t[ch] : 560;
}
// Inline markup: **bold**, `code`. Returns runs [{t, b, c}].
function parseRuns(s) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push({ t: s.slice(last, m.index) });
    if (m[0][0] === '*') out.push({ t: m[0].slice(2, -2), b: true }); else out.push({ t: m[0].slice(1, -1), c: true });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ t: s.slice(last) });
  return out;
}
// Number of lines a paragraph needs at `pt` in width `wIn` (inches).
function lineCount(s, pt, wIn, bold = false, mono = false) {
  const runs = parseRuns(String(s));
  const chars = [];
  for (const r of runs) for (const ch of r.t) chars.push([ch, bold || r.b, mono || r.c]);
  const k = pt / 72 / 1000;
  const words = []; let cur = 0, curHasChars = false, spaceW = 0;
  for (const [ch, b, mo] of chars) {
    if (ch === ' ') { if (curHasChars) { words.push(cur); cur = 0; curHasChars = false; } spaceW = charW(' ', b, mo) * k; continue; }
    cur += charW(ch, b, mo) * k; curHasChars = true;
  }
  if (curHasChars) words.push(cur);
  if (!words.length) return 1;
  let lines = 1, lw = 0;
  const sp = spaceW || charW(' ', bold, mono) * k;
  for (const w of words) {
    if (w > wIn) return 99; // a single word wider than the box: never acceptable
    if (lw === 0) lw = w; else if (lw + sp + w <= wIn) lw += sp + w; else { lines++; lw = w; }
  }
  return lines;
}
const textW = (s, pt, bold = false, mono = false) => [...String(s).replace(/\*\*|`/g, '')].reduce((a, ch) => a + charW(ch, bold, mono), 0) * pt / 72 / 1000;

// paras: [{t, b, bullet, mono}], returns height in inches at size pt.
function blockHeight(paras, pt, wIn, { gap = 0.35, indent = 0.28 } = {}) {
  let h = 0;
  paras.forEach((p, i) => {
    const w = wIn - (p.bullet ? indent : 0);
    h += lineCount(p.t, pt, w, p.b, p.mono) * pt * LH / 72;
    if (i < paras.length - 1) h += pt * gap / 72;
  });
  return h;
}
// Largest size from max down to min (step 0.5) where the block fits. Throws if it never fits.
function fitSize(paras, wIn, hIn, max, min, where, opts) {
  const usableW = (wIn - 0.11) * 0.96; // 4 pt side margins plus 4% slack for renderer differences
  for (let pt = max; pt >= min; pt -= 0.5) if (blockHeight(paras, pt, usableW, opts) <= hIn - 0.1) return pt;
  throw new Error(`Text does not fit at ${min}pt (${where}): "${paras.map(p => p.t).join(' | ').slice(0, 140)}"`);
}

// ---------- icons ----------
const iconLibs = { lu: () => require('react-icons/lu'), fa6: () => require('react-icons/fa6') };
const iconCache = new Map();
async function iconPng(name, color = 'FFFFFF') {
  const key = name + color;
  if (iconCache.has(key)) return iconCache.get(key);
  const [lib, comp] = name.includes(':') ? name.split(':') : ['lu', name];
  const C = iconLibs[lib]()[comp];
  if (!C) throw new Error('Unknown icon ' + name);
  const svg = RDS.renderToStaticMarkup(React.createElement(C, { size: 256, color: '#' + color }));
  const data = 'image/png;base64,' + (await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer()).toString('base64');
  iconCache.set(key, data);
  return data;
}

// ---------- syntax colouring for code blocks ----------
const KW = {
  java: 'abstract boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long new null package private protected public return short static super switch this throw throws try void while var true false',
  cpp: 'auto bool break case class const continue delete do double else enum false for if int long namespace new nullptr private public return sizeof static struct switch template this true typedef typename unsigned using vector void while queue stack map pair string',
  js: 'async await break case catch class const continue default do else export extends false finally for from function if import in let new null return switch this throw true try typeof undefined var while of',
  py: 'and as assert break class continue def del elif else except False finally for from if import in is lambda None not or pass raise return True try while with yield',
  bash: 'sudo if then fi for do done echo cd ls mkdir cp mv rm cat less head tail find grep tar chmod chown useradd usermod userdel groupadd passwd export',
  yaml: '', text: '', http: '', docker: 'FROM WORKDIR COPY RUN EXPOSE CMD ENV ARG ENTRYPOINT',
};
const SYN = { kw: 'C4B5FD', str: '86EFAC', com: '94A3B8', num: 'FDBA74', def: 'E2E8F0', fn: '7DD3FC' };
function highlight(line, lang) {
  const kws = new Set((KW[lang] || '').split(' ').filter(Boolean));
  const comment = { py: '#', bash: '#', yaml: '#', docker: '#' }[lang] || '//';
  const out = [];
  let i = 0;
  const push = (t, c) => { if (t) out.push({ t, c }); };
  const ci = line.indexOf(comment);
  const code = ci >= 0 && !/["'`]/.test(line.slice(0, ci).replace(/[^"'`]/g, '').length % 2 ? '"' : '') ? line.slice(0, ci) : line;
  const rest = code.length < line.length ? line.slice(code.length) : '';
  const re = /("[^"]*"|'[^']*'|`[^`]*`|\b\d+(?:\.\d+)?\b|[A-Za-z_$][\w$]*|\s+|.)/g;
  let m;
  while ((m = re.exec(code))) {
    const t = m[0];
    if (/^["'`]/.test(t)) push(t, SYN.str);
    else if (/^\d/.test(t)) push(t, SYN.num);
    else if (kws.has(t)) push(t, SYN.kw);
    else if (/^[A-Za-z_$]/.test(t) && code[m.index + t.length] === '(') push(t, SYN.fn);
    else push(t, SYN.def);
    i += t.length;
  }
  if (rest) push(rest, SYN.com);
  return out.length ? out : [{ t: ' ', c: SYN.def }];
}

// ---------- the deck ----------
class Deck {
  constructor(meta) {
    this.meta = meta; // {course:{id,name,short,accent,programs}, week, weekTitle, dates, sessions:[{n,t,ref,cov,prac}], hub}
    // Wording that differs between tiers; the defaults are the Tier 3 decks'. Tier 1 passes tier 1 and unit 'Lecture'.
    this.tier = meta.tier || 3;
    this.unit = meta.unit || 'Session';
    this.abbr = meta.abbr || 'S';
    this.hoursEach = meta.hoursEach || 2; // class hours per session (Tier 3 and most Tier 1 decks: 2)
    const acc = meta.course.accent;
    this.THEME = {
      name: `Tier ${this.tier} ${meta.course.short}`, headFontFace: FONT, bodyFontFace: FONT,
      colors: { dk1: '1E293B', lt1: 'FFFFFF', dk2: '0F172A', lt2: 'F1F5F9', accent1: acc, accent2: '0EA5E9', accent3: '10B981', accent4: 'EF4444', accent5: 'F59E0B', accent6: '64748B', hlink: acc, folHlink: '7C3AED' },
    };
    this.HEX = { text: '1E293B', muted: '64748B', light: 'CBD5E1', dark: '0F172A', tint: 'F1F5F9', acc, good: '10B981', bad: 'EF4444', warn: 'F59E0B', sky: '0EA5E9', border: 'E2E8F0', accSoft: ART.mix('#' + acc, '#FFFFFF', 0.88).slice(1), accMid: ART.mix('#' + acc, '#FFFFFF', 0.55).slice(1) };
    const p = (this.pres = new pptxgen());
    p.layout = 'LAYOUT_WIDE';
    p.author = 'Hitbullseye';
    p.company = 'Hitbullseye';
    p.title = `${meta.course.name}: Week ${meta.week} (Tier ${this.tier})`;
    p.subject = `Week ${meta.week}: ${meta.weekTitle}`;
    p.theme = { headFontFace: FONT, bodyFontFace: FONT };
    this.C = p.SchemeColor;
    this.slideNo = 0;
    this.quiz = [];
    this.conceptFlip = false;
    this.defineLayouts();
  }

  defineLayouts() {
    const p = this.pres, C = this.C, H = this.HEX;
    const footer = `${this.meta.course.short} · Week ${this.meta.week} · Tier ${this.tier} · Hitbullseye × Chitkara University`.replace(/&/g, 'and');
    const titlePh = (color) => ({ placeholder: { options: { name: 'title', type: 'title', x: M, y: TITLE_Y, w: CW, h: TITLE_H, fontFace: FONT, fontSize: 34, bold: true, color, valign: 'middle', align: 'left', margin: 0 }, text: '' } });
    const foot = (color) => [
      { text: { text: footer, options: { x: M, y: 7.02, w: 9, h: 0.3, fontFace: FONT, fontSize: 10, color, margin: 0 } } },
    ];
    p.defineSlideMaster({ title: 'T3_CONTENT', background: { color: 'FFFFFF' }, objects: [titlePh(C.text1), ...foot(H.muted)], slideNumber: { x: SW - M - 0.6, y: 7.02, w: 0.6, h: 0.3, fontFace: FONT, fontSize: 10, color: H.muted, align: 'right' } });
    p.defineSlideMaster({ title: 'T3_TINT', background: { color: H.tint }, objects: [titlePh(C.text1), ...foot(H.muted)], slideNumber: { x: SW - M - 0.6, y: 7.02, w: 0.6, h: 0.3, fontFace: FONT, fontSize: 10, color: H.muted, align: 'right' } });
    p.defineSlideMaster({ title: 'T3_DARK', background: { color: H.dark }, objects: [...foot('94A3B8')], slideNumber: { x: SW - M - 0.6, y: 7.02, w: 0.6, h: 0.3, fontFace: FONT, fontSize: 10, color: '94A3B8', align: 'right' } });
  }

  // ----- low-level helpers -----
  newSlide(master, section, title) {
    if (section && section !== this.curSection) { this.pres.addSection({ title: section }); this.curSection = section; }
    const s = this.pres.addSlide({ masterName: master, sectionTitle: this.curSection });
    this.slideNo++;
    s._blocks = [];
    s._label = `slide ${this.slideNo}${title ? ` "${title}"` : ''}`;
    if (title !== undefined && master !== 'T3_DARK') {
      if (textW(title, 34, true) > CW * 0.96) throw new Error(`Title too long for one line (${s._label})`);
      s.addText(title, { placeholder: 'title' });
      this.block(s, 'title', M, TITLE_Y, CW, TITLE_H);
    }
    this.cur = s;
    return s;
  }
  block(s, name, x, y, w, h) { s._blocks.push({ name, x, y, w, h }); }
  checkSlide(s) {
    for (const b of s._blocks) {
      if (b.x < 0.38 || b.y < 0.3 || b.x + b.w > SW - 0.38 + 1e-6 || b.y + b.h > 6.95 + 1e-6) throw new Error(`${b.name} leaves the safe area on ${s._label} (${b.x.toFixed(2)},${b.y.toFixed(2)},${b.w.toFixed(2)},${b.h.toFixed(2)})`);
    }
    for (let i = 0; i < s._blocks.length; i++) for (let j = i + 1; j < s._blocks.length; j++) {
      const a = s._blocks[i], b = s._blocks[j];
      if (a.x < b.x + b.w - 0.01 && b.x < a.x + a.w - 0.01 && a.y < b.y + b.h - 0.01 && b.y < a.y + a.h - 0.01) throw new Error(`${a.name} overlaps ${b.name} on ${s._label}`);
    }
  }
  shadow() { return { type: 'outer', color: '0F172A', opacity: 0.1, blur: 10, offset: 3, angle: 90 }; }

  // Text box with measured font size. paras: string | [string | {t,b,bullet,color,mono}]
  text(s, paras, x, y, w, h, o = {}) {
    const list = (Array.isArray(paras) ? paras : [paras]).map(p => (typeof p === 'string' ? { t: p } : p)).map(p => ({ ...p, bullet: p.bullet !== undefined ? p.bullet : o.bullet, b: p.b !== undefined ? p.b : o.bold }));
    const pt = o.size || fitSize(list, w, h, o.max || 18, o.min || 14, `${o.where || 'text'} on ${s._label}`, { gap: o.gap !== undefined ? o.gap : 0.35 });
    if (o.size && blockHeight(list, pt, (w - 0.11) * 0.96, { gap: o.gap !== undefined ? o.gap : 0.35 }) > h - 0.05) throw new Error(`Fixed-size text does not fit (${o.where || 'text'} on ${s._label}): ${list.map(p => p.t).join(' | ').slice(0, 100)}`);
    const runs = [];
    list.forEach((p, i) => {
      const rr = parseRuns(String(p.t));
      rr.forEach((r, k) => {
        const opt = { fontFace: r.c || p.mono ? MONO : FONT, fontSize: r.c && !p.mono ? Math.round(pt * 0.9 * 2) / 2 : undefined, bold: !!(p.b || r.b), color: r.c && !o.codeColor ? (o.codeTone || this.C.accent1) : (p.color || o.color || this.C.text1) };
        if (k === 0) {
          if (p.bullet) opt.bullet = p.num ? { type: 'number', indent: 20 } : { indent: 20, characterCode: '25CF' };
          opt.paraSpaceAfter = i < list.length - 1 ? Math.round(pt * (o.gap !== undefined ? o.gap : 0.35)) : 0;
          if (o.align) opt.align = o.align;
        }
        if (k === rr.length - 1 && i < list.length - 1) opt.breakLine = true;
        runs.push({ text: r.t, options: opt });
      });
    });
    s.addText(runs, { x, y, w, h, isTextBox: true, fontSize: pt, valign: o.valign || 'top', margin: [4, 4, 2, 2], fontFace: FONT, objectName: o.name || 'text', lineSpacingMultiple: 1.0 });
    if (o.register !== false) this.block(s, o.where || 'text', x, y, w, h);
    return pt;
  }
  rect(s, x, y, w, h, o = {}) {
    s.addShape(o.round === false ? this.pres.shapes.RECTANGLE : this.pres.shapes.ROUNDED_RECTANGLE, {
      x, y, w, h, rectRadius: o.r !== undefined ? o.r : 0.12, fill: o.fill === null ? { type: 'none' } : { color: o.fill || this.C.background2, transparency: o.tr || 0 },
      line: o.line ? { color: o.line, width: o.lw || 1, dashType: o.dash ? 'dash' : 'solid' } : { type: 'none' },
      shadow: o.shadow ? this.shadow() : undefined, objectName: o.name || 'shape',
    });
  }
  async iconCircle(s, icon, x, y, d, fill, color = 'FFFFFF') {
    s.addShape(this.pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill || this.C.accent1 }, line: { type: 'none' }, objectName: 'icon circle' });
    const pad = d * 0.25;
    s.addImage({ data: await iconPng(icon, color), x: x + pad, y: y + pad, w: d - 2 * pad, h: d - 2 * pad, altText: icon.replace(/^.*:|^Lu|^Fa/g, '') + ' icon', objectName: 'icon' });
  }
  arrow(s, x1, y1, x2, y2, o = {}) {
    s.addShape(this.pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.max(Math.abs(x2 - x1), 0.001), h: Math.max(Math.abs(y2 - y1), 0.001), flipH: x2 < x1, flipV: y2 < y1,
      line: { color: o.color || this.HEX.muted, width: o.w || 1.75, dashType: o.dash ? 'dash' : 'solid', endArrowType: o.noHead ? undefined : 'triangle', beginArrowType: o.both ? 'triangle' : undefined }, objectName: 'connector' });
  }
  notes(s, t) { if (t) s.addNotes(t); }
  label(s, t, x, y, w, h, o = {}) { // small fixed-style label (diagram text); fitted between o.max and o.min (default 14..10)
    return this.text(s, [{ t, b: o.bold, color: o.color }], x, y, w, h, { max: o.max || 14, min: o.min || 10, align: o.align || 'center', valign: o.valign || 'middle', register: false, where: o.where || 'diagram label', gap: 0.15 });
  }
  tone(t) { return { good: this.C.accent3, bad: this.C.accent4, warn: this.C.accent5, sky: this.C.accent2, muted: this.C.accent6 }[t] || this.C.accent1; }
  toneHex(t) { return { good: this.HEX.good, bad: this.HEX.bad, warn: this.HEX.warn, sky: this.HEX.sky, muted: this.HEX.muted }[t] || this.HEX.acc; }

  // ===================== slide types =====================
  async titleSlide() {
    const m = this.meta, s = this.newSlide('T3_DARK', 'Introduction');
    s.addImage({ data: await ART.hero(m.course.hero || m.course.id, m.course.accent), x: 6.9, y: 0, w: SW - 6.9, h: SH, altText: `Illustration for ${m.course.name}`, objectName: 'cover art' });
    this.text(s, [{ t: `${m.course.short.toUpperCase()}  ·  TIER ${this.tier}  ·  WEEK ${m.week}`, b: true, color: this.C.accent1 }], M, 1.2, 6.0, 0.45, { size: 14, where: 'kicker' });
    this.text(s, [{ t: `Week ${m.week}: ${m.weekTitle}`, b: true, color: 'FFFFFF' }], M, 1.75, 6.0, 2.0, { max: 44, min: 32, where: 'cover title', gap: 0.1 });
    this.text(s, [{ t: m.course.name, color: 'CBD5E1' }], M, 3.85, 6.0, 0.9, { max: 22, min: 16, where: 'cover subtitle' });
    const facts = [[`${m.sessions.length}`, this.unit.toLowerCase() + (m.sessions.length === 1 ? '' : 's')], [`${m.sessions.length * this.hoursEach} h`, 'of class time'], [m.dates, '2027']];
    facts.forEach(([v, l], i) => {
      const x = M + i * 2.02;
      this.rect(s, x, 5.0, 1.86, 1.1, { fill: '1E293B', r: 0.14, name: 'fact card' });
      this.text(s, [{ t: v, b: true, color: 'FFFFFF' }], x + 0.12, 5.08, 1.62, 0.55, { max: 22, min: 14, where: 'fact value', register: false });
      this.text(s, [{ t: l, color: '94A3B8' }], x + 0.12, 5.6, 1.62, 0.4, { size: 12, where: 'fact label', register: false });
    });
    this.block(s, 'facts', M, 5.0, 5.9, 1.1);
    this.text(s, [{ t: `Hitbullseye × Chitkara University · ${m.course.programs}`, color: '94A3B8' }], M, 6.35, 6.0, 0.4, { size: 12, where: 'cover footer' });
    this.notes(s, `Week ${m.week} of ${m.course.name}. ${this.unit}s this week: ${m.sessions.map(x => `${this.abbr}${x.n} ${x.t}`).join('; ')}. The slides follow the Tier ${this.tier} plan in the Training Hub.`);
    this.checkSlide(s);
  }

  async agenda() {
    const m = this.meta, s = this.newSlide('T3_CONTENT', 'Introduction', 'This week at a glance');
    const n = m.sessions.length, cols = n <= 4 ? n : Math.ceil(n / 2), rows = n <= 4 ? 1 : 2;
    // one row (up to 4 cards) keeps the original sizes; two rows (5 or more) use a compact card
    const two = rows === 2;
    const gap = two ? 0.25 : 0.3, w = (CW - gap * (cols - 1)) / cols, top = CT + 0.15, h = two ? (CB - 0.55 - top - gap) / 2 : 3.6;
    const bd = two ? 0.5 : 0.62, by = two ? 0.2 : 0.25, ty = two ? 0.85 : 1.05;
    for (let i = 0; i < n; i++) {
      const se = m.sessions[i], r = Math.floor(i / cols), c = i % cols, x = M + c * (w + gap), y = top + r * (h + gap);
      this.rect(s, x, y, w, h, { fill: this.C.background2, r: 0.16, name: 'session card' });
      s.addShape(this.pres.shapes.OVAL, { x: x + 0.25, y: y + by, w: bd, h: bd, fill: { color: this.C.accent1 }, line: { type: 'none' } });
      this.text(s, [{ t: `${this.abbr}${se.n}`, b: true, color: 'FFFFFF' }], x + 0.25, y + by, bd, bd, { size: two ? 13 : 15, align: 'center', valign: 'middle', register: false, where: 'session badge' });
      this.text(s, [{ t: `${this.unit} ${se.n} · ${this.hoursEach} hour${this.hoursEach === 1 ? '' : 's'}`, color: this.C.accent6 }], x + 0.25 + bd + 0.13, y + by + (bd - 0.5) / 2, w - bd - 0.55, 0.5, { size: 12, register: false, where: 'session label', valign: 'middle' });
      const tp = [{ t: se.t, b: true }], tw = w - 0.5;
      const tpt = fitSize(tp, tw, two ? 0.75 : 1.1, two ? 17 : 20, two ? 13 : 14, `session title on ${s._label}`, { gap: 0.1 });
      const tth = blockHeight(tp, tpt, (tw - 0.11) * 0.96) + (two ? 0.1 : 0.15);
      this.text(s, tp, x + 0.25, y + ty, tw, tth, { size: tpt, register: false, where: 'session title' });
      this.text(s, [{ t: `**${this.tier === 3 ? 'Lab' : 'Practice'}:** ${se.prac}`, color: this.C.text1 }], x + 0.25, y + ty + tth + 0.08, tw, h - ty - tth - 0.08 - (se.ref ? 0.6 : 0.15), { max: 13, min: two ? 10 : 10.5, register: false, where: 'session lab' });
      if (se.ref) this.text(s, [{ t: se.ref, color: this.C.accent6 }], x + 0.25, y + h - 0.5, w - 0.5, 0.38, { max: 12, min: 10, register: false, where: 'session ref' });
    }
    this.block(s, 'session grid', M, top, CW, rows * h + (rows - 1) * gap);
    this.text(s, [{ t: `${m.agendaNote !== undefined ? m.agendaNote : 'Handout refs: “T” is a theory lecture in the university handout; “Lab” is the handout’s lab.'} ${m.check ? `Week ${m.week} checkpoint: ${m.check}.` : ''}`.trim(), color: this.C.accent6 }], M, CB - 0.5, CW, 0.5, { max: 13, min: 11, where: 'agenda note' });
    this.checkSlide(s);
  }

  async outcomes(items) {
    const s = this.newSlide('T3_CONTENT', 'Introduction', 'By the end of this week you can');
    s.addImage({ data: await ART.spot('target', this.HEX.acc), x: M, y: CT + 0.35, w: 3.6, h: 2.88, altText: 'Target illustration', objectName: 'illustration' });
    this.block(s, 'illustration', M, CT + 0.35, 3.6, 2.88);
    const x0 = 4.6, w = SW - M - x0, n = items.length, rowH = (CB - CT) / n;
    for (let i = 0; i < n; i++) {
      const y = CT + i * rowH;
      await this.iconCircle(s, items[i].icon || 'LuCheck', x0, y + (rowH - 0.56) / 2, 0.56);
      this.text(s, [{ t: items[i].t }], x0 + 0.8, y + 0.04, w - 0.8, rowH - 0.08, { max: 18, min: 14, valign: 'middle', register: false, where: 'outcome' });
    }
    this.block(s, 'outcomes', x0, CT, w, CB - CT);
    this.checkSlide(s);
  }

  async roadmap(plan) {
    const m = this.meta, s = this.newSlide('T3_CONTENT', 'Introduction', 'Where this week fits');
    const y = CT + 0.35, step = CW / 16;
    this.arrow(s, M + step / 2, y + 0.24, M + CW - step / 2, y + 0.24, { noHead: true, color: this.HEX.border, w: 3 });
    for (let w = 1; w <= 16; w++) {
      const x = M + (w - 1) * step + step / 2 - 0.24, cur = w === m.week, past = w < m.week;
      s.addShape(this.pres.shapes.OVAL, { x, y, w: 0.48, h: 0.48, fill: { color: cur ? this.C.accent1 : past ? this.C.accent6 : 'FFFFFF' }, line: { color: cur ? this.C.accent1 : 'CBD5E1', width: 1.5 } });
      this.text(s, [{ t: String(w), b: true, color: cur || past ? 'FFFFFF' : this.C.accent6 }], x, y, 0.48, 0.48, { size: 12, align: 'center', valign: 'middle', register: false, where: 'week dot' });
    }
    this.text(s, [{ t: 'Week', color: this.C.accent6 }], M, y + 0.55, 1.5, 0.35, { size: 11, register: false });
    this.block(s, 'week strip', M, y, CW, 0.9);
    const cards = plan; // [{icon, k, t, s}]
    const gap = 0.3, cw = (CW - gap * (cards.length - 1)) / cards.length, cy = y + 1.25, ch = CB - cy;
    for (let i = 0; i < cards.length; i++) {
      const x = M + i * (cw + gap), c = cards[i], hot = i === 0;
      this.rect(s, x, cy, cw, ch, { fill: hot ? this.C.accent1 : this.C.background2, r: 0.16 });
      await this.iconCircle(s, c.icon, x + 0.28, cy + 0.3, 0.6, hot ? 'FFFFFF' : this.C.accent1, hot ? this.HEX.acc : 'FFFFFF');
      this.text(s, [{ t: c.k.toUpperCase(), b: true, color: hot ? 'FFFFFF' : this.C.accent1 }], x + 0.28, cy + 1.05, cw - 0.56, 0.4, { size: 12, register: false });
      this.text(s, [{ t: c.t, b: true, color: hot ? 'FFFFFF' : this.C.text1 }], x + 0.28, cy + 1.45, cw - 0.56, 1.0, { max: 20, min: 15, register: false, where: 'roadmap head', gap: 0.1 });
      this.text(s, [{ t: c.s, color: hot ? 'FFFFFF' : this.C.text1 }], x + 0.28, cy + 2.5, cw - 0.56, ch - 2.7, { max: 15, min: 12, register: false, where: 'roadmap text' });
    }
    this.block(s, 'roadmap cards', M, cy, CW, ch);
    this.checkSlide(s);
  }

  async divider(se, o = {}) {
    const s = this.newSlide('T3_DARK', `${this.unit} ${se.n}: ${se.t}`.slice(0, 60));
    this.text(s, [{ t: `${this.unit.toUpperCase()} ${String(se.n).padStart(2, '0')}${se.ref ? `  ·  ${se.ref}` : ''}`, b: true, color: this.C.accent1 }], M, 1.3, 7.6, 0.45, { size: 14, where: 'divider kicker' });
    this.text(s, [{ t: se.t.replace(/ (Lab|Labs) (\d)/g, ' $1\u00A0$2'), b: true, color: 'FFFFFF' }], M, 1.85, 7.6, 1.75, { max: 44, min: 30, where: 'divider title', gap: 0.1 });
    const topics = o.topics || se.cov.replace(/\.$/, '').split(/;\s*/).slice(0, 5);
    this.text(s, [{ t: `IN THIS ${this.unit.toUpperCase()}`, b: true, color: '94A3B8' }], M, 3.85, 7.6, 0.4, { size: 12, where: 'divider label' });
    this.text(s, topics.map(t => ({ t: t.charAt(0).toUpperCase() + t.slice(1), color: 'E2E8F0', bullet: true })), M, 4.3, 7.6, 2.5, { max: 18, min: 13, where: 'divider topics', gap: 0.25 });
    const cx = 8.95, cy = 1.6, d = 3.4;
    s.addShape(this.pres.shapes.OVAL, { x: cx - 0.35, y: cy - 0.35, w: d + 0.7, h: d + 0.7, fill: { color: this.C.accent1, transparency: 85 }, line: { type: 'none' } });
    s.addShape(this.pres.shapes.OVAL, { x: cx, y: cy, w: d, h: d, fill: { color: this.C.accent1 }, line: { type: 'none' } });
    s.addImage({ data: await iconPng(o.icon || 'LuBookOpen', 'FFFFFF'), x: cx + d * 0.27, y: cy + d * 0.27, w: d * 0.46, h: d * 0.46, altText: `${this.unit} icon`, objectName: 'icon' });
    this.block(s, 'divider art', cx - 0.35, cy - 0.35, d + 0.7, d + 0.7);
    this.notes(s, `${this.unit} ${se.n}${se.ref ? ` (${se.ref})` : ''}: ${se.cov} ${this.tier === 3 ? 'Lab practice' : 'Practice'}: ${se.prac}`);
    this.checkSlide(s);
  }

  // Two columns: text + visual. Alternates the visual side on successive concept slides.
  async concept(sp) {
    const s = this.newSlide('T3_CONTENT', undefined, sp.title);
    const flip = sp.flip !== undefined ? sp.flip : (this.conceptFlip = !this.conceptFlip) === false;
    const tw = sp.textW || 5.7, gap = 0.45, vw = CW - tw - gap;
    const tx = flip ? M + vw + gap : M, vx = flip ? M : M + tw + gap;
    let y = CT;
    if (sp.lead) {
      const lp = [{ t: sp.lead, b: true, color: this.C.accent1 }];
      const pt = fitSize(lp, tw, 1.6, 20, 16, `lead on ${s._label}`);
      const lh = blockHeight(lp, pt, (tw - 0.11) * 0.96) + 0.2;
      this.text(s, lp, tx, y, tw, lh, { size: pt, where: 'lead' });
      y += lh + 0.15;
    }
    if (sp.bullets && sp.bullets.length) this.text(s, sp.bullets.map(b => ({ t: b, bullet: true })), tx, y, tw, CB - y, { max: 18, min: 14, where: 'bullets', gap: 0.5 });
    await this.visual(s, sp.visual, vx, CT, vw, CB - CT);
    this.block(s, 'visual', vx, CT, vw, CB - CT);
    this.notes(s, sp.notes);
    this.checkSlide(s);
  }

  async cards(sp) {
    const s = this.newSlide(sp.tint ? 'T3_TINT' : 'T3_CONTENT', undefined, sp.title);
    let y = CT;
    if (sp.lead) { this.text(s, [{ t: sp.lead }], M, y, CW, 0.75, { max: 18, min: 14, where: 'lead', color: this.C.accent6 }); y += 0.9; }
    const n = sp.cards.length, cols = n <= 4 ? n : Math.ceil(n / 2), rows = n <= 4 ? 1 : 2, gap = 0.3;
    const w = (CW - gap * (cols - 1)) / cols, availH = (CB - y - gap * (rows - 1)) / rows, iw = w - 0.5, U = t => (t - 0.11) * 0.96;
    const compact = rows === 2, icon = compact ? 0.5 : 0.62, top = 0.28 + icon + 0.25;
    const heads = sp.cards.map(c => [{ t: c.head, b: true }]);
    const hpt = Math.min(...heads.map(h => fitSize(h, iw, 0.9, 19, 14, `card head on ${s._label}`, { gap: 0.1 })));
    const hh = Math.max(...heads.map(h => blockHeight(h, hpt, U(iw), { gap: 0.1 }))) + 0.12;
    const bodies = sp.cards.map(c => (Array.isArray(c.text) ? c.text : [c.text]).map(t => ({ t, bullet: Array.isArray(c.text) })));
    const bAvail = availH - top - hh - 0.08 - 0.25;
    const bpt = Math.min(...bodies.map(b => fitSize(b, iw, bAvail, compact ? 16 : 17, 13, `card text on ${s._label}`, { gap: 0.35 })));
    const bh = Math.max(...bodies.map(b => blockHeight(b, bpt, U(iw), { gap: 0.35 }))) + 0.12;
    const h = Math.min(availH, Math.max(availH * 0.62, top + hh + 0.08 + bh + 0.3));
    const y0 = y + Math.max(0, (CB - y - (rows * h + (rows - 1) * gap)) * 0.5);
    for (let i = 0; i < n; i++) {
      const c = sp.cards[i], r = Math.floor(i / cols), k = i % cols, x = M + k * (w + gap), yy = y0 + r * (h + gap);
      this.rect(s, x, yy, w, h, { fill: sp.tint ? 'FFFFFF' : this.C.background2, r: 0.16, shadow: !!sp.tint });
      await this.iconCircle(s, c.icon || 'LuSparkles', x + 0.28, yy + 0.28, icon, this.tone(c.tone));
      this.text(s, heads[i], x + 0.25, yy + top, iw, hh, { size: hpt, register: false, where: 'card head', gap: 0.1 });
      this.text(s, bodies[i], x + 0.25, yy + top + hh + 0.08, iw, bh, { size: bpt, register: false, where: 'card text', gap: 0.35 });
    }
    this.block(s, 'cards', M, y, CW, CB - y);
    this.notes(s, sp.notes);
    this.checkSlide(s);
  }

  async code(sp) {
    const s = this.newSlide('T3_CONTENT', undefined, sp.title);
    const cw = sp.codeW || 7.6, gap = 0.4, rx = M + cw + gap, rw = CW - cw - gap;
    const outH = sp.output ? Math.min(1.9, 0.55 + sp.output.length * 0.3) : 0;
    const ch = CB - CT - (outH ? outH + 0.25 : 0);
    await this.visual(s, { kind: 'code', lang: sp.lang, code: sp.code, file: sp.file }, M, CT, cw, ch);
    if (sp.output) await this.visual(s, { kind: 'terminal', lines: sp.output, title: 'Output' }, M, CT + ch + 0.25, cw, outH);
    this.block(s, 'code', M, CT, cw, CB - CT);
    this.text(s, [{ t: sp.pointsTitle || 'What to notice', b: true, color: this.C.accent1 }], rx, CT, rw, 0.45, { size: 16, where: 'points title' });
    const pts = sp.points.map((t, i) => ({ t, bullet: true, num: true }));
    this.text(s, pts, rx, CT + 0.55, rw, CB - CT - 0.55, { max: 17, min: 14, where: 'code points', gap: 0.55 });
    this.notes(s, sp.notes);
    this.checkSlide(s);
  }

  async compare(sp) {
    const s = this.newSlide('T3_CONTENT', undefined, sp.title);
    let y = CT;
    if (sp.lead) { this.text(s, [{ t: sp.lead, color: this.C.accent6 }], M, y, CW, 0.7, { max: 18, min: 14, where: 'lead' }); y += 0.85; }
    const bottom = sp.verdict ? CB - 0.95 : CB;
    const n = sp.cols.length, gap = sp.vs && n === 2 ? 0.9 : 0.35, w = (CW - gap * (n - 1)) / n;
    for (let i = 0; i < n; i++) {
      const c = sp.cols[i], x = M + i * (w + gap);
      this.rect(s, x, y, w, bottom - y, { fill: this.C.background2, r: 0.16 });
      await this.iconCircle(s, c.icon || (c.tone === 'bad' ? 'LuX' : c.tone === 'good' ? 'LuCheck' : 'LuCircleDot'), x + 0.3, y + 0.3, 0.6, this.tone(c.tone));
      this.text(s, [{ t: c.head, b: true }], x + 1.05, y + 0.28, w - 1.3, 0.66, { max: 20, min: 14, valign: 'middle', register: false, where: 'compare head', gap: 0.1 });
      this.text(s, c.items.map(t => ({ t, bullet: true })), x + 0.3, y + 1.15, w - 0.55, bottom - y - 1.3, { max: 17, min: 13, register: false, where: 'compare items', gap: 0.45 });
    }
    if (sp.vs && n === 2) {
      const cx = M + w + gap / 2 - 0.32;
      s.addShape(this.pres.shapes.OVAL, { x: cx, y: (y + bottom) / 2 - 0.32, w: 0.64, h: 0.64, fill: { color: this.C.text1 }, line: { color: 'FFFFFF', width: 3 } });
      this.text(s, [{ t: 'vs', b: true, color: 'FFFFFF' }], cx, (y + bottom) / 2 - 0.32, 0.64, 0.64, { size: 15, align: 'center', valign: 'middle', register: false });
    }
    this.block(s, 'columns', M, y, CW, bottom - y);
    if (sp.verdict) {
      this.rect(s, M, CB - 0.75, CW, 0.75, { fill: this.C.accent1, tr: 88, r: 0.12 });
      await this.iconCircle(s, 'LuLightbulb', M + 0.15, CB - 0.65, 0.55);
      this.text(s, [{ t: sp.verdict }], M + 0.85, CB - 0.75, CW - 1.0, 0.75, { max: 16, min: 13, valign: 'middle', where: 'verdict' });
    }
    this.notes(s, sp.notes);
    this.checkSlide(s);
  }

  async table(sp) {
    const s = this.newSlide('T3_CONTENT', undefined, sp.title);
    let y = CT;
    if (sp.lead) { this.text(s, [{ t: sp.lead, color: this.C.accent6 }], M, y, CW, 0.7, { max: 18, min: 14, where: 'lead' }); y += 0.85; }
    const bottom = sp.note ? CB - 0.6 : CB;
    const cols = sp.head.length, ws = sp.widths ? sp.widths.map(f => f * CW) : Array(cols).fill(CW / cols);
    let pt = sp.rows.length <= 4 ? 18 : 16, heights;
    const pad = 0.16;
    const rowH = (row, pt, bold) => Math.max(...row.map((c, i) => lineCount(String(c), pt, (ws[i] - 0.2) * 0.95, bold || (i === 0 && sp.firstBold !== false), false))) * pt * LH / 72 + pad;
    for (; pt >= 13; pt -= 0.5) {
      heights = [rowH(sp.head, pt, true), ...sp.rows.map(r => rowH(r, pt, false))];
      if (heights.reduce((a, b) => a + b, 0) <= bottom - y - 0.05) break;
    }
    if (pt < 13) throw new Error(`Table does not fit on ${s._label}`);
    const spare = (bottom - y - 0.05 - heights.reduce((a, b) => a + b, 0)) / heights.length;
    if (spare > 0) heights = heights.map(h => h + Math.min(0.28, spare));
    const head = sp.head.map(h => ({ text: h, options: { bold: true, color: 'FFFFFF', fill: { color: this.C.accent1 }, fontFace: FONT } }));
    const body = sp.rows.map((r, ri) => r.map((c, ci) => ({ text: parseRuns(String(c)).map(x => ({ text: x.t, options: { bold: !!x.b || (ci === 0 && sp.firstBold !== false), fontFace: x.c ? MONO : FONT, color: x.c ? this.C.accent1 : this.C.text1 } })), options: { fill: { color: ri % 2 ? this.C.background1 : this.C.background2 } } })));
    s.addTable([head, ...body], { x: M, y, w: CW, colW: ws, rowH: heights, fontSize: pt, fontFace: FONT, color: this.C.text1, valign: 'middle', margin: [0.06, 0.1, 0.06, 0.1], border: { type: 'solid', pt: 0.75, color: 'E2E8F0' }, objectName: 'table' });
    this.block(s, 'table', M, y, CW, heights.reduce((a, b) => a + b, 0));
    if (sp.note) this.text(s, [{ t: sp.note, color: this.C.accent6 }], M, CB - 0.5, CW, 0.5, { max: 13, min: 11, where: 'table note' });
    this.notes(s, sp.notes);
    this.checkSlide(s);
  }

  async steps(sp) {
    const s = this.newSlide(sp.tint ? 'T3_TINT' : 'T3_CONTENT', undefined, sp.title);
    let y = CT;
    if (sp.lead) { this.text(s, [{ t: sp.lead, color: this.C.accent6 }], M, y, CW, 0.7, { max: 18, min: 14, where: 'lead' }); y += 0.85; }
    const n = sp.steps.length, gap = 0.28, w = (CW - gap * (n - 1)) / n, iw = w - 0.36, U = t => (t - 0.11) * 0.96;
    const cy = y + 0.1, by = cy + 0.95, avail = CB - by;
    const heads = sp.steps.map(st => [{ t: st.head, b: true }]), bodies = sp.steps.map(st => [{ t: st.text }]);
    const hpt = Math.min(...heads.map(h => fitSize(h, iw, 1.0, 19, 14, `step head on ${s._label}`, { gap: 0.1 })));
    const hh = Math.max(...heads.map(h => blockHeight(h, hpt, U(iw), { gap: 0.1 }))) + 0.12;
    const bpt = Math.min(...bodies.map(b => fitSize(b, iw, avail - 0.15 - hh - 0.25, 17, 12.5, `step text on ${s._label}`)));
    const bh = Math.max(...bodies.map(b => blockHeight(b, bpt, U(iw)))) + 0.12;
    const boxH = Math.min(avail, Math.max(avail * 0.6, 0.15 + hh + 0.05 + bh + 0.25));
    this.arrow(s, M + w / 2, cy + 0.35, M + CW - w / 2, cy + 0.35, { noHead: true, color: this.HEX.accMid, w: 3 });
    for (let i = 0; i < n; i++) {
      const x = M + i * (w + gap);
      s.addShape(this.pres.shapes.OVAL, { x: x + w / 2 - 0.35, y: cy, w: 0.7, h: 0.7, fill: { color: this.C.accent1 }, line: { color: sp.tint ? this.HEX.tint : 'FFFFFF', width: 4 } });
      this.text(s, [{ t: String(i + 1), b: true, color: 'FFFFFF' }], x + w / 2 - 0.35, cy, 0.7, 0.7, { size: 18, align: 'center', valign: 'middle', register: false });
      this.rect(s, x, by, w, boxH, { fill: sp.tint ? 'FFFFFF' : this.C.background2, r: 0.14, shadow: !!sp.tint });
      this.text(s, heads[i], x + 0.18, by + 0.15, iw, hh, { size: hpt, register: false, where: 'step head', gap: 0.1 });
      this.text(s, bodies[i], x + 0.18, by + 0.15 + hh + 0.05, iw, bh, { size: bpt, register: false, where: 'step text' });
    }
    this.block(s, 'steps', M, cy, CW, CB - cy);
    this.notes(s, sp.notes);
    this.checkSlide(s);
  }

  async diagram(sp) {
    const s = this.newSlide('T3_CONTENT', undefined, sp.title);
    let y = CT;
    if (sp.lead) { this.text(s, [{ t: sp.lead, color: this.C.accent6 }], M, y, CW, 0.7, { max: 18, min: 14, where: 'lead' }); y += 0.85; }
    const sideW = sp.side ? 4.0 : 0, gap = sp.side ? 0.4 : 0;
    const bottom = sp.caption ? CB - 0.55 : CB;
    const vw = CW - sideW - gap;
    await this.visual(s, sp.visual, M, y, vw, bottom - y);
    this.block(s, 'diagram', M, y, vw, bottom - y);
    if (sp.side) {
      const x = M + vw + gap;
      this.rect(s, x, y, sideW, bottom - y, { fill: this.C.background2, r: 0.16 });
      this.text(s, [{ t: sp.side.head, b: true, color: this.C.accent1 }], x + 0.25, y + 0.2, sideW - 0.5, 0.5, { max: 17, min: 14, register: false, where: 'side head' });
      this.text(s, sp.side.items.map(t => ({ t, bullet: true })), x + 0.25, y + 0.8, sideW - 0.45, bottom - y - 0.95, { max: 16, min: 13, register: false, where: 'side items', gap: 0.45 });
      this.block(s, 'side', x, y, sideW, bottom - y);
    }
    if (sp.caption) this.text(s, [{ t: sp.caption, color: this.C.accent6 }], M, CB - 0.5, CW, 0.5, { max: 14, min: 11, where: 'caption' });
    this.notes(s, sp.notes);
    this.checkSlide(s);
  }

  async keyidea(sp) {
    const s = this.newSlide('T3_TINT', undefined, sp.title || 'Key idea');
    await this.iconCircle(s, sp.icon || 'LuLightbulb', SW / 2 - 0.5, CT + 0.25, 1.0);
    this.text(s, [{ t: sp.statement, b: true }], 1.4, CT + 1.5, SW - 2.8, 2.4, { max: 34, min: 22, align: 'center', valign: 'middle', where: 'statement', gap: 0.15 });
    if (sp.sub) this.text(s, [{ t: sp.sub, color: this.C.accent6 }], 1.8, CT + 4.05, SW - 3.6, 1.1, { max: 18, min: 14, align: 'center', where: 'statement sub' });
    this.block(s, 'icon', SW / 2 - 0.5, CT + 0.25, 1.0, 1.0);
    this.notes(s, sp.notes);
    this.checkSlide(s);
  }

  async mistakes(sp) {
    const s = this.newSlide('T3_CONTENT', undefined, sp.title || 'Common mistakes and the fix');
    const n = sp.items.length, gap = 0.22, h = (CB - CT - gap * (n - 1)) / n, half = (CW - 0.7) / 2;
    for (let i = 0; i < n; i++) {
      const y = CT + i * (h + gap), it = sp.items[i];
      this.rect(s, M, y, half, h, { fill: this.C.accent4, tr: 90, r: 0.14 });
      this.rect(s, M + half + 0.7, y, half, h, { fill: this.C.accent3, tr: 88, r: 0.14 });
      await this.iconCircle(s, 'LuX', M + 0.2, y + (h - 0.5) / 2, 0.5, this.C.accent4);
      await this.iconCircle(s, 'LuCheck', M + half + 0.9, y + (h - 0.5) / 2, 0.5, this.C.accent3);
      this.text(s, [{ t: it.bad }], M + 0.85, y + 0.05, half - 1.0, h - 0.1, { max: 17, min: 13, valign: 'middle', register: false, where: 'mistake' });
      this.text(s, [{ t: it.fix }], M + half + 1.55, y + 0.05, half - 1.7, h - 0.1, { max: 17, min: 13, valign: 'middle', register: false, where: 'fix' });
      this.arrow(s, M + half + 0.12, y + h / 2, M + half + 0.58, y + h / 2, { color: this.HEX.muted, w: 2 });
    }
    this.block(s, 'mistake rows', M, CT, CW, CB - CT);
    this.notes(s, sp.notes);
    this.checkSlide(s);
  }

  async quizSlide(sp) {
    const s = this.newSlide('T3_TINT', undefined, sp.title || 'Check your understanding');
    const qs = sp.questions, n = qs.length, gap = 0.3, w = (CW - 3.0 - gap * (n - 1)) / n;
    s.addImage({ data: await ART.spot('quiz', this.HEX.acc), x: M, y: CT + 1.1, w: 2.75, h: 2.2, altText: 'Quiz illustration', objectName: 'illustration' });
    this.block(s, 'illustration', M, CT + 1.1, 2.75, 2.2);
    for (let i = 0; i < n; i++) {
      const q = qs[i], x = M + 3.0 + i * (w + gap), num = this.quiz.length + 1;
      this.quiz.push({ n: num, q: q.q, a: q.options[q.answer], letter: 'ABCD'[q.answer], why: q.why });
      this.rect(s, x, CT, w, CB - CT, { fill: 'FFFFFF', r: 0.16, shadow: true });
      this.text(s, [{ t: `QUESTION ${num}`, b: true, color: this.C.accent1 }], x + 0.3, CT + 0.25, w - 0.6, 0.4, { size: 12, register: false });
      this.text(s, [{ t: q.q, b: true }], x + 0.3, CT + 0.7, w - 0.6, 1.5, { max: 18, min: 14, register: false, where: 'question', gap: 0.1 });
      const oy = CT + 2.35, oh = (CB - oy - 0.25 - 0.15 * 3) / 4;
      const opt = q.options.map(o => [{ t: o }]);
      const opt_pt = Math.min(...opt.map(o => fitSize(o, w - 1.35, oh, 15, 11.5, `option on ${s._label}`)));
      q.options.forEach((o, k) => {
        const yy = oy + k * (oh + 0.15);
        this.rect(s, x + 0.3, yy, w - 0.6, oh, { fill: this.C.background2, r: 0.1 });
        s.addShape(this.pres.shapes.OVAL, { x: x + 0.42, y: yy + (oh - 0.42) / 2, w: 0.42, h: 0.42, fill: { color: this.C.accent1 }, line: { type: 'none' } });
        this.text(s, [{ t: 'ABCD'[k], b: true, color: 'FFFFFF' }], x + 0.42, yy + (oh - 0.42) / 2, 0.42, 0.42, { size: 12, align: 'center', valign: 'middle', register: false });
        this.text(s, [{ t: o }], x + 0.95, yy, w - 1.35, oh, { size: opt_pt, valign: 'middle', register: false, where: 'option' });
      });
    }
    this.block(s, 'questions', M + 3.0, CT, CW - 3.0, CB - CT);
    this.notes(s, qs.map((q, i) => `Q: ${q.q} Answer: ${'ABCD'[q.answer]}. ${q.why}`).join('\n'));
    this.checkSlide(s);
  }

  async lab(sp) {
    const s = this.newSlide('T3_CONTENT', undefined, sp.title);
    const lw = sp.visual ? 7.4 : 7.4, gap = 0.45, rx = M + lw + gap, rw = CW - lw - gap;
    // meta chips
    const chips = [['LuClock', sp.time || '2 hours'], ['LuFlaskConical', sp.ref || 'Lab']];
    let cx = M;
    for (const [ic, t] of chips) {
      const w = textW(t, 13, true) + 0.85;
      this.rect(s, cx, CT, w, 0.46, { fill: this.C.accent1, tr: 88, r: 0.23 });
      s.addImage({ data: await iconPng(ic, this.HEX.acc), x: cx + 0.14, y: CT + 0.09, w: 0.28, h: 0.28, altText: 'icon' });
      this.text(s, [{ t, b: true, color: this.C.accent1 }], cx + 0.48, CT, w - 0.52, 0.46, { size: 13, valign: 'middle', register: false });
      cx += w + 0.2;
    }
    this.block(s, 'chips', M, CT, cx - M, 0.46);
    const y0 = CT + 0.68;
    const gp = [{ t: sp.goal, b: true }];
    const gpt = fitSize(gp, lw, 0.9, 18, 14, `lab goal on ${s._label}`, { gap: 0.1 });
    const gh = blockHeight(gp, gpt, (lw - 0.11) * 0.96) + 0.18;
    this.text(s, gp, M, y0, lw, gh, { size: gpt, where: 'lab goal' });
    const dy = CB - 0.85, sy = y0 + gh + 0.2, avail = dy - 0.25 - sy, sgap = 0.12, tw = lw - 0.55;
    let pt = 16, hs;
    for (; pt >= 13; pt -= 0.5) {
      hs = sp.steps.map(t => Math.max(0.42, blockHeight([{ t }], pt, (tw - 0.11) * 0.96) + 0.12));
      if (hs.reduce((a, b) => a + b, 0) + sgap * (hs.length - 1) <= avail) break;
    }
    if (pt < 13) throw new Error(`Lab steps do not fit on ${s._label}`);
    let yy = sy;
    sp.steps.forEach((t, i) => {
      s.addShape(this.pres.shapes.OVAL, { x: M, y: yy + 0.01, w: 0.4, h: 0.4, fill: { color: this.C.accent1 }, line: { type: 'none' } });
      this.text(s, [{ t: String(i + 1), b: true, color: 'FFFFFF' }], M, yy + 0.01, 0.4, 0.4, { size: 12, align: 'center', valign: 'middle', register: false });
      this.text(s, [{ t }], M + 0.55, yy, tw, hs[i], { size: pt, register: false, where: 'lab step' });
      yy += hs[i] + sgap;
    });
    this.block(s, 'lab steps', M, sy, lw, avail);
    this.rect(s, M, dy, lw, 0.85, { fill: this.C.background2, r: 0.12 });
    await this.iconCircle(s, 'LuPackageCheck', M + 0.15, dy + 0.17, 0.5, this.C.accent3);
    this.text(s, [{ t: `**Deliverable:** ${sp.deliver}` }], M + 0.8, dy, lw - 0.9, 0.85, { max: 15, min: 12, valign: 'middle', where: 'deliverable' });
    if (sp.visual) { await this.visual(s, sp.visual, rx, CT, rw, CB - CT); this.block(s, 'lab visual', rx, CT, rw, CB - CT); }
    else { s.addImage({ data: await ART.spot('lab', this.HEX.acc), x: rx + (rw - 4.2) / 2, y: CT + 0.8, w: 4.2, h: 3.36, altText: 'Lab illustration' }); this.block(s, 'lab art', rx + (rw - 4.2) / 2, CT + 0.8, 4.2, 3.36); }
    this.notes(s, sp.notes);
    this.checkSlide(s);
  }

  async stat(sp) {
    const s = this.newSlide('T3_CONTENT', undefined, sp.title);
    let y = CT;
    if (sp.lead) { this.text(s, [{ t: sp.lead, color: this.C.accent6 }], M, y, CW, 0.7, { max: 18, min: 14, where: 'lead' }); y += 0.9; }
    const n = sp.stats.length, gap = 0.3, w = (CW - gap * (n - 1)) / n, bottom = sp.note ? CB - 0.75 : CB, h = Math.min(3.2, bottom - y);
    for (let i = 0; i < n; i++) {
      const x = M + i * (w + gap), st = sp.stats[i];
      this.rect(s, x, y, w, h, { fill: i === 0 ? this.C.accent1 : this.C.background2, r: 0.16 });
      this.text(s, [{ t: st.value, b: true, color: i === 0 ? 'FFFFFF' : this.C.accent1 }], x + 0.25, y + 0.3, w - 0.5, 1.2, { max: 54, min: 26, where: 'stat value', register: false, gap: 0.05 });
      this.text(s, [{ t: st.label, color: i === 0 ? 'FFFFFF' : this.C.text1 }], x + 0.25, y + 1.6, w - 0.5, h - 1.8, { max: 17, min: 13, register: false, where: 'stat label' });
    }
    this.block(s, 'stats', M, y, CW, h);
    if (sp.note) this.text(s, [{ t: sp.note, color: this.C.accent6 }], M, CB - 0.65, CW, 0.65, { max: 15, min: 12, where: 'stat note' });
    this.notes(s, sp.notes);
    this.checkSlide(s);
  }

  async recap(items) {
    const s = this.newSlide('T3_CONTENT', 'Wrap-up', 'Key takeaways');
    s.addImage({ data: await ART.spot('idea', this.HEX.acc), x: M, y: CT + 0.5, w: 3.6, h: 2.88, altText: 'Light bulb illustration' });
    this.block(s, 'illustration', M, CT + 0.5, 3.6, 2.88);
    const x0 = 4.6, w = SW - M - x0, n = items.length, rh = (CB - CT) / n;
    for (let i = 0; i < n; i++) {
      const y = CT + i * rh;
      s.addShape(this.pres.shapes.OVAL, { x: x0, y: y + (rh - 0.5) / 2, w: 0.5, h: 0.5, fill: { color: this.C.accent1 }, line: { type: 'none' } });
      this.text(s, [{ t: String(i + 1), b: true, color: 'FFFFFF' }], x0, y + (rh - 0.5) / 2, 0.5, 0.5, { size: 14, align: 'center', valign: 'middle', register: false });
      this.text(s, [{ t: items[i] }], x0 + 0.7, y, w - 0.7, rh - 0.04, { max: 18, min: 13.5, valign: 'middle', register: false, where: 'takeaway' });
    }
    this.block(s, 'takeaways', x0, CT, w, CB - CT);
    this.checkSlide(s);
  }

  async practice(groups) {
    const s = this.newSlide('T3_TINT', 'Wrap-up', 'Practice before the next class');
    const n = groups.length, gap = 0.3, w = (CW - gap * (n - 1)) / n;
    const icons = ['LuSprout', 'LuDumbbell', 'LuMountain'];
    for (let i = 0; i < n; i++) {
      const g = groups[i], x = M + i * (w + gap);
      this.rect(s, x, CT, w, CB - CT, { fill: 'FFFFFF', r: 0.16, shadow: true });
      await this.iconCircle(s, icons[i % 3], x + 0.3, CT + 0.3, 0.6, [this.C.accent3, this.C.accent1, this.C.accent5][i % 3]);
      this.text(s, [{ t: g.level, b: true }], x + 1.05, CT + 0.3, w - 1.3, 0.6, { size: 20, valign: 'middle', register: false });
      this.text(s, g.items.map(t => ({ t, bullet: true })), x + 0.3, CT + 1.15, w - 0.55, CB - CT - 1.35, { max: 18, min: 13, register: false, where: 'practice item', gap: 0.5 });
    }
    this.block(s, 'practice', M, CT, CW, CB - CT);
    this.checkSlide(s);
  }

  async answers() {
    const per = 6;
    for (let k = 0; k < this.quiz.length; k += per) {
      const part = this.quiz.slice(k, k + per);
      await this.table({ title: this.quiz.length > per ? `Quiz answers (${k / per + 1} of ${Math.ceil(this.quiz.length / per)})` : 'Quiz answers', head: ['Q', 'Answer', 'Why'], widths: [0.07, 0.33, 0.6], rows: part.map(q => [String(q.n), `${q.letter}. ${q.a}`, q.why]) });
    }
  }

  async next(sp) {
    const s = this.newSlide('T3_CONTENT', 'Wrap-up', sp.title || 'Next week and checkpoint');
    s.addImage({ data: await ART.spot('rocket', this.HEX.acc), x: M, y: CT + 0.5, w: 3.6, h: 2.88, altText: 'Rocket illustration' });
    this.block(s, 'illustration', M, CT + 0.5, 3.6, 2.88);
    const x0 = 4.6, w = SW - M - x0, n = sp.cards.length, gap = 0.25, h = (CB - CT - gap * (n - 1)) / n;
    for (let i = 0; i < n; i++) {
      const c = sp.cards[i], y = CT + i * (h + gap);
      this.rect(s, x0, y, w, h, { fill: this.C.background2, r: 0.14 });
      await this.iconCircle(s, c.icon, x0 + 0.25, y + (h - 0.6) / 2, 0.6);
      this.text(s, [{ t: c.k.toUpperCase(), b: true, color: this.C.accent1 }], x0 + 1.1, y + 0.12, w - 1.3, 0.38, { size: 12, register: false });
      this.text(s, [{ t: c.t }], x0 + 1.1, y + 0.48, w - 1.3, h - 0.58, { max: 17, min: 13, register: false, where: 'next card' });
    }
    this.block(s, 'next cards', x0, CT, w, CB - CT);
    this.checkSlide(s);
  }

  async closing() {
    const m = this.meta, s = this.newSlide('T3_DARK', 'Wrap-up');
    s.addImage({ data: await ART.hero(m.course.hero || m.course.id, m.course.accent), x: 6.9, y: 0, w: SW - 6.9, h: SH, altText: `Illustration for ${m.course.name}`, transparency: 30 });
    this.text(s, [{ t: 'QUESTIONS AND DISCUSSION', b: true, color: this.C.accent1 }], M, 1.6, 6.0, 0.45, { size: 14 });
    this.text(s, [{ t: `Thank you`, b: true, color: 'FFFFFF' }], M, 2.15, 6.0, 1.2, { size: 54 });
    this.text(s, [{ t: m.closingText || `These slides follow the Tier 3 plan in the Training Hub: ${m.course.name}, week ${m.week}. The daily session plan there has every topic, lab task and handout reference.`, color: 'CBD5E1' }], M, 3.55, 6.0, 1.5, { max: 18, min: 14, where: 'closing text' });
    this.rect(s, M, 5.25, 6.0, 0.8, { fill: '1E293B', r: 0.14 });
    s.addImage({ data: await iconPng('LuGlobe', this.HEX.acc), x: M + 0.25, y: 5.45, w: 0.4, h: 0.4, altText: 'web icon' });
    this.text(s, [{ t: m.hub, color: 'FFFFFF', b: true }], M + 0.8, 5.25, 5.1, 0.8, { max: 15, min: 11, valign: 'middle', where: 'hub link' });
    this.checkSlide(s);
  }

  // ===================== visuals =====================
  async visual(s, v, x, y, w, h) {
    if (!v) return;
    const fn = this['v_' + v.kind];
    if (!fn) throw new Error('Unknown visual ' + v.kind);
    await fn.call(this, s, v, x, y, w, h);
  }

  async v_image(s, v, x, y, w, h) {
    const ratio = 0.8, iw = Math.min(w, h / ratio), ih = iw * ratio;
    s.addImage({ data: await ART.spot(v.spot, this.HEX.acc), x: x + (w - iw) / 2, y: y + (h - ih) / 2, w: iw, h: ih, altText: v.alt || 'Illustration' });
  }

  async v_code(s, v, x, y, w, h) {
    const lines = v.code.replace(/\n$/, '').split('\n');
    const tab = 0.42;
    this.rect(s, x, y, w, h, { fill: '0F172A', r: 0.14, name: 'code panel' });
    ['F87171', 'FBBF24', '34D399'].forEach((c, i) => s.addShape(this.pres.shapes.OVAL, { x: x + 0.22 + i * 0.22, y: y + 0.14, w: 0.13, h: 0.13, fill: { color: c }, line: { type: 'none' } }));
    if (v.file) this.text(s, [{ t: v.file, color: '94A3B8' }], x + 1.0, y + 0.03, w - 1.2, 0.36, { size: 11, register: false, valign: 'middle', align: 'left' });
    const iw = w - 0.5, ih = h - tab - 0.2;
    const maxLen = Math.max(...lines.map(l => l.length));
    let pt = Math.min(16, (iw * 0.95 - 0.12) / (maxLen * 0.602) * 72, (ih - 0.1) / (lines.length * LH) * 72);
    pt = Math.floor(pt * 2) / 2;
    if (pt < 12) throw new Error(`Code too large for its panel (${lines.length} lines, longest ${maxLen} chars) on ${s._label}`);
    const runs = [];
    lines.forEach((l, i) => {
      const toks = highlight(l, v.lang || 'text');
      toks.forEach((t, k) => runs.push({ text: t.t, options: { color: t.c, fontFace: MONO, breakLine: k === toks.length - 1 && i < lines.length - 1 } }));
    });
    s.addText(runs, { x: x + 0.25, y: y + tab, w: iw, h: ih, isTextBox: true, fontSize: pt, fontFace: MONO, valign: 'top', margin: [4, 4, 2, 2], objectName: 'code' });
  }

  async v_terminal(s, v, x, y, w, h) {
    const lines = v.lines;
    this.rect(s, x, y, w, h, { fill: '0B1220', r: 0.12, line: '334155', lw: 1 });
    const bar = h > 1.2 ? 0.36 : 0.0;
    if (bar) {
      ['F87171', 'FBBF24', '34D399'].forEach((c, i) => s.addShape(this.pres.shapes.OVAL, { x: x + 0.2 + i * 0.2, y: y + 0.12, w: 0.12, h: 0.12, fill: { color: c }, line: { type: 'none' } }));
      this.text(s, [{ t: v.title || 'Terminal', color: '94A3B8' }], x + 0.9, y + 0.02, w - 1.1, 0.32, { size: 11, register: false, valign: 'middle', align: 'left' });
    }
    const iw = w - 0.4, ih = h - bar - 0.12;
    const maxLen = Math.max(...lines.map(l => l.length));
    let pt = Math.min(v.max || 15, (iw * 0.95 - 0.12) / (maxLen * 0.602) * 72, (ih - 0.08) / (lines.length * LH) * 72);
    pt = Math.floor(pt * 2) / 2;
    if (pt < 10.5) throw new Error(`Terminal text too large (${lines.length} lines, longest ${maxLen}) on ${s._label}`);
    const runs = [];
    lines.forEach((l, i) => {
      const isCmd = /^(\$|#|>|>>>|PS>) /.test(l) || /^[\w.-]+@[\w.-]+.*[$#] /.test(l);
      const opt = { color: isCmd ? this.HEX.accMid : 'CBD5E1', fontFace: MONO, bold: false, breakLine: i < lines.length - 1 };
      runs.push({ text: l || ' ', options: opt });
    });
    s.addText(runs, { x: x + 0.2, y: y + bar + 0.04, w: iw, h: ih, isTextBox: true, fontSize: pt, fontFace: MONO, valign: v.valign || 'top', margin: [4, 4, 2, 2], objectName: 'terminal' });
  }

  // Rows of cells: v.rows = [{label, values, hot:[i], dim:[i], pointers:[{i,t,tone}], window:[a,b], indices}] or v.values for one row.
  async v_array(s, v, x, y, w, h) {
    const rows = v.rows || [{ values: v.values, hot: v.hot, dim: v.dim, pointers: v.pointers, window: v.window, indices: v.indices !== false, label: v.label, refs: v.refs }];
    const labW = rows.some(r => r.label) ? Math.min(1.9, w * 0.26) : 0;
    const maxN = Math.max(...rows.map(r => r.values.length));
    const fixedH = rows.reduce((a, r) => a + (r.pointers ? 0.62 : 0.1) + (r.indices !== false ? 0.36 : 0.08) + (r.refs ? 0.9 : 0), 0) + (rows.length - 1) * 0.25 + (v.caption ? 0.55 : 0);
    const cell = Math.min(0.78, (w - labW - 0.1) / maxN, (h - fixedH) / rows.length);
    if (cell < 0.38) throw new Error(`Array visual too tall on ${s._label}`);
    const rowBlock = (r) => (r.pointers ? 0.62 : 0.1) + cell + (r.indices !== false ? 0.36 : 0.08) + (r.refs ? 0.9 : 0);
    const totalH = rows.reduce((a, r) => a + rowBlock(r), 0) + (rows.length - 1) * 0.25 + (v.caption ? 0.55 : 0);
    if (totalH > h + 1e-6) throw new Error(`Array visual too tall on ${s._label}`);
    let yy = y + (h - totalH) / 2;
    const vpt = Math.max(10, Math.min(20, cell * 30));
    for (const r of rows) {
      const n = r.values.length, x0 = x + labW + (w - labW - n * cell) / 2;
      const top = yy + (r.pointers ? 0.62 : 0.1);
      if (r.label) this.label(s, r.label, x, top, labW - 0.12, cell, { align: 'right', bold: true, max: 15, min: 10, color: this.C.accent6 });
      if (r.window) this.rect(s, x0 + r.window[0] * cell - 0.06, top - 0.06, (r.window[1] - r.window[0] + 1) * cell + 0.12, cell + 0.12, { fill: this.C.accent1, tr: 85, line: this.C.accent1, lw: 2, r: 0.08 });
      let rpt = vpt;
      while (rpt > 9 && r.values.some(val => textW(String(val), rpt, true) > (cell - 0.08 - 0.11) * 0.93)) rpt -= 0.5;
      r.values.forEach((val, i) => {
        const hot = (r.hot || []).includes(i), dim = (r.dim || []).includes(i);
        s.addShape(this.pres.shapes.ROUNDED_RECTANGLE, { x: x0 + i * cell + 0.04, y: top, w: cell - 0.08, h: cell, rectRadius: 0.07, fill: { color: hot ? this.C.accent1 : dim ? 'F8FAFC' : this.C.background2 }, line: { color: hot ? this.C.accent1 : 'CBD5E1', width: 1 } });
        this.label(s, String(val), x0 + i * cell + 0.04, top, cell - 0.08, cell, { bold: true, color: hot ? 'FFFFFF' : dim ? 'A3AEBF' : this.C.text1, max: rpt, min: Math.min(rpt, 9) });
        if (r.indices !== false) this.label(s, String(i), x0 + i * cell, top + cell + 0.02, cell, 0.3, { color: this.C.accent6, max: 11, min: 9 });
      });
      (r.pointers || []).forEach(p => {
        const cx = x0 + p.i * cell + cell / 2;
        this.label(s, p.t, cx - 0.6, yy, 1.2, 0.32, { bold: true, color: this.tone(p.tone), max: 13, min: 9 });
        this.arrow(s, cx, yy + 0.33, cx, top - 0.04, { color: this.toneHex(p.tone), w: 1.75 });
      });
      if (r.refs) r.refs.forEach((t, i) => {
        const cx = x0 + i * cell + cell / 2, ry = top + cell + 0.4;
        this.arrow(s, cx, top + cell / 2 + 0.05, cx, ry, { color: this.HEX.muted, w: 1.25 });
        this.rect(s, cx - cell / 2 + 0.04, ry, cell - 0.08, 0.42, { fill: 'FFFFFF', line: this.C.accent1, lw: 1, r: 0.06 });
        this.label(s, t, cx - cell / 2 + 0.04, ry, cell - 0.08, 0.42, { max: 11, min: 8.5, color: this.C.text1 });
      });
      yy += rowBlock(r) + 0.25;
    }
    if (v.caption) this.label(s, v.caption, x, y + (h + totalH) / 2 - 0.5, w, 0.5, { color: this.C.accent6, max: 14, min: 11 });
  }

  // Binary tree from level order (null for gaps). v.hot: indices; v.labels: {index: text}; v.hotEdges: [[parent, child]].
  async v_tree(s, v, x, y, w, h) {
    const nodes = v.nodes, depthOf = i => Math.floor(Math.log2(i + 1));
    const maxD = depthOf(nodes.length - 1);
    const capH = v.caption ? 0.5 : 0;
    const levelH = (h - capH - 0.2) / (maxD + 1);
    const r = Math.min(0.42, levelH * 0.34, w / Math.pow(2, maxD) * 0.38);
    const pos = i => { const d = depthOf(i), k = i - (Math.pow(2, d) - 1), slots = Math.pow(2, d); return [x + (k + 0.5) * w / slots, y + 0.1 + d * levelH + r]; };
    const hotE = new Set((v.hotEdges || []).map(([a, b]) => a + '-' + b));
    nodes.forEach((val, i) => { if (val === null || i === 0) return; const p = Math.floor((i - 1) / 2); if (nodes[p] === null) return; const [x1, y1] = pos(p), [x2, y2] = pos(i); const hot = hotE.has(p + '-' + i); this.arrow(s, x1, y1, x2, y2, { noHead: true, color: hot ? this.HEX.acc : 'A3AEBF', w: hot ? 3 : 1.5 }); });
    nodes.forEach((val, i) => {
      if (val === null) return;
      const [cx, cy] = pos(i), hot = (v.hot || []).includes(i), soft = (v.soft || []).includes(i);
      s.addShape(this.pres.shapes.OVAL, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, fill: { color: hot ? this.C.accent1 : soft ? this.HEX.accSoft : 'FFFFFF' }, line: { color: hot || soft ? this.C.accent1 : '94A3B8', width: 1.5 } });
      this.label(s, String(val), cx - r, cy - r, 2 * r, 2 * r, { bold: true, color: hot ? 'FFFFFF' : this.C.text1, max: Math.min(20, r * 48), min: 8 });
      if (v.labels && v.labels[i] !== undefined) this.label(s, String(v.labels[i]), cx - 0.6, cy + r + 0.02, 1.2, 0.28, { color: this.C.accent1, bold: true, max: 11, min: 8 });
    });
    if (v.caption) this.label(s, v.caption, x, y + h - 0.5, w, 0.5, { color: this.C.accent6, max: 14, min: 11 });
  }

  // Generic box-and-arrow diagram on a 0..100 grid. nodes: {id,x,y,w,h,t,s,tone,shape}; edges: {a,b,t,dash,both,from,to}
  async v_boxes(s, v, x, y, w, h) {
    const capH = v.caption ? 0.5 : 0;
    if (v.frame === 'browser') {
      this.rect(s, x, y, w, h - capH, { fill: 'FFFFFF', line: 'CBD5E1', lw: 1.25, r: 0.14 });
      this.rect(s, x, y, w, 0.42, { fill: this.C.background2, r: 0.14 });
      ['F87171', 'FBBF24', '34D399'].forEach((c, i) => s.addShape(this.pres.shapes.OVAL, { x: x + 0.2 + i * 0.2, y: y + 0.15, w: 0.12, h: 0.12, fill: { color: c }, line: { type: 'none' } }));
      if (v.url) this.label(s, v.url, x + 0.9, y + 0.05, Math.min(4, w - 1.1), 0.32, { align: 'left', color: this.C.accent6, max: 11, min: 9 });
      y += 0.55; h -= 0.65;
    }
    const gw = w, gh = h - capH;
    const R = n => ({ x: x + n.x / 100 * gw, y: y + n.y / 100 * gh, w: n.w / 100 * gw, h: n.h / 100 * gh });
    const byId = Object.fromEntries(v.nodes.map(n => [n.id, n]));
    // edges first, so boxes sit on top
    for (const e of v.edges || []) {
      const A = R(byId[e.a]), B = R(byId[e.b]);
      const ac = [A.x + A.w / 2, A.y + A.h / 2], bc = [B.x + B.w / 2, B.y + B.h / 2];
      const side = (Rb, toward, forced) => {
        const f = forced || (Math.abs(toward[0] - (Rb.x + Rb.w / 2)) / Rb.w > Math.abs(toward[1] - (Rb.y + Rb.h / 2)) / Rb.h ? (toward[0] > Rb.x + Rb.w / 2 ? 'r' : 'l') : (toward[1] > Rb.y + Rb.h / 2 ? 'b' : 't'));
        return { r: [Rb.x + Rb.w, Rb.y + Rb.h / 2], l: [Rb.x, Rb.y + Rb.h / 2], b: [Rb.x + Rb.w / 2, Rb.y + Rb.h], t: [Rb.x + Rb.w / 2, Rb.y] }[f];
      };
      let p1 = side(A, bc, e.from), p2 = side(B, ac, e.to);
      if (e.offset) { p1 = [p1[0], p1[1] + e.offset]; p2 = [p2[0], p2[1] + e.offset]; }
      this.arrow(s, p1[0], p1[1], p2[0], p2[1], { color: e.tone ? this.toneHex(e.tone) : '64748B', dash: e.dash, both: e.both, noHead: e.noHead, w: 1.75 });
      if (e.t) {
        const mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2, lw = Math.min(2.6, Math.max(0.9, textW(e.t, 12) + 0.3));
        const ly = e.labelBelow ? my + 0.05 : my - 0.36;
        this.rect(s, mx - lw / 2, ly, lw, 0.31, { fill: v.frame === 'browser' ? 'FFFFFF' : 'FFFFFF', r: 0.06 });
        this.label(s, e.t, mx - lw / 2, ly, lw, 0.31, { color: e.tone ? this.tone(e.tone) : this.C.text1, max: 12, min: 9 });
      }
    }
    for (const n of v.nodes) {
      const r = R(n), tone = n.tone;
      const fill = tone === 'dark' ? this.C.text2 : tone === 'acc' ? this.C.accent1 : tone === 'soft' ? this.HEX.accSoft : tone === 'good' ? 'D1FAE5' : tone === 'bad' ? 'FEE2E2' : tone === 'warn' ? 'FEF3C7' : tone === 'ghost' ? null : 'F1F5F9';
      const fg = tone === 'dark' || tone === 'acc' ? 'FFFFFF' : this.C.text1;
      const line = tone === 'acc' || tone === 'soft' ? this.C.accent1 : tone === 'ghost' ? 'CBD5E1' : tone === 'dark' ? null : 'CBD5E1';
      if (n.shape === 'circle') s.addShape(this.pres.shapes.OVAL, { x: r.x, y: r.y, w: r.w, h: r.h, fill: fill ? { color: fill } : { type: 'none' }, line: line ? { color: line, width: 1.25 } : { type: 'none' } });
      else if (n.shape === 'cyl') s.addShape(this.pres.shapes.CAN, { x: r.x, y: r.y, w: r.w, h: r.h, fill: { color: fill || 'F1F5F9' }, line: { color: line || '94A3B8', width: 1.25 } });
      else s.addShape(this.pres.shapes.ROUNDED_RECTANGLE, { x: r.x, y: r.y, w: r.w, h: r.h, rectRadius: Math.min(0.12, r.h / 4), fill: fill ? { color: fill } : { type: 'none' }, line: line ? { color: line, width: 1.25, dashType: tone === 'ghost' ? 'dash' : 'solid' } : { type: 'none' } });
      const pad = 0.06;
      if (n.icon) s.addImage({ data: await iconPng(n.icon, fg === 'FFFFFF' ? 'FFFFFF' : this.HEX.acc), x: r.x + r.w / 2 - 0.17, y: r.y + 0.08, w: 0.34, h: 0.34, altText: 'icon' });
      const ty = r.y + (n.icon ? 0.42 : 0), th = r.h - (n.icon ? 0.46 : 0);
      if (n.label === 'top') {
        this.label(s, n.t, r.x + pad, r.y + 0.04, r.w - 2 * pad, 0.34, { bold: true, color: tone === 'ghost' ? this.C.accent6 : fg, max: 13, min: 9, align: 'left' });
      } else if (n.s) {
        this.label(s, n.t, r.x + pad, ty, r.w - 2 * pad, th * 0.52, { bold: true, color: fg, max: n.max || 15, min: 9, valign: 'bottom' });
        this.label(s, n.s, r.x + pad, ty + th * 0.52, r.w - 2 * pad, th * 0.48, { color: fg === 'FFFFFF' ? 'E2E8F0' : this.C.accent6, max: 12, min: 8.5, valign: 'top' });
      } else this.label(s, n.t, r.x + pad, ty, r.w - 2 * pad, th, { bold: true, color: fg, max: n.max || 15, min: 9 });
    }
    if (v.caption) this.label(s, v.caption, x, y + gh + 0.02, w, 0.48, { color: this.C.accent6, max: 14, min: 11 });
  }

  // Horizontal (default) or vertical chain of steps.
  async v_flow(s, v, x, y, w, h) {
    const n = v.steps.length, vert = v.vertical;
    const nodes = [], edges = [];
    const gapP = vert ? 8 : (n > 4 ? 5 : 7);
    const size = (100 - gapP * (n - 1)) / n;
    v.steps.forEach((st, i) => {
      const o = typeof st === 'string' ? { t: st } : st;
      nodes.push(vert ? { id: 'n' + i, x: 8, y: i * (size + gapP), w: 84, h: size, ...o } : { id: 'n' + i, x: i * (size + gapP), y: v.y || 25, w: size, h: v.h || 50, ...o });
      if (i) edges.push({ a: 'n' + (i - 1), b: 'n' + i, t: (v.labels || [])[i - 1] });
    });
    await this.v_boxes(s, { nodes, edges, caption: v.caption }, x, y, w, h);
  }

  // Call stack (top first) and optional heap with references.
  async v_stack(s, v, x, y, w, h) {
    const hasHeap = !!v.heap, sw = hasHeap ? w * 0.42 : Math.min(w, 4.2), sx = hasHeap ? x : x + (w - sw) / 2;
    const capH = v.caption ? 0.5 : 0;
    this.label(s, v.title || 'Call stack', sx, y, sw, 0.36, { bold: true, color: this.C.accent1, max: 14, min: 11 });
    const n = v.frames.length, fh = Math.min(0.78, (h - capH - 0.5) / n - 0.08);
    const top = y + 0.45;
    const framePos = [];
    v.frames.forEach((f, i) => {
      const fy = top + i * (fh + 0.08), hot = i === (v.hot !== undefined ? v.hot : 0);
      s.addShape(this.pres.shapes.ROUNDED_RECTANGLE, { x: sx, y: fy, w: sw, h: fh, rectRadius: 0.08, fill: { color: hot ? this.C.accent1 : 'F1F5F9' }, line: { color: hot ? this.C.accent1 : 'CBD5E1', width: 1 } });
      const ft = typeof f === 'string' ? { t: f } : f;
      if (ft.s) {
        this.label(s, ft.t, sx + 0.1, fy, sw * 0.5, fh, { bold: true, align: 'left', color: hot ? 'FFFFFF' : this.C.text1, max: 14, min: 9 });
        this.label(s, ft.s, sx + sw * 0.5, fy, sw * 0.5 - 0.1, fh, { align: 'right', color: hot ? 'FFFFFF' : this.C.accent6, max: 13, min: 8.5 });
      } else this.label(s, ft.t, sx + 0.1, fy, sw - 0.2, fh, { bold: true, color: hot ? 'FFFFFF' : this.C.text1, max: 14, min: 9 });
      framePos.push([sx + sw, fy + fh / 2]);
    });
    if (hasHeap) {
      const hx = x + w * 0.58, hw = w * 0.42;
      this.label(s, v.heapTitle || 'Heap', hx, y, hw, 0.36, { bold: true, color: this.C.accent1, max: 14, min: 11 });
      this.rect(s, hx, top, hw, h - capH - 0.5, { fill: this.HEX.accSoft, r: 0.14, line: this.HEX.accMid, lw: 1, dash: true });
      const m = v.heap.length, oh = Math.min(0.9, (h - capH - 0.75) / m - 0.15);
      const pos = {};
      v.heap.forEach((o, i) => {
        const oy = top + 0.18 + i * (oh + 0.15);
        s.addShape(this.pres.shapes.ROUNDED_RECTANGLE, { x: hx + 0.2, y: oy, w: hw - 0.4, h: oh, rectRadius: 0.08, fill: { color: o.gc ? 'F8FAFC' : 'FFFFFF' }, line: { color: o.gc ? 'CBD5E1' : this.C.accent1, width: 1.25, dashType: o.gc ? 'dash' : 'solid' } });
        this.label(s, o.t, hx + 0.3, oy, hw - 0.6, oh * (o.s ? 0.55 : 1), { bold: true, color: o.gc ? 'A3AEBF' : this.C.text1, max: 14, min: 9, valign: o.s ? 'bottom' : 'middle' });
        if (o.s) this.label(s, o.s, hx + 0.3, oy + oh * 0.55, hw - 0.6, oh * 0.45, { color: this.C.accent6, max: 12, min: 8.5, valign: 'top' });
        pos[o.id] = [hx + 0.2, oy + oh / 2];
      });
      for (const [fi, hid] of v.refs || []) this.arrow(s, framePos[fi][0] - 0.05, framePos[fi][1], pos[hid][0], pos[hid][1], { color: this.HEX.acc, w: 1.75 });
      for (const [a, b] of v.heapRefs || []) this.arrow(s, pos[a][0] + hw - 0.55, pos[a][1] + 0.2, pos[b][0] + hw - 0.55, pos[b][1] - 0.2, { color: this.HEX.muted, w: 1.5 });
    }
    if (v.caption) this.label(s, v.caption, x, y + h - 0.5, w, 0.5, { color: this.C.accent6, max: 14, min: 11 });
  }

  // Sequence diagram. actors: [names]; msgs: [{a,b,t,dash,tone}]
  async v_seq(s, v, x, y, w, h) {
    const n = v.actors.length, colW = w / n, headH = 0.55, capH = v.caption ? 0.5 : 0;
    const xs = v.actors.map((_, i) => x + colW * (i + 0.5));
    v.actors.forEach((a, i) => {
      const bw = Math.min(colW - 0.15, 2.2);
      s.addShape(this.pres.shapes.ROUNDED_RECTANGLE, { x: xs[i] - bw / 2, y, w: bw, h: headH, rectRadius: 0.1, fill: { color: i === 0 ? this.C.accent1 : this.C.text2 }, line: { type: 'none' } });
      this.label(s, a, xs[i] - bw / 2, y, bw, headH, { bold: true, color: 'FFFFFF', max: 14, min: 9 });
      this.arrow(s, xs[i], y + headH, xs[i], y + h - capH - 0.05, { noHead: true, dash: true, color: 'CBD5E1', w: 1.25 });
    });
    const m = v.msgs.length, step = (h - capH - headH - 0.2) / m;
    v.msgs.forEach((g, k) => {
      const yy = y + headH + 0.15 + step * (k + 0.62);
      const x1 = xs[g.a], x2 = xs[g.b];
      if (g.a === g.b) {
        this.label(s, g.t, x1 + 0.1, yy - 0.3, colW - 0.2, 0.3, { color: this.C.text1, max: 12, min: 8.5, align: 'left' });
        return;
      }
      this.arrow(s, x1, yy, x2, yy, { color: g.tone ? this.toneHex(g.tone) : this.HEX.text, dash: g.dash, w: 1.75 });
      const lx = Math.min(x1, x2) + 0.05, lw = Math.abs(x2 - x1) - 0.1;
      this.label(s, g.t, lx, yy - Math.min(0.34, step * 0.62), lw, Math.min(0.32, step * 0.6), { color: g.tone ? this.tone(g.tone) : this.C.text1, max: 12.5, min: 8.5 });
    });
    if (v.caption) this.label(s, v.caption, x, y + h - 0.48, w, 0.48, { color: this.C.accent6, max: 14, min: 11 });
  }

  async v_layers(s, v, x, y, w, h) {
    const n = v.items.length, capH = v.caption ? 0.5 : 0, gap = 0.12, lh = (h - capH - gap * (n - 1)) / n;
    v.items.forEach((it, i) => {
      const o = typeof it === 'string' ? { t: it } : it, yy = y + i * (lh + gap);
      const inset = v.pyramid ? (n - 1 - i) * 0 : 0;
      const fillC = o.tone === 'acc' ? this.C.accent1 : o.tone === 'dark' ? this.C.text2 : i % 2 ? this.HEX.accSoft : 'F1F5F9';
      const fg = o.tone === 'acc' || o.tone === 'dark' ? 'FFFFFF' : this.C.text1;
      s.addShape(this.pres.shapes.ROUNDED_RECTANGLE, { x: x + inset, y: yy, w: w - 2 * inset, h: lh, rectRadius: 0.1, fill: { color: fillC }, line: { color: o.tone ? fillC : 'CBD5E1', width: 1 } });
      if (o.s) {
        this.label(s, o.t, x + 0.2, yy, w * 0.36, lh, { bold: true, color: fg, align: 'left', max: 16, min: 9.5 });
        this.label(s, o.s, x + w * 0.38, yy, w * 0.6, lh, { color: fg === 'FFFFFF' ? 'E2E8F0' : this.C.text1, align: 'left', max: 13.5, min: 9 });
      } else this.label(s, o.t, x + 0.2, yy, w - 0.4, lh, { bold: true, color: fg, max: 16, min: 9.5 });
    });
    if (v.caption) this.label(s, v.caption, x, y + h - 0.48, w, 0.48, { color: this.C.accent6, max: 14, min: 11 });
  }

  async v_filetree(s, v, x, y, w, h) {
    const n = v.items.length, capH = v.caption ? 0.5 : 0, rh = Math.min(0.5, (h - capH) / n);
    this.rect(s, x, y, w, Math.min(h - capH, rh * n + 0.2), { fill: 'F8FAFC', line: 'E2E8F0', lw: 1, r: 0.12 });
    const nameW = v.nameW || w * 0.42;
    for (let i = 0; i < n; i++) {
      const it = v.items[i], yy = y + 0.1 + i * rh, ix = x + 0.2 + (it.d || 0) * 0.32;
      const isDir = /\/$/.test(it.t);
      s.addImage({ data: await iconPng(isDir ? 'LuFolder' : 'LuFileText', it.hot ? this.HEX.acc : '64748B'), x: ix, y: yy + rh * 0.2, w: rh * 0.6, h: rh * 0.6, altText: isDir ? 'folder' : 'file' });
      this.text(s, [{ t: it.t, b: !!it.hot, mono: true, color: it.hot ? this.C.accent1 : this.C.text1 }], ix + rh * 0.7, yy, nameW - (ix - x) - rh * 0.5, rh, { max: 14, min: 9, valign: 'middle', register: false, where: 'file name', gap: 0 });
      if (it.s) this.text(s, [{ t: it.s, color: this.C.accent6 }], x + nameW + 0.1, yy, w - nameW - 0.25, rh, { max: 13, min: 9, valign: 'middle', register: false, where: 'file note', gap: 0 });
    }
    if (v.caption) this.label(s, v.caption, x, y + h - 0.48, w, 0.48, { color: this.C.accent6, max: 14, min: 11 });
  }

  async v_nested(s, v, x, y, w, h) {
    const n = v.items.length, capH = v.caption ? 0.5 : 0, H = h - capH;
    const iy = Math.min(0.55, H / (2 * n + 1)), ix = Math.min(0.55, w / (2 * n + 2));
    v.items.forEach((it, i) => {
      const o = typeof it === 'string' ? { t: it } : it, last = i === n - 1;
      const rx = x + i * ix, ry = y + i * iy, rw = w - 2 * i * ix, rh = H - 2 * i * iy;
      s.addShape(this.pres.shapes.ROUNDED_RECTANGLE, { x: rx, y: ry, w: rw, h: rh, rectRadius: 0.16, fill: { color: this.C.accent1, transparency: Math.max(0, 88 - i * 26) }, line: { color: 'FFFFFF', width: 1.5 } });
      const fg = i >= n - 2 ? 'FFFFFF' : this.C.text1;
      if (last) {
        this.label(s, o.t, rx + 0.15, ry + rh / 2 - 0.45, rw - 0.3, 0.45, { bold: true, color: fg, max: 16, min: 10, valign: 'bottom' });
        if (o.s) this.label(s, o.s, rx + 0.15, ry + rh / 2, rw - 0.3, 0.4, { color: fg, max: 13, min: 9, valign: 'top' });
      } else this.label(s, o.t + (o.s ? `  ·  ${o.s}` : ''), rx + 0.18, ry + 0.04, rw - 0.36, iy - 0.06, { bold: true, align: 'left', color: fg, max: 14, min: 9 });
    });
    if (v.caption) this.label(s, v.caption, x, y + h - 0.48, w, 0.48, { color: this.C.accent6, max: 14, min: 11 });
  }

  async v_grid(s, v, x, y, w, h) { // heat map or matrix; v.rows: numbers or strings; v.colHead, v.rowHead
    const R = v.rows.length, Cn = v.rows[0].length, capH = v.caption ? 0.5 : 0;
    const hw = v.rowHead ? Math.min(1.6, w * 0.22) : 0, hh = v.colHead ? 0.4 : 0;
    const cell = Math.min((w - hw) / Cn, (h - capH - hh) / R);
    const gx = x + hw + (w - hw - cell * Cn) / 2, gy = y + hh + (h - capH - hh - cell * R) / 2;
    const nums = v.rows.flat().filter(c => typeof c === 'number');
    const lo = Math.min(...nums), hi = Math.max(...nums);
    if (v.colHead) v.colHead.forEach((t, c) => this.label(s, t, gx + c * cell, gy - 0.4, cell, 0.38, { bold: true, color: this.C.accent6, max: 12, min: 8 }));
    v.rows.forEach((row, r) => {
      if (v.rowHead) this.label(s, v.rowHead[r], gx - hw, gy + r * cell, hw - 0.08, cell, { bold: true, align: 'right', color: this.C.accent6, max: 12, min: 8 });
      row.forEach((val, c) => {
        const hot = (v.hot || []).some(([a, b]) => a === r && b === c);
        let fill = 'F1F5F9', tr = 0, fg = this.C.text1;
        if (v.heat && typeof val === 'number') { const t = hi === lo ? 0.5 : (Math.abs(val) - 0) / Math.max(Math.abs(lo), Math.abs(hi)); fill = val < 0 ? this.C.accent2 : this.C.accent1; tr = Math.round(90 - 75 * t); fg = t > 0.6 ? 'FFFFFF' : this.C.text1; }
        if (hot) { fill = this.C.accent1; tr = 0; fg = 'FFFFFF'; }
        s.addShape(this.pres.shapes.RECTANGLE, { x: gx + c * cell, y: gy + r * cell, w: cell, h: cell, fill: { color: fill, transparency: tr }, line: { color: 'FFFFFF', width: 1.5 } });
        this.label(s, String(val), gx + c * cell, gy + r * cell, cell, cell, { bold: hot, color: fg, max: Math.min(16, cell * 22), min: 8 });
      });
    });
    if (v.caption) this.label(s, v.caption, x, y + h - 0.48, w, 0.48, { color: this.C.accent6, max: 14, min: 11 });
  }

  async v_chart(s, v, x, y, w, h) {
    const P = this.pres, hex = [this.HEX.acc, this.HEX.sky, this.HEX.good, this.HEX.warn, this.HEX.bad, this.HEX.muted];
    const type = { line: P.charts.LINE, bar: P.charts.BAR, scatter: P.charts.SCATTER }[v.type];
    const base = {
      x, y, w, h, chartColors: v.colors || hex, showTitle: !!v.title, title: v.title, titleFontSize: 14, titleColor: this.HEX.text, titleFontFace: '+mn-lt',
      catAxisLabelColor: this.HEX.muted, valAxisLabelColor: this.HEX.muted, catAxisLabelFontFace: '+mn-lt', valAxisLabelFontFace: '+mn-lt', catAxisLabelFontSize: 12, valAxisLabelFontSize: 12,
      valGridLine: { color: 'E2E8F0', size: 0.75 }, catGridLine: { style: 'none' }, showLegend: v.data.length > 1 && v.type !== 'scatter' || !!v.legend, legendPos: 'b', legendFontSize: 12, legendFontFace: '+mn-lt', legendColor: this.HEX.text,
      showCatAxisTitle: !!v.xTitle, catAxisTitle: v.xTitle, showValAxisTitle: !!v.yTitle, valAxisTitle: v.yTitle, catAxisTitleColor: this.HEX.muted, valAxisTitleColor: this.HEX.muted, catAxisTitleFontSize: 12, valAxisTitleFontSize: 12,
      objectName: 'chart',
    };
    if (v.type === 'line') Object.assign(base, { lineSize: 2.5, lineDataSymbol: 'circle', lineDataSymbolSize: 6 });
    if (v.type === 'bar') Object.assign(base, { barDir: v.horizontal ? 'bar' : 'col', barGapWidthPct: 60, showValue: v.showValue !== false, dataLabelPosition: 'outEnd', dataLabelColor: this.HEX.text, dataLabelFontSize: 11, dataLabelFontFace: '+mn-lt', valAxisHidden: !!v.hideVal });
    if (v.type === 'bar') { // label decimals as written, not rounded to whole numbers
      const dp = Math.max(0, ...v.data.flatMap(d => d.values.map(n => ((String(n).split('.')[1]) || '').length)));
      if (dp > 0) base.dataLabelFormatCode = '0.' + '0'.repeat(Math.min(dp, 3));
    }
    if (v.type === 'scatter') Object.assign(base, { lineSize: 0, lineDataSymbol: 'circle', lineDataSymbolSize: 8, showLegend: !!v.legend });
    if (v.valMax !== undefined) base.valAxisMaxVal = v.valMax;
    if (v.valMin !== undefined) base.valAxisMinVal = v.valMin;
    s.addChart(type, v.data, base);
  }

  async v_cycle(s, v, x, y, w, h) {
    const n = v.items.length, capH = v.caption ? 0.5 : 0, H = h - capH;
    const sn = Math.sin(Math.PI / n), cx = x + w / 2, cy = y + H / 2, bw = Math.min(2.4, w * 0.3, (sn * w - 0.2) / (1 + sn) * 0.82), bh = Math.min(0.85, H * 0.18, (sn * H - 0.15) / (1 + sn));
    const rx = (w - bw) / 2 - 0.05, ry = (H - bh) / 2 - 0.05;
    const pts = v.items.map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
    if (v.center) { s.addShape(this.pres.shapes.OVAL, { x: cx - 0.85, y: cy - 0.85, w: 1.7, h: 1.7, fill: { color: this.C.accent1, transparency: 85 }, line: { type: 'none' } }); this.label(s, v.center, cx - 0.8, cy - 0.5, 1.6, 1.0, { bold: true, color: this.C.accent1, max: 15, min: 9 }); }
    for (let i = 0; i < n; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % n];
      const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      const sh = (px, py, ux, uy) => { const tx = Math.abs(ux) * bh > Math.abs(uy) * bw ? bw / 2 / Math.abs(ux) : bh / 2 / Math.abs(uy); return [px + ux * (tx + 0.06), py + uy * (tx + 0.06)]; };
      const a = sh(x1, y1, ux, uy), b = sh(x2, y2, -ux, -uy);
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.15) this.arrow(s, a[0], a[1], b[0], b[1], { color: this.HEX.accMid, w: 2.25 });
    }
    v.items.forEach((it, i) => {
      const [px, py] = pts[i], o = typeof it === 'string' ? { t: it } : it;
      s.addShape(this.pres.shapes.ROUNDED_RECTANGLE, { x: px - bw / 2, y: py - bh / 2, w: bw, h: bh, rectRadius: 0.12, fill: { color: i === (v.hot !== undefined ? v.hot : -1) ? this.C.accent1 : 'FFFFFF' }, line: { color: this.C.accent1, width: 1.5 } });
      this.label(s, `${i + 1}. ${o.t}`, px - bw / 2 + 0.05, py - bh / 2, bw - 0.1, bh, { bold: true, color: i === v.hot ? 'FFFFFF' : this.C.text1, max: 14, min: 9 });
    });
    if (v.caption) this.label(s, v.caption, x, y + h - 0.48, w, 0.48, { color: this.C.accent6, max: 14, min: 11 });
  }

  async v_fields(s, v, x, y, w, h) { // record split into labelled fields
    const parts = v.value.split(v.sep);
    const capH = v.caption ? 0.5 : 0;
    const sepW = 0.22;
    const widths = parts.map((p, i) => Math.max(textW(p || ' ', 15, false, true) + 0.25, textW(v.labels[i], 11, true) + 0.15, 0.55));
    // split into rows that fit the width
    const rows = [[]]; let acc = 0;
    widths.forEach((wd, i) => { if (acc + wd + sepW > w && rows[rows.length - 1].length) { rows.push([]); acc = 0; } rows[rows.length - 1].push(i); acc += wd + sepW; });
    const rowH = 1.25, total = rows.length * rowH + (rows.length - 1) * 0.3;
    if (total > h - capH + 1e-6) throw new Error(`Fields too wide on ${s._label}`);
    let yy = y + (h - capH - total) / 2;
    for (const row of rows) {
      const rw = row.reduce((a, i) => a + widths[i] + sepW, -sepW);
      let xx = x + (w - rw) / 2;
      row.forEach((i, k) => {
        const hot = (v.hot || []).includes(i);
        s.addShape(this.pres.shapes.ROUNDED_RECTANGLE, { x: xx, y: yy, w: widths[i], h: 0.58, rectRadius: 0.08, fill: { color: hot ? this.C.accent1 : this.HEX.accSoft }, line: { color: this.C.accent1, width: 1 } });
        this.text(s, [{ t: parts[i] || '(empty)', mono: true, b: true, color: hot ? 'FFFFFF' : parts[i] ? this.C.text1 : this.C.accent6 }], xx, yy, widths[i], 0.58, { max: 15, min: 9, align: 'center', valign: 'middle', register: false, gap: 0 });
        this.label(s, v.labels[i], xx - 0.05, yy + 0.64, widths[i] + 0.1, 0.5, { color: this.C.accent6, bold: true, max: 11, min: 8 });
        if (k < row.length - 1) this.label(s, v.sep, xx + widths[i], yy, sepW, 0.58, { bold: true, color: this.C.accent6, max: 16, min: 10 });
        xx += widths[i] + sepW;
      });
      yy += rowH + 0.3;
    }
    if (v.caption) this.label(s, v.caption, x, y + h - 0.48, w, 0.48, { color: this.C.accent6, max: 14, min: 11 });
  }

  async v_boxplot(s, v, x, y, w, h) {
    const capH = v.caption ? 0.5 : 0, H = h - capH;
    const sx = val => x + 0.3 + (val - v.lo) / (v.hi - v.lo) * (w - 0.6);
    const my = y + H * 0.42, bh = Math.min(1.1, H * 0.3);
    this.arrow(s, sx(v.min), my, sx(v.q1), my, { noHead: true, color: '64748B', w: 2 });
    this.arrow(s, sx(v.q3), my, sx(v.max), my, { noHead: true, color: '64748B', w: 2 });
    [v.min, v.max].forEach(val => this.arrow(s, sx(val), my - bh / 3, sx(val), my + bh / 3, { noHead: true, color: '64748B', w: 2 }));
    s.addShape(this.pres.shapes.RECTANGLE, { x: sx(v.q1), y: my - bh / 2, w: sx(v.q3) - sx(v.q1), h: bh, fill: { color: this.C.accent1, transparency: 80 }, line: { color: this.C.accent1, width: 1.5 } });
    this.arrow(s, sx(v.med), my - bh / 2, sx(v.med), my + bh / 2, { noHead: true, color: this.HEX.acc, w: 3 });
    (v.outliers || []).forEach(o => s.addShape(this.pres.shapes.OVAL, { x: sx(o) - 0.09, y: my - 0.09, w: 0.18, h: 0.18, fill: { color: this.C.accent4 }, line: { type: 'none' } }));
    const ly = my + bh / 2 + 0.15;
    [['min', v.min], ['Q1', v.q1], ['median', v.med], ['Q3', v.q3], ['max', v.max]].forEach(([t, val]) => this.label(s, `${t}\n${val}`.replace('\n', ' '), sx(val) - 0.6, ly, 1.2, 0.34, { color: this.C.accent6, max: 11, min: 8 }));
    (v.notes || []).forEach((t, i) => this.label(s, t, x, ly + 0.55 + i * 0.36, w, 0.34, { color: this.C.text1, max: 13, min: 9 }));
    if (v.caption) this.label(s, v.caption, x, y + h - 0.48, w, 0.48, { color: this.C.accent6, max: 14, min: 11 });
  }

  async v_gantt(s, v, x, y, w, h) { // request timing waterfall
    const capH = v.caption ? 0.5 : 0, n = v.bars.length, lw = Math.min(2.4, w * 0.3), rh = Math.min(0.55, (h - capH - 0.4) / n);
    const total = Math.max(...v.bars.map(b => b.start + b.dur));
    const sx = t => x + lw + t / total * (w - lw - 0.7);
    v.bars.forEach((b, i) => {
      const yy = y + i * rh;
      this.label(s, b.t, x, yy, lw - 0.1, rh, { align: 'right', bold: true, color: this.C.text1, max: 13, min: 9 });
      s.addShape(this.pres.shapes.ROUNDED_RECTANGLE, { x: sx(b.start), y: yy + rh * 0.18, w: Math.max(0.05, sx(b.start + b.dur) - sx(b.start)), h: rh * 0.64, rectRadius: 0.05, fill: { color: this.tone(b.tone) }, line: { type: 'none' } });
      this.label(s, `${b.dur} ${v.unit || 'ms'}`, sx(b.start + b.dur) + 0.05, yy, 0.8, rh, { align: 'left', color: this.C.accent6, max: 11, min: 8 });
    });
    this.arrow(s, sx(0), y + n * rh + 0.08, sx(total), y + n * rh + 0.08, { color: '94A3B8', w: 1.25 });
    this.label(s, `0 → ${total} ${v.unit || 'ms'}`, sx(0), y + n * rh + 0.12, 3, 0.3, { align: 'left', color: this.C.accent6, max: 11, min: 8 });
    if (v.caption) this.label(s, v.caption, x, y + h - 0.48, w, 0.48, { color: this.C.accent6, max: 14, min: 11 });
  }

  async v_split(s, v, x, y, w, h) { // visuals side by side (or stacked with v.vertical), each with an optional title
    const n = v.items.length, gap = 0.35, capH = v.caption ? 0.5 : 0, th = v.titles ? 0.45 : 0;
    const iw = v.vertical ? w : (w - gap * (n - 1)) / n, ih = v.vertical ? (h - capH - gap * (n - 1)) / n : h - capH;
    for (let i = 0; i < n; i++) {
      const ix = v.vertical ? x : x + i * (iw + gap), iy = v.vertical ? y + i * (ih + gap) : y;
      if (v.titles) this.label(s, v.titles[i], ix, iy, iw, 0.4, { bold: true, color: (v.tones || [])[i] ? this.tone(v.tones[i]) : this.C.accent1, max: 15, min: 10, align: v.vertical ? 'left' : 'center' });
      await this.visual(s, v.items[i], ix, iy + th, iw, ih - th);
    }
    if (v.caption) this.label(s, v.caption, x, y + h - 0.48, w, 0.48, { color: this.C.accent6, max: 14, min: 11 });
  }

  async v_icons(s, v, x, y, w, h) { // grid of icon tiles with labels
    const n = v.items.length, cols = v.cols || Math.min(n, 3), rows = Math.ceil(n / cols), gap = 0.2;
    const tw = (w - gap * (cols - 1)) / cols, th = (h - gap * (rows - 1)) / rows;
    for (let i = 0; i < n; i++) {
      const it = v.items[i], tx = x + (i % cols) * (tw + gap), ty = y + Math.floor(i / cols) * (th + gap);
      this.rect(s, tx, ty, tw, th, { fill: it.hot ? this.C.accent1 : 'F1F5F9', r: 0.14 });
      const d = Math.min(0.62, th * 0.4);
      await this.iconCircle(s, it.icon, tx + (tw - d) / 2, ty + th * 0.12, d, it.hot ? 'FFFFFF' : this.tone(it.tone), it.hot ? this.HEX.acc : 'FFFFFF');
      this.label(s, it.t, tx + 0.1, ty + th * 0.12 + d + 0.05, tw - 0.2, th * 0.3, { bold: true, color: it.hot ? 'FFFFFF' : this.C.text1, max: 15, min: 9.5 });
      if (it.s) this.label(s, it.s, tx + 0.1, ty + th * 0.12 + d + th * 0.3, tw - 0.2, th * 0.88 - d - th * 0.3 - 0.08, { color: it.hot ? 'FFFFFF' : this.C.accent6, max: 12.5, min: 8.5, valign: 'top' });
    }
  }

  async save(file) {
    await this.pres.writeFile({ fileName: file });
    await fixParagraphProps(file);
    const { applyTheme } = require(path.join(process.env.PPTX_SKILL, 'scripts', 'apply_theme.js'));
    await applyTheme(file, this.THEME);
    return this.slideNo;
  }
}

// pptxgenjs writes an <a:pPr> before every run of a multi-run paragraph. Only the first one, before any run, is
// valid OOXML; the later ones also reset bullets and indents in some renderers. Strip them from every slide.
async function fixParagraphProps(file) {
  const fs = require('fs');
  const JSZip = require('jszip');
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  const names = Object.keys(zip.files).filter(n => /^ppt\/(slides|slideLayouts)\/[^/]+\.xml$/.test(n));
  for (const n of names) {
    const xml = await zip.file(n).async('string');
    const out = xml.replace(/<a:p>([\s\S]*?)<\/a:p>/g, (m, inner) => {
      const first = inner.search(/<a:(r|br|fld)\b/);
      if (first < 0) return m;
      return '<a:p>' + inner.slice(0, first) + inner.slice(first).replace(/<a:pPr\b[^>]*\/>|<a:pPr\b[^>]*>[\s\S]*?<\/a:pPr>/g, '') + '</a:p>';
    });
    if (out !== xml) zip.file(n, out);
  }
  fs.writeFileSync(file, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
}

module.exports = { Deck, lineCount, textW };
