// Builds assets/contributions.svg from the live GitHub contribution calendar.
// Usage:  node update-contributions.mjs        (set GITHUB_TOKEN, or have `gh` logged in)
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFonts, T, measure, rrect, svgDoc, baseDefs, panelBase, glow, ticks, C } from './lib/svgkit.mjs';
import { ensureFonts } from './lib/fonts.mjs';
import { profile, ACCENTS } from './data.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const assetsDir = join(root, 'assets');
mkdirSync(assetsDir, { recursive: true });
await ensureFonts(join(here, 'fonts'));
const F = loadFonts(join(here, 'fonts'));

function getToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN;
  try { return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch {}
  throw new Error('No GitHub token found. Set GITHUB_TOKEN or run `gh auth login`.');
}

const query = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

async function fetchCalendar() {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${getToken()}`, 'Content-Type': 'application/json', 'User-Agent': 'readme-assets' },
    body: JSON.stringify({ query, variables: { login: profile.handle } }),
  });
  if (!res.ok) throw new Error(`GitHub GraphQL failed: ${res.status} ${await res.text()}`);
  const json = await res.json();
  if (json.errors) throw new Error('GraphQL errors: ' + JSON.stringify(json.errors));
  return json.data.user.contributionsCollection.contributionCalendar;
}

function levelColor(level) {
  return ['#17171c', '#4a2414', '#8c3b19', '#d4541e', ACCENTS.orange][level] || '#17171c';
}

function build(cal) {
  const W = 1200, H = 360, p = 'c';
  const weeks = cal.weeks.slice(-53);
  const days = weeks.flatMap((w) => w.contributionDays);
  const total = cal.totalContributions;
  const active = days.filter((d) => d.contributionCount > 0).length;
  const max = Math.max(1, ...days.map((d) => d.contributionCount));
  // levels by ratio to max (keeps sparse calendars readable)
  const levelOf = (n) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / max) * 4)));
  // longest streak
  let best = 0, run = 0;
  for (const d of days) { if (d.contributionCount > 0) { run++; best = Math.max(best, run); } else run = 0; }
  const lastDate = days[days.length - 1].date;

  const defs = baseDefs(p) + `<clipPath id="${p}clip"><rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="27"/></clipPath>`;
  let b = `<g clip-path="url(#${p}clip)">`;
  b += panelBase(W, H, { rx: 28, prefix: p });
  b += glow(40, 360, 340, 'orange', 0.24, p);
  b += glow(1180, 20, 300, 'amber', 0.2, p);

  // header
  b += `<rect x="56" y="44" width="8" height="8" fill="${C.orange}" transform="rotate(45 60 48)"/>`;
  b += T(F.monoM, 'CONTRIBUTION GRID', { x: 76, y: 53, size: 13.5, ls: 0.22, fill: C.orange });
  b += T(F.monoM, `AS OF ${lastDate}`, { x: W - 56, y: 53, size: 12.5, ls: 0.18, fill: C.dim, anchor: 'end' });

  // big total
  const num = String(total);
  b += T(F.black, num, { x: 55, y: 128, size: 60, ls: -0.02, fill: `url(#${p}warm)` });
  const nw = measure(F.black, num, 60, -0.02);
  b += T(F.reg, 'contributions in the last year', { x: 56 + nw + 20, y: 122, size: 19.5, fill: C.text });
  b += T(F.monoM, `${active} ACTIVE DAYS  ·  ${best}-DAY BEST STREAK`, { x: 56 + nw + 21, y: 144, size: 11.5, ls: 0.16, fill: C.dim });

  // legend (right)
  const lx1 = W - 56, cell = 14, gap = 4;
  let lx = lx1;
  b += T(F.monoM, 'MORE', { x: lx, y: 126, size: 11, ls: 0.16, fill: C.dim, anchor: 'end' });
  lx -= measure(F.monoM, 'MORE', 11, 0.16) + 12;
  for (let i = 4; i >= 0; i--) { lx -= cell; b += rrect(lx, 113, cell, cell, { rx: 3.5, fill: levelColor(i) }); lx -= gap; }
  lx -= 4;
  b += T(F.monoM, 'LESS', { x: lx, y: 126, size: 11, ls: 0.16, fill: C.dim, anchor: 'end' });

  // heatmap
  const x0 = 86, y0 = 172, step = 20, cs = 16;
  const days3 = ['MON', 'WED', 'FRI'];
  days3.forEach((lbl, i) => {
    const row = i * 2 + 1;
    b += T(F.monoM, lbl, { x: x0 - 12, y: y0 + row * step + 12.5, size: 10.5, ls: 0.14, fill: C.dim, anchor: 'end' });
  });
  // month labels
  let lastMonth = -1;
  weeks.forEach((w, wi) => {
    const first = w.contributionDays[0];
    const m = Number(first.date.slice(5, 7));
    if (m !== lastMonth && wi < weeks.length - 1) {
      lastMonth = m;
      const label = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][m - 1];
      if (wi > 0) b += T(F.monoM, label, { x: x0 + wi * step, y: y0 - 12, size: 10.5, ls: 0.16, fill: C.dim });
    }
  });
  weeks.forEach((w, wi) => {
    w.contributionDays.forEach((d) => {
      const row = (new Date(d.date + 'T00:00:00Z').getUTCDay() + 6) % 7; // Monday = 0
      const lvl = levelOf(d.contributionCount);
      const x = x0 + wi * step, y = y0 + row * step;
      b += rrect(x, y, cs, cs, { rx: 4, fill: levelColor(lvl), extra: lvl === 0 ? 'stroke="#23232b" stroke-width="1"' : '' });
    });
  });
  b += `</g>`;
  b += ticks(18, 18, W - 36, H - 36, { len: 14, color: C.orange, sw: 2, corners: ['tl', 'br'], opacity: 0.9 });
  return svgDoc(W, H, {
    title: `${total} contributions in the last year — Divya Javiya`,
    desc: `Contribution heatmap for the last 12 months: ${total} contributions across ${active} active days, longest streak ${best} days.`,
    defs, body: b,
  });
}

const cal = await fetchCalendar();
const svg = build(cal);
writeFileSync(join(assetsDir, 'contributions.svg'), svg, 'utf8');
console.log(`  ✓ assets/contributions.svg  (${(svg.length / 1024).toFixed(1)} KB) — ${cal.totalContributions} contributions, ${cal.weeks.length} weeks`);
