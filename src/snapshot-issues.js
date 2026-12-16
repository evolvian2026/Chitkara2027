// Saves the repository's issues to docs/data/issues.json so the Training Hub can show requests and reports
// without each visitor calling the GitHub API (which allows only 60 unauthenticated calls an hour per network).
// Run by .github/workflows/pages.yml with GITHUB_TOKEN and GITHUB_REPOSITORY set.
const fs = require('fs');
const path = require('path');

(async () => {
  const repo = process.env.GITHUB_REPOSITORY;
  const token = process.env.GITHUB_TOKEN;
  if (!repo) throw new Error('GITHUB_REPOSITORY is not set');
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'training-hub-snapshot' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const all = [];
  for (let page = 1; page <= 20; page++) {
    const r = await fetch(`https://api.github.com/repos/${repo}/issues?state=all&per_page=100&page=${page}`, { headers });
    if (!r.ok) throw new Error(`GitHub API ${r.status}: ${await r.text()}`);
    const batch = await r.json();
    all.push(...batch.filter(i => !i.pull_request));
    if (batch.length < 100) break;
  }
  const data = all.map(i => ({
    n: i.number, title: i.title, url: i.html_url, state: i.state, body: i.body || '', created: i.created_at, closed: i.closed_at,
    labels: i.labels.map(l => l.name), user: i.user && i.user.login, assoc: i.author_association,
    assignees: (i.assignees || []).map(a => a.login), comments: i.comments,
  }));
  const out = path.join(__dirname, '..', 'docs', 'data', 'issues.json');
  fs.writeFileSync(out, JSON.stringify({ at: new Date().toISOString(), data }));
  console.log(`Saved ${data.length} issues to ${out}`);
})().catch(e => { console.error(e); process.exit(1); });
