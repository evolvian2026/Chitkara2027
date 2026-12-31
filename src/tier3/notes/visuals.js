// SVG renderers for the Tier 3 notes PDFs. Each takes the same visual spec the slide decks use
// (src/tier3/slides/content/*.js) and returns an inline SVG string sized in CSS pixels.
// Text inside shapes is HTML in <foreignObject> with class "fit": a script in the page shrinks it
// until it fits its box, so labels wrap and never spill out.
const React = require('react');
const RDS = require('react-dom/server');
const Lu = require('react-icons/lu');
const { highlight } = require('./highlight');
const ART = require('../slides/illustrations');

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// **bold** and `code` inside plain strings
const md = s => esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');

function icon(name, size, color) {
  const C = Lu[name] || Lu.LuSparkles;
  return RDS.renderToStaticMarkup(React.createElement(C, { size, color, style: { display: 'block' } }));
}

class Canvas {
  constructor(T, W, H) { this.T = T; this.W = W; this.H = H; this.out = []; }
  add(s) { this.out.push(s); }
  rect(x, y, w, h, { fill = '#F1F5F9', stroke = 'none', sw = 1.2, r = 6, dash, op } = {}) {
    this.add(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash ? ' stroke-dasharray="5 4"' : ''}${op !== undefined ? ` fill-opacity="${op}"` : ''}/>`);
  }
  circle(cx, cy, r, { fill = '#FFF', stroke = 'none', sw = 1.4, op } = {}) {
    this.add(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${op !== undefined ? ` fill-opacity="${op}"` : ''}/>`);
  }
  ellipse(cx, cy, rx, ry, o = {}) {
    this.add(`<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${o.fill || '#FFF'}" stroke="${o.stroke || 'none'}" stroke-width="${o.sw || 1.2}"/>`);
  }
  line(x1, y1, x2, y2, { color = '#64748B', w = 1.4, dash, head = true, both = false } = {}) {
    this.add(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="${w}"${dash ? ' stroke-dasharray="5 4"' : ''} stroke-linecap="round"/>`);
    const hd = (ax, ay, bx, by) => {
      const L = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / L, uy = (by - ay) / L, s = 4 + w * 2;
      const p1 = [bx - ux * s * 1.6 + uy * s * 0.75, by - uy * s * 1.6 - ux * s * 0.75], p2 = [bx - ux * s * 1.6 - uy * s * 0.75, by - uy * s * 1.6 + ux * s * 0.75];
      this.add(`<path d="M${bx.toFixed(1)} ${by.toFixed(1)} L${p1[0].toFixed(1)} ${p1[1].toFixed(1)} L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}Z" fill="${color}"/>`);
    };
    if (head) hd(x1, y1, x2, y2);
    if (both) hd(x2, y2, x1, y1);
  }
  // HTML label in a box; class fit shrinks it to fit
  label(x, y, w, h, html, { size = 11, bold = false, color, align = 'center', valign = 'middle', min = 6.5, mono = false, cls = '' } = {}) {
    if (w <= 2 || h <= 2) return;
    const jc = { top: 'flex-start', middle: 'center', bottom: 'flex-end' }[valign];
    const ta = align;
    this.add(`<foreignObject x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"><div xmlns="http://www.w3.org/1999/xhtml" class="fo fit ${cls}" data-min="${min}" style="width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;justify-content:${jc};text-align:${ta};font-size:${size}px;${bold ? 'font-weight:650;' : ''}${color ? `color:${color};` : ''}${mono ? 'font-family:var(--mono);' : ''}"><span>${html}</span></div></foreignObject>`);
  }
  html(x, y, w, h, inner) {
    this.add(`<foreignObject x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${w.toFixed(1)}px;height:${h.toFixed(1)}px">${inner}</div></foreignObject>`);
  }
  svg() { return `<svg class="fig" xmlns="http://www.w3.org/2000/svg" width="${this.W}" height="${Math.ceil(this.H)}" viewBox="0 0 ${this.W} ${Math.ceil(this.H)}">${this.out.join('')}</svg>`; }
}

function tone(T, t) {
  return { acc: T.acc, good: '#059669', bad: '#DC2626', warn: '#D97706', sky: '#0284C7', muted: '#64748B', dark: '#0F172A' }[t] || T.acc;
}

// ---------------- renderers ----------------
const R = {};

R.boxes = (v, T, W, H) => {
  const c = new Canvas(T, W, H);
  let x = 0, y = 0, w = W, h = H;
  const capH = v.caption ? 26 : 0;
  if (v.frame === 'browser') {
    c.rect(0, 0, W, H - capH, { fill: '#FFF', stroke: '#CBD5E1', r: 9 });
    c.rect(0.6, 0.6, W - 1.2, 24, { fill: '#F1F5F9', r: 9 });
    ['#F87171', '#FBBF24', '#34D399'].forEach((col, i) => c.circle(14 + i * 13, 12.5, 4, { fill: col }));
    if (v.url) c.label(56, 3, Math.min(260, W - 70), 19, esc(v.url), { size: 9, color: '#64748B', align: 'left' });
    y = 32; h = H - 40;
  }
  const gh = h - capH;
  const box = n => ({ x: x + n.x / 100 * w, y: y + n.y / 100 * gh, w: n.w / 100 * w, h: n.h / 100 * gh });
  const byId = Object.fromEntries(v.nodes.map(n => [n.id, n]));
  const labels = [];
  for (const e of v.edges || []) {
    const A = box(byId[e.a]), B = box(byId[e.b]);
    const ac = [A.x + A.w / 2, A.y + A.h / 2], bc = [B.x + B.w / 2, B.y + B.h / 2];
    const side = (Rb, to, forced) => {
      const f = forced || (Math.abs(to[0] - (Rb.x + Rb.w / 2)) / Rb.w > Math.abs(to[1] - (Rb.y + Rb.h / 2)) / Rb.h ? (to[0] > Rb.x + Rb.w / 2 ? 'r' : 'l') : (to[1] > Rb.y + Rb.h / 2 ? 'b' : 't'));
      return { r: [Rb.x + Rb.w, Rb.y + Rb.h / 2], l: [Rb.x, Rb.y + Rb.h / 2], b: [Rb.x + Rb.w / 2, Rb.y + Rb.h], t: [Rb.x + Rb.w / 2, Rb.y] }[f];
    };
    let p1 = side(A, bc, e.from), p2 = side(B, ac, e.to);
    if (e.offset) { const o = e.offset * 96 * (gh / 400); p1 = [p1[0], p1[1] + o]; p2 = [p2[0], p2[1] + o]; }
    const col = e.tone ? tone(T, e.tone) : '#64748B';
    c.line(p1[0], p1[1], p2[0], p2[1], { color: col, dash: e.dash, both: e.both, head: !e.noHead, w: 1.4 });
    if (e.t) labels.push({ e, p1, p2, col });
  }
  for (const n of v.nodes) {
    const r = box(n), t = n.tone;
    const fill = t === 'dark' ? '#0F172A' : t === 'acc' ? T.acc : t === 'soft' ? T.accSoft : t === 'good' ? '#D1FAE5' : t === 'bad' ? '#FEE2E2' : t === 'warn' ? '#FEF3C7' : t === 'ghost' ? 'none' : '#F1F5F9';
    const fg = t === 'dark' || t === 'acc' ? '#FFFFFF' : '#1E293B';
    const stroke = t === 'acc' || t === 'soft' ? T.acc : t === 'dark' ? 'none' : t === 'good' ? '#6EE7B7' : t === 'bad' ? '#FCA5A5' : t === 'warn' ? '#FCD34D' : '#CBD5E1';
    if (n.shape === 'circle') c.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, r.h / 2, { fill: fill === 'none' ? '#FFF' : fill, stroke, sw: 1.2 });
    else if (n.shape === 'cyl') {
      const e = Math.min(r.h * 0.18, 9);
      c.add(`<path d="M${r.x} ${r.y + e} L${r.x} ${r.y + r.h - e} A${r.w / 2} ${e} 0 0 0 ${r.x + r.w} ${r.y + r.h - e} L${r.x + r.w} ${r.y + e}" fill="${fill === 'none' ? '#F1F5F9' : fill}" stroke="${stroke === 'none' ? '#94A3B8' : stroke}" stroke-width="1.2"/>`);
      c.ellipse(r.x + r.w / 2, r.y + e, r.w / 2, e, { fill: fill === 'none' ? '#F1F5F9' : fill, stroke: stroke === 'none' ? '#94A3B8' : stroke });
    } else c.rect(r.x, r.y, r.w, r.h, { fill, stroke, r: Math.min(7, r.h / 4), dash: t === 'ghost' });
    const pad = 4;
    let ty = r.y, th = r.h;
    if (n.icon) { const s = Math.min(18, r.h * 0.32); c.html(r.x + r.w / 2 - s / 2, r.y + 4, s, s, icon(n.icon, s, fg === '#FFFFFF' ? '#FFFFFF' : T.acc)); ty += s + 4; th -= s + 6; }
    if (n.label === 'top') c.label(r.x + pad, r.y + 2, r.w - 2 * pad, 18, esc(n.t), { bold: true, size: 10, color: t === 'ghost' ? '#64748B' : fg, align: 'left' });
    else if (n.s) {
      c.label(r.x + pad, ty + 1, r.w - 2 * pad, th * 0.52 - 1, esc(n.t), { bold: true, size: 11, color: fg, valign: 'bottom' });
      c.label(r.x + pad, ty + th * 0.52, r.w - 2 * pad, th * 0.48 - 2, esc(n.s), { size: 9.5, color: fg === '#FFFFFF' ? '#E2E8F0' : '#64748B', valign: 'top' });
    } else c.label(r.x + pad, ty + 2, r.w - 2 * pad, th - 4, esc(n.t), { bold: true, size: 11, color: fg });
  }
  for (const { e, p1, p2, col } of labels) {
    const mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
    const lw = Math.min(150, Math.max(30, String(e.t).length * 5.6 + 12)), ly = e.labelBelow ? my + 3 : my - 19;
    c.rect(mx - lw / 2, ly, lw, 16, { fill: '#FFFFFF', r: 4 });
    c.label(mx - lw / 2, ly, lw, 16, esc(e.t), { size: 9, color: e.tone ? col : '#1E293B' });
  }
  if (v.caption) c.label(0, H - capH + 2, W, capH - 2, md(v.caption), { size: 10, color: '#64748B' });
  return c.svg();
};

R.flow = (v, T, W, H) => {
  const n = v.steps.length, vert = v.vertical, nodes = [], edges = [];
  const gapP = vert ? 8 : (n > 4 ? 5 : 7), size = (100 - gapP * (n - 1)) / n;
  v.steps.forEach((st, i) => {
    const o = typeof st === 'string' ? { t: st } : st;
    nodes.push(vert ? { id: 'n' + i, x: 8, y: i * (size + gapP), w: 84, h: size, ...o } : { id: 'n' + i, x: i * (size + gapP), y: v.y || 22, w: size, h: v.h || 56, ...o });
    if (i) edges.push({ a: 'n' + (i - 1), b: 'n' + i, t: (v.labels || [])[i - 1] });
  });
  return R.boxes({ nodes, edges, caption: v.caption }, T, W, vert ? Math.max(H, n * 62) : Math.min(H, 220));
};

R.tree = (v, T, W, H) => {
  const nodes = v.nodes, depthOf = i => Math.floor(Math.log2(i + 1)), maxD = depthOf(nodes.length - 1);
  const capH = v.caption ? 26 : 0;
  const rr = Math.min(17, W / Math.pow(2, maxD) * 0.36);
  const levelH = Math.max(2.6 * rr + 14, Math.min(70, (H - capH - 10) / (maxD + 1)));
  H = capH + 10 + levelH * (maxD + 1) + 4;
  const c = new Canvas(T, W, H);
  const pos = i => { const d = depthOf(i), k = i - (Math.pow(2, d) - 1), slots = Math.pow(2, d); return [(k + 0.5) * W / slots, 6 + d * levelH + rr]; };
  const hotE = new Set((v.hotEdges || []).map(([a, b]) => a + '-' + b));
  nodes.forEach((val, i) => {
    if (val === null || i === 0) return;
    const p = Math.floor((i - 1) / 2); if (nodes[p] === null) return;
    const [x1, y1] = pos(p), [x2, y2] = pos(i), hot = hotE.has(p + '-' + i);
    c.line(x1, y1, x2, y2, { head: false, color: hot ? T.acc : '#A3AEBF', w: hot ? 2.6 : 1.3 });
  });
  nodes.forEach((val, i) => {
    if (val === null) return;
    const [cx, cy] = pos(i), hot = (v.hot || []).includes(i), soft = (v.soft || []).includes(i);
    c.circle(cx, cy, rr, { fill: hot ? T.acc : soft ? T.accSoft : '#FFFFFF', stroke: hot || soft ? T.acc : '#94A3B8', sw: 1.4 });
    c.label(cx - rr, cy - rr, 2 * rr, 2 * rr, esc(val), { bold: true, size: Math.min(12, rr * 0.8), color: hot ? '#FFF' : '#1E293B' });
    if (v.labels && v.labels[i] !== undefined) c.label(cx - 40, cy + rr + 1, 80, 14, esc(v.labels[i]), { size: 9, bold: true, color: T.acc });
  });
  if (v.caption) c.label(0, H - capH, W, capH, md(v.caption), { size: 10, color: '#64748B' });
  return c.svg();
};

R.array = (v, T, W) => {
  const rows = v.rows || [{ values: v.values, hot: v.hot, dim: v.dim, pointers: v.pointers, window: v.window, indices: v.indices !== false, label: v.label, refs: v.refs }];
  const labW = rows.some(r => r.label) ? Math.min(120, W * 0.24) : 0;
  const maxN = Math.max(...rows.map(r => r.values.length));
  const cell = Math.min(46, (W - labW - 6) / maxN);
  const blk = r => (r.pointers ? 34 : 4) + cell + (r.indices !== false ? 17 : 5) + (r.refs ? 52 : 0);
  const capH = v.caption ? 26 : 0;
  const H = rows.reduce((a, r) => a + blk(r), 0) + (rows.length - 1) * 12 + capH + 4;
  const c = new Canvas(T, W, H);
  let yy = 2;
  for (const r of rows) {
    const n = r.values.length, x0 = labW + (W - labW - n * cell) / 2, top = yy + (r.pointers ? 34 : 4);
    if (r.label) c.label(0, top, labW - 8, cell, esc(r.label), { size: 10.5, bold: true, color: '#64748B', align: 'right' });
    if (r.window) c.rect(x0 + r.window[0] * cell - 3, top - 3, (r.window[1] - r.window[0] + 1) * cell + 6, cell + 6, { fill: T.acc, op: 0.12, stroke: T.acc, sw: 1.6, r: 6 });
    r.values.forEach((val, i) => {
      const hot = (r.hot || []).includes(i), dim = (r.dim || []).includes(i);
      c.rect(x0 + i * cell + 2, top, cell - 4, cell, { fill: hot ? T.acc : dim ? '#F8FAFC' : '#F1F5F9', stroke: hot ? T.acc : '#CBD5E1', r: 5 });
      c.label(x0 + i * cell + 3, top + 1, cell - 6, cell - 2, esc(val), { bold: true, size: Math.min(13, cell * 0.36), color: hot ? '#FFF' : dim ? '#A3AEBF' : '#1E293B' });
      if (r.indices !== false) c.label(x0 + i * cell, top + cell + 1, cell, 14, String(i), { size: 8.5, color: '#64748B' });
    });
    (r.pointers || []).forEach(p => {
      const cx = x0 + p.i * cell + cell / 2;
      c.label(cx - 45, yy, 90, 15, esc(p.t), { size: 9.5, bold: true, color: tone(T, p.tone) });
      c.line(cx, yy + 16, cx, top - 2, { color: tone(T, p.tone), w: 1.4 });
    });
    if (r.refs) r.refs.forEach((t, i) => {
      const cx = x0 + i * cell + cell / 2, ry = top + cell + 22;
      c.line(cx, top + cell / 2 + 3, cx, ry, { color: '#64748B', w: 1.1 });
      c.rect(cx - cell / 2 + 2, ry, cell - 4, 24, { fill: '#FFF', stroke: T.acc, r: 4 });
      c.label(cx - cell / 2 + 3, ry, cell - 6, 24, esc(t), { size: 8.5 });
    });
    yy += blk(r) + 12;
  }
  if (v.caption) c.label(0, H - capH, W, capH, md(v.caption), { size: 10, color: '#64748B' });
  return c.svg();
};

R.terminal = (v, T, W, H) => {
  const lines = v.lines;
  const bar = 22, lh = 14.5;
  const hh = Math.max(H || 0, bar + 12 + lines.length * lh);
  const c = new Canvas(T, W, hh);
  c.rect(0, 0, W, hh, { fill: '#0B1220', stroke: '#334155', r: 8 });
  ['#F87171', '#FBBF24', '#34D399'].forEach((col, i) => c.circle(13 + i * 12, 11, 3.6, { fill: col }));
  c.label(52, 2, W - 60, 18, esc(v.title || 'Terminal'), { size: 9, color: '#94A3B8', align: 'left' });
  const body = lines.map(l => {
    const isCmd = /^(\$|#|>|>>>|PS>) /.test(l) || /^[\w.-]+@[\w.-]+.*[$#] /.test(l);
    return `<div style="color:${isCmd ? T.accMid : '#CBD5E1'}">${esc(l) || '&#160;'}</div>`;
  }).join('');
  c.html(12, bar + 2, W - 20, hh - bar - 6, `<div class="term fitw" data-min="6">${body}</div>`);
  return c.svg();
};

R.code = (v, T, W) => {
  const lines = v.code.replace(/\n$/, '').split('\n');
  const H = 26 + lines.length * 13.5 + 10;
  const c = new Canvas(T, W, H);
  c.rect(0, 0, W, H, { fill: '#0F172A', r: 8 });
  c.html(10, 22, W - 18, H - 26, `<pre class="codepre fitw" data-min="6">${lines.map(l => highlight(l, v.lang)).join('\n')}</pre>`);
  return c.svg();
};

R.seq = (v, T, W, H) => {
  const n = v.actors.length, colW = W / n, headH = 26, capH = v.caption ? 26 : 0;
  const m = v.msgs.length, step = 30;
  H = headH + 12 + m * step + capH + 6;
  const c = new Canvas(T, W, H);
  const xs = v.actors.map((_, i) => colW * (i + 0.5));
  v.actors.forEach((a, i) => {
    const bw = Math.min(colW - 8, 130);
    c.rect(xs[i] - bw / 2, 0, bw, headH, { fill: i === 0 ? T.acc : '#0F172A', r: 6 });
    c.label(xs[i] - bw / 2 + 3, 1, bw - 6, headH - 2, esc(a), { bold: true, size: 10.5, color: '#FFF' });
    c.line(xs[i], headH, xs[i], H - capH - 2, { head: false, dash: true, color: '#CBD5E1', w: 1.1 });
  });
  v.msgs.forEach((g, k) => {
    const yy = headH + 12 + step * (k + 0.66), x1 = xs[g.a], x2 = xs[g.b];
    const col = g.tone ? tone(T, g.tone) : '#1E293B';
    if (g.a === g.b) { c.label(x1 + 5, yy - 16, colW - 10, 15, esc(g.t), { size: 9.5, color: col, align: 'left' }); return; }
    c.line(x1, yy, x2, yy, { color: col, dash: g.dash, w: 1.4 });
    c.label(Math.min(x1, x2) + 3, yy - 17, Math.abs(x2 - x1) - 6, 15, esc(g.t), { size: 9.5, color: col });
  });
  if (v.caption) c.label(0, H - capH, W, capH, md(v.caption), { size: 10, color: '#64748B' });
  return c.svg();
};

R.layers = (v, T, W) => {
  const n = v.items.length, lh = 36, gap = 6, capH = v.caption ? 26 : 0, H = n * lh + (n - 1) * gap + capH;
  const c = new Canvas(T, W, H);
  v.items.forEach((it, i) => {
    const o = typeof it === 'string' ? { t: it } : it, yy = i * (lh + gap);
    const fill = o.tone === 'acc' ? T.acc : o.tone === 'dark' ? '#0F172A' : i % 2 ? T.accSoft : '#F1F5F9';
    const fg = o.tone === 'acc' || o.tone === 'dark' ? '#FFF' : '#1E293B';
    c.rect(0, yy, W, lh, { fill, stroke: o.tone ? fill : '#CBD5E1', r: 6 });
    if (o.s) { c.label(10, yy, W * 0.34, lh, esc(o.t), { bold: true, size: 11, color: fg, align: 'left' }); c.label(W * 0.36, yy, W * 0.62, lh, esc(o.s), { size: 10, color: fg === '#FFF' ? '#E2E8F0' : '#334155', align: 'left' }); }
    else c.label(10, yy, W - 20, lh, esc(o.t), { bold: true, size: 11, color: fg });
  });
  if (v.caption) c.label(0, H - capH, W, capH, md(v.caption), { size: 10, color: '#64748B' });
  return c.svg();
};

R.filetree = (v, T, W) => {
  const n = v.items.length, rh = 21, capH = v.caption ? 26 : 0, H = n * rh + 14 + capH;
  const c = new Canvas(T, W, H);
  c.rect(0, 0, W, n * rh + 12, { fill: '#F8FAFC', stroke: '#E2E8F0', r: 8 });
  const nameW = W * 0.45;
  v.items.forEach((it, i) => {
    const yy = 6 + i * rh, ix = 10 + (it.d || 0) * 16, isDir = /\/$/.test(it.t);
    c.html(ix, yy + 4, 13, 13, icon(isDir ? 'LuFolder' : 'LuFileText', 13, it.hot ? T.acc : '#64748B'));
    c.label(ix + 17, yy, nameW - ix - 17, rh, esc(it.t), { mono: true, size: 10, bold: !!it.hot, color: it.hot ? T.acc : '#1E293B', align: 'left' });
    if (it.s) c.label(nameW + 4, yy, W - nameW - 12, rh, esc(it.s), { size: 9.5, color: '#64748B', align: 'left' });
  });
  if (v.caption) c.label(0, H - capH, W, capH, md(v.caption), { size: 10, color: '#64748B' });
  return c.svg();
};

R.nested = (v, T, W) => {
  const n = v.items.length, capH = v.caption ? 26 : 0, H = 70 + n * 44 + capH, HH = H - capH;
  const c = new Canvas(T, W, H);
  const iy = 22, ix = 18;
  v.items.forEach((it, i) => {
    const o = typeof it === 'string' ? { t: it } : it, last = i === n - 1;
    const rx = i * ix, ry = i * iy, rw = W - 2 * i * ix, rh = HH - 2 * i * iy;
    c.rect(rx, ry, rw, rh, { fill: T.acc, op: Math.min(1, 0.12 + i * 0.26), stroke: '#FFF', sw: 1.5, r: 10 });
    const fg = i >= n - 2 ? '#FFF' : '#1E293B';
    if (last) c.label(rx + 8, ry + 4, rw - 16, rh - 8, `<b>${esc(o.t)}</b>${o.s ? `<br>${esc(o.s)}` : ''}`, { size: 11, color: fg });
    else c.label(rx + 10, ry + 2, rw - 20, iy - 3, esc(o.t + (o.s ? `  ·  ${o.s}` : '')), { bold: true, size: 10, color: fg, align: 'left' });
  });
  if (v.caption) c.label(0, H - capH, W, capH, md(v.caption), { size: 10, color: '#64748B' });
  return c.svg();
};

R.grid = (v, T, W) => {
  const Rn = v.rows.length, Cn = v.rows[0].length, capH = v.caption ? 26 : 0;
  const hw = v.rowHead ? Math.min(100, W * 0.22) : 0, hh = v.colHead ? 20 : 0;
  const cell = Math.min(46, (W - hw) / Cn);
  const H = hh + cell * Rn + capH + 4;
  const c = new Canvas(T, W, H);
  const gx = hw + (W - hw - cell * Cn) / 2, gy = hh;
  const nums = v.rows.flat().filter(x => typeof x === 'number');
  const amax = Math.max(1e-9, ...nums.map(Math.abs));
  if (v.colHead) v.colHead.forEach((t, k) => c.label(gx + k * cell, 0, cell, hh, esc(t), { bold: true, size: 9, color: '#64748B' }));
  v.rows.forEach((row, r) => {
    if (v.rowHead) c.label(gx - hw, gy + r * cell, hw - 5, cell, esc(v.rowHead[r]), { bold: true, size: 9, color: '#64748B', align: 'right' });
    row.forEach((val, k) => {
      const hot = (v.hot || []).some(([a, b]) => a === r && b === k);
      let fill = '#F1F5F9', op = 1, fg = '#1E293B';
      if (v.heat && typeof val === 'number') { const t = Math.abs(val) / amax; fill = val < 0 ? '#0EA5E9' : T.acc; op = 0.1 + 0.75 * t; fg = t > 0.6 ? '#FFF' : '#1E293B'; }
      if (hot) { fill = T.acc; op = 1; fg = '#FFF'; }
      c.rect(gx + k * cell, gy + r * cell, cell, cell, { fill, op, stroke: '#FFF', sw: 1.5, r: 0 });
      c.label(gx + k * cell + 1, gy + r * cell + 1, cell - 2, cell - 2, esc(val), { size: Math.min(11, cell * 0.36), bold: hot, color: fg });
    });
  });
  if (v.caption) c.label(0, H - capH, W, capH, md(v.caption), { size: 10, color: '#64748B' });
  return c.svg();
};

function niceTicks(lo, hi, n = 5) {
  if (lo === hi) { hi = lo + 1; }
  const span = hi - lo, raw = span / n, mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map(k => k * mag).find(s => span / s <= n) || 10 * mag;
  const a = Math.floor(lo / step) * step, b = Math.ceil(hi / step) * step, out = [];
  for (let t = a; t <= b + step / 1e6; t += step) out.push(+t.toFixed(10));
  return out;
}
const fmt = (n, dp) => dp > 0 ? Number(n).toFixed(dp) : Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });

R.chart = (v, T, W, H) => {
  H = Math.max(200, Math.min(H || 280, 300));
  const c = new Canvas(T, W, H);
  const cols = v.colors ? v.colors.map(x => '#' + x.replace('#', '')) : [T.acc, '#0EA5E9', '#10B981', '#F59E0B', '#EF4444', '#64748B'];
  const titleH = v.title ? 20 : 0;
  const scatter = v.type === 'scatter';
  const series = scatter ? v.data.slice(1) : v.data;
  const legend = (series.length > 1 && !scatter) || (scatter && v.legend);
  const legH = legend ? 18 : 0, xtH = v.xTitle ? 16 : 0;
  if (v.title) c.label(0, 0, W, 18, esc(v.title), { bold: true, size: 11, color: '#1E293B' });
  const horiz = v.type === 'bar' && v.horizontal;
  const labels = scatter ? v.data[0].values.map(String) : (v.data[0].labels || []).map(String);
  const all = series.flatMap(s => s.values);
  let lo = v.valMin !== undefined ? v.valMin : Math.min(0, ...all), hi = v.valMax !== undefined ? v.valMax : Math.max(...all);
  if (v.type === 'line' && v.valMin === undefined) {
    const mn = Math.min(...all), mx = Math.max(...all);
    lo = mn > 0 && mn < 0.5 * mx ? 0 : mn - (mx - mn) * 0.2; // keep zero unless it flattens the curve
  }
  if (v.type === 'bar' && v.valMax === undefined) hi = hi + (hi - lo) * 0.12;
  const ticks = niceTicks(lo, hi);
  if (v.valMin === undefined) lo = Math.min(lo, ticks[0]);
  hi = v.valMax !== undefined ? v.valMax : ticks[ticks.length - 1];
  const tks = ticks.filter(t => t >= lo - 1e-9 && t <= hi + 1e-9);
  const tstep = tks.length > 1 ? tks[1] - tks[0] : 1, tdp = tstep >= 1 ? 0 : Math.min(4, Math.ceil(-Math.log10(tstep) - 1e-9) + (String(+tstep.toPrecision(3)).replace(/^0\.0*/, '').length > 1 ? 1 : 0));
  const dp = Math.max(0, ...all.map(n => ((String(n).split('.')[1]) || '').length));
  const yTitleW = v.yTitle ? 16 : 0;
  const maxLab = Math.max(...labels.map(l => l.length), 1);
  const axW = horiz ? Math.min(W * 0.32, 10 + maxLab * 5.6) : 36 + yTitleW;
  const xlH = horiz ? 16 : (maxLab > 10 ? 28 : 16);
  const px0 = axW, px1 = W - 10, py0 = titleH + 8, py1 = H - legH - xtH - xlH - 4;
  if (v.yTitle) c.add(`<text x="9" y="${(py0 + py1) / 2}" transform="rotate(-90 9 ${(py0 + py1) / 2})" font-size="9.5" fill="#64748B" text-anchor="middle">${esc(v.yTitle)}</text>`);
  if (v.xTitle) c.label(px0, H - legH - xtH, px1 - px0, xtH, esc(v.xTitle), { size: 9.5, color: '#64748B' });
  const valPos = val => horiz ? px0 + (val - lo) / (hi - lo) * (px1 - px0) : py1 - (val - lo) / (hi - lo) * (py1 - py0);
  if (!v.hideVal) tks.forEach(t => {
    if (horiz) { const x = valPos(t); c.line(x, py0, x, py1, { head: false, color: '#E2E8F0', w: 0.8 }); c.add(`<text x="${x}" y="${py1 + 12}" font-size="8.5" fill="#64748B" text-anchor="middle">${fmt(t, tdp)}</text>`); }
    else { const y = valPos(t); c.line(px0, y, px1, y, { head: false, color: '#E2E8F0', w: 0.8 }); c.add(`<text x="${px0 - 5}" y="${y + 3}" font-size="8.5" fill="#64748B" text-anchor="end">${fmt(t, tdp)}</text>`); }
  });
  if (horiz) c.line(px0, py0, px0, py1, { head: false, color: '#94A3B8', w: 1 }); else c.line(px0, valPos(Math.max(lo, 0)), px1, valPos(Math.max(lo, 0)), { head: false, color: '#94A3B8', w: 1 });
  const n = labels.length;
  if (v.type === 'bar') {
    const band = (horiz ? (py1 - py0) : (px1 - px0)) / n, k = series.length, bw = band * 0.62 / k;
    labels.forEach((lab, i) => {
      if (horiz) c.label(0, py0 + i * band, axW - 6, band, esc(lab), { size: 9, color: '#475569', align: 'right' });
      else c.label(px0 + i * band, py1 + 3, band, xlH, esc(lab), { size: 8.5, color: '#475569', valign: 'top' });
      series.forEach((s, j) => {
        const val = s.values[i], col = cols[j % cols.length];
        if (horiz) {
          const y = py0 + i * band + band * 0.19 + j * bw, x0 = valPos(Math.max(lo, 0)), x1 = valPos(val);
          c.rect(Math.min(x0, x1), y, Math.abs(x1 - x0), bw, { fill: col, r: 2 });
          if (v.showValue !== false) c.add(`<text x="${Math.max(x0, x1) + 3}" y="${y + bw / 2 + 3}" font-size="8.5" fill="#1E293B">${fmt(val, dp)}</text>`);
        } else {
          const x = px0 + i * band + band * 0.19 + j * bw, y0 = valPos(Math.max(lo, 0)), y1 = valPos(val);
          c.rect(x, Math.min(y0, y1), bw, Math.abs(y1 - y0), { fill: col, r: 2 });
          if (v.showValue !== false) c.add(`<text x="${x + bw / 2}" y="${Math.min(y0, y1) - 3}" font-size="8.5" fill="#1E293B" text-anchor="middle">${fmt(val, dp)}</text>`);
        }
      });
    });
  } else if (v.type === 'line') {
    const xAt = i => px0 + (n === 1 ? (px1 - px0) / 2 : 12 + i * (px1 - px0 - 24) / (n - 1));
    labels.forEach((lab, i) => { const bw = Math.min(70, (px1 - px0) / n + 10); c.label(xAt(i) - bw / 2, py1 + 3, bw, xlH, esc(lab), { size: 8.5, color: '#475569', valign: 'top' }); });
    series.forEach((s, j) => {
      const col = cols[j % cols.length];
      const pts = s.values.map((val, i) => val === null || val === undefined ? null : [xAt(i), valPos(val)]);
      const d = pts.reduce((a, p, i) => p ? a + (a && pts[i - 1] ? ' L' : (a ? ' M' : 'M')) + p[0].toFixed(1) + ' ' + p[1].toFixed(1) : a, '');
      c.add(`<path d="${d}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linejoin="round"/>`);
      pts.forEach(p => p && c.circle(p[0], p[1], 3, { fill: col }));
    });
  } else if (scatter) {
    const xs = v.data[0].values, xlo = Math.min(...xs), xhi = Math.max(...xs), xt = niceTicks(xlo, xhi);
    const xa = xt[0], xb = xt[xt.length - 1], xAt = x => px0 + 6 + (x - xa) / (xb - xa) * (px1 - px0 - 12);
    xt.forEach(t => c.add(`<text x="${xAt(t)}" y="${py1 + 12}" font-size="8.5" fill="#64748B" text-anchor="middle">${fmt(t, 0)}</text>`));
    series.forEach((s, j) => {
      const col = cols[j % cols.length], isLine = /line|fit|ŷ/i.test(s.name);
      const pts = s.values.map((y, i) => [xAt(xs[i]), valPos(y)]);
      if (isLine) c.add(`<path d="M${pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L')}" fill="none" stroke="${col}" stroke-width="2" stroke-dasharray="6 4"/>`);
      else pts.forEach(p => c.circle(p[0], p[1], 3.6, { fill: col, op: 0.9 }));
    });
  }
  if (legend) {
    const items = series.map((s, j) => `<span style="display:inline-flex;align-items:center;margin:0 7px"><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${cols[j % cols.length]};margin-right:4px"></i>${esc(s.name)}</span>`).join('');
    c.label(0, H - legH, W, legH, items, { size: 9, color: '#334155' });
  }
  return c.svg();
};

R.cycle = (v, T, W, H) => {
  H = Math.max(260, Math.min(H || 320, 330));
  const n = v.items.length, capH = v.caption ? 26 : 0, HH = H - capH;
  const c = new Canvas(T, W, H);
  const sn = Math.sin(Math.PI / n), cx = W / 2, cy = HH / 2;
  const bw = Math.min(150, W * 0.3, (sn * W - 14) / (1 + sn) * 0.82), bh = Math.min(46, HH * 0.18);
  const rx = (W - bw) / 2 - 4, ry = (HH - bh) / 2 - 4;
  const pts = v.items.map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  if (v.center) { c.circle(cx, cy, 44, { fill: T.acc, op: 0.14 }); c.label(cx - 42, cy - 26, 84, 52, esc(v.center), { bold: true, size: 11, color: T.acc }); }
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % n];
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const sh = (px, py, ux, uy) => { const t = Math.abs(ux) * bh > Math.abs(uy) * bw ? bw / 2 / Math.abs(ux) : bh / 2 / Math.abs(uy); return [px + ux * (t + 4), py + uy * (t + 4)]; };
    const a = sh(x1, y1, ux, uy), b = sh(x2, y2, -ux, -uy);
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 10) c.line(a[0], a[1], b[0], b[1], { color: T.accMid, w: 1.8 });
  }
  v.items.forEach((it, i) => {
    const [px, py] = pts[i], o = typeof it === 'string' ? { t: it } : it, hot = i === v.hot;
    c.rect(px - bw / 2, py - bh / 2, bw, bh, { fill: hot ? T.acc : '#FFF', stroke: T.acc, sw: 1.3, r: 7 });
    c.label(px - bw / 2 + 4, py - bh / 2 + 2, bw - 8, bh - 4, esc(`${i + 1}. ${o.t}`), { bold: true, size: 10.5, color: hot ? '#FFF' : '#1E293B' });
  });
  if (v.caption) c.label(0, H - capH, W, capH, md(v.caption), { size: 10, color: '#64748B' });
  return c.svg();
};

R.stack = (v, T, W) => {
  const hasHeap = !!v.heap, sw = hasHeap ? W * 0.42 : Math.min(W, 260), sx = hasHeap ? 0 : (W - sw) / 2;
  const n = v.frames.length, fh = 32, top = 22;
  const m = hasHeap ? v.heap.length : 0, oh = 38;
  const capH = v.caption ? 26 : 0;
  const H = Math.max(top + n * (fh + 5), top + 10 + m * (oh + 9)) + 8 + capH;
  const c = new Canvas(T, W, H);
  c.label(sx, 0, sw, 18, esc(v.title || 'Call stack'), { bold: true, size: 11, color: T.acc });
  const fpos = [];
  v.frames.forEach((f, i) => {
    const fy = top + i * (fh + 5), hot = i === (v.hot !== undefined ? v.hot : 0), ft = typeof f === 'string' ? { t: f } : f;
    c.rect(sx, fy, sw, fh, { fill: hot ? T.acc : '#F1F5F9', stroke: hot ? T.acc : '#CBD5E1', r: 5 });
    if (ft.s) { c.label(sx + 6, fy, sw * 0.5 - 6, fh, esc(ft.t), { bold: true, size: 10.5, color: hot ? '#FFF' : '#1E293B', align: 'left' }); c.label(sx + sw * 0.5, fy, sw * 0.5 - 6, fh, esc(ft.s), { size: 10, color: hot ? '#FFF' : '#64748B', align: 'right' }); }
    else c.label(sx + 6, fy, sw - 12, fh, esc(ft.t), { bold: true, size: 10.5, color: hot ? '#FFF' : '#1E293B' });
    fpos.push([sx + sw, fy + fh / 2]);
  });
  if (hasHeap) {
    const hx = W * 0.58, hw = W * 0.42, pos = {};
    c.label(hx, 0, hw, 18, esc(v.heapTitle || 'Heap'), { bold: true, size: 11, color: T.acc });
    c.rect(hx, top, hw, H - capH - top - 4, { fill: T.accSoft, stroke: T.accMid, dash: true, r: 9 });
    v.heap.forEach((o, i) => {
      const oy = top + 9 + i * (oh + 9);
      c.rect(hx + 10, oy, hw - 20, oh, { fill: o.gc ? '#F8FAFC' : '#FFF', stroke: o.gc ? '#CBD5E1' : T.acc, dash: o.gc, r: 5 });
      c.label(hx + 14, oy + 1, hw - 28, oh - 2, `<b>${esc(o.t)}</b>${o.s ? `<br><span style="color:#64748B;font-weight:400">${esc(o.s)}</span>` : ''}`, { size: 10, color: o.gc ? '#A3AEBF' : '#1E293B' });
      pos[o.id] = [hx + 10, oy + oh / 2];
    });
    for (const [fi, hid] of v.refs || []) c.line(fpos[fi][0] - 2, fpos[fi][1], pos[hid][0], pos[hid][1], { color: T.acc, w: 1.4 });
    for (const [a, b] of v.heapRefs || []) { // route down the outside right edge of the heap boxes
      const xr = hx + hw - 10, xo = hx + hw - 3, ya = pos[a][1], yb = pos[b][1];
      c.add(`<path d="M${xr} ${ya} L${xo} ${ya} L${xo} ${yb}" fill="none" stroke="#64748B" stroke-width="1.2"/>`);
      c.line(xo, yb, xr + 1, yb, { color: '#64748B', w: 1.2 });
    }
  }
  if (v.caption) c.label(0, H - capH, W, capH, md(v.caption), { size: 10, color: '#64748B' });
  return c.svg();
};

R.fields = (v, T, W) => {
  const parts = v.value.split(v.sep), capH = v.caption ? 26 : 0;
  const widths = parts.map((p, i) => Math.max((p || ' ').length * 6.6 + 14, v.labels[i].length * 5.4 + 8, 30));
  const sepW = 12, rows = [[]]; let acc = 0;
  widths.forEach((wd, i) => { if (acc + wd + sepW > W && rows[rows.length - 1].length) { rows.push([]); acc = 0; } rows[rows.length - 1].push(i); acc += wd + sepW; });
  const rowH = 56, H = rows.length * rowH + capH;
  const c = new Canvas(T, W, H);
  rows.forEach((row, ri) => {
    const rw = row.reduce((a, i) => a + widths[i] + sepW, -sepW); let xx = (W - rw) / 2; const yy = ri * rowH + 4;
    row.forEach((i, k) => {
      const hot = (v.hot || []).includes(i);
      c.rect(xx, yy, widths[i], 26, { fill: hot ? T.acc : T.accSoft, stroke: T.acc, r: 5 });
      c.label(xx, yy, widths[i], 26, esc(parts[i] || '(empty)'), { mono: true, bold: true, size: 10.5, color: hot ? '#FFF' : parts[i] ? '#1E293B' : '#64748B' });
      c.label(xx - 3, yy + 28, widths[i] + 6, 20, esc(v.labels[i]), { size: 8.5, bold: true, color: '#64748B', valign: 'top' });
      if (k < row.length - 1) c.label(xx + widths[i], yy, sepW, 26, esc(v.sep), { bold: true, size: 11, color: '#64748B' });
      xx += widths[i] + sepW;
    });
  });
  if (v.caption) c.label(0, H - capH, W, capH, md(v.caption), { size: 10, color: '#64748B' });
  return c.svg();
};

R.boxplot = (v, T, W) => {
  const notes = v.notes || [], capH = v.caption ? 26 : 0, H = 120 + notes.length * 18 + capH;
  const c = new Canvas(T, W, H);
  const sx = val => 16 + (val - v.lo) / (v.hi - v.lo) * (W - 32), my = 40, bh = 40;
  c.line(sx(v.min), my, sx(v.q1), my, { head: false, color: '#64748B', w: 1.6 });
  c.line(sx(v.q3), my, sx(v.max), my, { head: false, color: '#64748B', w: 1.6 });
  [v.min, v.max].forEach(val => c.line(sx(val), my - 12, sx(val), my + 12, { head: false, color: '#64748B', w: 1.6 }));
  c.rect(sx(v.q1), my - bh / 2, sx(v.q3) - sx(v.q1), bh, { fill: T.acc, op: 0.2, stroke: T.acc, sw: 1.4, r: 0 });
  c.line(sx(v.med), my - bh / 2, sx(v.med), my + bh / 2, { head: false, color: T.acc, w: 2.6 });
  (v.outliers || []).forEach(o => c.circle(sx(o), my, 4, { fill: '#EF4444' }));
  [['min', v.min], ['Q1', v.q1], ['median', v.med], ['Q3', v.q3], ['max', v.max]].forEach(([t, val]) => c.label(sx(val) - 30, my + bh / 2 + 6, 60, 26, `${t}<br><b>${val}</b>`, { size: 8.5, color: '#64748B' }));
  notes.forEach((t, i) => c.label(0, 100 + i * 18, W, 18, md(t), { size: 10 }));
  if (v.caption) c.label(0, H - capH, W, capH, md(v.caption), { size: 10, color: '#64748B' });
  return c.svg();
};

R.gantt = (v, T, W) => {
  const n = v.bars.length, rh = 24, lw = Math.min(150, W * 0.3), capH = v.caption ? 26 : 0, H = n * rh + 26 + capH;
  const c = new Canvas(T, W, H);
  const total = Math.max(...v.bars.map(b => b.start + b.dur)), sx = t => lw + t / total * (W - lw - 50);
  v.bars.forEach((b, i) => {
    const yy = i * rh;
    c.label(0, yy, lw - 6, rh, esc(b.t), { bold: true, size: 10, align: 'right' });
    c.rect(sx(b.start), yy + 5, Math.max(3, sx(b.start + b.dur) - sx(b.start)), rh - 10, { fill: tone(T, b.tone), r: 3 });
    c.label(sx(b.start + b.dur) + 3, yy, 48, rh, `${b.dur} ${esc(v.unit || 'ms')}`, { size: 8.5, color: '#64748B', align: 'left' });
  });
  c.line(sx(0), n * rh + 4, sx(total), n * rh + 4, { color: '#94A3B8', w: 1 });
  c.label(sx(0), n * rh + 7, 200, 16, `0 → ${total} ${esc(v.unit || 'ms')}`, { size: 8.5, color: '#64748B', align: 'left' });
  if (v.caption) c.label(0, H - capH, W, capH, md(v.caption), { size: 10, color: '#64748B' });
  return c.svg();
};

R.icons = (v, T, W) => {
  const n = v.items.length, cols = v.cols || Math.min(n, 3), rows = Math.ceil(n / cols), gap = 10;
  const tw = (W - gap * (cols - 1)) / cols, th = 92, H = rows * th + (rows - 1) * gap;
  const c = new Canvas(T, W, H);
  v.items.forEach((it, i) => {
    const tx = (i % cols) * (tw + gap), ty = Math.floor(i / cols) * (th + gap), d = 28;
    c.rect(tx, ty, tw, th, { fill: it.hot ? T.acc : '#F1F5F9', r: 9 });
    c.circle(tx + tw / 2, ty + 8 + d / 2, d / 2, { fill: it.hot ? '#FFF' : tone(T, it.tone) });
    c.html(tx + tw / 2 - 8, ty + 8 + d / 2 - 8, 16, 16, icon(it.icon, 16, it.hot ? T.acc : '#FFF'));
    c.label(tx + 6, ty + d + 12, tw - 12, 20, esc(it.t), { bold: true, size: 11, color: it.hot ? '#FFF' : '#1E293B' });
    if (it.s) c.label(tx + 6, ty + d + 32, tw - 12, th - d - 36, esc(it.s), { size: 9.5, color: it.hot ? '#FFF' : '#64748B', valign: 'top' });
  });
  return c.svg();
};

R.image = (v, T, W) => {
  const w = Math.min(W, 260), h = w * 0.8;
  const svg = ART.spotSvg(v.spot, T.acc).replace(/width="\d+" height="\d+"/, `width="${w}" height="${h}"`);
  return `<div style="text-align:center">${svg}</div>`;
};

R.split = (v, T, W, H) => {
  const n = v.items.length, gap = 18;
  if (v.vertical) {
    return v.items.map((it, i) => `${v.titles ? `<div class="splitt" style="color:${(v.tones || [])[i] ? tone(T, v.tones[i]) : T.acc}">${esc(v.titles[i])}</div>` : ''}${render(it, T, W, Math.max(150, (H - 30) / n))}`).join('<div style="height:10px"></div>') + (v.caption ? `<div class="figcap">${md(v.caption)}</div>` : '');
  }
  const iw = (W - gap * (n - 1)) / n;
  const cells = v.items.map((it, i) => `<div style="width:${iw}px">${v.titles ? `<div class="splitt" style="text-align:center;color:${(v.tones || [])[i] ? tone(T, v.tones[i]) : T.acc}">${esc(v.titles[i])}</div>` : ''}${render(it, T, iw, H)}</div>`);
  return `<div style="display:flex;gap:${gap}px;align-items:flex-start">${cells.join('')}</div>` + (v.caption ? `<div class="figcap">${md(v.caption)}</div>` : '');
};

function render(v, T, W, H) {
  const fn = R[v.kind];
  if (!fn) throw new Error('No notes renderer for visual ' + v.kind);
  const out = fn(v, T, W, H);
  return v.kind === 'split' ? `<div style="width:${W}px">${out}</div>` : out;
}

module.exports = { render, icon, esc, md };
