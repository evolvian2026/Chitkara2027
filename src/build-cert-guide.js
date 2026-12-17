// Builds the AWS Solutions Architect – Associate certification guide and strategy PDF.
// The domain-to-lecture map is generated from the Cloud Computing lecture data, so it always matches the plan.
// Usage: node src/build-cert-guide.js [output.pdf]
const path = require('path');
const { chromium } = require('playwright');
const { lectures } = require('./daily-plan-data');

const out = process.argv[2] || path.join(__dirname, '..', 'AWS Solutions Architect Associate certification guide and strategy.pdf');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------- exam structure (SAA-C03 exam guide) ----------
const domains = [
  { d: 1, name: 'Design Secure Architectures', w: 30, tasks: [
    ['1.1', 'Design secure access to AWS resources'],
    ['1.2', 'Design secure workloads and applications'],
    ['1.3', 'Determine appropriate data security controls']] },
  { d: 2, name: 'Design Resilient Architectures', w: 26, tasks: [
    ['2.1', 'Design scalable and loosely coupled architectures'],
    ['2.2', 'Design highly available and/or fault-tolerant architectures']] },
  { d: 3, name: 'Design High-Performing Architectures', w: 24, tasks: [
    ['3.1', 'Determine high-performing and/or scalable storage solutions'],
    ['3.2', 'Design high-performing and elastic compute solutions'],
    ['3.3', 'Determine high-performing database solutions'],
    ['3.4', 'Determine high-performing and/or scalable network architectures'],
    ['3.5', 'Determine high-performing data ingestion and transformation solutions']] },
  { d: 4, name: 'Design Cost-Optimized Architectures', w: 20, tasks: [
    ['4.1', 'Design cost-optimized storage solutions'],
    ['4.2', 'Design cost-optimized compute solutions'],
    ['4.3', 'Design cost-optimized database solutions'],
    ['4.4', 'Design cost-optimized network architectures']] },
];
const sprintLecture = { 1: 37, 2: 38, 3: 40, 4: 41 };

// ---------- coverage map from lecture tags such as "(D1 1.1, 1.2)" or "(D4)" ----------
const flat = lectures.cloud6.flat();
const title = n => flat[n - 1][0];
const cover = {};
flat.forEach((l, i) => {
  const m = l[1].match(/\((D\d[^)]*)\)\s*$/);
  if (!m) return;
  let d = null;
  m[1].split(/,\s*/).forEach(tok => {
    const t = tok.match(/^(?:D(\d)\s*)?(\d\.\d)?$/);
    if (!t) throw new Error('Bad tag in lecture ' + (i + 1) + ': ' + tok);
    if (t[1]) d = t[1];
    const keys = t[2] ? [t[2]] : domains[d - 1].tasks.map(x => x[0]); // a bare domain tag covers all its tasks
    keys.forEach(k => { (cover[k] = cover[k] || []).includes(i + 1) || cover[k].push(i + 1); });
  });
});
domains.forEach(dm => dm.tasks.forEach(([k]) => { if (!cover[k]) throw new Error('No lecture covers task ' + k); }));
const weekOf = n => Math.ceil(n / 3);

const css = `
@page { size: A4; margin: 14mm 15mm 16mm 15mm; }
* { box-sizing: border-box; }
body { font-family: 'Inter', sans-serif; color: #1c2430; font-size: 9.2pt; line-height: 1.42; margin: 0; }
h1 { font-size: 25pt; font-weight: 700; letter-spacing: -0.02em; margin: 0 0 8px; line-height: 1.12; }
h2 { font-size: 15pt; font-weight: 650; margin: 0 0 6px; letter-spacing: -0.01em; }
h3 { font-size: 10.5pt; font-weight: 650; margin: 14px 0 6px; }
p { margin: 0 0 7px; }
ul { margin: 0 0 8px; padding-left: 16px; }
li { margin-bottom: 3px; }
.page { page-break-after: always; }
.page:last-child { page-break-after: auto; }
.kicker { font-size: 8.3pt; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #b4590a; margin-bottom: 6px; }
.lead { font-size: 10.3pt; color: #3a4554; margin-bottom: 10px; }
.muted { color: #5b6675; }
.small { font-size: 8.3pt; }
.cover { height: 262mm; display: flex; flex-direction: column; justify-content: space-between; }
.cover .band { border-left: 4px solid #b4590a; padding-left: 14px; margin-top: 30mm; }
.cover .sub { font-size: 12pt; color: #3a4554; margin-top: 6px; }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px; }
.grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 10px; }
.grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 10px; }
.card { border: 1px solid #d5dbe3; border-radius: 6px; padding: 9px 11px; break-inside: avoid; }
.card .big { font-size: 15pt; font-weight: 700; color: #b4590a; line-height: 1.15; }
.card .lbl { font-weight: 600; margin-bottom: 2px; }
.card.accent { border-color: #f0c9a3; background: #fff8f1; }
.toc div { padding: 3px 0; border-bottom: 1px dotted #c9d0d9; }
table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
th { text-align: left; font-weight: 600; font-size: 8pt; color: #3a4554; background: #eef2f6; padding: 5px 6px; border-bottom: 1px solid #c3ccd7; }
td { vertical-align: top; padding: 4px 6px; border-bottom: 1px solid #e3e8ee; font-size: 8.5pt; }
tr { break-inside: avoid; }
thead { display: table-header-group; }
td.k { font-weight: 600; white-space: nowrap; }
td.num { font-weight: 700; color: #b4590a; text-align: right; white-space: nowrap; }
tr.dom td { background: #fbf3ea; font-weight: 650; color: #7a3d06; border-bottom: 1px solid #ecd6bf; }
.bar { height: 7px; background: #f2d7bc; border-radius: 4px; }
.bar > div { height: 7px; background: #b4590a; border-radius: 4px; }
.tier { font-weight: 700; }
.tier.g { color: #1f7a3f; } .tier.a { color: #a86b00; } .tier.r { color: #b23b3b; }
.map td { font-size: 8pt; padding: 3px 5px; line-height: 1.32; }
.note { border-left: 3px solid #b4590a; background: #fff8f1; padding: 7px 10px; margin: 8px 0; font-size: 8.6pt; }
.pill { display: inline-block; font-size: 7.5pt; font-weight: 600; border-radius: 10px; padding: 1px 7px; background: #fbeadb; color: #8a4507; margin-right: 4px; }
`;

const section = (kicker, h, body) => `<section class="page"><div class="kicker">${esc(kicker)}</div><h2>${esc(h)}</h2>${body}</section>`;
const tbl = (head, rows, cls = '') => `<table class="${cls}"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i === 0 ? ' class="k"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

// ---------- pages ----------
function coverPage() {
  const toc = [
    ['1', 'Summary, strategy and targets'],
    ['2', 'The exam at a glance'],
    ['3', 'Exam domains mapped to the Cloud Computing lectures'],
    ['4', 'What changed in the Cloud Computing plan'],
    ['5', 'Preparation timeline, January to June 2027'],
    ['6', 'Weekly study system and high-yield comparisons'],
    ['7', 'Readiness gate, booking and retakes'],
    ['8', 'Lab accounts and cost control'],
    ['9', 'Vouchers and budget'],
    ['10', 'Study resources'],
    ['11', 'Exam day, roles and risks'],
    ['12', 'Sources and how to keep this guide current'],
  ];
  return `<section class="page cover">
    <div class="band">
      <div class="kicker">Hitbullseye × Chitkara University · CSE 6th semester · Cloud Computing (AWS)</div>
      <h1>AWS Certified Solutions Architect – Associate<br>Certification guide and strategy</h1>
      <div class="sub">Exam SAA-C03 · January–June 2027 · prepared 16 December 2026</div>
    </div>
    <div class="grid4">
      <div class="card"><div class="lbl">Exam</div><div class="big">SAA-C03</div><div class="muted small">65 questions in 130 minutes</div></div>
      <div class="card"><div class="lbl">Pass mark</div><div class="big">720</div><div class="muted small">on a 100–1,000 scale</div></div>
      <div class="card"><div class="lbl">Fee</div><div class="big">USD 150</div><div class="muted small">USD 75 with an AWS Academy 50% voucher</div></div>
      <div class="card accent"><div class="lbl">Goal</div><div class="big">By 30 June</div><div class="muted small">certified before the July 2027 placement season</div></div>
    </div>
    <div>
      <h3>Contents</h3>
      <div class="toc">${toc.map(([a, b]) => `<div><b>${a}.</b> ${esc(b)}</div>`).join('')}</div>
    </div>
  </section>`;
}

function summaryPage() {
  const targets = [
    ['Students who sit all three in-class mocks and two full-length mocks', '100%'],
    ['Students who meet the readiness gate by week 16 (green tier)', '50% or more'],
    ['Students certified by 30 June 2027', '60% or more of the cohort'],
    ['First-attempt pass rate among students who book', '80% or more'],
    ['Capstone running on AWS with a Well-Architected review', 'Every team'],
  ];
  return section('1 · Summary', 'Build the exam into the subject, and book only when ready', `
    <p class="lead">Cloud Computing is a 96-hour subject (48 lectures of 2 hours). We have rebuilt it so the AWS Certified Solutions Architect – Associate exam is the course’s target, not an add-on. Every lecture maps to a task statement in the official exam guide, every lecture ends with exam-style questions, and the last four weeks are an exam sprint with timed mocks and a readiness gate.</p>
    <h3>The strategy in five points</h3>
    <div class="grid2">
      <div class="card"><div class="lbl">1. The exam is the syllabus spine</div>All 14 task statements are taught by week 12. Each lecture is tagged with the domain and task it covers, so trainers and students can see exactly what is exam content.</div>
      <div class="card"><div class="lbl">2. Learn by building the capstone</div>Students deploy their Full Stack capstone on AWS: IAM, VPC, S3, RDS, ECS, load balancing, CloudFront, KMS and monitoring. Architecture questions become decisions they have made. They arrive with a first EC2 and RDS deployment from 4th-semester Backend, and Full Stack adds 20 h on Cognito, Lambda, DynamoDB, SQS and CDK.</div>
      <div class="card"><div class="lbl">3. Practise in the exam’s format all term</div>15 minutes of scenario questions per lecture, domain quizzes, an exam-style mid-semester test, then three timed mocks in weeks 13–16.</div>
      <div class="card"><div class="lbl">4. Book on evidence, not hope</div>Students book the exam only after two full-length mocks at 75% or more. Others get a short guided sprint, so first-attempt pass rates stay high and vouchers are not wasted.</div>
      <div class="card"><div class="lbl">5. Fund it through AWS Academy</div>AWS Academy is free for institutions. It can provide 50% exam vouchers for students and 100% vouchers for educators, and its Cloud Architecting course and Learner Lab support the labs.</div>
      <div class="card accent"><div class="lbl">Why this certification</div>It is AWS’s core associate-level credential for designing systems on AWS, and recruiters can verify it. It also gives CSE 6th students a cloud architecture story to tell in interviews, backed by a deployed project.</div>
    </div>
    <h3>Proposed targets for the 2027 cohort</h3>
    ${tbl(['Measure', 'Target'], targets.map(([a, b]) => [esc(a), `<b>${esc(b)}</b>`]))}
    <p class="small muted">Targets are proposals to agree with Chitkara’s training and placement team. Recalibrate them after the first cohort’s actual results.</p>
  `);
}

function examPage() {
  const facts = [
    ['Exam code', 'SAA-C03. It is the current version; no replacement had been announced when this guide was prepared. Check before booking.'],
    ['Questions', '65 in total: 50 scored and 15 unscored. Unscored questions are not identified.'],
    ['Question types', 'Multiple choice (one correct answer out of four) and multiple response (two or more correct out of five or more).'],
    ['Time', '130 minutes, about 2 minutes per question.'],
    ['Scoring', 'Scaled score from 100 to 1,000; 720 passes. The score is overall (compensatory): no single domain has to be passed. Unanswered questions count as wrong, and there is no penalty for guessing.'],
    ['Fee', 'USD 150 list price, plus applicable taxes. USD 75 with a 50% voucher.'],
    ['Delivery', 'Pearson VUE test centre or online proctored exam.'],
    ['Validity', '3 years. Renew by passing the current version of the exam or by earning AWS Certified Solutions Architect – Professional.'],
    ['Retakes', 'Wait 14 calendar days after a failed attempt. Each attempt costs the full fee unless a promotion says otherwise.'],
    ['Recommended experience', 'AWS suggests at least a year of hands-on design work on AWS. Students will not have that, which is why the course is lab-heavy and practice-heavy.'],
  ];
  const rows = domains.map(dm => `<tr class="dom"><td>Domain ${dm.d}</td><td>${esc(dm.name)}</td><td class="num">${dm.w}%</td><td style="width:28%"><div class="bar"><div style="width:${dm.w * 3.2}%"></div></div></td></tr>` +
    dm.tasks.map(([k, t]) => `<tr><td class="k">Task ${k}</td><td colspan="3">${esc(t)}</td></tr>`).join('')).join('');
  return section('2 · The exam', 'SAA-C03 at a glance', `
    ${tbl(['Item', 'Detail'], facts.map(([a, b]) => [esc(a), esc(b)]))}
    <h3>Domains, weights and task statements</h3>
    <table><thead><tr><th>Domain</th><th>Name or task statement</th><th>Weight</th><th>Share of scored content</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="small muted">Weights are percentages of scored content. On 50 scored questions, that is roughly 15 security, 13 resilience, 12 performance and 10 cost questions.</p>
  `);
}

function mapPage() {
  const L = n => `<b>L${n}</b> ${esc(title(n))} <span class="muted">(wk ${weekOf(n)})</span>`;
  const rows = domains.map(dm => `<tr class="dom"><td colspan="3">Domain ${dm.d} · ${esc(dm.name)} · ${dm.w}%</td></tr>` +
    dm.tasks.map(([k, t]) => `<tr><td class="k">${k}</td><td style="width:34%">${esc(t)}</td><td>${cover[k].map(L).join(' · ')} · <span class="muted">sprint review L${sprintLecture[dm.d]} (wk ${weekOf(sprintLecture[dm.d])})</span></td></tr>`).join('')).join('');
  return section('3 · Coverage', 'Every task statement is taught by week 12, then revised in the sprint', `
    <p class="lead">Lecture numbers refer to the Cloud Computing daily lecture plan (L1–L48). This map is generated from the lecture tags, so it always matches the plan.</p>
    <table class="map"><thead><tr><th>Task</th><th>Task statement</th><th>Taught in</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="small muted">Lectures without a tag are capstone deployment (L9, L22, L27), assessments and exam technique. Mocks in L39, L42 and L46 cover all domains at exam weights.</p>
  `);
}

function changesPage() {
  const rows = [
    ['Certification target', 'AWS Cloud Practitioner (foundational), optional', 'AWS Solutions Architect – Associate for every student'],
    ['Identity', 'IAM users, roles, MFA', 'Adds STS, IAM Identity Center, Cognito, Organizations, SCPs, Control Tower'],
    ['Networking', 'One VPC week', 'Adds security groups vs NACLs, endpoints and PrivateLink, peering, Transit Gateway, VPN, Direct Connect, Route 53 routing policies, Global Accelerator'],
    ['Storage', 'S3, EBS, EFS', 'Adds storage classes and lifecycle, replication, encryption options, FSx, Storage Gateway, DataSync, Snow Family, AWS Backup'],
    ['Databases', 'RDS, DynamoDB overview', 'Adds Multi-AZ vs read replicas, Aurora, DynamoDB design and DAX, ElastiCache, purpose-built databases, DMS'],
    ['Resilience', 'Load balancing, auto scaling', 'Adds SQS, SNS, EventBridge, Step Functions and a full disaster recovery lecture (RPO, RTO, four strategies)'],
    ['Security services', 'Not covered', 'KMS, Secrets Manager, ACM, WAF, Shield, GuardDuty, Inspector, Macie, Security Hub, CloudTrail, Config'],
    ['Cost', 'One cost review lecture', 'EC2 pricing models, storage and database cost choices, data transfer and NAT costs, plus a Domain 4 sprint'],
    ['Analytics', 'Not covered', 'Kinesis, Glue, Athena, EMR, Lake Formation (Task 3.5)'],
    ['Docker and CI/CD', 'Two full weeks', 'Containers in one lecture, CI/CD in one lecture; the capstone still ships through a pipeline to ECS'],
    ['Terraform', 'One lecture', 'Removed. CloudFormation stays, because it is AWS’s own infrastructure-as-code service.'],
    ['Assessment', 'One Cloud Practitioner practice test', 'Exam-style questions every lecture, four domain quizzes, an exam-style mid-semester test, three timed mocks, a readiness gate'],
  ];
  return section('4 · Plan changes', 'What changed in the Cloud Computing lecture plan', `
    <p class="lead">The course keeps 48 lectures and its role as the place where the Full Stack capstone is deployed. The content moves from deployment tooling to the architecture decisions the exam tests. Joint work with Advanced Full Stack is unchanged: milestone 1 in week 8, CI in week 9, S3 uploads ready for week 11 and the architecture review at demo day in week 15.</p>
    ${tbl(['Area', 'Before', 'Now'], rows.map(r => r.map(esc)))}
    <div class="note">The weekly execution plan, the daily lecture plan PDF and the Excel workbook have all been updated with the new Cloud Computing plan. In the Excel workbook, Cloud lectures have three new session flows: concept and lab with a 15-minute exam drill, domain sprints, and timed certification mocks.</div>
  `);
}

function timelinePage() {
  const phases = [
    ['Before term', 'Dec 2026 – mid-Jan 2027', 'Confirm Chitkara’s AWS Academy membership and set up Cloud Architecting and Learner Lab classes. The trainer holds SAA (or Professional). Request student vouchers. License one practice-exam bank. Students open AWS Skill Builder accounts.'],
    ['Foundations', 'Weeks 1–7', 'Diagnostic. IAM, EC2 and pricing, VPC, storage, databases, decoupling, serverless and containers. Domain quizzes in weeks 2 and 5. About 25 practice questions a week outside class.'],
    ['Mid-semester', 'Week 8', 'Capstone on ECS. Exam-style test: 40 questions in 80 minutes. Score review by task statement and a personal study plan.'],
    ['Architect', 'Weeks 9–12', 'High availability, DNS and edge, disaster recovery, security services, operations, analytics, IaC and cost. The capstone goes to production. Domain 1 quiz in week 11.'],
    ['Exam sprint', 'Weeks 13–16', 'Domain sprints, mocks 1–3, two full-length mocks outside class, readiness tiers in week 14, bookings from week 15, readiness gate in week 16.'],
    ['Exam window', 'Mid-May – 30 June 2027', 'Green tier sits the exam in late May or early June, after university exams. Amber tier runs a three-week guided sprint and books by 30 June. Retakes fall 14 or more days after a failed attempt.'],
    ['Placements', 'July 2027', 'Credential and digital badge on resumes and LinkedIn. Red-tier students follow a personal plan (see section 7).'],
  ];
  const cadence = [
    ['1', 'Diagnostic', 'Baseline; sets expectations for the exam'],
    ['2', 'Domain quiz: Task 1.1', 'Identity and access, the most-tested area'],
    ['5', 'Domain quiz: storage', 'Tasks 3.1, 4.1 and 1.3'],
    ['8', 'Mid-semester test (40 questions, 80 min)', 'Weeks 1–7 at exam pace; personal study plan'],
    ['11', 'Domain quiz: Domain 1', 'All of secure architectures (30% of the exam)'],
    ['13', 'SAA mock exam 1 (50 questions, 100 min)', 'First full-scope measurement'],
    ['14', 'SAA mock exam 2', 'Readiness tiers assigned'],
    ['15', 'Full-length mock A (65 questions, 130 min, outside class)', 'First gate attempt; bookings for green tier'],
    ['16', 'SAA mock exam 3 and full-length mock B', 'Readiness gate confirmed'],
  ];
  return section('5 · Timeline', 'Preparation timeline, January to June 2027', `
    ${tbl(['Phase', 'When', 'What happens'], phases.map(([a, b, c]) => [esc(a), `<span style="white-space:nowrap">${esc(b)}</span>`, esc(c)]))}
    <h3>Assessment cadence</h3>
    ${tbl(['Week', 'Assessment', 'Purpose'], cadence.map(r => r.map(esc)))}
    <p class="small muted">In-class mocks use 50 questions in 100 minutes to fit a 2-hour lecture at the real exam’s pace. Full-length 65-question, 130-minute mocks run outside class: in a lab slot, on a Saturday or at home on the practice platform.</p>
  `);
}

function studyPage() {
  const comps = [
    ['SQS vs SNS vs EventBridge vs Kinesis', 'Queue for decoupling and buffering · fan-out notifications · event routing between services and SaaS · real-time ordered streams'],
    ['RDS Multi-AZ vs read replica', 'Availability and failover · read scaling (and cross-Region copies)'],
    ['Security group vs network ACL', 'Stateful, instance level, allow rules only · stateless, subnet level, allow and deny rules'],
    ['Gateway vs interface endpoint', 'S3 and DynamoDB, free, route-table based · most other services, PrivateLink, billed per hour'],
    ['S3 vs EBS vs EFS vs FSx', 'Object storage · block storage for one instance · shared NFS for Linux · Windows file shares or high-performance Lustre'],
    ['ALB vs NLB vs Gateway Load Balancer', 'HTTP/HTTPS, path and host routing · TCP/UDP, extreme performance, static IP · third-party network appliances'],
    ['CloudFront vs Global Accelerator', 'Caches content at the edge · speeds up non-cacheable TCP/UDP traffic over the AWS network'],
    ['Reserved Instances vs Savings Plans vs Spot', 'Commit to an instance type · commit to spend, more flexible · spare capacity at deep discount, can be interrupted'],
    ['Secrets Manager vs Parameter Store', 'Secrets with automatic rotation · configuration values and simple secrets at low or no cost'],
    ['Backup and restore → pilot light → warm standby → multi-site', 'Rising cost, falling RPO and RTO'],
    ['S3 storage classes', 'Standard · Intelligent-Tiering · Standard-IA and One Zone-IA · Glacier Instant, Flexible and Deep Archive retrieval'],
    ['Aurora vs RDS vs DynamoDB', 'High-performance relational with fast failover · managed relational engines · key-value at any scale with single-digit-millisecond latency'],
  ];
  return section('6 · Study system', 'Weekly study system and high-yield comparisons', `
    <div class="grid3">
      <div class="card"><div class="lbl">In class: 96 hours</div>Each lecture: recap (10 min), concept and demo (35), hands-on lab (50), exam-style scenario questions (15), wrap-up (10). Sprint lectures and mocks follow their own flows.</div>
      <div class="card"><div class="lbl">Self-study: about 80 hours</div>About 3 hours a week in weeks 1–12 (reading, the AWS Academy Cloud Architecting modules, 25 questions). About 8 hours a week in weeks 13–16 (80–100 questions and mock review).</div>
      <div class="card"><div class="lbl">Question volume</div>At least 600 practice questions before booking, spread across all four domains. Quality matters more than volume: every wrong answer goes into the error log.</div>
    </div>
    <h3>The error log</h3>
    <p>One row per wrong or guessed answer: task statement, the service or concept, why the chosen option was wrong, and the rule learned (for example, “least operational overhead” points to a managed or serverless option). Trainers review error logs in weeks 8, 13 and 15. Patterns across the class feed the sprint lectures.</p>
    <h3>High-yield comparisons students must be able to explain</h3>
    ${tbl(['Comparison', 'When to choose each'], comps.map(r => r.map(esc)))}
  `);
}

function gatePage() {
  return section('7 · Readiness and booking', 'Readiness gate, booking and retakes', `
    <p class="lead">Practice-bank scores are only a proxy for the scaled exam score. The gate below is deliberately conservative, so that students who book usually pass first time.</p>
    <table><thead><tr><th>Tier</th><th>Criteria (assigned in week 14, confirmed in week 16)</th><th>What happens next</th></tr></thead><tbody>
      <tr><td class="tier g">Green</td><td>Two full-length mocks at 75% or more, every domain at 65% or more, all capstone labs signed off</td><td>Book the exam from week 15 for a date after university exams, late May to early June. Final 10-day review with the error log.</td></tr>
      <tr><td class="tier a">Amber</td><td>Latest full-length mock at 65–74%, or one domain below 65%</td><td>Three-week guided sprint after the semester: two online sessions a week on weak domains, 150 targeted questions, then one more full-length mock. Book by 30 June when it reaches 75%.</td></tr>
      <tr><td class="tier r">Red</td><td>Below 65%, or labs incomplete</td><td>Personal six-week plan with fortnightly trainer check-ins. Aim for the exam in August or September, during the placement season. Optionally take AWS Certified Cloud Practitioner first as an interim credential.</td></tr>
    </tbody></table>
    <h3>Booking checklist</h3>
    <ul>
      <li>Create the AWS Certification account with the name exactly as it appears on the government ID used at the exam.</li>
      <li>Non-native English speakers can request the ESL +30 minutes accommodation in the AWS Certification account. Do this before scheduling, because it cannot be added after booking.</li>
      <li>Apply the voucher code at checkout, then pick a test centre or online proctoring. A test centre is recommended for first-time candidates, because online proctoring needs a private room, a clear desk and a stable connection.</li>
      <li>For online proctoring, run Pearson VUE’s system test on the exact machine and network a few days before.</li>
      <li>Avoid dates that clash with university exams and placement drives. Book at least a week ahead to get a good slot.</li>
    </ul>
    <h3>If a student does not pass</h3>
    <ul>
      <li>The score report shows performance by domain. Use it with the error log to plan two weeks of targeted work.</li>
      <li>The earliest retake is 14 calendar days after the attempt. Plan for 3–4 weeks, with one more full-length mock at 75% or more before rebooking.</li>
      <li>Retakes are paid from the retake reserve in the budget (section 9), so one failed attempt does not stop a student.</li>
    </ul>
  `);
}

function labsPage() {
  const envs = [
    ['AWS Academy Learner Lab', 'Most labs: EC2, VPC, S3, RDS, DynamoDB, Lambda, load balancers, CloudFormation', 'Provided by the institution with a fixed credit allowance; no student card needed. Some services and IAM actions are restricted, and sessions time out, so resources must be rebuilt or kept small.'],
    ['Student AWS account on the free plan', 'IAM users and roles, Organizations demos (see note), the capstone', 'Accounts opened since July 2025 choose a free plan with up to USD 200 in credits, for up to 6 months or until the credits run out. Needs a card at sign-up. Joining AWS Organizations upgrades the account to a paid plan.'],
    ['Trainer demo account', 'Multi-account features: Organizations, SCPs, Control Tower', 'Demonstrated by the trainer, so students do not have to upgrade their own accounts to paid plans.'],
  ];
  return section('8 · Labs and cost', 'Lab accounts and cost control', `
    ${tbl(['Environment', 'Use it for', 'Notes'], envs.map(r => r.map(esc)))}
    <h3>Cost guardrails, set in week 1</h3>
    <ul>
      <li>MFA on the root user, and no daily work as root. Never commit access keys to Git; use roles and Session Manager.</li>
      <li>A budget with alerts at USD 5 and USD 10, and billing alarms enabled. Trainers check that every alarm is set during the week 1 lab sign-off.</li>
      <li>One Region for all labs (for example Asia Pacific (Mumbai)), so forgotten resources are easy to find.</li>
      <li>Tag everything with the student and the lab. Run a teardown checklist after each lab. The usual cost traps are NAT gateways, load balancers, RDS instances, public IPv4 addresses (including Elastic IPs, which are billed by the hour), and old EBS snapshots.</li>
      <li>Build repeatable labs with CloudFormation from week 12, so a stack can be deleted in one step.</li>
    </ul>
    <div class="note">Learner Lab restrictions and free-plan terms change from time to time. Before week 1, the trainer should run every lab once in the account type students will use, and move any lab that is blocked to a trainer demo.</div>
  `);
}

function budgetPage() {
  const per100 = [
    ['First attempts, 100 students, 50% voucher', '100 × USD 75', 'USD 7,500'],
    ['Retake reserve: 20% of attempts', '20 × USD 75', 'USD 1,500'],
    ['Total exam budget per 100 students', '', '<b>USD 9,000</b>'],
    ['Without vouchers, for comparison', '120 × USD 150', 'USD 18,000'],
  ];
  return section('9 · Funding', 'Vouchers and budget', `
    <div class="grid3">
      <div class="card"><div class="lbl">AWS Academy membership</div>Free for higher-education institutions. Gives the Cloud Foundations and Cloud Architecting courses, Learner Lab and educator accreditation.</div>
      <div class="card"><div class="lbl">Student vouchers</div>Institutions can request 50% discount vouchers on AWS Certification exams for AWS Academy learners. That brings the exam from USD 150 to USD 75.</div>
      <div class="card"><div class="lbl">Educator vouchers</div>Educators can request 100% vouchers, so trainers can certify or recertify at no cost.</div>
    </div>
    <h3>Budget per 100 students</h3>
    ${tbl(['Item', 'Calculation', 'Amount'], per100.map(([a, b, c]) => [esc(a), esc(b), c]))}
    <p class="small muted">Plus applicable taxes, and plus one licensed practice-exam bank for the cohort. Who pays (the university, students or a mix) is Chitkara’s decision. Many institutions fund the first attempt and ask students to fund any retake.</p>
    <h3>Steps for Chitkara</h3>
    <ul>
      <li>Confirm Chitkara is an AWS Academy member institution, or join, and name an AWS Academy coordinator.</li>
      <li>Set up a Cloud Architecting class and a Learner Lab class for the CSE 6th cohort before week 1.</li>
      <li>Request student vouchers early enough for the late May exam window. Voucher terms, quantities and expiry dates are set by AWS Academy, so confirm them with the coordinator.</li>
      <li>Decide the funding split and the retake policy before the semester, and tell students in week 1.</li>
    </ul>
    <div class="note">After passing, holders get a discount voucher for a further AWS exam in the Benefits section of their AWS Certification account. Strong students can use it for a second associate certification later. Check the current terms in the account.</div>
  `);
}

function resourcesPage() {
  const res = [
    ['Official, free', 'SAA-C03 exam guide (the source of truth for scope)', 'Before week 1, and again in week 13'],
    ['Official, free', 'AWS Skill Builder: Exam Prep Standard Course for SAA-C03', 'Weeks 12–16'],
    ['Official, free', 'AWS Skill Builder: Official Practice Question Set (20 questions in the exam’s style)', 'Week 13'],
    ['Official, free', 'AWS Well-Architected Framework and its pillar whitepapers', 'Week 1, then throughout'],
    ['Official, free', 'Service FAQs for S3, EC2, VPC, RDS, Aurora, DynamoDB, SQS, ELB, Route 53', 'With each week’s lectures'],
    ['AWS Academy', 'Cloud Architecting course (about 40 hours, aligned to this exam) and Learner Lab', 'Weeks 1–12, as guided self-study and labs'],
    ['Official, subscription', 'Skill Builder subscription: Official Practice Exam (full length) and labs', 'Optional, weeks 13–16'],
    ['Third party', 'One licensed practice-exam bank with full-length mocks and explanations, for example Tutorials Dojo', 'Weeks 8–16 and the exam window'],
    ['Third party', 'Video courses, for example by Stephane Maarek or Adrian Cantrill', 'Optional, for students who want a second explanation'],
  ];
  return section('10 · Resources', 'Study resources', `
    <p class="lead">Use the official exam guide as the scope and the course lectures as the main path. Add one practice-exam bank for volume. Too many sources dilute effort, so the list below is intentionally short.</p>
    ${tbl(['Type', 'Resource', 'When to use it'], res.map(r => r.map(esc)))}
    <p class="small muted">Third-party products are examples, not endorsements. Choose one practice bank for the whole cohort, so scores are comparable and the readiness gate means the same thing for everyone.</p>
  `);
}

function examDayPage() {
  const roles = [
    ['Hitbullseye cloud trainer', 'Delivers the 48 lectures and labs; runs quizzes and mocks; reviews error logs; assigns readiness tiers; runs the amber sprint'],
    ['Chitkara AWS Academy coordinator', 'Membership, classes, Learner Lab and vouchers'],
    ['Chitkara training and placement office', 'Exam window and funding policy; tracks certifications for placement profiles'],
    ['Students', 'Labs, self-study hours, error log, booking on time, keeping AWS costs at zero'],
  ];
  const risks = [
    ['Students not ready by May', 'Readiness tiers, amber sprint and red-tier plan; certify by 30 June or during the placement season'],
    ['Unexpected AWS charges', 'Learner Lab first, budgets and alarms, teardown checklist, one Region'],
    ['Lab blocked in Learner Lab', 'Dry-run every lab before term; trainer demo account as fallback'],
    ['Exam version changes', 'Watch AWS announcements; the core architecture content carries over; re-check the exam guide in week 13'],
    ['Clash with university exams or placement drives', 'Exam window starts after university exams; book a week or more ahead'],
    ['Voucher delays', 'Request vouchers before term; confirm expiry dates against the exam window'],
  ];
  return section('11 · Exam day, roles and risks', 'Exam-day technique, roles and risks', `
    <h3>Technique</h3>
    <ul>
      <li><b>Pace:</b> about 2 minutes a question. First pass in about 90 minutes: answer everything, flag the doubtful ones. Use the remaining time on flagged questions.</li>
      <li><b>Find the requirement first:</b> read the last sentence of the question for the deciding phrase, such as most cost-effective, least operational overhead, highest availability or lowest latency.</li>
      <li><b>Eliminate:</b> remove options that break a stated constraint, such as wrong Region scope, data that must stay private, or an unmet RPO. Usually two options remain.</li>
      <li><b>Default patterns:</b> least operational overhead usually means a managed or serverless service. Decoupling means a queue. Read scaling means replicas or caching.</li>
      <li><b>Never leave a question blank:</b> there is no penalty for a wrong answer.</li>
    </ul>
    <h3>Roles</h3>
    ${tbl(['Who', 'Responsible for'], roles.map(r => r.map(esc)))}
    <h3>Risks and mitigations</h3>
    ${tbl(['Risk', 'Mitigation'], risks.map(r => r.map(esc)))}
  `);
}

function sourcesPage() {
  const src = [
    ['AWS Certified Solutions Architect – Associate (exam page)', 'https://aws.amazon.com/certification/certified-solutions-architect-associate/'],
    ['SAA-C03 exam guide', 'https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html'],
    ['SAA-C03 Domain 1 content', 'https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03-domain1.html'],
    ['AWS Certification policies: after testing (retakes)', 'https://aws.amazon.com/certification/policies/after-testing/'],
    ['AWS Certification FAQs', 'https://aws.amazon.com/certification/faqs/'],
    ['AWS Academy', 'https://aws.amazon.com/training/awsacademy/'],
    ['AWS Academy FAQs (vouchers)', 'https://aws.amazon.com/training/awsacademy/faq/'],
    ['AWS Free Tier update, July 2025', 'https://aws.amazon.com/about-aws/whats-new/2025/07/aws-free-tier-credits-month-free-plan'],
    ['AWS Free Tier terms', 'https://aws.amazon.com/free/terms'],
  ];
  return section('12 · Sources', 'Sources and how to keep this guide current', `
    <p>Exam facts were checked against AWS’s published exam page, exam guide, certification policies and AWS Academy pages on 16 December 2026. AWS revises prices, policies, vouchers and free-tier terms from time to time.</p>
    <ul>
      <li>Re-check the exam guide and the exam page in week 1 and again in week 13.</li>
      <li>Confirm voucher terms with the AWS Academy coordinator before promising them to students.</li>
      <li>After the exam window, record each student’s mock scores against their exam result, and use the data to recalibrate the readiness gate.</li>
    </ul>
    ${tbl(['Source', 'Link'], src.map(([a, b]) => [esc(a), `<span class="small">${esc(b)}</span>`]))}
    <p class="small muted">Related documents: Weekly execution plan (Cloud Computing course plan), Daily lecture plan (Cloud Computing, L1–L48), Detailed daily lecture plan workbook (CSE6 - Cloud sheet), and the placement alignment review.</p>
  `);
}

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>AWS Solutions Architect – Associate: certification guide and strategy</title><style>${css}</style></head><body>
${coverPage()}
${summaryPage()}
${examPage()}
${mapPage()}
${changesPage()}
${timelinePage()}
${studyPage()}
${gatePage()}
${labsPage()}
${budgetPage()}
${resourcesPage()}
${examDayPage()}
${sourcesPage()}
</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: out, format: 'A4', printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<div></div>',
    footerTemplate: `<div style="width:100%; font-family:Inter, sans-serif; font-size:7pt; color:#7a8492; padding:0 15mm; display:flex; justify-content:space-between;"><span>AWS Solutions Architect – Associate: certification guide and strategy · Hitbullseye × Chitkara University · 2027</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
  });
  await browser.close();
  console.log('Wrote', out);
})();
