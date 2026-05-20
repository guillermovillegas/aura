# Aura Landing Page — Design Spec

**Date:** 2026-05-20
**Status:** Approved for planning
**Location:** `/Users/guillermovillegas/development/aura/marketing/`
**Deploy target:** Vercel (configured, not yet pushed — local-only for v1)

---

## 1. Purpose & Audience

A single-page marketing site for Aura that positions the product as **"the engineer behind your vision"** — not an AI music generator.

**Audience (both ends of a spectrum):**

- Experienced bedroom producers who are tired of mixing tutorials, plugin hunts, and DAW process.
- People with musical ideas who never learned production at all and would otherwise never make a record.

The page must speak to both without alienating either. Engineering knowledge is acknowledged as real work, then framed as *process* — separable from *music*.

**Non-goals (out of scope for v1):**

- Pricing tiers, paywall, account signup, waitlist, newsletter.
- Technical feature grid (BYOK, open source, ONNX models, Tauri stack).
- Blog, changelog, docs hosting.
- Multi-page navigation.
- Internationalization.

## 2. Positioning

**Headline:** *You make the music. We do the process.*

**Sub:** *Years of mixing tutorials. Hours hunting for the right plugin. None of that is music. Aura takes it off your plate.*

**Closing argument:** *Suno makes songs. Aura makes yours.*

Voice: brutalist editorial — short declarative sentences, no marketing hedges, italics on the noun that carries meaning (*vision*, *process*, *yours*).

## 3. Visual System

| Token | Value | Use |
| --- | --- | --- |
| `paper` | `#f4f1ea` | Page background |
| `ink` | `#111111` | Primary text, borders, primary buttons |
| `accent` | `#dc2626` | Single accent — pull-quotes, hover, key italics |
| `paper-dim` | `rgba(17,17,17,0.6)` | Secondary body |
| `hairline` | `1px solid #111` | All borders |

**Type:**

- **Display:** Inter, weight 800, letter-spacing `-0.045em`, line-height `0.95`. Used for headlines, section titles. Italics in Inter regular weight 500 for emphasized words.
- **Mono:** JetBrains Mono (variable), used for labels (uppercase, `letter-spacing: 0.2em–0.3em`), body copy, code-like UI, captions, button text.
- **No serif anywhere.**

**Layout:** generous whitespace, max content width `1100px`, content gutter `24px` mobile / `40px` desktop. Hairline dividers between sections, no shadows, no gradients, no rounded corners beyond `2px`.

**Motion:** opt-in only. Scroll-reveal fade-up on first paint of each section. Single hover state (1px → 2px border) on interactive cards. Respect `prefers-reduced-motion`.

## 4. Page Sections

In order, top to bottom:

### 4.1 Top Bar
Sticky, hairline border under.
- Left: `AURA / 001` (mono, 11px, tracked)
- Right: `DOCS · GITHUB · DOWNLOAD` (mono, 11px, tracked). The Download link scrolls to the closing CTA.

### 4.2 Hero
- Headline: *You make the music. We do the process.* (Inter 800, ~64px desktop / 40px mobile)
- Sub: 1–2 lines of mono body (~14px)
- Primary CTA: black `DOWNLOAD FOR MAC →` (mono label)
- Secondary CTA: outlined `WATCH DEMO`
- Below: 16:10 video frame with poster image + ▶ play affordance. **Placeholder until real cut exists** — frame ships with `public/poster.jpg` and a non-functional ▶ that fades in a "coming soon" overlay on click.

### 4.3 Manifesto Strip
A single oversized pull-quote, full-width, centered:
> *"Years of mixing tutorials. Hours hunting plugins. None of that is music."*

Inter 800, ~48px, surrounded by `8rem` vertical whitespace.

### 4.4 Three Outcomes
Three columns desktop, stacked mobile.

| # | Label | Body |
| --- | --- | --- |
| 01 | Hum a melody | "Sing the part. Aura transcribes it to the right key and lays it on a track." |
| 02 | Beatbox the drums | "Vocalize the pattern. Aura picks the kit and quantizes the groove." |
| 03 | Describe the mix | "Say *warmer, punchier, wider*. Aura translates your taste into the right moves." |

Each gets a small mono waveform glyph above the label.

### 4.5 Speak Music, Not Menus
Two-column block.

- **Left:** the Semantic Production Vocabulary as a "tastemaker's glossary." A vertical list of words: *warm · punchy · wide · grit · glue · air · dirty · bright · tight · loose · spacious · smacky · woody · vintage*. Each word rendered in Inter 800.
- **Right:** corresponding effects in plain English, one per row. **No DSP terminology** — e.g. *warm = "leans into the body of the sound, takes the edge off"* (not "low-shelf at 200Hz with tape sat").

Section intro: *"Aura speaks producer. Not knobs."*

### 4.6 Positioning
Single paragraph, max-width 720px:

> *Most AI music tools want to be the artist. Aura wants to be the engineer in the room. You bring the idea — hummed, sung, beatboxed, described. Aura brings everything that comes after. It's still your record. It just sounds like the one you've been hearing in your head.*

Followed by a one-line punch in Inter 800:
> *Suno makes songs. Aura makes yours.*

### 4.7 FAQ
Five Q/A pairs, no accordion — questions and answers all open and visible. Mono labels for questions, body for answers.

1. **Does it write the song for me?** — No. You bring the part. Aura handles production around it.
2. **Do I need plugins?** — No. Synths, FX, samples ship with the app.
3. **Mac only?** — Yes, for now. Apple Silicon required.
4. **What if I can't sing?** — You don't need to sing well. Aura is reading pitch contour, not American Idol.
5. **How much?** — Aura is free during early development. You bring your own Anthropic API key.

### 4.8 Closing CTA
Centered.
- Repeat headline in Inter 800
- Single black button: `DOWNLOAD FOR MAC →`
- Below: mono caption *"v0.1 · Apple Silicon · macOS 13+"*

### 4.9 Footer
Minimal, mono, hairline border above.
- Left: `© 2026 AURA`
- Right: `LICENSE · GITHUB · CONTACT`

## 5. File Structure

```
marketing/
├── astro.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── public/
│   ├── poster.jpg          # hero video poster (placeholder)
│   └── favicon.svg
├── src/
│   ├── layouts/
│   │   └── Base.astro      # head, fonts, top bar, footer slots
│   ├── pages/
│   │   └── index.astro     # composes section components in order
│   ├── components/
│   │   ├── TopBar.astro
│   │   ├── Hero.astro
│   │   ├── Manifesto.astro
│   │   ├── Outcomes.astro
│   │   ├── Vocabulary.astro
│   │   ├── Positioning.astro
│   │   ├── Faq.astro
│   │   ├── ClosingCta.astro
│   │   └── Footer.astro
│   └── styles/
│       └── globals.css     # CSS custom properties for tokens, base resets
└── vercel.json             # framework: astro; output: static (ready, unused until ship)
```

**Boundaries:** every section is its own `.astro` component with no shared state. `Base.astro` owns layout chrome; `index.astro` is a pure composition; section components own their own copy as static template content (no CMS, no data files for v1).

## 6. Tech & Dependencies

- **Astro 5** with `@astrojs/tailwind` integration
- **Tailwind v3** (stable; v4 still settling)
- **No JS framework adapter** — no React/Vue/Svelte. Plain `.astro` is enough.
- **Fonts:** self-hosted Inter (variable) + JetBrains Mono (variable) via `astro:assets`. No Google Fonts hotlink.
- **No analytics, no tracking, no third-party scripts** for v1.

Marketing folder ships with its own `package.json` and `node_modules`. The Tauri root's `package.json` is untouched. CI is not configured.

## 7. Verification Plan

- `npm run dev` boots Astro at `localhost:4321` with no errors
- Manual visual review of every section against this spec
- Lighthouse run on `npm run build && npm run preview`: target ≥95 on all four categories
- Keyboard navigation: tab order matches visual order, all CTAs reachable
- Contrast check: paper-on-ink and ink-on-paper pass WCAG AAA
- `prefers-reduced-motion: reduce` disables scroll reveals
- Resize from 320px to 1920px without horizontal overflow

## 8. Open Items / Risks

- **Hero video is a known placeholder.** When the real cut exists, swap `poster.jpg` and wire a `<video>` element. The placeholder must not be misleading — the play button explicitly says "demo coming soon" on click.
- **SPV glossary content** in §4.5 needs final word list and plain-English explanations approved before build. A working set is included above; treat it as a strawman.
- **Font licensing:** Inter and JetBrains Mono are both OFL — safe to self-host and ship.
- **Vercel deploy is configured but not executed.** First `vercel deploy` happens on user signal, not by default.
