// Downloads the real portfolio fonts on demand (OFL licensed) so the generator
// works on a fresh clone / in CI.
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const FONT_URLS = {
  'Archivo-Black.ttf': 'https://raw.githubusercontent.com/Omnibus-Type/Archivo/master/fonts/ttf/Archivo-Black.ttf',
  'Archivo-Bold.ttf': 'https://raw.githubusercontent.com/Omnibus-Type/Archivo/master/fonts/ttf/Archivo-Bold.ttf',
  'Archivo-Regular.ttf': 'https://raw.githubusercontent.com/Omnibus-Type/Archivo/master/fonts/ttf/Archivo-Regular.ttf',
  'InstrumentSerif-Regular.ttf': 'https://raw.githubusercontent.com/google/fonts/main/ofl/instrumentserif/InstrumentSerif-Regular.ttf',
  'InstrumentSerif-Italic.ttf': 'https://raw.githubusercontent.com/google/fonts/main/ofl/instrumentserif/InstrumentSerif-Italic.ttf',
  'JetBrainsMono-Regular.ttf': 'https://raw.githubusercontent.com/JetBrains/JetBrainsMono/master/fonts/ttf/JetBrainsMono-Regular.ttf',
  'JetBrainsMono-Medium.ttf': 'https://raw.githubusercontent.com/JetBrains/JetBrainsMono/master/fonts/ttf/JetBrainsMono-Medium.ttf',
  'JetBrainsMono-Bold.ttf': 'https://raw.githubusercontent.com/JetBrains/JetBrainsMono/master/fonts/ttf/JetBrainsMono-Bold.ttf',
};

export async function ensureFonts(dir) {
  mkdirSync(dir, { recursive: true });
  for (const [name, url] of Object.entries(FONT_URLS)) {
    const target = join(dir, name);
    if (existsSync(target) && statSync(target).size > 20000) continue;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Font download failed (${res.status}): ${url}`);
    writeFileSync(target, Buffer.from(await res.arrayBuffer()));
    console.log(`  ↓ font ${name}`);
  }
}
