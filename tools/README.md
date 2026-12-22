# tools/ — how the profile visuals are built

Everything in `../assets/` is **generated** — change the copy in `data.mjs` and rebuild. All text inside the SVGs is converted to vector paths with the real portfolio fonts (Archivo, Instrument Serif, JetBrains Mono), so the visuals render identically on every device without web-font loading.

## Rebuild the visuals

```powershell
cd tools
npm install
npm run build          # hero, id card, toolkit wall, 6 project cards, journey, footer → ../assets
npm run contributions  # live contribution heatmap → ../assets/contributions.svg  (uses `gh auth token` or $env:GITHUB_TOKEN)
```

Fonts are downloaded into `tools/fonts/` on first run (OFL-licensed, cached and git-ignored).

## Files

| File | What it does |
|---|---|
| `data.mjs` | Single source of truth: name, links, six featured projects (title, tagline, description, tech, repo), toolkit rows, journey steps, extra repos |
| `build-assets.mjs` | Draws every SVG in `../assets/` (hero banner, operator card, toolkit wall, project posters, journey timeline, footer) |
| `update-contributions.mjs` | Queries GitHub's GraphQL contribution calendar and renders the branded `contributions.svg` heatmap |
| `lib/svgkit.mjs` | Text-to-path helpers, shapes, brand palette, shared gradients / panel bases |
| `lib/fonts.mjs` | Downloads the fonts on demand |
| `package.json` | `opentype.js` dependency + `build` / `contributions` scripts |

## Automation (GitHub Actions)

| Workflow | Schedule | What it does |
|---|---|---|
| `.github/workflows/contributions.yml` | daily 03:17 UTC + manual | Runs `update-contributions.mjs` and commits `assets/contributions.svg` when the grid changes |
| `.github/workflows/snake.yml` | daily 03:23 UTC + manual | Regenerates the contribution snake on the `output` branch (`output/snake.svg`) in the same brand colours |

Both workflows can be started by hand from the **Actions** tab (workflow_dispatch).

## Handy

- Project order, taglines and chips are just entries in `projects` (`data.mjs`).
- To feature a different repository, add an entry with `slug`, `index`, `title`, `type`, `tag`, `accent` (`orange` / `amber` / `cyan` / `lime`), `art` (`drive` / `route` / `portal` / `chat` / `crucible` / `atom`), `tagline`, `desc`, `tech`, `repo`, `repoTxt`.
- Change the palette in one place: `C` in `lib/svgkit.mjs` and `ACCENTS` in `data.mjs`.
