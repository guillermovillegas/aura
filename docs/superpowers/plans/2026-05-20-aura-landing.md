# Aura Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a single-page brutalist-editorial marketing site for Aura at `/Users/guillermovillegas/development/aura/marketing/`, runnable locally with `npm run dev`, Vercel-ready but not deployed.

**Architecture:** Astro 5 static site with Tailwind v3, self-hosted Inter (display) + JetBrains Mono (mono/body) variable fonts, plain `.astro` components — no React/Vue/Svelte adapter. Section components are static templates with no shared state; `index.astro` composes them in order; `Base.astro` owns chrome (head, top bar, footer).

**Tech Stack:** Astro 5, Tailwind CSS v3, TypeScript, self-hosted Inter + JetBrains Mono variable fonts.

**Verification model:** This is a static marketing site — there are no unit tests. Each task ends with a visual verification step at `localhost:4321` and a commit. The plan culminates in a Lighthouse + a11y + responsive sweep against the spec.

**Spec reference:** `docs/superpowers/specs/2026-05-20-aura-landing-design.md` (commit `472d98c`). Read it before starting.

---

## File Structure (final state)

```
marketing/
├── astro.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── package-lock.json
├── .gitignore
├── vercel.json
├── public/
│   ├── poster.jpg
│   ├── favicon.svg
│   └── fonts/
│       ├── Inter-Variable.woff2
│       └── JetBrainsMono-Variable.woff2
└── src/
    ├── layouts/Base.astro
    ├── pages/index.astro
    ├── components/
    │   ├── TopBar.astro
    │   ├── Hero.astro
    │   ├── Manifesto.astro
    │   ├── Outcomes.astro
    │   ├── Vocabulary.astro
    │   ├── Positioning.astro
    │   ├── Faq.astro
    │   ├── ClosingCta.astro
    │   └── Footer.astro
    └── styles/globals.css
```

Each section component owns its own static copy. `Base.astro` is the only layout. There is no data layer, no CMS, no JS runtime.

---

### Task 1: Scaffold Astro project

**Files:**
- Create: `marketing/package.json`
- Create: `marketing/astro.config.mjs`
- Create: `marketing/tsconfig.json`
- Create: `marketing/.gitignore`
- Create: `marketing/src/pages/index.astro` (minimal placeholder)

- [ ] **Step 1: Create the marketing folder and initialize Astro**

Run from `/Users/guillermovillegas/development/aura/`:
```bash
mkdir -p marketing && cd marketing
npm create astro@latest . -- --template minimal --typescript strict --install --no-git --skip-houston --yes
```

Expected: Astro scaffolds into `marketing/` with `package.json`, `astro.config.mjs`, `tsconfig.json`, `src/pages/index.astro`, and `node_modules/` installed. No git init (parent repo owns git).

- [ ] **Step 2: Add Astro Tailwind integration**

Run from `/Users/guillermovillegas/development/aura/marketing/`:
```bash
npx astro add tailwind --yes
```

Expected: Installs `@astrojs/tailwind` and `tailwindcss`, adds tailwind integration to `astro.config.mjs`, creates `tailwind.config.mjs` (we'll rename later).

- [ ] **Step 3: Rename Tailwind config to TypeScript**

```bash
mv tailwind.config.mjs tailwind.config.ts
```

Edit `tailwind.config.ts` so it exports a typed config:
```ts
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: { extend: {} },
  plugins: [],
};

export default config;
```

- [ ] **Step 4: Add `.gitignore`**

Create `marketing/.gitignore`:
```
node_modules/
dist/
.astro/
.vercel/
*.log
.DS_Store
```

- [ ] **Step 5: Verify dev server boots**

Run:
```bash
npm run dev
```

Expected: `Local   http://localhost:4321/` prints with no errors. Open it; you should see the default Astro starter page. Stop the server with Ctrl+C.

- [ ] **Step 6: Commit**

From repo root `/Users/guillermovillegas/development/aura/`:
```bash
git add marketing/package.json marketing/package-lock.json marketing/astro.config.mjs marketing/tailwind.config.ts marketing/tsconfig.json marketing/.gitignore marketing/src/pages/index.astro marketing/public/
git commit -m "feat(marketing): scaffold astro + tailwind project"
```

---

### Task 2: Design tokens, fonts, and global styles

**Files:**
- Create: `marketing/src/styles/globals.css`
- Create: `marketing/public/fonts/Inter-Variable.woff2`
- Create: `marketing/public/fonts/JetBrainsMono-Variable.woff2`
- Modify: `marketing/tailwind.config.ts`

- [ ] **Step 1: Download self-hosted variable fonts**

Run from `/Users/guillermovillegas/development/aura/marketing/`:
```bash
mkdir -p public/fonts
curl -L -o public/fonts/Inter-Variable.woff2 \
  https://github.com/rsms/inter/raw/master/docs/font-files/InterVariable.woff2
curl -L -o public/fonts/JetBrainsMono-Variable.woff2 \
  https://github.com/JetBrains/JetBrainsMono/raw/master/fonts/variable/JetBrainsMono%5Bwght%5D.woff2
```

Expected: two `.woff2` files in `public/fonts/`. Confirm with `ls -lh public/fonts/` — both files should be >100KB.

- [ ] **Step 2: Write `globals.css`**

Create `marketing/src/styles/globals.css`:
```css
@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url('/fonts/Inter-Variable.woff2') format('woff2-variations');
}

@font-face {
  font-family: 'JetBrains Mono';
  font-style: normal;
  font-weight: 100 800;
  font-display: swap;
  src: url('/fonts/JetBrainsMono-Variable.woff2') format('woff2-variations');
}

:root {
  --paper: #f4f1ea;
  --ink: #111111;
  --accent: #dc2626;
  --paper-dim: rgba(17, 17, 17, 0.6);
  --hairline: 1px solid #111111;
}

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html { background: var(--paper); color: var(--ink); }
  body {
    font-family: 'JetBrains Mono', ui-monospace, monospace;
    font-size: 14px;
    line-height: 1.55;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }
  h1, h2, h3, .display {
    font-family: 'Inter', system-ui, sans-serif;
    font-weight: 800;
    letter-spacing: -0.045em;
    line-height: 0.95;
  }
  em, .emph {
    font-family: 'Inter', system-ui, sans-serif;
    font-style: italic;
    font-weight: 500;
  }
  .label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    letter-spacing: 0.25em;
    text-transform: uppercase;
  }
  ::selection { background: var(--ink); color: var(--paper); }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; }
  }
}
```

- [ ] **Step 3: Wire tokens into Tailwind config**

Replace `marketing/tailwind.config.ts` with:
```ts
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        paper: '#f4f1ea',
        ink: '#111111',
        accent: '#dc2626',
        'paper-dim': 'rgba(17,17,17,0.6)',
      },
      fontFamily: {
        display: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      maxWidth: { content: '1100px' },
      letterSpacing: { tightest: '-0.045em', mono: '0.25em' },
    },
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 4: Verify globals load**

Replace `marketing/src/pages/index.astro` with a minimal smoke test:
```astro
---
import '../styles/globals.css';
---
<html lang="en">
  <head><meta charset="utf-8" /><title>Aura</title></head>
  <body>
    <p class="label">AURA / 001</p>
    <h1 class="text-6xl">You make the music. We do the <em>process.</em></h1>
    <p>JetBrains Mono body — paper background, ink text.</p>
  </body>
</html>
```

Run `npm run dev`, open `http://localhost:4321/`. Expected: warm paper background, JetBrains Mono body, Inter display headline, italic "process" in the lighter weight. Hard-reload to clear any font cache.

- [ ] **Step 5: Commit**

```bash
git add marketing/src/styles/globals.css marketing/tailwind.config.ts marketing/src/pages/index.astro marketing/public/fonts/
git commit -m "feat(marketing): add design tokens, self-hosted fonts, globals"
```

---

### Task 3: Base layout with TopBar and Footer slots

**Files:**
- Create: `marketing/src/layouts/Base.astro`
- Create: `marketing/src/components/TopBar.astro`
- Create: `marketing/src/components/Footer.astro`
- Modify: `marketing/src/pages/index.astro`

- [ ] **Step 1: Create `TopBar.astro`**

Create `marketing/src/components/TopBar.astro`:
```astro
---
---
<header class="sticky top-0 z-50 bg-paper border-b border-ink">
  <div class="max-w-content mx-auto px-6 md:px-10 h-12 flex items-center justify-between">
    <a href="/" class="label no-underline">AURA / 001</a>
    <nav class="flex gap-6 label">
      <a href="https://github.com/aura" class="hover:text-accent">DOCS</a>
      <a href="https://github.com/aura" class="hover:text-accent">GITHUB</a>
      <a href="#download" class="hover:text-accent">DOWNLOAD</a>
    </nav>
  </div>
</header>
```

- [ ] **Step 2: Create `Footer.astro`**

Create `marketing/src/components/Footer.astro`:
```astro
---
---
<footer class="border-t border-ink mt-32">
  <div class="max-w-content mx-auto px-6 md:px-10 h-16 flex items-center justify-between label">
    <span>© 2026 AURA</span>
    <nav class="flex gap-6">
      <a href="/LICENSE" class="hover:text-accent">LICENSE</a>
      <a href="https://github.com/aura" class="hover:text-accent">GITHUB</a>
      <a href="mailto:hi@aura.app" class="hover:text-accent">CONTACT</a>
    </nav>
  </div>
</footer>
```

- [ ] **Step 3: Create `Base.astro`**

Create `marketing/src/layouts/Base.astro`:
```astro
---
import '../styles/globals.css';
import TopBar from '../components/TopBar.astro';
import Footer from '../components/Footer.astro';

interface Props { title?: string; description?: string }
const {
  title = 'Aura — You make the music. We do the process.',
  description = 'Aura is the engineer behind your vision. Hum the melody, beatbox the drums, describe the mix.',
} = Astro.props;
---
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content={description} />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>{title}</title>
  </head>
  <body class="min-h-screen bg-paper text-ink">
    <TopBar />
    <main><slot /></main>
    <Footer />
  </body>
</html>
```

- [ ] **Step 4: Add favicon placeholder**

Create `marketing/public/favicon.svg`:
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#f4f1ea"/><text x="16" y="22" text-anchor="middle" font-family="Inter, sans-serif" font-weight="800" font-size="18" fill="#111">A</text></svg>
```

- [ ] **Step 5: Wire `index.astro` to the layout**

Replace `marketing/src/pages/index.astro`:
```astro
---
import Base from '../layouts/Base.astro';
---
<Base>
  <section class="max-w-content mx-auto px-6 md:px-10 py-32">
    <h1 class="text-6xl">You make the music. We do the <em>process.</em></h1>
  </section>
</Base>
```

- [ ] **Step 6: Verify in dev**

Run `npm run dev`. Expected at `localhost:4321/`: sticky top bar with `AURA / 001` left and `DOCS · GITHUB · DOWNLOAD` right, hairline border below; hero headline mid-page; footer at the bottom with `© 2026 AURA` and links. Resize to 320px: no horizontal scroll.

- [ ] **Step 7: Commit**

```bash
git add marketing/src/layouts/ marketing/src/components/TopBar.astro marketing/src/components/Footer.astro marketing/src/pages/index.astro marketing/public/favicon.svg
git commit -m "feat(marketing): base layout with top bar and footer chrome"
```

---

### Task 4: Hero section

**Files:**
- Create: `marketing/src/components/Hero.astro`
- Create: `marketing/public/poster.jpg`
- Modify: `marketing/src/pages/index.astro`

- [ ] **Step 1: Add a placeholder poster image**

Run:
```bash
cd /Users/guillermovillegas/development/aura/marketing
# 1600x1000 dark placeholder JPEG, ~30KB
curl -L -o public/poster.jpg \
  'https://placehold.co/1600x1000/111111/f4f1ea.jpg?text=Aura+Demo+%E2%80%94+Coming+Soon&font=montserrat'
```

Expected: `public/poster.jpg` exists. Confirm with `file public/poster.jpg` — should report `JPEG image data`.

- [ ] **Step 2: Create `Hero.astro`**

Create `marketing/src/components/Hero.astro`:
```astro
---
---
<section class="max-w-content mx-auto px-6 md:px-10 pt-20 md:pt-32 pb-16">
  <h1 class="text-[44px] md:text-[88px] leading-[0.92] tracking-tightest">
    You make the music.<br/>
    We do the <em>process.</em>
  </h1>
  <p class="mt-8 max-w-xl text-sm leading-relaxed text-paper-dim">
    Years of mixing tutorials. Hours hunting for the right plugin. None of that is music. Aura takes it off your plate.
  </p>
  <div class="mt-10 flex flex-wrap gap-3">
    <a id="download" href="#" class="bg-ink text-paper px-5 py-3 label inline-block hover:bg-accent">DOWNLOAD FOR MAC →</a>
    <a href="#demo" class="border border-ink px-5 py-3 label inline-block hover:border-accent hover:text-accent">WATCH DEMO</a>
  </div>

  <figure id="demo" class="mt-16 border border-ink">
    <div class="relative aspect-[16/10] bg-ink overflow-hidden">
      <img src="/poster.jpg" alt="Aura demo poster" class="w-full h-full object-cover opacity-90" />
      <button
        type="button"
        class="absolute inset-0 m-auto w-16 h-16 rounded-full bg-paper text-ink flex items-center justify-center text-2xl"
        aria-label="Play demo — coming soon"
        onclick="this.nextElementSibling.classList.remove('hidden')"
      >▶</button>
      <div class="hidden absolute inset-0 bg-ink/80 text-paper flex items-center justify-center label">
        DEMO COMING SOON
      </div>
    </div>
    <figcaption class="label px-4 py-3 border-t border-ink flex justify-between">
      <span>FILM / 02:14</span>
      <span>POSTER · PLACEHOLDER</span>
    </figcaption>
  </figure>
</section>
```

- [ ] **Step 3: Compose into `index.astro`**

Replace `marketing/src/pages/index.astro`:
```astro
---
import Base from '../layouts/Base.astro';
import Hero from '../components/Hero.astro';
---
<Base>
  <Hero />
</Base>
```

- [ ] **Step 4: Verify in dev**

Run `npm run dev`. Expected: hero takes full width, headline wraps "You make the music." / "We do the process." with italic process, sub paragraph below, two buttons, poster frame with centered ▶ button. Click ▶ → "DEMO COMING SOON" overlay appears. Mobile (320px): headline scales down without overflow.

- [ ] **Step 5: Commit**

```bash
git add marketing/src/components/Hero.astro marketing/src/pages/index.astro marketing/public/poster.jpg
git commit -m "feat(marketing): hero section with placeholder video poster"
```

---

### Task 5: Manifesto strip

**Files:**
- Create: `marketing/src/components/Manifesto.astro`
- Modify: `marketing/src/pages/index.astro`

- [ ] **Step 1: Create `Manifesto.astro`**

Create `marketing/src/components/Manifesto.astro`:
```astro
---
---
<section class="border-y border-ink my-24 py-24 md:py-32">
  <blockquote class="max-w-content mx-auto px-6 md:px-10 text-center">
    <p class="text-3xl md:text-5xl leading-[1.05] tracking-tightest font-display font-extrabold">
      "Years of mixing tutorials. Hours hunting plugins. <em>None of that is music.</em>"
    </p>
  </blockquote>
</section>
```

- [ ] **Step 2: Compose into `index.astro`**

Replace `marketing/src/pages/index.astro`:
```astro
---
import Base from '../layouts/Base.astro';
import Hero from '../components/Hero.astro';
import Manifesto from '../components/Manifesto.astro';
---
<Base>
  <Hero />
  <Manifesto />
</Base>
```

- [ ] **Step 3: Verify in dev**

Open `localhost:4321/`. Expected: pull-quote sits below the hero, framed by hairline top + bottom borders, generous vertical whitespace, italic "None of that is music." in the middle.

- [ ] **Step 4: Commit**

```bash
git add marketing/src/components/Manifesto.astro marketing/src/pages/index.astro
git commit -m "feat(marketing): manifesto pull-quote section"
```

---

### Task 6: Three Outcomes section

**Files:**
- Create: `marketing/src/components/Outcomes.astro`
- Modify: `marketing/src/pages/index.astro`

- [ ] **Step 1: Create `Outcomes.astro`**

Create `marketing/src/components/Outcomes.astro`:
```astro
---
const items = [
  {
    n: '01',
    label: 'Hum a melody',
    body: 'Sing the part. Aura transcribes it to the right key and lays it on a track.',
    bars: [30, 55, 40, 70, 25, 60, 45, 35],
  },
  {
    n: '02',
    label: 'Beatbox the drums',
    body: 'Vocalize the pattern. Aura picks the kit and quantizes the groove.',
    bars: [80, 20, 75, 25, 80, 20, 75, 25],
  },
  {
    n: '03',
    label: 'Describe the mix',
    body: 'Say warmer, punchier, wider. Aura translates your taste into the right moves.',
    bars: [50, 65, 45, 75, 55, 70, 40, 60],
  },
];
---
<section class="max-w-content mx-auto px-6 md:px-10 py-24">
  <div class="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-16">
    {items.map(item => (
      <article>
        <div class="flex items-end gap-1 h-8 mb-6">
          {item.bars.map(h => <span class="w-1 bg-ink" style={`height:${h}%`} />)}
        </div>
        <div class="label mb-3">{item.n} / {item.label}</div>
        <p class="text-paper-dim leading-relaxed">{item.body}</p>
      </article>
    ))}
  </div>
</section>
```

- [ ] **Step 2: Compose into `index.astro`**

Replace `marketing/src/pages/index.astro`:
```astro
---
import Base from '../layouts/Base.astro';
import Hero from '../components/Hero.astro';
import Manifesto from '../components/Manifesto.astro';
import Outcomes from '../components/Outcomes.astro';
---
<Base>
  <Hero />
  <Manifesto />
  <Outcomes />
</Base>
```

- [ ] **Step 3: Verify in dev**

Expected: three equal columns desktop with waveform glyph + `01 / Hum a melody` style label + paragraph. Mobile: stacked single column with same content order.

- [ ] **Step 4: Commit**

```bash
git add marketing/src/components/Outcomes.astro marketing/src/pages/index.astro
git commit -m "feat(marketing): three outcomes section"
```

---

### Task 7: Vocabulary (SPV glossary) section

**Files:**
- Create: `marketing/src/components/Vocabulary.astro`
- Modify: `marketing/src/pages/index.astro`

- [ ] **Step 1: Create `Vocabulary.astro`**

Create `marketing/src/components/Vocabulary.astro`:
```astro
---
const entries = [
  { word: 'warm',    meaning: 'Leans into the body of the sound. Takes the edge off.' },
  { word: 'punchy',  meaning: 'Tightens the attack. Makes the hits land harder.' },
  { word: 'wide',    meaning: 'Pushes the sound out to the edges of your headphones.' },
  { word: 'grit',    meaning: 'Adds dirt and character. Less polished, more alive.' },
  { word: 'glue',    meaning: 'Pulls the parts together so they feel like one record.' },
  { word: 'air',     meaning: 'Opens up the top. Makes everything breathe.' },
  { word: 'tight',   meaning: 'Cleans up the low end. No mud, no flab.' },
  { word: 'spacious',meaning: 'Lets the parts sit further apart. Room to listen.' },
];
---
<section class="max-w-content mx-auto px-6 md:px-10 py-24 border-t border-ink">
  <div class="label mb-12">SPEAK MUSIC, NOT MENUS</div>
  <div class="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-12 md:gap-16">
    <div>
      <h2 class="text-4xl md:text-5xl leading-[0.95] tracking-tightest mb-6">
        Aura speaks <em>producer.</em><br/>Not knobs.
      </h2>
      <p class="text-paper-dim text-sm leading-relaxed">
        Tell it the feeling. Aura makes the moves.
      </p>
    </div>
    <dl class="divide-y divide-ink">
      {entries.map(e => (
        <div class="grid grid-cols-[120px_1fr] gap-6 py-4 items-baseline">
          <dt class="text-2xl font-display font-extrabold tracking-tightest">{e.word}</dt>
          <dd class="text-sm text-paper-dim leading-relaxed">{e.meaning}</dd>
        </div>
      ))}
    </dl>
  </div>
</section>
```

- [ ] **Step 2: Compose into `index.astro`**

Replace `marketing/src/pages/index.astro`:
```astro
---
import Base from '../layouts/Base.astro';
import Hero from '../components/Hero.astro';
import Manifesto from '../components/Manifesto.astro';
import Outcomes from '../components/Outcomes.astro';
import Vocabulary from '../components/Vocabulary.astro';
---
<Base>
  <Hero />
  <Manifesto />
  <Outcomes />
  <Vocabulary />
</Base>
```

- [ ] **Step 3: Verify in dev**

Expected: section title on the left, glossary list on the right; each word in heavy Inter display, plain-English meaning in mono body. Mobile: single column, title stacks above list. Confirm none of the meanings use DSP terminology like "EQ", "compressor", "dB", "Hz".

- [ ] **Step 4: Commit**

```bash
git add marketing/src/components/Vocabulary.astro marketing/src/pages/index.astro
git commit -m "feat(marketing): SPV glossary section"
```

---

### Task 8: Positioning paragraph

**Files:**
- Create: `marketing/src/components/Positioning.astro`
- Modify: `marketing/src/pages/index.astro`

- [ ] **Step 1: Create `Positioning.astro`**

Create `marketing/src/components/Positioning.astro`:
```astro
---
---
<section class="max-w-content mx-auto px-6 md:px-10 py-24">
  <div class="max-w-[720px]">
    <p class="text-lg md:text-xl leading-[1.5] text-ink">
      Most AI music tools want to be the artist. Aura wants to be the engineer in the room. You bring the idea — hummed, sung, beatboxed, described. Aura brings everything that comes after. It's still your record. It just sounds like the one you've been hearing in your head.
    </p>
    <p class="mt-12 text-3xl md:text-5xl leading-[0.95] tracking-tightest font-display font-extrabold">
      Suno makes songs. <em>Aura makes yours.</em>
    </p>
  </div>
</section>
```

- [ ] **Step 2: Compose into `index.astro`**

Replace `marketing/src/pages/index.astro`:
```astro
---
import Base from '../layouts/Base.astro';
import Hero from '../components/Hero.astro';
import Manifesto from '../components/Manifesto.astro';
import Outcomes from '../components/Outcomes.astro';
import Vocabulary from '../components/Vocabulary.astro';
import Positioning from '../components/Positioning.astro';
---
<Base>
  <Hero />
  <Manifesto />
  <Outcomes />
  <Vocabulary />
  <Positioning />
</Base>
```

- [ ] **Step 3: Verify in dev**

Expected: body paragraph in larger body text, generous line height, capped at 720px width; punchline below in heavy Inter with italic "Aura makes yours".

- [ ] **Step 4: Commit**

```bash
git add marketing/src/components/Positioning.astro marketing/src/pages/index.astro
git commit -m "feat(marketing): positioning paragraph + punchline"
```

---

### Task 9: FAQ section

**Files:**
- Create: `marketing/src/components/Faq.astro`
- Modify: `marketing/src/pages/index.astro`

- [ ] **Step 1: Create `Faq.astro`**

Create `marketing/src/components/Faq.astro`:
```astro
---
const qa = [
  { q: 'Does it write the song for me?',     a: 'No. You bring the part — hummed, sung, beatboxed, described. Aura handles production around it.' },
  { q: 'Do I need plugins?',                 a: 'No. Synths, FX, and a starter sample library ship with the app.' },
  { q: 'Mac only?',                          a: 'Yes, for now. Apple Silicon required.' },
  { q: 'What if I can\'t sing?',             a: 'You don\'t need to sing well. Aura is reading pitch contour, not American Idol.' },
  { q: 'How much?',                          a: 'Aura is free during early development. You bring your own Anthropic API key.' },
];
---
<section class="max-w-content mx-auto px-6 md:px-10 py-24 border-t border-ink">
  <div class="label mb-12">FAQ</div>
  <dl class="divide-y divide-ink">
    {qa.map((item, i) => (
      <div class="grid grid-cols-1 md:grid-cols-[80px_1fr] gap-4 md:gap-12 py-8">
        <dt class="label opacity-60">{String(i + 1).padStart(2, '0')}</dt>
        <div>
          <p class="text-xl md:text-2xl font-display font-extrabold tracking-tightest leading-tight">{item.q}</p>
          <dd class="mt-3 text-sm text-paper-dim leading-relaxed max-w-2xl">{item.a}</dd>
        </div>
      </div>
    ))}
  </dl>
</section>
```

- [ ] **Step 2: Compose into `index.astro`**

Replace `marketing/src/pages/index.astro`:
```astro
---
import Base from '../layouts/Base.astro';
import Hero from '../components/Hero.astro';
import Manifesto from '../components/Manifesto.astro';
import Outcomes from '../components/Outcomes.astro';
import Vocabulary from '../components/Vocabulary.astro';
import Positioning from '../components/Positioning.astro';
import Faq from '../components/Faq.astro';
---
<Base>
  <Hero />
  <Manifesto />
  <Outcomes />
  <Vocabulary />
  <Positioning />
  <Faq />
</Base>
```

- [ ] **Step 3: Verify in dev**

Expected: 5 Q/A pairs, all open (no accordion). Questions in heavy Inter display, answers in mono. Numbers `01`–`05` in mono on the left.

- [ ] **Step 4: Commit**

```bash
git add marketing/src/components/Faq.astro marketing/src/pages/index.astro
git commit -m "feat(marketing): FAQ section"
```

---

### Task 10: Closing CTA

**Files:**
- Create: `marketing/src/components/ClosingCta.astro`
- Modify: `marketing/src/pages/index.astro`

- [ ] **Step 1: Create `ClosingCta.astro`**

Create `marketing/src/components/ClosingCta.astro`:
```astro
---
---
<section class="max-w-content mx-auto px-6 md:px-10 py-32 text-center border-t border-ink">
  <h2 class="text-4xl md:text-6xl leading-[0.95] tracking-tightest mb-10">
    You make the music.<br/>
    We do the <em>process.</em>
  </h2>
  <a href="#" class="bg-ink text-paper px-6 py-4 label inline-block hover:bg-accent">DOWNLOAD FOR MAC →</a>
  <p class="mt-6 label opacity-60">v0.1 · APPLE SILICON · MACOS 13+</p>
</section>
```

- [ ] **Step 2: Compose into `index.astro`**

Replace `marketing/src/pages/index.astro`:
```astro
---
import Base from '../layouts/Base.astro';
import Hero from '../components/Hero.astro';
import Manifesto from '../components/Manifesto.astro';
import Outcomes from '../components/Outcomes.astro';
import Vocabulary from '../components/Vocabulary.astro';
import Positioning from '../components/Positioning.astro';
import Faq from '../components/Faq.astro';
import ClosingCta from '../components/ClosingCta.astro';
---
<Base>
  <Hero />
  <Manifesto />
  <Outcomes />
  <Vocabulary />
  <Positioning />
  <Faq />
  <ClosingCta />
</Base>
```

- [ ] **Step 3: Verify the in-page download link still works**

Click `DOWNLOAD` in the top bar. Expected: smooth scroll lands on the hero's primary CTA (the element with `id="download"`). The closing CTA is the visual repeat; the link target stays the hero CTA.

- [ ] **Step 4: Commit**

```bash
git add marketing/src/components/ClosingCta.astro marketing/src/pages/index.astro
git commit -m "feat(marketing): closing CTA section"
```

---

### Task 11: Vercel config (ready, not deployed)

**Files:**
- Create: `marketing/vercel.json`

- [ ] **Step 1: Add Vercel config**

Create `marketing/vercel.json`:
```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "astro",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "installCommand": "npm install"
}
```

- [ ] **Step 2: Confirm production build succeeds**

Run:
```bash
cd /Users/guillermovillegas/development/aura/marketing
npm run build
```

Expected: `dist/` directory created, no errors, build summary prints page sizes. Inspect `dist/index.html` exists.

- [ ] **Step 3: Confirm preview server serves the build**

Run:
```bash
npm run preview
```

Expected: serves at `localhost:4321/` (or similar). Open it — visual should match dev. Stop with Ctrl+C.

- [ ] **Step 4: Commit**

```bash
git add marketing/vercel.json
git commit -m "feat(marketing): vercel config (ready, undeployed)"
```

---

### Task 12: Final verification sweep

**Files:** none modified — this is a verification task only.

- [ ] **Step 1: Lighthouse audit on production build**

Run:
```bash
cd /Users/guillermovillegas/development/aura/marketing
npm run build && npm run preview &
sleep 2
npx -y lighthouse http://localhost:4321 --quiet --chrome-flags="--headless" --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=./lighthouse.json
```

Expected: all four scores ≥95. If any score is <95, open `lighthouse.json` and address the top failing audits before continuing. Kill the preview server (`kill %1`).

- [ ] **Step 2: Manual responsive check**

Run `npm run dev`. In the browser, test these viewport widths via devtools: 320px, 375px, 768px, 1024px, 1440px, 1920px. Expected at every width: no horizontal scrollbar, all text readable, all CTAs reachable, no layout breakage.

- [ ] **Step 3: Keyboard navigation check**

With `npm run dev` running, tab through the page from page load. Expected: focus order matches visual order — top bar links → hero CTAs → demo button → footer links. Every interactive element has a visible focus ring.

- [ ] **Step 4: Reduced-motion check**

In macOS System Settings → Accessibility → Display, enable "Reduce motion". Reload the page. Expected: no scroll-reveals, no hover transitions. (We didn't add any motion in v1, so this is a defense-in-depth check.) Restore motion preference after.

- [ ] **Step 5: Content audit against spec**

Open `docs/superpowers/specs/2026-05-20-aura-landing-design.md` side-by-side with `localhost:4321/`. Walk every section in §4 of the spec and confirm:
- Section is present and in the correct order
- Copy matches the spec (or matches with minor approved tweaks)
- No DSP terms in the Vocabulary section's plain-English column
- Hero video frame is clearly placeholder-flagged (caption says "POSTER · PLACEHOLDER")
- Closing CTA repeats the headline and includes the v0.1 caption

- [ ] **Step 6: Commit any final fixes and tag the milestone**

If any verification step required code changes, commit them with a descriptive message. Then:
```bash
git log --oneline marketing/ | head
```
Expected: clean history of feat(marketing) commits.

- [ ] **Step 7: Hand back to user**

The site is local-only. Tell the user it builds clean, passes Lighthouse, and is ready for content polish (real video, real download link, real GitHub URL) before any `vercel deploy`.

---

## Self-Review Notes

- **Spec coverage:** §4.1 TopBar → Task 3; §4.2 Hero → Task 4; §4.3 Manifesto → Task 5; §4.4 Outcomes → Task 6; §4.5 Vocabulary → Task 7; §4.6 Positioning → Task 8; §4.7 FAQ → Task 9; §4.8 Closing CTA → Task 10; §4.9 Footer → Task 3; §5 file structure → Tasks 1–10; §6 tech → Tasks 1–2; §7 verification → Task 12.
- **Known placeholders called out, not hidden:** poster image, GitHub/docs URLs (`https://github.com/aura`), Download link (`#`), contact email. The spec explicitly flagged these as open items in §8. They are deliberate, not TODOs.
- **No DSP terms** in the Vocabulary entries — verified inline.
- **Type/name consistency:** all component imports in `index.astro` match component filenames; `id="download"` exists on hero CTA and is targeted by the top bar link.
