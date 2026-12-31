// Original illustrations for the Tier 3 weekly slide decks, drawn as SVG and rasterised with sharp.
// Nothing here is copied from another source. Every function returns an SVG string; render() makes a PNG data URI.
const sharp = require('sharp');

const SL = { 900: '#0F172A', 800: '#1E293B', 700: '#334155', 600: '#475569', 500: '#64748B', 400: '#94A3B8', 300: '#CBD5E1', 200: '#E2E8F0', 100: '#F1F5F9' };

function mix(hex, other, t) { // t = share of `other`
  const a = hex.replace('#', ''), b = other.replace('#', '');
  const c = [0, 2, 4].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}

const defs = (acc) => `<defs>
  <radialGradient id="glow" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="${acc}" stop-opacity="0.55"/><stop offset="1" stop-color="${acc}" stop-opacity="0"/></radialGradient>
  <linearGradient id="card" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E293B"/><stop offset="1" stop-color="#162033"/></linearGradient>
  <linearGradient id="accg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mix(acc, '#FFFFFF', 0.25)}"/><stop offset="1" stop-color="${acc}"/></linearGradient>
  <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="18"/></filter>
  <filter id="shadow" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur in="SourceAlpha" stdDeviation="10"/><feOffset dy="10"/><feComponentTransfer><feFuncA type="linear" slope="0.45"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>`;

// Dotted background texture shared by the hero images.
const dots = (W, H, color, step = 46) => {
  let s = '';
  for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) s += `<circle cx="${x}" cy="${y}" r="2.2" fill="${color}"/>`;
  return s;
};

const W = 1286, H = 1500; // right half of a 13.33 x 7.5 in slide

function heroFrame(acc, inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs(acc)}
  <rect width="${W}" height="${H}" fill="${SL[900]}"/>
  <g opacity="0.35">${dots(W, H, SL[700])}</g>
  <circle cx="${W * 0.55}" cy="${H * 0.45}" r="560" fill="url(#glow)"/>
  ${inner}</svg>`;
}

// ---------- hero art, one per course ----------
function heroDSA(acc) {
  const cells = [7, 2, 9, 4, 1, 8];
  const arr = cells.map((v, i) => `<g transform="translate(${180 + i * 150},250)"><rect width="132" height="132" rx="22" fill="url(#card)" stroke="${i === 3 ? acc : SL[600]}" stroke-width="${i === 3 ? 6 : 3}"/><text x="66" y="88" font-family="DejaVu Sans" font-size="54" font-weight="700" fill="${i === 3 ? acc : SL[200]}" text-anchor="middle">${v}</text><text x="66" y="172" font-family="DejaVu Sans Mono" font-size="26" fill="${SL[400]}" text-anchor="middle">${i}</text></g>`).join('');
  const nodes = [[230, 640], [500, 640], [770, 640], [1040, 640]];
  const ll = nodes.map(([x, y], i) => `<g filter="url(#shadow)"><rect x="${x - 95}" y="${y - 55}" width="190" height="110" rx="24" fill="url(#card)" stroke="${SL[600]}" stroke-width="3"/><rect x="${x + 30}" y="${y - 55}" width="65" height="110" rx="0" fill="${acc}" opacity="0.85"/><text x="${x - 30}" y="${y + 18}" font-family="DejaVu Sans" font-size="50" font-weight="700" fill="${SL[100]}" text-anchor="middle">${[3, 5, 8, 13][i]}</text></g>${i < 3 ? `<path d="M${x + 95} ${y} L${x + 170} ${y}" stroke="${acc}" stroke-width="7" stroke-linecap="round"/><path d="M${x + 160} ${y - 14} L${x + 178} ${y} L${x + 160} ${y + 14}" fill="none" stroke="${acc}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` : ''}`).join('');
  const T = [[640, 930], [400, 1110], [880, 1110], [270, 1290], [530, 1290], [1010, 1290]];
  const E = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]];
  const tree = E.map(([a, b]) => `<line x1="${T[a][0]}" y1="${T[a][1]}" x2="${T[b][0]}" y2="${T[b][1]}" stroke="${SL[500]}" stroke-width="6"/>`).join('') +
    T.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="62" fill="${i === 0 ? 'url(#accg)' : 'url(#card)'}" stroke="${i === 0 ? acc : SL[500]}" stroke-width="5"/><text x="${x}" y="${y + 18}" font-family="DejaVu Sans" font-size="48" font-weight="700" fill="${i === 0 ? '#FFFFFF' : SL[200]}" text-anchor="middle">${[50, 30, 70, 20, 40, 80][i]}</text>`).join('');
  return heroFrame(acc, arr + ll + tree + `<text x="180" y="190" font-family="DejaVu Sans Mono" font-size="34" fill="${SL[400]}">int[] a = new int[6];</text><text x="980" y="200" font-family="DejaVu Sans Mono" font-size="40" fill="${acc}">O(n)</text>`);
}

function heroLinux(acc, rhel) {
  const win = (x, y, w, h, lines, title, front) => `<g filter="url(#shadow)" transform="translate(${x},${y})"><rect width="${w}" height="${h}" rx="26" fill="${front ? '#0B1220' : SL[800]}" stroke="${front ? acc : SL[600]}" stroke-width="${front ? 5 : 3}"/>
    <rect width="${w}" height="64" rx="26" fill="${SL[700]}"/><rect y="38" width="${w}" height="26" fill="${SL[700]}"/>
    ${['#F87171', '#FBBF24', '#34D399'].map((c, i) => `<circle cx="${44 + i * 40}" cy="32" r="12" fill="${c}"/>`).join('')}
    <text x="${w / 2}" y="42" font-family="DejaVu Sans" font-size="26" fill="${SL[300]}" text-anchor="middle">${title}</text>
    ${lines.map((l, i) => `<text x="40" y="${130 + i * 58}" font-family="DejaVu Sans Mono" font-size="34" fill="${l[1] || SL[300]}">${l[0]}</text>`).join('')}</g>`;
  return heroFrame(acc,
    (rhel
      ? win(120, 170, 900, 520, [['$ cat /etc/redhat-release', acc], ['Rocky Linux release 10.0'], ['$ systemctl is-active sshd', acc], ['active'], ['$ whoami', acc], ['student']], 'student@client: ~', false)
      : win(120, 170, 900, 520, [['$ uname -r', acc], ['6.8.0-generic'], ['$ hostnamectl', acc], ['Operating System: Ubuntu'], ['$ whoami', acc], ['student']], 'student@ubuntu: ~', false)) +
    win(300, 640, 900, 600, [['$ ls -l /etc/passwd', acc], ['-rw-r--r-- 1 root root'], ['$ sudo useradd -m dev', acc], ['$ tail -n 1 /etc/passwd'], ['dev:x:1001:1001::/home/dev'], ['$ _', acc]], 'admin@server: /etc', true) +
    `<g transform="translate(140,1300)">${['/', 'etc', 'home', 'var', 'usr'].map((t, i) => `<rect x="${i * 200}" width="170" height="80" rx="40" fill="${i === 0 ? acc : SL[800]}" stroke="${SL[600]}" stroke-width="3"/><text x="${i * 200 + 85}" y="52" font-family="DejaVu Sans Mono" font-size="32" fill="${i === 0 ? '#FFFFFF' : SL[200]}" text-anchor="middle">${t}</text>`).join('')}</g>`);
}

function heroML(acc) {
  let pts = '';
  const rnd = (s => () => (s = (s * 9301 + 49297) % 233280) / 233280)(7);
  for (let i = 0; i < 46; i++) {
    const a = rnd() * 760 + 220, b = rnd() * 560 + 330;
    const above = b < 900 - (a - 220) * 0.62;
    pts += `<circle cx="${a}" cy="${b}" r="17" fill="${above ? acc : '#38BDF8'}" opacity="0.9"/>`;
  }
  const chart = `<g filter="url(#shadow)"><rect x="140" y="230" width="1010" height="760" rx="34" fill="url(#card)" stroke="${SL[600]}" stroke-width="3"/></g>
    <line x1="210" y1="920" x2="1090" y2="920" stroke="${SL[500]}" stroke-width="4"/><line x1="210" y1="300" x2="210" y2="920" stroke="${SL[500]}" stroke-width="4"/>
    ${pts}<path d="M230 880 C 450 760, 700 640, 1060 380" stroke="#FFFFFF" stroke-width="7" fill="none" stroke-dasharray="22 14"/>`;
  const L = [[300, 1150], [300, 1290], [300, 1430]], M = [[640, 1100], [640, 1220], [640, 1340], [640, 1460]], O = [[980, 1220], [980, 1340]];
  let net = '';
  for (const a of L) for (const b of M) net += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${SL[600]}" stroke-width="3"/>`;
  for (const a of M) for (const b of O) net += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${SL[600]}" stroke-width="3"/>`;
  net += [...L, ...M, ...O].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="34" fill="${i >= 7 ? acc : SL[800]}" stroke="${i >= 7 ? acc : '#38BDF8'}" stroke-width="5"/>`).join('');
  return heroFrame(acc, chart + net + `<text x="180" y="190" font-family="DejaVu Sans Mono" font-size="34" fill="${SL[400]}">model.fit(X_train, y_train)</text>`);
}

function heroADS(acc) {
  const lv = [[643], [380, 906], [250, 510, 776, 1036], [185, 315, 445, 575, 711, 841, 971, 1101]];
  const ys = [260, 560, 860, 1160];
  let s = '';
  lv.forEach((row, d) => row.forEach((x, i) => { if (d < 3) { const c1 = lv[d + 1][2 * i], c2 = lv[d + 1][2 * i + 1]; s += `<line x1="${x}" y1="${ys[d]}" x2="${c1}" y2="${ys[d + 1]}" stroke="${d === 0 && true ? acc : SL[500]}" stroke-width="${d < 2 && i === 0 ? 7 : 4}"/><line x1="${x}" y1="${ys[d]}" x2="${c2}" y2="${ys[d + 1]}" stroke="${SL[500]}" stroke-width="4"/>`; } }));
  lv.forEach((row, d) => row.forEach((x, i) => { const hot = (d === 0) || (d === 1 && i === 0) || (d === 2 && i === 1); const r = d === 3 ? 44 : 60; s += `<circle cx="${x}" cy="${ys[d]}" r="${r}" fill="${hot ? 'url(#accg)' : 'url(#card)'}" stroke="${hot ? acc : SL[500]}" stroke-width="5"/>`; }));
  s += `<g transform="translate(150,1300)">${['3', '9', '20', '15', '7'].map((t, i) => `<rect x="${i * 196}" width="170" height="96" rx="20" fill="${SL[800]}" stroke="${i === 2 ? acc : SL[600]}" stroke-width="4"/><text x="${i * 196 + 85}" y="64" font-family="DejaVu Sans" font-size="44" font-weight="700" fill="${i === 2 ? acc : SL[200]}" text-anchor="middle">${t}</text>`).join('')}</g>`;
  return heroFrame(acc, s + `<text x="150" y="150" font-family="DejaVu Sans Mono" font-size="34" fill="${SL[400]}">queue&lt;TreeNode*&gt; q;</text>`);
}

function heroFS(acc) {
  const browser = (x, y, w, h, front, body) => `<g filter="url(#shadow)" transform="translate(${x},${y})"><rect width="${w}" height="${h}" rx="28" fill="${front ? SL[800] : '#172133'}" stroke="${front ? acc : SL[600]}" stroke-width="${front ? 5 : 3}"/>
    <rect x="0" y="0" width="${w}" height="70" rx="28" fill="${SL[700]}"/><rect y="42" width="${w}" height="28" fill="${SL[700]}"/>${['#F87171', '#FBBF24', '#34D399'].map((c, i) => `<circle cx="${44 + i * 40}" cy="35" r="12" fill="${c}"/>`).join('')}
    <rect x="170" y="18" width="${w - 220}" height="34" rx="17" fill="${SL[900]}"/><text x="196" y="44" font-family="DejaVu Sans Mono" font-size="22" fill="${SL[400]}">localhost:5173</text>${body}</g>`;
  const back = browser(110, 180, 860, 560, false, `<rect x="40" y="110" width="780" height="70" rx="14" fill="${SL[700]}"/><rect x="40" y="210" width="370" height="300" rx="18" fill="${SL[700]}"/><rect x="450" y="210" width="370" height="300" rx="18" fill="${SL[700]}"/>`);
  const card = (x, y, t) => `<g transform="translate(${x},${y})"><rect width="300" height="230" rx="22" fill="${SL[900]}" stroke="${SL[600]}" stroke-width="3"/><rect x="24" y="24" width="252" height="100" rx="14" fill="${acc}" opacity="0.8"/><rect x="24" y="146" width="180" height="22" rx="11" fill="${SL[500]}"/><rect x="24" y="182" width="120" height="22" rx="11" fill="${SL[600]}"/><text x="150" y="88" font-family="DejaVu Sans Mono" font-size="30" fill="#FFFFFF" text-anchor="middle">${t}</text></g>`;
  const front = browser(290, 620, 900, 640, true, `<rect x="40" y="110" width="820" height="76" rx="16" fill="${SL[900]}"/><text x="70" y="160" font-family="DejaVu Sans Mono" font-size="32" fill="${acc}">&lt;App /&gt;</text>${card(40, 220, '&lt;Card /&gt;')}${card(370, 220, '&lt;Card /&gt;')}<rect x="700" y="220" width="160" height="230" rx="22" fill="${SL[900]}" stroke="${SL[600]}" stroke-width="3"/><circle cx="780" cy="300" r="40" fill="${SL[600]}"/><text x="780" y="400" font-family="DejaVu Sans" font-size="28" fill="${SL[300]}" text-anchor="middle">+1</text>`);
  return heroFrame(acc, back + front + `<text x="140" y="1380" font-family="DejaVu Sans Mono" font-size="36" fill="${SL[400]}">const [count, setCount] = useState(0);</text>`);
}

function heroSD(acc) {
  const box = (x, y, w, h, label, hot) => `<g filter="url(#shadow)"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="${hot ? 'url(#accg)' : 'url(#card)'}" stroke="${hot ? acc : SL[500]}" stroke-width="4"/><text x="${x + w / 2}" y="${y + h / 2 + 14}" font-family="DejaVu Sans" font-size="38" font-weight="700" fill="${hot ? '#FFFFFF' : SL[200]}" text-anchor="middle">${label}</text></g>`;
  const line = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${SL[500]}" stroke-width="6" stroke-dasharray="16 12"/>`;
  return heroFrame(acc,
    `<circle cx="643" cy="300" r="120" fill="url(#card)" stroke="${SL[500]}" stroke-width="5"/><ellipse cx="643" cy="300" rx="60" ry="120" fill="none" stroke="${SL[500]}" stroke-width="4"/><line x1="523" y1="300" x2="763" y2="300" stroke="${SL[500]}" stroke-width="4"/>` +
    line(643, 420, 643, 560) + box(418, 560, 450, 130, 'Load balancer', true) +
    line(530, 690, 260, 860) + line(643, 690, 643, 860) + line(756, 690, 1026, 860) +
    box(110, 860, 300, 130, 'API 1') + box(493, 860, 300, 130, 'API 2') + box(876, 860, 300, 130, 'API 3') +
    line(260, 990, 420, 1150) + line(643, 990, 643, 1150) + line(1026, 990, 866, 1150) +
    `<g filter="url(#shadow)"><ellipse cx="500" cy="1170" rx="140" ry="40" fill="${SL[700]}"/><rect x="360" y="1170" width="280" height="200" fill="${SL[800]}"/><ellipse cx="500" cy="1370" rx="140" ry="40" fill="${SL[800]}"/><ellipse cx="500" cy="1170" rx="140" ry="40" fill="${SL[700]}" stroke="${SL[500]}" stroke-width="4"/></g><text x="500" y="1290" font-family="DejaVu Sans" font-size="34" font-weight="700" fill="${SL[200]}" text-anchor="middle">Database</text>` +
    box(720, 1180, 300, 130, 'Redis', true));
}

// Tier 1 only: Backend Engineering (Node.js and Express) and AI Literacy.
function heroBE(acc) {
  const card = (x, y, w, h, hot, body) => `<g filter="url(#shadow)" transform="translate(${x},${y})"><rect width="${w}" height="${h}" rx="26" fill="${hot ? '#0B1220' : 'url(#card)'}" stroke="${hot ? acc : SL[600]}" stroke-width="${hot ? 5 : 3}"/>${body}</g>`;
  const mono = (x, y, t, c, sz = 32) => `<text xml:space="preserve" x="${x}" y="${y}" font-family="DejaVu Sans Mono" font-size="${sz}" fill="${c || SL[300]}">${t}</text>`;
  const req = card(110, 200, 520, 300, false, `<rect x="30" y="30" width="130" height="56" rx="14" fill="${acc}"/>${mono(52, 70, 'GET', '#FFFFFF', 30)}${mono(180, 70, '/api/orders', SL[200], 30)}${mono(34, 150, 'Accept: json', SL[400], 28)}${mono(34, 200, 'Auth: Bearer ...', SL[400], 28)}${mono(34, 250, 'id=42', SL[400], 28)}`);
  const res = card(660, 200, 520, 300, false, `<rect x="30" y="30" width="150" height="56" rx="14" fill="#10B981"/>${mono(52, 70, '200 OK', '#FFFFFF', 30)}${mono(34, 150, '{ "id": 42,', SL[200], 28)}${mono(34, 200, '  "total": 1299,', SL[200], 28)}${mono(34, 250, '  "status": "paid" }', SL[200], 28)}`);
  const code = card(170, 640, 950, 470, true, [
    ['const app = express();', SL[300]], ['app.use(express.json());', SL[300]], ['', ''], ['app.get("/api/orders/:id",', acc], ['  async (req, res) => {', SL[300]], ['    const o = await Order.find(req.params.id);', SL[200]], ['    res.json(o);', SL[200]], ['  });', SL[300]],
  ].map(([t, c], i) => mono(50, 80 + i * 50, t, c, 30)).join(''));
  const pipe = ['client', 'router', 'service', 'db'].map((t, i) => `<rect x="${140 + i * 270}" y="1240" width="220" height="96" rx="48" fill="${i === 1 ? acc : SL[800]}" stroke="${SL[600]}" stroke-width="3"/><text x="${250 + i * 270}" y="1300" font-family="DejaVu Sans" font-size="34" font-weight="700" fill="${i === 1 ? '#FFFFFF' : SL[200]}" text-anchor="middle">${t}</text>${i < 3 ? `<path d="M${360 + i * 270} 1288 L${410 + i * 270} 1288" stroke="${acc}" stroke-width="7" stroke-linecap="round"/>` : ''}`).join('');
  return heroFrame(acc, req + res + `<path d="M630 350 L660 350" stroke="${acc}" stroke-width="8"/>` + code + pipe);
}

function heroAI(acc) {
  const bubble = (x, y, w, h, hot, lines) => `<g filter="url(#shadow)"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="34" fill="${hot ? 'url(#accg)' : 'url(#card)'}" stroke="${hot ? acc : SL[600]}" stroke-width="4"/>${lines.map((l, i) => `<text x="${x + 44}" y="${y + 72 + i * 54}" font-family="DejaVu Sans" font-size="34" fill="${hot ? '#FFFFFF' : SL[200]}">${l}</text>`).join('')}</g>`;
  const user = bubble(420, 180, 760, 240, true, ['Write a function that', 'validates an email.', 'Use tests. No regex libs.']);
  const bot = bubble(110, 480, 820, 300, false, ['Here is a first version', 'with 4 unit tests.', 'Edge case to check:', '"a@b" without a dot.']);
  const mono = (x, y, t, c) => `<text xml:space="preserve" x="${x}" y="${y}" font-family="DejaVu Sans Mono" font-size="30" fill="${c}">${t}</text>`;
  const code = `<g filter="url(#shadow)"><rect x="250" y="850" width="930" height="380" rx="26" fill="#0B1220" stroke="${SL[600]}" stroke-width="3"/>${[
    ['function isEmail(s) {', SL[300]], ['  const [u, d] = s.split("@");', SL[200]], ['  return !!u &amp;&amp; d?.includes(".");', SL[200]], ['}', SL[300]], ['test("a@b")   // false  ✓', '#34D399'], ['test("a@b.in") // true  ✓', '#34D399'],
  ].map(([t, c], i) => mono(290, 910 + i * 52, t, c)).join('')}</g>`;
  const checks = ['Read', 'Test', 'Verify', 'Own it'].map((t, i) => `<g transform="translate(${130 + i * 270},1310)"><rect width="230" height="92" rx="46" fill="${i === 2 ? acc : SL[800]}" stroke="${SL[600]}" stroke-width="3"/><text x="115" y="58" font-family="DejaVu Sans" font-size="34" font-weight="700" fill="${i === 2 ? '#FFFFFF' : SL[200]}" text-anchor="middle">${t}</text></g>`).join('');
  return heroFrame(acc, user + bot + code + checks + `<circle cx="1110" cy="560" r="70" fill="${acc}" opacity="0.9"/><path d="M1080 560 l22 22 l40 -44" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`);
}

const HERO = { dsa4: heroDSA, linux4: heroLinux, ml4: heroML, advdsa6: heroADS, mern6: heroFS, asd6: heroSD, backend4: heroBE, ailit: heroAI, linuxRhel: acc => heroLinux(acc, true) };

// ---------- spot illustrations (transparent background, for light slides) ----------
const SW = 900, SH = 720;
const spotFrame = (acc, inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}">${defs(acc)}
  <circle cx="450" cy="380" r="300" fill="${mix(acc, '#FFFFFF', 0.86)}"/>${inner}</svg>`;

function spotLab(acc) {
  return spotFrame(acc, `<g filter="url(#shadow)"><rect x="220" y="120" width="380" height="500" rx="34" fill="#FFFFFF" stroke="${SL[300]}" stroke-width="4"/><rect x="330" y="92" width="160" height="64" rx="20" fill="${acc}"/></g>
    ${[0, 1, 2, 3].map(i => `<rect x="270" y="${210 + i * 96}" width="48" height="48" rx="12" fill="${i < 3 ? acc : '#FFFFFF'}" stroke="${acc}" stroke-width="5"/>${i < 3 ? `<path d="M281 ${234 + i * 96} l10 10 l18 -20" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` : ''}<rect x="340" y="${222 + i * 96}" width="${200 - i * 22}" height="22" rx="11" fill="${SL[300]}"/>`).join('')}
    <g filter="url(#shadow)" transform="translate(560,300)"><path d="M60 0 h80 v120 l90 170 a30 30 0 0 1 -26 44 h-208 a30 30 0 0 1 -26 -44 l90 -170z" fill="#FFFFFF" stroke="${SL[600]}" stroke-width="6"/><path d="M40 230 h120 l40 70 a14 14 0 0 1 -12 22 h-176 a14 14 0 0 1 -12 -22z" fill="${acc}"/><circle cx="90" cy="270" r="10" fill="#FFFFFF"/><circle cx="120" cy="296" r="7" fill="#FFFFFF"/></g>`);
}
function spotQuiz(acc) {
  return spotFrame(acc, `<g filter="url(#shadow)"><path d="M150 170 h360 a40 40 0 0 1 40 40 v190 a40 40 0 0 1 -40 40 h-250 l-80 70 v-70 h-30 a40 40 0 0 1 -40 -40 v-190 a40 40 0 0 1 40 -40z" fill="${acc}"/></g>
    <text x="330" y="370" font-family="DejaVu Sans" font-size="210" font-weight="700" fill="#FFFFFF" text-anchor="middle">?</text>
    <g filter="url(#shadow)"><path d="M480 330 h250 a36 36 0 0 1 36 36 v150 a36 36 0 0 1 -36 36 h-30 v60 l-70 -60 h-150 a36 36 0 0 1 -36 -36 v-150 a36 36 0 0 1 36 -36z" fill="#FFFFFF" stroke="${SL[300]}" stroke-width="4"/></g>
    <path d="M550 445 l50 50 l90 -100" fill="none" stroke="#10B981" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`);
}
function spotIdea(acc) {
  return spotFrame(acc, `<g filter="url(#shadow)"><circle cx="450" cy="300" r="170" fill="#FFFFFF" stroke="${acc}" stroke-width="10"/></g>
    <path d="M390 420 h120 v60 a20 20 0 0 1 -20 20 h-80 a20 20 0 0 1 -20 -20z" fill="${SL[600]}"/><rect x="400" y="510" width="100" height="26" rx="13" fill="${SL[500]}"/>
    <path d="M400 380 q-10 -90 50 -140 q60 50 50 140" fill="none" stroke="${acc}" stroke-width="14" stroke-linecap="round"/>
    ${[[450, 70], [250, 150], [650, 150], [190, 330], [710, 330]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="${acc}"/>`).join('')}
    <g filter="url(#shadow)"><rect x="590" y="430" width="200" height="150" rx="24" fill="#FFFFFF" stroke="${SL[300]}" stroke-width="4"/><path d="M630 505 l34 34 l70 -76" fill="none" stroke="#10B981" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/></g>`);
}
function spotTarget(acc) {
  return spotFrame(acc, `<g filter="url(#shadow)"><circle cx="420" cy="390" r="230" fill="#FFFFFF" stroke="${SL[300]}" stroke-width="4"/></g>
    <circle cx="420" cy="390" r="170" fill="${mix(acc, '#FFFFFF', 0.7)}"/><circle cx="420" cy="390" r="110" fill="#FFFFFF"/><circle cx="420" cy="390" r="56" fill="${acc}"/>
    <line x1="430" y1="380" x2="720" y2="140" stroke="${SL[700]}" stroke-width="16" stroke-linecap="round"/><path d="M700 110 l60 -20 l-20 60 l40 10 l-60 50 l-30 -40z" fill="${acc}"/>`);
}
function spotRocket(acc) {
  return spotFrame(acc, `<path d="M250 560 C 300 470, 380 430, 450 400" stroke="${SL[300]}" stroke-width="18" stroke-dasharray="4 30" stroke-linecap="round" fill="none"/>
    <g transform="rotate(40 520 330)" filter="url(#shadow)"><path d="M520 90 c90 70 110 200 80 330 h-160 c-30 -130 -10 -260 80 -330z" fill="#FFFFFF" stroke="${SL[400]}" stroke-width="5"/>
    <circle cx="520" cy="250" r="44" fill="${acc}"/><circle cx="520" cy="250" r="24" fill="#FFFFFF"/><path d="M440 360 l-70 80 h80z M600 360 l70 80 h-80z" fill="${acc}"/><path d="M470 420 h100 l-20 70 h-60z" fill="#F59E0B"/></g>`);
}
function spotLaptop(acc) {
  return spotFrame(acc, `<g filter="url(#shadow)"><rect x="200" y="150" width="500" height="330" rx="26" fill="${SL[800]}"/><rect x="225" y="175" width="450" height="280" rx="12" fill="#0B1220"/>
    <path d="M140 500 h620 l-40 50 h-540z" fill="${SL[300]}"/></g>
    ${[['M250 220 h120', acc], ['M250 262 h220', SL[400]], ['M280 304 h180', SL[500]], ['M280 346 h240', SL[400]], ['M250 388 h90', acc]].map(([d, c]) => `<path d="${d}" stroke="${c}" stroke-width="18" stroke-linecap="round"/>`).join('')}
    <g filter="url(#shadow)"><circle cx="680" cy="190" r="70" fill="${acc}"/></g><path d="M650 190 l22 22 l38 -44" fill="none" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`);
}

const SPOT = { lab: spotLab, quiz: spotQuiz, idea: spotIdea, target: spotTarget, rocket: spotRocket, laptop: spotLaptop };

const cache = new Map();
async function png(svg, width) {
  const key = svg.length + ':' + width + ':' + svg.slice(0, 200) + svg.slice(-200);
  if (!cache.has(key)) cache.set(key, 'image/png;base64,' + (await sharp(Buffer.from(svg)).resize({ width }).png({ compressionLevel: 9 }).toBuffer()).toString('base64'));
  return cache.get(key);
}

module.exports = {
  hero: (course, acc) => png(HERO[course]('#' + acc.replace('#', '')), 1100),
  spot: (name, acc) => png(SPOT[name]('#' + acc.replace('#', '')), 700),
  mix,
  // raw SVG, for the Tier 3 notes PDFs (vector, no rasterising)
  heroSvg: (course, acc) => HERO[course]('#' + acc.replace('#', '')),
  spotSvg: (name, acc) => SPOT[name]('#' + acc.replace('#', '')),
};
