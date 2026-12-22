// Tiny SVG drawing kit — converts all text to vector <path> with the real
// portfolio fonts (Archivo, Instrument Serif, JetBrains Mono), so every asset
// renders identically on any device without web-font loading.
import opentype from 'opentype.js';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const FONT_FILES = {
  black: 'Archivo-Black.ttf',
  bold: 'Archivo-Bold.ttf',
  reg: 'Archivo-Regular.ttf',
  serif: 'InstrumentSerif-Regular.ttf',
  serifI: 'InstrumentSerif-Italic.ttf',
  mono: 'JetBrainsMono-Regular.ttf',
  monoM: 'JetBrainsMono-Medium.ttf',
  monoB: 'JetBrainsMono-Bold.ttf',
};

export function loadFonts(dir) {
  const out = {};
  for (const [k, file] of Object.entries(FONT_FILES)) {
    const buf = readFileSync(join(dir, file));
    out[k] = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  }
  return out;
}

const w1 = (n) => (Math.round(n * 100) / 100);

/** Advance width of a string (px) with optional letter-spacing in em. */
export function measure(font, text, size, lsEm = 0) {
  let w = 0;
  const chars = [...text];
  const sp = lsEm * size;
  for (const ch of chars) w += (font.charToGlyph(ch).advanceWidth / font.unitsPerEm) * size + sp;
  return w - (chars.length ? sp : 0);
}

/** Largest font size (<= start) that keeps the string within maxWidth. */
export function fitSize(font, text, maxWidth, start, lsEm = 0) {
  let size = start;
  while (size > 6 && measure(font, text, size, lsEm) > maxWidth) size -= 0.5;
  return size;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Text as vector paths.
 * opts: x, y (baseline), size, fill, opacity, anchor ('start'|'middle'|'end'),
 *       ls (em), maxWidth (auto-shrink), attrs (extra attributes), className
 */
export function T(font, str, opts = {}) {
  let { x = 0, y = 0, size = 16, fill = '#fff', opacity, anchor = 'start', ls = 0, maxWidth, attrs = '', className } = opts;
  str = String(str);
  if (maxWidth) size = fitSize(font, str, maxWidth, size, ls);
  const sp = ls * size;
  const total = measure(font, str, size, ls);
  let ox = x;
  if (anchor === 'middle') ox -= total / 2;
  else if (anchor === 'end') ox -= total;
  let d = '';
  let cx = ox;
  for (const ch of [...str]) {
    const g = font.charToGlyph(ch);
    if (g.index !== 0) {
      const pd = g.getPath(cx, y, size).toPathData(1);
      if (pd) d += pd;
    }
    cx += (g.advanceWidth / font.unitsPerEm) * size + sp;
  }
  const extra = `${className ? ` class="${className}"` : ''}${opacity != null ? ` opacity="${opacity}"` : ''}${attrs ? ' ' + attrs : ''}`;
  return d ? `<path d="${d.trim()}" fill="${fill}"${extra}/>` : '';
}

/** Word-wrap text to lines of at most maxWidth. */
export function wrap(font, str, maxWidth, size, ls = 0) {
  const words = String(str).split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (measure(font, test, size, ls) <= maxWidth || !line) line = test;
    else { lines.push(line); line = w; }
  }
  if (line) lines.push(line);
  return lines;
}

/** Multi-line text block; returns { svg, lines, height }. */
export function TB(font, str, opts = {}) {
  const { x = 0, y = 0, size = 16, lh = 1.4, fill = '#fff', ls = 0, maxWidth = 600, anchor = 'start', opacity, maxLines } = opts;
  let lines = wrap(font, str, maxWidth, size, ls);
  if (maxLines && lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    let last = lines[maxLines - 1];
    while (measure(font, last + '…', size, ls) > maxWidth && last.length > 4) last = last.slice(0, -1).trimEnd();
    lines[maxLines - 1] = last + '…';
  }
  const step = size * lh;
  const svg = lines.map((l, i) => T(font, l, { x, y: y + i * step, size, fill, ls, anchor, opacity })).join('');
  return { svg, lines, height: (lines.length - 1) * step };
}

/* ---------- shape helpers ---------- */
export function rrect(x, y, w, h, o = {}) {
  const { rx = 0, fill = 'none', stroke, sw = 1, opacity, extra = '' } = o;
  return `<rect x="${w1(x)}" y="${w1(y)}" width="${w1(w)}" height="${w1(h)}" rx="${rx}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${opacity != null ? ` opacity="${opacity}"` : ''}${extra ? ' ' + extra : ''}/>`;
}
export function circ(cx, cy, r, o = {}) {
  const { fill = 'none', stroke, sw = 1, opacity, extra = '' } = o;
  return `<circle cx="${w1(cx)}" cy="${w1(cy)}" r="${w1(r)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${opacity != null ? ` opacity="${opacity}"` : ''}${extra ? ' ' + extra : ''}/>`;
}
export function line(x1, y1, x2, y2, o = {}) {
  const { stroke = '#fff', sw = 1, opacity, extra = '' } = o;
  return `<line x1="${w1(x1)}" y1="${w1(y1)}" x2="${w1(x2)}" y2="${w1(y2)}" stroke="${stroke}" stroke-width="${sw}"${opacity != null ? ` opacity="${opacity}"` : ''}${extra ? ' ' + extra : ''}/>`;
}
export function pathEl(d, o = {}) {
  const { fill = 'none', stroke, sw = 1, opacity, extra = '' } = o;
  return `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${opacity != null ? ` opacity="${opacity}"` : ''}${extra ? ' ' + extra : ''}/>`;
}

/** Corner HUD ticks on a panel. */
export function ticks(x, y, w, h, o = {}) {
  const { len = 16, color = '#ff6a2b', sw = 2, inset = 0, corners = ['tl', 'tr', 'bl', 'br'], opacity = 1 } = o;
  const x0 = x + inset, y0 = y + inset, x1 = x + w - inset, y1 = y + h - inset;
  let d = '';
  if (corners.includes('tl')) d += `M${x0} ${y0 + len}V${y0}H${x0 + len}`;
  if (corners.includes('tr')) d += `M${x1 - len} ${y0}H${x1}V${y0 + len}`;
  if (corners.includes('bl')) d += `M${x0} ${y1 - len}V${y1}H${x0 + len}`;
  if (corners.includes('br')) d += `M${x1 - len} ${y1}H${x1}V${y1 - len}`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="square" opacity="${opacity}"/>`;
}

/** Standalone SVG document wrapper. */
export function svgDoc(w, h, { title = '', desc = '', defs = '', body = '', style = '' }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d">` +
    `<title id="t">${esc(title)}</title><desc id="d">${esc(desc)}</desc>` +
    (style ? `<style>${style}</style>` : '') +
    `<defs>${defs}</defs>${body}</svg>\n`;
}

/* ---------- shared brand pieces ---------- */
export const C = {
  bg0: '#09090b', bg1: '#0e0e11', bg2: '#121216', panel: '#111115', tile: '#17171c', tile2: '#1c1c22',
  line: '#24242b', line2: '#30303a', ink: '#eeeae2', text: '#c9c5bc', muted: '#9b978f', dim: '#6c6963', faint: '#3a3a42',
  orange: '#ff6a2b', amber: '#ffc23d', cyan: '#3dd9ff', lime: '#c6ff3d',
};

/** Common defs: grid pattern, panel gradient. IDs are per-file so they never clash. */
export function baseDefs(idPrefix = '') {
  return `
  <pattern id="${idPrefix}grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#eeeae2" stroke-opacity="0.045" stroke-width="1"/></pattern>
  <linearGradient id="${idPrefix}panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#131317"/><stop offset="1" stop-color="#0b0b0e"/></linearGradient>
  <linearGradient id="${idPrefix}warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8ef"/><stop offset="0.52" stop-color="#f0e7da"/><stop offset="1" stop-color="#ff9a5c"/></linearGradient>
  <radialGradient id="${idPrefix}orangeGlow"><stop offset="0" stop-color="#ff6a2b" stop-opacity="0.55"/><stop offset="1" stop-color="#ff6a2b" stop-opacity="0"/></radialGradient>
  <radialGradient id="${idPrefix}amberGlow"><stop offset="0" stop-color="#ffc23d" stop-opacity="0.45"/><stop offset="1" stop-color="#ffc23d" stop-opacity="0"/></radialGradient>
  <radialGradient id="${idPrefix}cyanGlow"><stop offset="0" stop-color="#3dd9ff" stop-opacity="0.4"/><stop offset="1" stop-color="#3dd9ff" stop-opacity="0"/></radialGradient>
  <radialGradient id="${idPrefix}limeGlow"><stop offset="0" stop-color="#c6ff3d" stop-opacity="0.4"/><stop offset="1" stop-color="#c6ff3d" stop-opacity="0"/></radialGradient>`;
}

/** A dark glass panel base with grid + border. */
export function panelBase(w, h, { rx = 28, stroke = C.line, grid = true, prefix = '' } = {}) {
  return rrect(0.75, 0.75, w - 1.5, h - 1.5, { rx, fill: `url(#${prefix}panel)`, stroke, sw: 1.5 }) +
    (grid ? rrect(1, 1, w - 2, h - 2, { rx: rx - 1, fill: `url(#${prefix}grid)` }) : '');
}

/** Soft corner glows (radial gradients, cheap and crisp). */
export function glow(x, y, r, kind = 'orange', opacity = 1, prefix = '') {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${prefix}${kind}Glow)" opacity="${opacity}"/>`;
}
