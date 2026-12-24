# Octokraft

An all-in-one visual studio for building cohesive, animated **Dark + Light** GitHub profile READMEs in **pure SVG** — with **zero external API dependency** and **$0 hosting forever**.

**[Open Live Studio →](https://imsyrp.github.io/octokraft/)**

Design your entire profile directly in the browser, export a ready-to-upload ZIP pack (`README.md`, `assets/*.svg`, `profile.config.json`), and optionally attach the official GitHub Action so your stats, streaks, and featured projects refresh daily inside your own repository.

## Highlights

- **Zero server required:** Every SVG is rendered client-side in your browser or inside your own GitHub Actions runner using your built-in `GITHUB_TOKEN`.
- **Automatic Dark & Light mode:** Every asset ships as a matched `<picture>` pair designed explicitly for GitHub Dark (`#0d1117`) and GitHub Light (`#ffffff`).
- **GitHub-safe pure SVG:** CSS `@keyframes` only — no `<script>`, no `<foreignObject>`, no external fonts or CDNs, unique `<defs>` IDs, XML-escaped text, URL sanitization, and `prefers-reduced-motion` support.
- **9 Dual-Mode Themes + Custom Accent:** `Emerald Terminal`, `Volcano Obsidian`, `Tokyo Night`, `Catppuccin`, `Dracula`, `Nord`, `Minimal Ink`, `Sunset Synth`, and `City Pop`.
- **6 One-Click Starter Templates:** _Systems & Backend Engineer_, _Full-Stack Product Builder_, _Creative Frontend Engineer_, _Cyber & Indie Hacker_, _Minimal Editorial_, and _DevOps & Cloud Engineer_.

## Widget Families

1. **7 Customizable Hero Banners:** `Spotlight Glass`, `Terminal Dev`, `Vim Split`, `Aurora Wave`, `Cyber Grid`, `Bento Cover`, and `Minimal Swiss` — with backdrop patterns (`dots`, `grid`, `diagonal`, `none`), border & glow toggles, per-banner primary/secondary color overrides (auto-darkened for Light mode), multi-tagline rotation, left/right visual placement, and 1-click SVG copy/pair download.
2. **Pure-SVG Typing Tagline Banner:** Rotating multi-line typewriter effect using pure CSS `@keyframes` and blinking cursor (`typing-banner`).
3. **6 Animated Emblems + 16×16 Pixel Studio & 32×32 Dither Portrait:** Built-in `volcano`, `pc-rgb`, `rocket`, `coffee`, `terminal-cat`, and `globe`, an interactive 16×16 pixel editor, and a **100% local Photo-to-Dither Studio** (`Atkinson`, `Bayer`, `Posterize`) that never uploads photos off your browser.
4. **Single & Dual Skill Radar Charts:** Polygonal 5–8 axis skill & language radar charts (`skill-radar`) in pure SVG.
5. **Identity & Storytelling Cards:** Neofetch Terminal, VS Code IDE Code Card (`ts`, `python`, `go`, `rust`, `json`), RPG Developer Quest Log, 2-column clickable Featured Projects (`manual` or `github-auto`), and Now / Quote or Experience Timeline.
6. **5 Section Dividers:** Pill + Icon (10 built-in icons), Minimal Wave, Terminal Path, Animated Gradient, and CLI Command.
7. **Tech Arsenal (82 Vector Icons):** Built-in 24×24 SVG glyphs across 4 categories (including Terraform, Ansible, Azure, Prometheus, Grafana, Datadog, Sentry, GitLab, Bitbucket, GitHub Actions, Bash, FastAPI, DynamoDB, SonarQube, and Trivy) with 4 styles (`glow-card`, `minimal-pill`, `compact-tile`, `yaml-tree`) and 2 export layouts (`board` or `individual` SVGs).
8. **GitHub Analytics & Contribution Streak:** 4 KPI cards + Top 6 Languages bar, plus Streak card with optional embedded `Platane/snk` live snake.
9. **Clickable Social Dock:** 12 platform icons (`pill`, `icon-box`, `terminal-tag`) with sanitized links and optional closing note.

## Quick Start (GitHub Action)

Export your pack from the Studio and drop `profile.config.json`, `README.md`, `assets/`, and `.github/workflows/update-profile.yml` into your `username/username` profile repository:

```yaml
name: Update GitHub Profile

on:
  schedule:
    - cron: "0 6 * * *"
  workflow_dispatch:

permissions:
  contents: write

jobs:
  update-profile:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: ImSyrp/octokraft@v1
        with:
          config_path: profile.config.json
          github_token: ${{ secrets.GITHUB_TOKEN }}
      - run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add assets/ README.md
          git diff --cached --quiet || (git commit -m "chore(profile): refresh dynamic SVGs [skip ci]" && git push)
```

When a `featured-projects` block uses `source: "github-auto"`, the Action updates both its SVG cards and its clickable `<a href>` links between `<!-- gps:block:<id>:start -->` and `<!-- gps:block:<id>:end -->` without touching the rest of your README.

## Monorepo Structure

```text
packages/core/    # Pure SVG engine, Zod schema, 9 themes, 82 icons, templates & exporter
apps/studio/      # Interactive React 19 + Vite + Tailwind v4 studio (GitHub Pages)
action/           # Official GitHub Action (Node 24, action/dist/index.mjs) + local CLI
action.yml        # GitHub Action manifest for uses: ImSyrp/octokraft@v1 (node24)
```

## Local Development

Requirements: Node.js `>= 22`, `pnpm >= 10`.

```bash
pnpm install
pnpm dev          # Start interactive Studio on http://localhost:5173
pnpm test         # Run Vitest across core, action, and studio
pnpm typecheck    # Strict TypeScript check across all packages
pnpm lint         # Run Biome checks
pnpm build        # Build core, bundled action, and static studio
```

Local CLI regeneration:

```bash
pnpm --filter @gps/action run generate -- --config profile.config.json --out ./out --regenerate-all --update-readme
```

## License

MIT © 2026 [Dylan (ImSyrp)](https://github.com/ImSyrp)
