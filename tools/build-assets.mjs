// Builds every SVG in assets/ from tools/data.mjs.
// Usage (from tools/):  npm run build     or    node build-assets.mjs
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  loadFonts, T, TB, measure, fitSize, wrap, rrect, circ, line, pathEl, ticks, svgDoc,
  baseDefs, panelBase, glow, C,
} from './lib/svgkit.mjs';
import { ensureFonts } from './lib/fonts.mjs';
import { profile, projects, stack, journey, ACCENTS } from './data.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const assetsDir = join(root, 'assets');
const projDir = join(assetsDir, 'projects');
mkdirSync(projDir, { recursive: true });
await ensureFonts(join(here, 'fonts'));
const F = loadFonts(join(here, 'fonts'));

const has = (font, ch) => font.charToGlyph(ch).index !== 0;
const diamond = (cx, cy, r, fill, opacity = 1) =>
  `<rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" fill="${fill}" opacity="${opacity}" transform="rotate(45 ${cx} ${cy})"/>`;

/* ══════════════════════════════════════════════════════════════════
   1 · HERO BANNER  (1200 × 500)
   ══════════════════════════════════════════════════════════════════ */
function buildHero() {
  const W = 1200, H = 500, p = 'h';
  const defs = baseDefs(p) + `<clipPath id="${p}clip"><rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="27"/></clipPath>`;
  let b = `<g clip-path="url(#${p}clip)">`;
  b += panelBase(W, H, { rx: 28, prefix: p, grid: false });
  b += rrect(1, 1, W - 2, H - 2, { fill: `url(#${p}grid)`, rx: 27 });
  b += glow(1010, 40, 460, 'orange', 0.55, p);
  b += glow(40, 520, 400, 'amber', 0.3, p);
  b += glow(1200, 480, 260, 'cyan', 0.24, p);

  // rotating halo arcs in the top-right corner
  b += `<g transform="translate(1200 0)"><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="80s" repeatCount="indefinite"/>` +
    circ(0, 0, 252, { stroke: C.orange, sw: 1.5, opacity: 0.36, extra: 'stroke-dasharray="2 12" stroke-linecap="round"' }) +
    circ(0, 0, 194, { stroke: C.amber, sw: 1.5, opacity: 0.34, extra: 'stroke-dasharray="96 440" stroke-linecap="round"' }) +
    `</g></g>`;
  // orbiting satellite dot
  b += `<g transform="translate(1200 0)"><g><animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="20s" repeatCount="indefinite"/>` +
    circ(252, 0, 11, { fill: C.orange, opacity: 0.22 }) + circ(252, 0, 4.5, { fill: C.amber }) + `</g></g>`;

  // HUD top-left
  b += diamond(56, 50, 4, C.orange);
  b += T(F.monoM, 'PORTFOLIO — 2026', { x: 72, y: 55, size: 13.5, ls: 0.2, fill: C.muted });
  // HUD under halo, right
  b += T(F.monoM, 'CREATIVE DEVELOPER', { x: 1136, y: 55, size: 13.5, ls: 0.2, fill: C.muted, anchor: 'end' });

  // giant name
  const nameStr = 'DIVYA JAVIYA';
  const nameSize = fitSize(F.black, nameStr, 1068, 180, -0.012);
  b += T(F.black, nameStr, { x: 64 - 0.074 * nameSize, y: 250, size: nameSize, ls: -0.012, fill: `url(#${p}warm)` });

  // serif italic tagline
  b += T(F.serifI, profile.tagline, { x: 64, y: 326, size: 45, fill: C.ink });

  // terminal motto + blinking cursor
  const ms = 16.5;
  b += T(F.monoB, '$', { x: 64, y: 382, size: ms + 0.5, fill: C.orange });
  b += T(F.monoM, profile.motto, { x: 86, y: 382, size: ms, fill: C.text });
  const cursorX = 86 + measure(F.monoM, profile.motto, ms) + 9;
  b += `<rect x="${cursorX.toFixed(1)}" y="366" width="9" height="20" rx="1.5" fill="${C.orange}"><animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.42;0.5;0.92;1" dur="1.2s" repeatCount="indefinite"/></rect>`;

  // divider + bottom stats row
  b += line(64, 428, 1136, 428, { stroke: C.line });
  const stat = (txt, x, anchor = 'start') => T(F.monoM, txt, { x, y: 464, size: 13.5, ls: 0.16, fill: C.muted, anchor });
  let sx = 64;
  for (const s of ['10+ PRODUCTS SHIPPED', '15+ TECHNOLOGIES', 'EST. 2024']) {
    b += stat(s, sx);
    sx += measure(F.monoM, s, 13.5, 0.16);
    if (s !== 'EST. 2024') { b += diamond(sx + 15, 459, 3.5, C.orange, 0.85); sx += 30; }
  }
  const open = 'OPEN TO COLLABORATE';
  const ow = measure(F.monoM, open, 13.5, 0.16);
  b += stat(open, 1136, 'end');
  const dx = 1136 - ow - 16;
  b += circ(dx, 459, 4.5, { fill: C.orange });
  b += `<circle cx="${dx}" cy="459" r="4.5" fill="none" stroke="${C.orange}" stroke-width="1.5"><animate attributeName="r" values="4.5;13" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.8;0" dur="2.4s" repeatCount="indefinite"/></circle>`;
  b += `</g>`;
  // HUD corner ticks
  b += ticks(18, 18, W - 36, H - 36, { len: 14, color: C.orange, sw: 2, corners: ['tl', 'br'], opacity: 0.9 });

  return svgDoc(W, H, {
    title: 'Divya Javiya — Creative Developer',
    desc: 'Animated banner: Divya Javiya, creative developer. From the first sketch to the final launch. Web, mobile and AI products.',
    defs, body: b,
  });
}

/* ══════════════════════════════════════════════════════════════════
   2 · OPERATOR CARD  (580 × 468) — about section side card
   ══════════════════════════════════════════════════════════════════ */
function buildIdCard() {
  const W = 580, H = 468, p = 'id';
  const defs = baseDefs(p) + `<clipPath id="${p}clip"><rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="25"/></clipPath>`;
  let b = `<g clip-path="url(#${p}clip)">`;
  b += panelBase(W, H, { rx: 26, prefix: p });
  b += glow(560, 0, 260, 'orange', 0.36, p);
  b += T(F.monoM, 'OPERATOR CARD', { x: 36, y: 54, size: 13, ls: 0.2, fill: C.orange });
  b += T(F.monoM, 'ID / 01', { x: W - 36, y: 54, size: 13, ls: 0.2, fill: C.dim, anchor: 'end' });
  // big name
  const ns = fitSize(F.black, 'DIVYA JAVIYA', 500, 56, -0.01);
  b += T(F.black, 'DIVYA JAVIYA', { x: 36 - 0.074 * ns, y: 118, size: ns, ls: -0.01, fill: C.ink });
  b += T(F.reg, 'Creative Developer · Full-Stack Builder', { x: 36, y: 148, size: 17.5, fill: C.text });
  b += line(36, 170, W - 36, 170, { stroke: C.line });
  // data rows
  const rows = [
    ['CLASS', 'B.Tech — Information Technology'],
    ['FOCUS', 'Web · Mobile · AI · 3D'],
    ['STACK', 'Interfaces · Backends · AI tools'],
    ['STATUS', null],
  ];
  let y = 208;
  for (const [k, v] of rows) {
    b += T(F.monoM, k, { x: 36, y: y - 2, size: 12.5, ls: 0.18, fill: C.dim });
    if (v) b += T(F.bold, v, { x: 148, y, size: 16.5, fill: C.ink });
    else {
      const cy = y - 6;
      b += `<circle cx="154" cy="${cy}" r="4.5" fill="${C.orange}"><animate attributeName="opacity" values="1;0.35;1" dur="2.2s" repeatCount="indefinite"/></circle>`;
      b += `<circle cx="154" cy="${cy}" r="4.5" fill="none" stroke="${C.orange}" stroke-width="1.5"><animate attributeName="r" values="4.5;12" dur="2.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.8;0" dur="2.2s" repeatCount="indefinite"/></circle>`;
      b += T(F.bold, 'Building in public', { x: 170, y, size: 16.5, fill: C.ink });
    }
    y += 42;
  }
  b += line(36, 374, W - 36, 374, { stroke: C.line });
  b += T(F.serifI, '“Curious by nature, coder by choice,', { x: 36, y: 412, size: 25.5, fill: C.ink });
  b += T(F.serifI, 'engineer by vision.”', { x: 36, y: 442, size: 25.5, fill: C.orange });
  b += `</g>`;
  b += ticks(18, 18, W - 36, H - 36, { len: 14, color: C.orange, sw: 2, corners: ['tl', 'br'], opacity: 0.9 });
  return svgDoc(W, H, {
    title: 'Operator card — Divya Javiya',
    desc: 'ID card: Divya Javiya, creative developer and full-stack builder. B.Tech in Information Technology. Focus: web, mobile, AI and 3D. Status: building in public.',
    defs, body: b,
  });
}

/* ══════════════════════════════════════════════════════════════════
   3 · TOOLKIT WALL  (1200 × dynamic)
   ══════════════════════════════════════════════════════════════════ */
async function fetchIcon(slug) {
  const cacheDir = join(here, 'cache', 'icons');
  mkdirSync(cacheDir, { recursive: true });
  const file = join(cacheDir, `${slug}.svg`);
  let raw;
  if (existsSync(file)) raw = (await import('node:fs')).readFileSync(file, 'utf8');
  else {
    const res = await fetch(`https://cdn.simpleicons.org/${slug}/ffffff`);
    if (!res.ok) throw new Error(`Icon not found: ${slug} (${res.status})`);
    raw = await res.text();
    writeFileSync(file, raw, 'utf8');
  }
  const inner = raw.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>[\s\S]*$/, '');
  return inner.replace(/\sfill="[^"]*"/g, '');
}

async function buildStack() {
  const W = 1200, p = 'st';
  const padX = 56, labelW = 158, maxX = W - padX, startX = padX + labelW;
  const tileH = 50, gapX = 10, gapY = 10, groupGap = 26, fs = 15.5;
  // measure tiles
  const rows = stack.map((row) => {
    const items = row.items.map(([label, slug]) => {
      const tw = measure(F.monoM, label, fs);
      return { label, slug, w: 13 + 20 + 9 + tw + 15, tw };
    });
    // greedy wrap then rebalance an orphan last line
    let lines = [];
    let cur = [], curW = 0;
    for (const it of items) {
      const add = cur.length ? gapX + it.w : it.w;
      if (curW + add > maxX - startX && cur.length) { lines.push(cur); cur = []; curW = 0; }
      curW += (cur.length ? gapX : 0) + it.w; cur.push(it);
    }
    if (cur.length) lines.push(cur);
    if (lines.length > 1 && lines[lines.length - 1].length === 1 && lines[lines.length - 2].length > 2) {
      lines[lines.length - 1].unshift(lines[lines.length - 2].pop());
    }
    return { label: row.label, accent: ACCENTS[row.accent], lines };
  });
  // icons
  const iconMap = {};
  for (const row of stack) for (const [, slug] of row.items) if (!iconMap[slug]) iconMap[slug] = await fetchIcon(slug);

  // layout
  const headerH = 176;
  let y = headerH;
  for (const r of rows) {
    r.y = y;
    r.lines.forEach((ln, i) => {
      let x = startX;
      for (const it of ln) { it.x = x; it.y = y + i * (tileH + gapY); x += it.w + gapX; }
    });
    r.height = r.lines.length * tileH + (r.lines.length - 1) * gapY;
    y += r.height + groupGap;
  }
  const H = Math.ceil(y - groupGap + 40);
  const totalTiles = stack.reduce((a, r) => a + r.items.length, 0);

  const defs = baseDefs(p) + `<clipPath id="${p}clip"><rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="27"/></clipPath>`;
  let b = `<g clip-path="url(#${p}clip)">`;
  b += panelBase(W, H, { rx: 28, prefix: p });
  b += glow(W - 30, 0, 360, 'orange', 0.3, p);
  b += glow(0, H, 320, 'cyan', 0.16, p);
  // header
  b += diamond(padX + 5, 50, 4, C.orange);
  b += T(F.monoM, 'TOOLKIT', { x: padX + 20, y: 55, size: 13.5, ls: 0.22, fill: C.orange });
  b += T(F.monoM, `${String(stack.length).padStart(2, '0')} CATEGORIES — ${totalTiles} TOOLS`, { x: W - padX, y: 55, size: 12.5, ls: 0.18, fill: C.dim, anchor: 'end' });
  b += T(F.black, 'What I build with.', { x: padX - 0.074 * 46, y: 116, size: 46, ls: -0.015, fill: C.ink });
  b += line(padX, 144, W - padX, 144, { stroke: C.line });
  // rows
  for (const r of rows) {
    // row label with accent tick
    b += rrect(padX, r.y + 18, 4, 14, { rx: 2, fill: r.accent });
    b += T(F.monoB, r.label, { x: padX + 14, y: r.y + 30, size: 12.5, ls: 0.16, fill: r.accent });
    for (const ln of r.lines) for (const it of ln) {
      b += rrect(it.x, it.y, it.w, tileH, { rx: 13, fill: '#16161c', stroke: '#2b2b34', sw: 1.25 });
      b += `<g transform="translate(${(it.x + 13).toFixed(1)} ${(it.y + 15).toFixed(1)}) scale(0.8333)" fill="${r.accent}">${iconMap[it.slug]}</g>`;
      b += T(F.monoM, it.label, { x: it.x + 42, y: it.y + 31, size: fs, fill: C.ink });
    }
  }
  b += `</g>`;
  b += ticks(18, 18, W - 36, H - 36, { len: 14, color: C.orange, sw: 2, corners: ['tl', 'br'], opacity: 0.9 });
  return svgDoc(W, H, {
    title: 'Toolkit — what I build with',
    desc: `Toolkit wall: ${stack.map((r) => r.label + ' — ' + r.items.map((i) => i[0]).join(', ')).join('. ')}.`,
    defs, body: b,
  });
}

/* ══════════════════════════════════════════════════════════════════
   4 · PROJECT POSTERS  (1200 × 260 each)
   ══════════════════════════════════════════════════════════════════ */
function projectArt(kind, accent) {
  const g = (inner) => `<g transform="translate(806 26)">${inner}</g>`;
  if (kind === 'drive') {
    return g(`
      <defs>
        <linearGradient id="sunGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc23d"/><stop offset="1" stop-color="#ff6a2b"/></linearGradient>
        <clipPath id="sunClip"><path d="M96 108 A69 69 0 0 1 234 108 Z"/></clipPath>
      </defs>
      ${circ(165, 108, 120, { fill: 'url(#porangeGlow)' })}
      <path d="M96 108 A69 69 0 0 1 234 108 Z" fill="url(#sunGrad)"/>
      <g clip-path="url(#sunClip)" stroke="#0e0e11" stroke-width="5" opacity="0.85">
        <line x1="80" y1="72" x2="250" y2="72"/><line x1="80" y1="88" x2="250" y2="88"/><line x1="80" y1="103" x2="250" y2="103"/>
      </g>
      <g fill="#141419" stroke="#2b2b34" stroke-width="1.2">
        <rect x="16" y="80" width="24" height="28"/><rect x="42" y="64" width="18" height="44"/><rect x="62" y="90" width="26" height="18"/>
        <rect x="242" y="86" width="22" height="22"/><rect x="266" y="68" width="18" height="40"/><rect x="286" y="94" width="24" height="14"/>
      </g>
      <line x1="4" y1="108" x2="326" y2="108" stroke="#eeeae2" stroke-opacity="0.4" stroke-width="1.5"/>
      <path d="M150 108 L118 190 M180 108 L212 190" stroke="#eeeae2" stroke-opacity="0.26" stroke-width="1.6" fill="none"/>
      <line x1="165" y1="112" x2="165" y2="192" stroke="#ffc23d" stroke-width="3" stroke-linecap="round" stroke-dasharray="9 13">
        <animate attributeName="stroke-dashoffset" values="0;-44" dur="1.3s" repeatCount="indefinite"/>
      </line>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="2.6s" repeatCount="indefinite"/>
        <ellipse cx="165" cy="181" rx="34" ry="6" fill="#ff6a2b" opacity="0.22"/>
        <rect x="150" y="166" width="30" height="12" rx="4.5" fill="#ff6a2b"/>
        <rect x="157" y="160" width="16" height="9" rx="3.5" fill="#ffc23d"/>
        <circle cx="157" cy="178" r="2.6" fill="#0e0e11"/><circle cx="173" cy="178" r="2.6" fill="#0e0e11"/>
      </g>`);
  }
  if (kind === 'route') {
    const route = 'M30 142 C 84 54, 132 150, 184 92 S 272 58, 300 130';
    return g(`
      <defs><pattern id="mapdots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="#eeeae2" fill-opacity="0.13"/></pattern></defs>
      <rect x="4" y="10" width="322" height="176" rx="18" fill="url(#mapdots)"/>
      <path d="${route}" fill="none" stroke="#ffc23d" stroke-opacity="0.9" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="7 9">
        <animate attributeName="stroke-dashoffset" values="0;-32" dur="1.6s" repeatCount="indefinite"/>
      </path>
      <circle cx="30" cy="142" r="9" fill="#0e0e11" stroke="#ffc23d" stroke-width="2.5"/><circle cx="30" cy="142" r="3.4" fill="#ffc23d"/>
      <circle cx="184" cy="92" r="9" fill="#0e0e11" stroke="#ffc23d" stroke-width="2.5"/><circle cx="184" cy="92" r="3.4" fill="#ffc23d"/>
      <circle cx="300" cy="130" r="9" fill="#ffc23d"/><circle cx="300" cy="130" r="3.4" fill="#0e0e11"/>
      <g>
        <animateMotion path="${route}" dur="4.6s" repeatCount="indefinite"/>
        <circle r="12" fill="#ffc23d" opacity="0.28"/><circle r="5.5" fill="#eeeae2" stroke="#0e0e11" stroke-width="2"/>
      </g>
      <g stroke="#eeeae2" stroke-opacity="0.35" stroke-width="1.4" fill="none">
        <rect x="238" y="34" width="44" height="26" rx="6"/><path d="M248 47h24M248 52h14"/>
      </g>
      <circle cx="24" cy="40" r="3" fill="#eeeae2" opacity="0.3"/><circle cx="306" cy="176" r="3" fill="#eeeae2" opacity="0.3"/>`);
  }
  if (kind === 'portal') {
    return g(`
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="3.4s" repeatCount="indefinite"/>
        <g transform="rotate(-7 165 100)">${rrect(72, 52, 150, 98, { rx: 13, fill: '#15151a', stroke: '#2c2c36', sw: 1.5 })}</g>
        <g transform="rotate(4 165 100)">${rrect(104, 42, 140, 92, { rx: 13, fill: '#17171d', stroke: '#30303a', sw: 1.5 })}</g>
        ${rrect(92, 58, 170, 106, { rx: 15, fill: '#1b1b22', stroke: '#3dd9ff', sw: 1.8, opacity: 0.95 })}
        ${circ(124, 88, 13, { fill: '#3dd9ff' })}${circ(124, 84, 4.5, { fill: '#0e0e11', opacity: 0.75 })}
        <rect x="146" y="78" width="82" height="6" rx="3" fill="#eeeae2" fill-opacity="0.75"/>
        <rect x="146" y="90" width="54" height="6" rx="3" fill="#eeeae2" fill-opacity="0.32"/>
        <rect x="110" y="116" width="70" height="22" rx="7" fill="#3dd9ff" fill-opacity="0.18" stroke="#3dd9ff" stroke-opacity="0.55" stroke-width="1.3"/>
        <rect x="122" y="124" width="46" height="6" rx="3" fill="#3dd9ff" fill-opacity="0.85"/>
        <rect x="190" y="116" width="56" height="22" rx="7" fill="#eeeae2" fill-opacity="0.08"/>
        <rect x="200" y="124" width="36" height="6" rx="3" fill="#eeeae2" fill-opacity="0.35"/>
        ${circ(244, 152, 21, { fill: '#3dd9ff' })}${circ(244, 152, 27, { fill: 'none', stroke: '#3dd9ff', sw: 1.5, opacity: 0.35 })}
        <path d="M234 152 l7 7 l13 -14" fill="none" stroke="#0b0b0e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="34" stroke-dashoffset="0">
          <animate attributeName="stroke-dashoffset" values="34;0;0" keyTimes="0;0.3;1" dur="3.2s" repeatCount="indefinite"/>
        </path>
      </g>`);
  }
  if (kind === 'chat') {
    return g(`
      <defs><clipPath id="chatClip"><rect x="0" y="0" width="330" height="190"/></clipPath></defs>
      <g clip-path="url(#chatClip)">
        ${[0, 1, 2].map((i) => `<circle cx="58" cy="96" r="14" fill="none" stroke="#c6ff3d" stroke-width="2"><animate attributeName="r" values="14;82" dur="3.6s" begin="${i * 1.2}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.7;0" dur="3.6s" begin="${i * 1.2}s" repeatCount="indefinite"/></circle>`).join('')}
        ${circ(58, 96, 20, { fill: '#c6ff3d', opacity: 0.16 })}${circ(58, 96, 8, { fill: '#c6ff3d' })}
        <path d="M266 84 l20 0 l-12 14 z" fill="#c6ff3d"/>
        ${rrect(140, 36, 136, 48, { rx: 16, fill: '#c6ff3d' })}
        <rect x="156" y="50" width="72" height="6" rx="3" fill="#0a0a0b" fill-opacity="0.82"/>
        <rect x="156" y="62" width="46" height="6" rx="3" fill="#0a0a0b" fill-opacity="0.5"/>
        <path d="M182 142 l-16 14 l30 0 z" fill="#18181e"/>
        ${rrect(166, 100, 132, 42, { rx: 15, fill: '#18181e', stroke: '#34343e', sw: 2 })}
        <rect x="182" y="112" width="66" height="6" rx="3" fill="#eeeae2" fill-opacity="0.6"/>
        <rect x="182" y="124" width="40" height="6" rx="3" fill="#eeeae2" fill-opacity="0.28"/>
        ${rrect(214, 150, 78, 28, { rx: 14, fill: '#c6ff3d', opacity: 0.16 })}
        ${rrect(214, 150, 78, 28, { rx: 14, fill: 'none', stroke: '#c6ff3d', sw: 1.5, opacity: 0.6 })}
        ${[232, 249, 266].map((x, i) => `<circle cx="${x}" cy="164" r="3" fill="#c6ff3d"><animate attributeName="opacity" values="0.25;1;0.25" dur="1.3s" begin="${i * 0.22}s" repeatCount="indefinite"/></circle>`).join('')}
      </g>`);
  }
  if (kind === 'crucible') {
    return g(`
      <defs><linearGradient id="boltGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc23d"/><stop offset="1" stop-color="#ff6a2b"/></linearGradient></defs>
      ${circ(170, 80, 130, { fill: 'url(#porangeGlow)', opacity: 0.6 })}
      <path d="M104 122 L88 148 L128 124 Z" fill="#17171d"/>
      ${rrect(68, 26, 204, 98, { rx: 22, fill: '#17171d', stroke: '#ff6a2b', sw: 2.4 })}
      <path d="M106 124 L90 148 L128 125" fill="none" stroke="#ff6a2b" stroke-width="2.4" stroke-linejoin="round"/>
      <g>
        <animate attributeName="opacity" values="1;0.65;1" dur="2.2s" repeatCount="indefinite"/>
        <path d="M184 42 L146 88 L170 88 L156 110 L198 66 L174 66 Z" fill="url(#boltGrad)"/>
      </g>
      ${[122, 170, 218].map((cx, i) => `<g>
        ${circ(cx, 164, 16, { fill: '#17171d', stroke: '#34343e', sw: 2 })}
        <g stroke="#eeeae2" stroke-width="2" stroke-linecap="round">
          <path d="M${cx - 8} ${158} l5 5 m0 -5 l-5 5"/><path d="M${cx + 3} ${158} l5 5 m0 -5 l-5 5"/>
          <path d="M${cx - 6} ${172} h12"/>
        </g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="2.8s" begin="${i * 0.25}s" repeatCount="indefinite"/>
      </g>`).join('')}`);
  }
  // atom — quantum logistics
  return g(`
    <defs><clipPath id="atomClip"><rect x="0" y="0" width="330" height="190"/></clipPath></defs>
    <g clip-path="url(#atomClip)">
      ${circ(165, 95, 120, { fill: 'url(#pcyanGlow)', opacity: 0.6 })}
      <g transform="rotate(0 165 95)"><ellipse cx="165" cy="95" rx="128" ry="44" fill="none" stroke="#3dd9ff" stroke-width="2" opacity="0.85"/>
        <circle r="5" fill="#3dd9ff"><animateMotion path="M37 95 A128 44 0 1 1 293 95 A128 44 0 1 1 37 95" dur="5.2s" repeatCount="indefinite"/></circle>
      </g>
      <g transform="rotate(60 165 95)"><ellipse cx="165" cy="95" rx="128" ry="44" fill="none" stroke="#3dd9ff" stroke-width="2" opacity="0.55"/>
        <circle r="5" fill="#ffc23d"><animateMotion path="M37 95 A128 44 0 1 0 293 95 A128 44 0 1 0 37 95" dur="6.4s" repeatCount="indefinite"/></circle>
      </g>
      <g transform="rotate(120 165 95)"><ellipse cx="165" cy="95" rx="128" ry="44" fill="none" stroke="#3dd9ff" stroke-width="2" opacity="0.55"/>
        <circle r="5" fill="#eeeae2"><animateMotion path="M37 95 A128 44 0 1 1 293 95 A128 44 0 1 1 37 95" dur="7.4s" repeatCount="indefinite"/></circle>
      </g>
      ${circ(165, 95, 26, { fill: '#3dd9ff', opacity: 0.16 })}${circ(165, 95, 10, { fill: '#eeeae2' })}
    </g>`);
}

function buildProject(pj) {
  const W = 1200, H = 260, p = 'pr';
  const accent = ACCENTS[pj.accent];
  const defs = baseDefs(p) + `<clipPath id="${p}clip"><rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="25"/></clipPath>`;
  let b = `<g clip-path="url(#${p}clip)">`;
  b += panelBase(W, H, { rx: 26, prefix: p });
  b += glow(1000, 130, 250, pj.accent, 0.34, p);
  // accent spine
  b += rrect(0, 0, 6, H, { fill: accent });
  // top line
  const ty = 52;
  b += T(F.monoB, pj.index, { x: 44, y: ty, size: 14.5, ls: 0.1, fill: accent });
  b += T(F.monoM, `/ 06`, { x: 44 + measure(F.monoB, pj.index, 14.5, 0.1) + 8, y: ty, size: 13.5, ls: 0.1, fill: C.dim });
  const tx = 44 + measure(F.monoB, pj.index, 14.5, 0.1) + 8 + measure(F.monoM, '/ 06', 13.5, 0.1) + 28;
  b += diamond(tx - 14, ty - 4.5, 2.6, C.faint);
  b += T(F.monoM, pj.type, { x: tx, y: ty, size: 13, ls: 0.18, fill: C.muted });
  if (pj.tag) {
    const tg = pj.tag, tf = 12, tls = 0.12;
    const tw = measure(F.monoB, tg, tf, tls);
    const cw = tw + 22, ch = 26, cx0 = 760 - cw, cy0 = ty - 17.5;
    b += rrect(cx0, cy0, cw, ch, { rx: 13, fill: accent, opacity: 0.13 });
    b += rrect(cx0, cy0, cw, ch, { rx: 13, fill: 'none', stroke: accent, sw: 1.3, opacity: 0.55 });
    b += T(F.monoB, tg, { x: cx0 + 11, y: cy0 + 17.5, size: tf, ls: tls, fill: accent });
  }
  // title
  const ts = fitSize(F.black, pj.title, 716, 46, -0.012);
  b += T(F.black, pj.title, { x: 44 - 0.074 * ts, y: 112, size: ts, ls: -0.012, fill: C.ink });
  // tagline
  b += T(F.serifI, pj.tagline, { x: 44, y: 154, size: 31, fill: accent });
  // description (max 2 lines)
  b += wrap(F.reg, pj.desc, 700, 16.5).slice(0, 2).map((ln, i) => T(F.reg, ln, { x: 44, y: 188 + i * 23, size: 16.5, fill: C.text })).join('');
  // tech chips
  let cx = 44, cf = 12.5;
  for (const t of pj.tech) {
    const tw = measure(F.monoM, t, cf);
    const w = tw + 22;
    b += rrect(cx, 214, w, 26, { rx: 8, fill: '#1b1b21', stroke: '#2e2e37', sw: 1.2 });
    b += T(F.monoM, t, { x: cx + 11, y: 231.5, size: cf, fill: '#dcd8d0' });
    cx += w + 8;
  }
  // repo hint bottom-right
  const rt = pj.repoTxt;
  const rw = measure(F.monoM, rt, 12.5);
  const rx = 1156 - rw, ry = 232;
  b += T(F.monoM, rt, { x: 1156, y: ry, size: 12.5, fill: C.dim, anchor: 'end' });
  b += `<g transform="translate(${rx - 18} ${ry - 10})" fill="none" stroke="${accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M0 10 L10 0 M3 0 H10 V7"/></g>`;
  // art
  b += projectArt(pj.art, accent);
  b += `</g>`;
  b += ticks(16, 16, W - 32, H - 32, { len: 12, color: accent, sw: 2, corners: ['tr', 'bl'], opacity: 0.55 });
  return svgDoc(W, H, {
    title: `${pj.title} — ${pj.tagline}`,
    desc: `${pj.type}. ${pj.desc} Built with ${pj.tech.join(', ')}. ${pj.repo}`,
    defs, body: b,
  });
}

/* ══════════════════════════════════════════════════════════════════
   5 · JOURNEY TIMELINE  (1200 × 310)
   ══════════════════════════════════════════════════════════════════ */
function buildJourney() {
  const W = 1200, H = 312, p = 'j';
  const defs = baseDefs(p) +
    `<linearGradient id="${p}line" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff6a2b"/><stop offset="1" stop-color="#ffc23d"/></linearGradient>` +
    `<clipPath id="${p}clip"><rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="27"/></clipPath>`;
  let b = `<g clip-path="url(#${p}clip)">`;
  b += panelBase(W, H, { rx: 28, prefix: p });
  b += glow(1100, 130, 300, 'orange', 0.3, p);
  b += glow(60, 300, 280, 'amber', 0.18, p);
  // header
  b += diamond(61, 49, 4, C.orange);
  b += T(F.monoM, 'JOURNEY', { x: 76, y: 54, size: 13.5, ls: 0.22, fill: C.orange });
  b += T(F.monoM, has(F.monoM, '→') ? '2024 → NOW · STILL SHIPPING' : '2024 — NOW · STILL SHIPPING', { x: W - 56, y: 54, size: 12.5, ls: 0.18, fill: C.dim, anchor: 'end' });

  const lineY = 136, xs = [104, 404, 704, 1104];
  // base + progress line
  b += line(64, lineY, 1136, lineY, { stroke: C.line2, sw: 2 });
  b += `<line x1="64" y1="${lineY}" x2="${xs[3]}" y2="${lineY}" stroke="url(#${p}line)" stroke-width="3" stroke-linecap="round"/>`;
  // travelling glint
  b += `<g><circle r="4.5" fill="#fff8ef"><animateMotion path="M64 ${lineY} H${xs[3]}" dur="5s" repeatCount="indefinite"/></circle><circle r="11" fill="#ffc23d" opacity="0.3"><animateMotion path="M64 ${lineY} H${xs[3]}" dur="5s" repeatCount="indefinite"/></circle></g>`;

  journey.forEach((j, i) => {
    const x = xs[i], now = j.state === 'now';
    const col = now ? C.orange : C.amber;
    if (now) {
      b += `<circle cx="${x}" cy="${lineY}" r="11" fill="none" stroke="${col}" stroke-width="2"><animate attributeName="r" values="11;34" dur="2.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.8;0" dur="2.6s" repeatCount="indefinite"/></circle>`;
      b += `<circle cx="${x}" cy="${lineY}" r="11" fill="none" stroke="${col}" stroke-width="2"><animate attributeName="r" values="11;34" dur="2.6s" begin="1.3s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.8;0" dur="2.6s" begin="1.3s" repeatCount="indefinite"/></circle>`;
      b += circ(x, lineY, 11, { fill: col });
      b += circ(x, lineY, 4.2, { fill: C.bg0 });
      // NOW chip
      const chipW = 70;
      b += rrect(x - chipW / 2, 84, chipW, 28, { rx: 14, fill: col, opacity: 0.16 });
      b += rrect(x - chipW / 2, 84, chipW, 28, { rx: 14, fill: 'none', stroke: col, sw: 1.4, opacity: 0.65 });
      b += T(F.monoB, 'NOW', { x, y: 102.5, size: 13, ls: 0.16, fill: col, anchor: 'middle' });
    } else {
      b += circ(x, lineY, 8.5, { fill: C.bg1, stroke: col, sw: 2.5 });
      b += circ(x, lineY, 3.2, { fill: col });
      b += T(F.monoB, j.year, { x, y: 103, size: 14, ls: 0.08, fill: col, anchor: 'middle' });
    }
    if (now) {
      b += T(F.bold, j.title, { x: 1140, y: 186, size: 23, fill: C.ink, anchor: 'end' });
      const lines = wrap(F.reg, j.text, 198, 15.5);
      lines.forEach((ln, k) => { b += T(F.reg, ln, { x: 1140, y: 216 + k * 22.5, size: 15.5, fill: C.text, anchor: 'end' }); });
    } else {
      const tx = x - 10;
      b += T(F.bold, j.title, { x: tx, y: 186, size: 23, fill: C.ink });
      const lines = wrap(F.reg, j.text, 248, 15.5);
      lines.forEach((ln, k) => { b += T(F.reg, ln, { x: tx, y: 216 + k * 22.5, size: 15.5, fill: C.text }); });
      // step ticks under text
      b += T(F.monoM, `STEP 0${i + 1}`, { x: tx, y: 276, size: 11.5, ls: 0.18, fill: C.dim });
    }
  });
  b += `</g>`;
  b += ticks(18, 18, W - 36, H - 36, { len: 14, color: C.orange, sw: 2, corners: ['tl', 'br'], opacity: 0.9 });
  return svgDoc(W, H, {
    title: 'Journey — two years, leveling up',
    desc: 'Timeline: 2024 Spawned; 2024–25 Full-stack unlocked; 2025–26 Real-world missions; Now — leveling up with AI tools, 3D on the web, mobile apps and game development.',
    defs, body: b,
  });
}

/* ══════════════════════════════════════════════════════════════════
   6 · FOOTER BANNER  (1200 × 420)
   ══════════════════════════════════════════════════════════════════ */
function buildFooter() {
  const W = 1200, H = 420, p = 'f';
  const defs = baseDefs(p) + `<clipPath id="${p}clip"><rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="27"/></clipPath>`;
  let b = `<g clip-path="url(#${p}clip)">`;
  b += panelBase(W, H, { rx: 28, prefix: p });
  b += glow(600, 430, 520, 'orange', 0.4, p);
  b += glow(80, 420, 300, 'amber', 0.24, p);
  b += glow(1140, 30, 260, 'cyan', 0.16, p);
  // corner orbit arcs
  b += `<g transform="translate(0 420)"><g><animateTransform attributeName="transform" type="rotate" from="0" to="-360" dur="90s" repeatCount="indefinite"/>` +
    circ(0, 0, 250, { stroke: C.ink, sw: 1.5, opacity: 0.1, extra: 'stroke-dasharray="2 12" stroke-linecap="round"' }) +
    circ(0, 0, 310, { stroke: C.amber, sw: 1.5, opacity: 0.3, extra: 'stroke-dasharray="80 560" stroke-linecap="round"' }) + `</g></g>`;
  b += `<g transform="translate(1200 420)"><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="90s" repeatCount="indefinite"/>` +
    circ(0, 0, 250, { stroke: C.ink, sw: 1.5, opacity: 0.1, extra: 'stroke-dasharray="2 12" stroke-linecap="round"' }) +
    circ(0, 0, 310, { stroke: C.orange, sw: 1.5, opacity: 0.3, extra: 'stroke-dasharray="80 560" stroke-linecap="round"' }) + `</g></g>`;
  // eyebrow with diamonds
  const eb = 'GOT A PROJECT IN MIND?';
  const ebw = measure(F.monoM, eb, 13.5, 0.24);
  b += T(F.monoM, eb, { x: 600, y: 64, size: 13.5, ls: 0.24, fill: C.orange, anchor: 'middle' });
  b += diamond(600 - ebw / 2 - 20, 59.5, 3.5, C.orange, 0.9) + diamond(600 + ebw / 2 + 20, 59.5, 3.5, C.orange, 0.9);
  // two-line headline, same size
  const l1 = "LET'S BUILD", l2 = 'SOMETHING.';
  const hs = Math.min(fitSize(F.black, l1, 900, 150, -0.02), fitSize(F.black, l2, 900, 150, -0.02));
  b += T(F.black, l1, { x: 600, y: 194, size: hs, ls: -0.02, fill: C.ink, anchor: 'middle' });
  b += T(F.black, l2, { x: 600, y: 300, size: hs, ls: -0.02, fill: `url(#${p}warm)`, anchor: 'middle' });
  // underline glint
  b += `<rect x="510" y="322" width="180" height="4" rx="2" fill="url(#${p}warm)"><animate attributeName="width" values="60;180;60" dur="4s" repeatCount="indefinite"/><animate attributeName="x" values="570;510;570" dur="4s" repeatCount="indefinite"/></rect>`;
  // serif sub-line
  b += T(F.serifI, 'Got an idea, a team, or a wild problem? My inbox is open.', { x: 600, y: 362, size: 27, fill: C.text, anchor: 'middle' });
  // bottom meta
  b += T(F.monoM, `© ${profile.year} DIVYA JAVIYA`, { x: 56, y: 398, size: 12.5, ls: 0.18, fill: C.dim });
  b += T(F.monoM, 'DESIGNED & BUILT BY HAND', { x: W - 56, y: 398, size: 12.5, ls: 0.18, fill: C.dim, anchor: 'end' });
  b += `</g>`;
  b += ticks(18, 18, W - 36, H - 36, { len: 14, color: C.orange, sw: 2, corners: ['tl', 'br'], opacity: 0.9 });
  return svgDoc(W, H, {
    title: "Let's build something — Divya Javiya",
    desc: "Footer banner: Let's build something. Got an idea, a team, or a wild problem? My inbox is open.",
    defs, body: b,
  });
}

/* ══════════════════════════════════════════════════════════════════
   WRITE
   ══════════════════════════════════════════════════════════════════ */
const files = [];
const write = (rel, content) => { const out = join(assetsDir, rel); writeFileSync(out, content, 'utf8'); files.push([rel, content.length]); };

write('hero.svg', buildHero());
write('id-card.svg', buildIdCard());
write('journey.svg', buildJourney());
write('footer.svg', buildFooter());
write('stack.svg', await buildStack());
for (const pj of projects) write(`projects/${pj.slug}.svg`, buildProject(pj));

for (const [rel, len] of files) console.log(`  ✓ assets/${rel.padEnd(30)} ${(len / 1024).toFixed(1)} KB`);
console.log(`built ${files.length} SVG assets.`);
