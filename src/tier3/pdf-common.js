// Shared styling and PDF rendering for the Tier 3 documents.
const { chromium } = require('playwright');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ACCENT = '#b45309'; // Tier 3 accent (amber), distinct from Tier 1 (indigo) and Tier 2 (teal)

// Calendar: semester starts Monday 18 January 2027 (same as Tiers 1 and 2).
const START = new Date(Date.UTC(2027, 0, 18));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const fmt = d => `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`;
const weekRange = w => { const a = new Date(START.getTime() + (w - 1) * 7 * 864e5), b = new Date(a.getTime() + 5 * 864e5); return `${fmt(a)}–${fmt(b)}`; };

const css = (landscape = true) => `
@page { size: A4 ${landscape ? 'landscape' : 'portrait'}; margin: 11mm 12mm 13mm 12mm; }
* { box-sizing: border-box; }
body { font-family: 'Inter', sans-serif; color: #1c2430; font-size: 8.8pt; line-height: 1.36; margin: 0; }
h1 { font-size: 25pt; font-weight: 700; letter-spacing: -0.02em; margin: 0 0 6px; line-height: 1.12; }
h2 { font-size: 14.5pt; font-weight: 650; margin: 0 0 5px; letter-spacing: -0.01em; }
h3 { font-size: 10.2pt; font-weight: 650; margin: 10px 0 5px; }
p { margin: 0 0 6px; } ul { margin: 0 0 6px; padding-left: 16px; } li { margin-bottom: 2px; }
.page { page-break-after: always; } .page:last-child { page-break-after: auto; }
.kicker { font-size: 8.2pt; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #5b6675; margin-bottom: 5px; }
.lead { font-size: 10pt; color: #3a4554; margin-bottom: 9px; }
.muted { color: #5b6675; } .small { font-size: 7.9pt; }
.cover { height: 182mm; display: flex; flex-direction: column; justify-content: space-between; }
.cover .band { border-left: 4px solid ${ACCENT}; padding-left: 14px; margin-top: 14mm; }
.cover .sub { font-size: 12pt; color: #3a4554; margin-top: 4px; }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 8px; }
.grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 8px; }
.card { border: 1px solid #d5dbe3; border-top: 3px solid ${ACCENT}; border-radius: 6px; padding: 8px 10px; break-inside: avoid; }
.card .lbl { font-weight: 600; margin-bottom: 3px; } .card .big { font-size: 15pt; font-weight: 700; color: ${ACCENT}; line-height: 1.15; }
table { width: 100%; border-collapse: collapse; margin-bottom: 7px; }
th { text-align: left; font-weight: 600; font-size: 7.7pt; color: #3a4554; background: #f6efe4; padding: 4px 5px; border-bottom: 1px solid #d9c9ad; }
td { vertical-align: top; padding: 3px 5px; border-bottom: 1px solid #e6e9ee; font-size: 8pt; }
tr { break-inside: avoid; } thead { display: table-header-group; }
td.k { font-weight: 600; } td.wk { font-weight: 700; text-align: center; color: #5b6675; white-space: nowrap; }
td.ref { font-size: 7.2pt; color: #7a5a1e; white-space: nowrap; }
tr.phase td { background: #fbf7f0; font-weight: 600; font-size: 7.6pt; color: #7a5a1e; }
tr.assess td.tp { color: ${ACCENT}; }
.pill { display: inline-block; font-size: 7.2pt; font-weight: 700; border-radius: 9px; padding: 0 7px; margin-right: 4px; color: #fff; background: ${ACCENT}; }
.note { border-left: 3px solid ${ACCENT}; background: #fbf7f0; padding: 6px 10px; margin: 7px 0; font-size: 8.3pt; }
.chg td.kind { font-weight: 700; white-space: nowrap; color: ${ACCENT}; }
`;

async function render(html, out, footer, landscape = true) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: out, format: 'A4', landscape, printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<div></div>',
    footerTemplate: `<div style="width:100%; font-family:Inter, sans-serif; font-size:7pt; color:#7a8492; padding:0 12mm; display:flex; justify-content:space-between;"><span>${esc(footer)} · Hitbullseye × Chitkara University · Jan–May 2027</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
  });
  await browser.close();
  console.log('Wrote', out);
}

module.exports = { esc, css, render, weekRange, ACCENT };
