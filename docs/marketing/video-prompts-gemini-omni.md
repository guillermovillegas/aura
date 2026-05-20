# Aura Demo Video — Gemini Omni Prompt Set

**Date:** 2026-05-20
**Target tool:** Gemini Omni (Flash)
**Constraint:** Omni generates in 10-second max increments. The 60-second hero cut is built from 7 independently generated shots stitched in an NLE (Premiere / FCP / CapCut).
**Headline this video supports:** *You make the music. We do the process.*

## How to use this doc

1. Paste each shot prompt into Omni as a separate generation.
2. Always paste the **reusable blocks** (CHARACTER, ROOM, UI ON SCREEN, STYLE) at the end of every prompt — Omni has no memory across generations, so character and room must be re-described every time.
3. Generate each shot twice with the same prompt — seed variance means one take is usually cleaner than the other.
4. After the first take, prefer Omni's conversational editing ("make the lighting warmer", "slower push-in") over re-rolling from scratch.
5. Stitch in your NLE with straight cuts only — no transitions. Diegetic sound only (no underscore).
6. For audio sync (Shots 4–6), attach the actual 4-bar loop you want playing as a reference audio file — Omni explicitly supports beat-synced generation.

## Reusable blocks (paste into every prompt)

```
CHARACTER: Bedroom music producer, early twenties, androgynous, light
olive skin, short tousled dark brown hair, faded black hoodie with a
single small brick-red embroidered patch on the chest, simple silver
ring on the right thumb. Calm, focused, slight half-smile.

ROOM: A small sunlit apartment studio. One window with sheer linen
curtains casting soft diffuse light from camera-right. Wooden desk with
matte finish. A black Apple Silicon laptop open, an SM7B microphone on
a boom arm, a 49-key MIDI controller, foam-pad headphones on a hook.
Cream-painted wall behind, one shelf of vinyl, a single small framed
print of typographic text. NO neon, NO LED RGB, NO holograms, NO robot
or AI iconography.

UI ON SCREEN: When the laptop screen is visible, it shows a quiet
typographic interface — ink black UI on cream paper background,
hairline borders, JetBrains Mono labels. Piano roll and drum sequencer
look like an editorial document, not a colorful DAW. No glowing
buttons, no chatbot avatar, no animated icons.

STYLE: 35mm film grain, slightly desaturated, warm paper-and-ink
palette — cream paper #f4f1ea, ink black #111, a single accent of
muted brick red #dc2626 (one knob, one tape label, one thread on the
hoodie). Soft natural side-light. Shallow depth of field, prime lens
look, mostly handheld but composed. Hiro Murai / A24 short-film
sensibility. No music score over the scene unless specified —
diegetic sound only.
```

## Shot 1 (0:00–0:10) — Cold open: closing the notebook

```
Tight close-up, 50mm lens, shallow depth of field. A worn notebook
lies open on a wooden desk, two pages dense with handwritten music
theory and mixing notes (EQ frequencies, compression ratios, signal
chain diagrams). A hand enters from the right and slowly closes the
notebook firmly, then slides it off-frame to the left. Camera holds
on the empty wood grain for a beat. Soft diffuse window light.
Diegetic sound: paper rustle, a soft thump as the notebook lands off-
frame, distant city ambience. No music. End on the empty desk surface.

[paste CHARACTER, ROOM, UI ON SCREEN, STYLE blocks]
```

## Shot 2 (0:10–0:20) — The hum

```
Medium close-up of the producer leaning into an SM7B microphone, eyes
closed, humming a soft melodic four-bar phrase — barely audible,
intimate. The microphone is in the foreground, the producer's face
slightly soft-focus behind it. Slow continuous push-in over 10
seconds, ending tighter on their face. Diegetic sound: the hum, room
tone, a single quiet creak of a chair. No music score.

[paste CHARACTER, ROOM, STYLE blocks]
```

## Shot 3 (0:10–0:20, cut-in coverage of Shot 2) — Screen revealing the melody

```
Over-the-shoulder shot, looking past the producer's left shoulder at
the open laptop screen. The screen shows a clean editorial-style
piano roll on cream-paper background with ink-black notes. As we
watch, the notes draw themselves into the piano roll one by one in
perfect rhythm — a melodic four-bar phrase materializing in real
time. The producer's silhouette is soft in the foreground. Diegetic
sound: continued humming from the producer, very faint key-press
clicks as notes appear. End with the full phrase visible. 10 seconds.

[paste CHARACTER, ROOM, UI ON SCREEN, STYLE blocks]
```

## Shot 4 (0:20–0:30) — Direction: "warmer, add lofi drums"

```
Side profile medium shot of the producer leaning back from the
microphone, fingertips on the desk. They say quietly and naturally:
"warmer, and add lofi drums." Cut on the word "drums" — micro-flash
to the laptop screen where a row of soft lofi drum trigger blocks
fades onto a sequencer beneath the piano roll. Cut back to the
producer who tilts their head, listening. Diegetic sound: their spoken
direction; immediately after, a warm lofi piano + a kick on 1 and 3
and a soft hi-hat on 8ths begin playing quietly from the room. 10
seconds total.

[paste CHARACTER, ROOM, UI ON SCREEN, STYLE blocks]
```

## Shot 5 (0:30–0:40) — Beatbox

```
Wide handheld shot, the producer leaning back into the SM7B
microphone, beatboxing a clean pattern: "boots-cats-boots-cats" —
kick, snare, hi-hat, snare. As they vocalize, the laptop screen on
the desk fills in matching drum trigger blocks in real time on the
sequencer, perfectly synchronized to their voice. The room subtly
shifts warmer in lighting as the pattern locks in. 10 seconds.
Diegetic sound only.

[paste CHARACTER, ROOM, UI ON SCREEN, STYLE blocks]
```

## Shot 6 (0:40–0:50) — Listening + the finished loop

```
Side profile close-up of the producer with foam-pad headphones on,
eyes closed, very slight nod and half-smile. The light in the room
warms over the 10 seconds — late-afternoon golden tone. We hear the
finished four-bar loop fully mixed for the first time: warm lofi
piano, soft drums, stereo width, light tape saturation. No
voiceover, no narration. End on a held frame of their content
expression.

[paste CHARACTER, ROOM, STYLE blocks]
```

## Shot 7 (0:50–1:00) — Export + end card

```
Two parts in one 10-second clip:
0:00–0:06 — Tight overhead shot of hands on a laptop trackpad. They
click an EXPORT button (clean ink-black label on cream UI). A file
named "untitled idea — 4 bars.wav" with a small waveform icon appears
on the desktop. The producer leans back, glances toward the window
(off-frame), takes one slow breath.
0:06–0:10 — Cut to a clean cream-paper card filling the frame, ink-
black sans-serif text centered: "You make the music. We do the
process." Underneath, smaller mono caption: "AURA". Hold to end.
Diegetic sound during the first half: a soft click on export, the
finished loop continuing to play. Card section: silence with room
tone.

[paste CHARACTER, ROOM, UI ON SCREEN, STYLE blocks]
```

## Bonus — Hero loop (replaces `public/poster.jpg`, autoplay silent, 10s)

```
Medium close-up of the producer leaning into the SM7B microphone,
eyes closed, gently humming a four-bar melodic phrase. Slow
continuous push-in from a low 35mm angle, ending tight on their
half-smile as they open their eyes. Behind them, soft-focus, the
laptop screen glows faintly with notes appearing on a cream-paper
piano roll. End on a held frame so the clip loops seamlessly.
Diegetic sound recorded for reference, but this clip will be muted
on the website. 10 seconds.

[paste CHARACTER, ROOM, UI ON SCREEN, STYLE blocks]
```

## Cut variations

- **30-second cut:** Use Shots 2, 4, 6, 7. Skip the notebook open and the beatbox.
- **60-second cut (default):** Use Shots 1–7 in order. Intercut Shots 2 and 3 as parallel coverage rather than playing in series.
- **90-second cut:** Add an extra direction beat ("wider, more space" + reverb opening up) between Shots 5 and 6 — use the same prompt template as Shot 4 with the new line.

## Iteration playbook (per Omni docs)

If a generation hallucinates an "AI assistant character" or hologram-style UI, append to the next iteration:

> *"The laptop screen shows a quiet, typographic interface — black ink on cream paper, no glowing elements, no animated icons, no chatbot avatar. The producer never looks at a phone."*

For lighting fixes: *"warmer key light from camera-right, dimmer ambient"*.
For pacing fixes: *"slower push-in, end on a held frame for 1 second."*
For character drift: re-paste the CHARACTER block verbatim and add *"identical character to previous shot."*

## Where this video lands on the site

The hero `<video>` element in `marketing/src/components/Hero.astro` currently points to `/poster.jpg` with a "DEMO COMING SOON" overlay. When the cut exists:

1. Drop the 60s `.mp4` at `marketing/public/aura-demo.mp4`.
2. Drop the looping hero clip at `marketing/public/aura-hero-loop.mp4`.
3. Replace the `<img>` + `<button>` block in Hero.astro with a `<video>` element (autoplay muted loop for the hero loop, click-to-play for the demo).
4. Remove the `POSTER · PLACEHOLDER` caption.
