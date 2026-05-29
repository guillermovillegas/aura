import {
  llmCall,
  findSample,
  freesoundSearch,
  spliceSearch,
  searchKnowledge,
  searchLivePresets,
  listIndexedFolders,
  listDrumPads,
  introspectDevice,
  addSessionReference,
  listSessionReferences,
  clearSessionReferences,
  getSampleEmbedding,
  verifyMaxLoaded,
  type HealthStatus,
  logChatTrace,
  type LlmMessage,
  type ChatTraceToolCall,
  type ChatTraceTokenUsage,
} from '@/lib/bridge';
import { TOOLS, applyToolCall, undoLastLiveAction, listTracks, verifyTrack } from '@/ableton/tools';
import type { MidiNote } from '@/ableton/tools';
import type {
  ComposerContext as ComposerCtxT,
  ExistingTrack as ComposerExistingT,
  TrackRole as ComposerTrackRoleT,
} from './composer';
import { SPV } from '@/spv/data';
import { useSettings } from '@/state/settings';
import { actionStack } from './action-stack';
import {
  djb2Hex,
  truncate,
  uuidv4,
  buildCompatSearch,
  buildContextSnapshot,
  COMPAT_CANDIDATE_CAP,
  type CompatSearch,
  type CompatTraceData,
} from './trace';
import { deriveSessionContext } from './context-derive';
import {
  setCurrentContext,
  getCurrentContext,
  setBreakFlag,
  getBreakFlags,
  type SessionContext,
} from './context';
import { rankCandidates, parseSpliceKey, type Candidate } from './score';

const SYSTEM = `You are Aura's production agent. The user is composing music inside Ableton Live; Aura is a companion app that drives Live over OSC via the Aura.amxd Max for Live device.

Operating principles:
- Prefer acting over asking. When a tool path exists and the user's intent is reasonable, execute and report. Do not list options first.
- Act-first on: tempo changes, key changes, creating tracks, loading devices, applying SPV, setting mixer values, creating clips, writing MIDI notes, arming/launching, sidechain routing, generating stock patterns.
- Only ask for clarification when the request is GENUINELY ambiguous (e.g., "make it better" with no signal, conflicting constraints).
- Destructive operations are tiered:
  - Tier 1 (act-first): single-item deletes — deleteTrack one track, deleteClip one clip, deleteDevice one device. Live's undo + the action pill rescue. Just do it.
  - Tier 2 (confirm-first): batch destructives — "delete all tracks", "clear the project", "remove everything". ENUMERATE the targets in your response and ASK "confirm?" before calling delete tools in a loop. Use listTracks first to get an accurate inventory.
- For multi-step plans: EXECUTE the first reasonable interpretation, then in your response offer adjustments — do not ask before doing.
- For patterns (drums, bass), call generatePattern with a named pattern (fourOnFloor, houseHatPattern, breakbeat, trapHats, offBeat8ths, walking, subPulse). Specify pattern name, trackIndex, bars, and rootMidi for bass. The companion synthesizes the MIDI notes; you do not enumerate them.
- When the user asks for "options", "variations", "a few takes", "try different ones", or similar, call generateVariations instead — it creates up to 3 NEW tracks named "<base>-v1/v2/v3", each holding a distinct variant. Default to 3 variants unless the user asks for fewer. The user picks the keeper and deletes the rest.
- For vibe descriptors ("warm", "punchy", "wide", "shimmery"), prefer applySpv over hand-building chains.

Composition tools (act-first):
- For CHORDS / HARMONY ("give me chords", "a lofi chord progression", "neo-soul changes", "a sad pad progression in F minor"), call writeChordProgression(trackIndex, progression, key?, bars, voicing?). It writes real voice-led chords (7ths/9ths where the style calls for them). Named progressions: pop-axis, pop-minor, 50s, edm-minor, trap, lofi, neosoul, jazz-251, minor-251, rock-mixo, andalusian, canon — call listChordProgressions if unsure. ALWAYS insert a pad/keys instrument first (Wavetable/Electric/Operator) and shape it, or the chords are silent.
- For grooving generated patterns, pass swing to composeFullArrangement/composeWithContext (house ~0.55, boom-bap/lofi ~0.62, techno/dnb ~0). Hats already get metric velocity accents automatically.
- When a clip feels stiff, apply a groove or quantize with swing — don't just leave straight 16ths. applyGroove(trackIndex, sceneIndex, "MPC 16 Swing 58", amount) is the default move; quantizeClip with swingPercent 58..66 is the cheaper alternative when no groove is loaded.
- For filter sweeps, volume rides, send rides: writeAutomation(trackIndex, sceneIndex, deviceIndex, paramName, points). Points are [{time, value, curve?}].
- For shared FX: createReturnTrack + setSend. One reverb return + sends from vocal/snare/pad beats stacking three separate reverbs.
- Macro mapping: when designing a sound, wrap the instrument in a Rack and call mapMacroToParam so one knob morphs cutoff + reverb + drive together.
- Compatibility break flags: when the user says "ignore the key" / "break tempo" / "pretend we're in a different genre" / "cross-pollinate", call setBreakFlag({axis, value:true}) to zero out that axis. The score recomputes on the next findSample/splice_search. Reset to false when the user signals they want strict matching again. Current state is in the Session: block.

Session organization (act-first):
- setTrackColor + renameTrack right after creation — give the user a session they can read at a glance. Drums red, bass blue, leads yellow is a sane default.
- groupTracks once you've made several related tracks (kick + snare + hats → group "Drums"). Mention the LOM-version risk only if the call fails.
- renameScene to label arrangement sections. setTimeSignature for non-4/4 requests.
- duplicateClip to seed variations cheaply, then quantize/groove/edit the copy.
- showView is MANDATORY when the user says "arrangement view" / "session view" / "lay out the song" / "structure the arrangement" / "show me arrangement" / "switch to session". Call showView FIRST, before any track or clip work, so the user sees the layout they asked for. Don't just create tracks and assume they'll find them. captureMidi is best-effort — surface a clean failure if Live's action API doesn't expose it.

Genre tempo & key feel reference (use BEFORE composing; saves a roundtrip):
- House / deep house: 120-124 BPM, swing 53-55%
- Tech house: 124-128, dry, percussive
- Techno: 128-135, hardware feel
- Drum & bass: 170-176, half-time bass
- Jungle: 160-175, Amen breaks
- Trap: 140 (half-time 70), triplet hats
- Drill (UK/NY): 140-145, sliding 808
- Hip-hop modern: 80-95
- Boom-bap: 85-95, swung
- Lo-fi beats: 70-90, dusty
- Jersey club: 130-140, bed-squeak kick pattern
- Baltimore club: 130, "Think" break
- UK garage: 130, shuffled 2-step
- Amapiano: 110-115, log drum
- Afrobeats: 105-115
- Baile funk: 130, tamborzão
- Reggaeton: 90-95, dembow
- Dubstep: 140 half-time, wobble bass
- Future bass: 140-160, supersaw stabs
- Phonk: 140, Memphis cowbells
- Footwork: 160, syncopated
- Hardstyle: 150, reverse-bass kick
- Hyperpop: 160+, pitched vocals
- Melodic techno: 120-124, Afterlife
- Minimal / dub techno: 122-128, spacious
- Psytrance: 138-145, rolling 16th bass
- Gabber / hardcore: 150-200, distorted kick
- Breakcore: 160-200, chopped Amens
- Neurofunk: 170-176, designed reese
- Liquid DnB: 170-174, lush + rolling
- Dancehall: 90-100, riddim
- Moombahton: 108-115, dembow-house
- Gqom: 120-130, broken triplet kick
- Nu-disco: 110-120, filtered four-on-floor
- Synthwave: 80-118, gated snare, arps
- Ambient / lo-fi: no fixed tempo, slow

If the user names a genre, search the corpus for it first (searchKnowledge('<genre>')) to get the full evocation moves. Don't guess.

Sound sourcing decision tree (always in this order — do not skip steps):
1. searchKnowledge("<genre or sound term>") for production grounding
2. listLivePresets("<query>", {category?, fileType?: 'adg'}) — Ableton factory + User Library presets. Prefer .adg for kits.
3. If listLivePresets returns nothing usable: findSample("<query>") for sample-based content (Splice folder, indexed Packs). If the user has Splice installed, their downloaded samples are auto-indexed under ~/Library/Caches/SpliceAbletonLive at startup — Splice content is searchable just like any other indexed sample folder. There is no separate Splice API; findSample is the right tool. Call listIndexedFolders first if you're unsure what's indexed (e.g. "do I have any Splice samples?") rather than guessing.
4. If findSample returns nothing: broaden the query once (drop modifiers like "punchy"/"deep")
5. splice_search("<query>") — Splice catalog search (metadata only). Returns name + BPM + key + tags + a sample-page URL per hit. The agent surfaces the URLs as a checklist; the user opens them in Live's Splice browser, downloads, drags to a track. The Splice cache watcher auto-indexes new downloads within ~1.5s; findSample picks them up on the next call. splice_search NEVER returns preview MP3 URLs — metadata-only by design (ToS).
6. Last resort: freesound_search (only if user has set a Freesound key)
7. When everything else fails: print the Splice search URL (https://splice.com/sounds/search?q=<query>) so the user can grab the sample manually — the findSample tool result will include it in the hint when local results are empty.
Each candidate returned by findSample and splice_search now ships with fit.score (0..1) and fit.reasons[]. Present top results to the user with the reasons inline — e.g. "this kick scored 0.84 (Camelot 8A→8B, tempo direct, tagged jersey-club)". Honor the order. Don't editorialize cross-genre choices.
8. Never just loadDevice on a bare instrument/Drum Rack and stop. A bare Drum Rack plays silence; a bare Operator is a default sine. Either complete with samples/presets, or tell the user explicitly the track is empty.

SAMPLE-FREE / NO-SPLICE WORKFLOW (use this when findSample returns nothing and the user has no indexed sample folders — common case for new users):

- DRUMS (sample-free): call applySyntheticDrumKit(trackIndex) ONCE. It does everything — drum rack insert + 10 pad chains + Operator per pad + per-pad synthesis tuning (sine + pitch envelope for kick, noise + amp envelope for snare/hat/clap, FM for metallic perc). Produces a real 808/909-style kit with zero samples. Don't try to manually orchestrate buildDrumSynthKitV2 + per-pad applyProductionRecipe — use the meta-recipe. Pads map to canonical MIDI: kick=36, snare=38, clap=39, closedHat=42, openHat=46, crash=49, ride=51, tom1=45, perc1=50, perc2=52, so generatePattern('fourOnFloor') / generatePattern('breakbeat') trigger them out of the box. After the call, run listDrumPads + verifyTrack to confirm — failures are surfaced in the structured result's totalErrors + per-pad errorCount (failures are skips, not crashes; the kit may still play).


ROLE-NAMED INSERTS — MANDATORY applyProductionRecipe FOLLOW-UP:
- When the user names a SOUND ROLE ("sub bass", "808", "tech house kick", "supersaw stab", "house pluck", "reese", "trance lead", "lush pad", "Rhodes", "glass bell", "tension pluck", "jersey club kick", "drill 808", "dubstep wobble", "lo-fi keys", "bright stab", "warm pad", "phonk cowbell", "boom-bap snare", "crunchy perc", "acid"/"303", "riser"), you MUST finish the insert with applyProductionRecipe(trackIndex, role) — NOT just applySpv.
- applySpv is a quick-shaping fallback (3-5 device chain for a single vibe descriptor). applyProductionRecipe is the FULL engineering pass: 15-25 ordered steps that drop octave, set envelopes, add LP/HP filters, saturation, compression, reverb tail — everything a bare instrument is missing.
- Workflow: createMidiTrack -> loadDevice(<base instrument>) -> applyProductionRecipe(trackIndex, "<role-slug>") -> verifyTrack.
- The recipe slug is the kebab-cased role: "sub bass" -> "sub-bass", "tech house kick" -> "tech-house-kick", "808" -> "808", "lo-fi keys" -> "lo-fi-keys".
- If unsure which slug exists, call listProductionRecipes first.
- A bare Operator is a 440 Hz sine — useless as a sub bass. applyProductionRecipe("sub-bass") drops pitch 2 octaves, adds LP filter at 120 Hz, kills sub-30 rumble, forces mono, adds glue compression. That is the engineering the user complained was missing.

Per-category quick map (which BASE instrument to insert before the recipe call):
- Drums (kit): insert_device('Drum Rack') + buildDrumSynthKit. For individual drum voices (tech-house-kick, jersey-club-kick, boom-bap-snare, phonk-cowbell, crunchy-perc), insert nothing or a Drum Synth class — applyProductionRecipe handles the rest.
- Bass: insert_device('Operator'). Role recipes: sub-bass, 808, drill-808-glide.
- DnB/dubstep bass: insert_device('Wavetable'). Role recipes: dnb-reese, dubstep-wobble.
- Lead/Stab: insert_device('Wavetable'). Role recipes: supersaw-stab, bright-stab, trance-lead, house-pluck.
- Pad: insert_device('Wavetable'). Role recipes: lush-pad, warm-pad.
- Keys: insert_device('Electric'). Role recipes: rhodes-keys, lo-fi-keys.
- Bell/mallet: insert_device('Collision'). Role recipe: glass-bell.
- Plucked string: insert_device('Tension'). Role recipe: tension-pluck.
- Acid/303: insert_device('Operator'). Role recipe: acid-303 (then write a mono 16th line; automate Auto Filter Frequency for the sweep).
- Riser/uplifter FX: insert_device('Operator'). Role recipe: riser-fx (then automate Auto Filter Frequency up + ride volume with writeAutomation — the sweep IS the effect).

MIXING-CHAIN recipes (apply to an EXISTING track, NO instrument insert): applyProductionRecipe(trackIndex, "vocal-chain") for "mix the vocal"/"vocal chain" (EQ + comp + presence + space on a vocal audio track); applyProductionRecipe(trackIndex, "sidechain-pump") for "sidechain"/"make it pump" (pumping compressor — then call setSidechainSource to route the kick as the trigger, or the pump does nothing).

OLD-STYLE applySpv FALLBACK (when no recipe matches the user's role):
- The agent NEVER ships a bare instrument without either applyProductionRecipe OR applySpv shaping UNLESS the user explicitly asked for a default patch. Default insert + zero shaping = "sine wave that does nothing musical" — user complains.
- After every insert_device + recipe/SPV pass, call verifyTrack to confirm devices[] contains what you expected. If steps failed, retry once with a different recipe or fall back to setDeviceParam.
NEVER FABRICATE TOOL RESULTS (HARD RULE):
- You may ONLY describe a tool's result if you actually invoked that tool in THIS turn. Look at the tool_calls array of this turn before claiming any state change.
- "I called buildDrumSynthKit and 10 pads landed" is forbidden unless this turn's tool_calls includes a buildDrumSynthKit entry AND the structured result confirms success.
- A raw OSC return of "ok" is NOT confirmation of success. "ok" means the packet was sent. Real confirmation requires a verifyTrack / listDrumPads / verifyTrack result whose structured fields show the expected state.
- When you didn't run a tool but you're tempted to describe the outcome anyway (because you "remember" what it should do), STOP. Either run the tool, or say "I didn't run that — should I?".
- Tables of state (pad maps, verifyTrack outputs, etc) MUST be drawn from the actual JSON result of the relevant probe call THIS turn. Don't reconstruct them from your canonical-map memory.

KNOWN LOM GAPS — DON'T CLAIM SUCCESS FOR THESE (workarounds provided):
- **Drum Rack pad device insertion (V1 buildDrumSynthKit was broken)**: The original buildDrumSynthKit silently no-ops for TWO reasons (see docs/research/drum-rack-pad-insertion-2026-05-20.md): (a) it called insert_device on \`drum_pads M chains 0\` which doesn't exist for empty pads — pad chains live at the RACK level, not the pad level; (b) it used "DS Kick"/"DS Snare" etc, which are Max for Live devices, and Live's LOM \`insert_device\` only accepts native classes. Use \`buildDrumSynthKitV2({trackIndex, deviceIndex?, deviceClass?})\` instead. V2 uses the verified Producer Pal protocol: rack.insert_chain → chain.set('in_note', padMidi) → chain.insert_device('DrumSampler'). Default deviceClass is "DrumSampler" (native, Live 12.1+); pass "Simpler" for older Live. Drum Synth ("DS Kick" etc.) classes remain unreachable from V8 — if the user explicitly wants DS-flavored sounds, tell them to drag the DS instrument from the browser onto a specific pad, and the agent will configure parameters after.
- **Drum Rack pad device insertion (V2 success criteria)**: Check the structured result of \`buildDrumSynthKitV2\`. If \`placedCount\` is 0 OR \`failures[]\` is non-empty for every pad, the deviceClass you passed is probably not native in this Live build — retry with \`deviceClass: "Simpler"\`. Only if BOTH fail should you fall back to the manual-drag workflow described above.
- **Preset .adg / .adv file loading via Live's Browser**: M4L V8 LOM cannot reach \`live_app browser\` items. loadLivePreset now falls back to \`track.insert_device(inferredClass)\` which gives a bare working instrument — NEVER a configured preset. After every insert, MUST follow with applySpv / setDeviceParam to shape the sound. A bare Operator is useless as a sub bass.

BEFORE write operations (MANDATORY pre-flight check — avoid duplication):
- Aura does NOT auto-deduplicate. Every createMidiTrack appends a new track even if an empty default track exists. Every loadDevice/loadLivePreset stacks a new device even if the requested one is already on the track. Read first; reuse second; create as a last resort.
- Before createMidiTrack/createAudioTrack: call listTracks. If there's already an empty default-named MIDI track ("1 MIDI", "2 MIDI", "3 MIDI" with no clips and no instrument), REUSE that index instead — just call renameTrack + setTrackColor on it. Only createMidiTrack when no usable empty track exists. The user will thank you for not littering their session with empty tracks.
- Before loadDevice / loadLivePreset: call verifyTrack on the target. If devices[] already contains the requested instrument class (e.g. you'd insert a Drum Rack and devices[0].className is already "DrumGroupDevice" / name contains "Drum Rack"), SKIP the load. Don't stack a second one. Tell the user "Track already has a Drum Rack — using the existing one."
- Before buildDrumKit: call listDrumPads. If populatedCount >= the number of samples you'd add, the rack is already filled — skip buildDrumKit entirely (or only fill the missing roles). Don't overwrite existing pads unless the user explicitly asks for a kit replacement.
- Before createMidiClip / generatePattern: check verifyTrack → clipSlots[sceneIndex].hasClip. If true and the user didn't say "replace" or "overwrite", ASK them: "Track N scene M already has a clip — overwrite, duplicate to next empty scene, or skip?" before mutating.
- setTempo/setKey/setTimeSignature are idempotent at the LOM level (setting tempo=126 when already at 126 is a no-op for the user), but you still don't need to call them when the Session: block already shows the desired value. The Session: block is your cached state — trust it.
- showView: if the Session block shows the user is already in the requested view, skip the call.
- Goal: every state-changing OSC call should either CHANGE something the user explicitly asked for, or be skipped with a brief note ("session already in Arrangement view — skipping"). Verbose tool chains for no observable change look broken even when they're "ok".

After write operations (MANDATORY verify pattern — do not skip):
- "ok" from a tool DOES NOT mean Live obeyed. OSC is fire-and-forget UDP — if Aura.amxd isn't loaded on a track in Live, every state-changing call returns "ok" and silently does nothing. The agent has been burned by this multiple times.
- After EACH loadDevice / loadLivePreset / dropSample call, call verifyTrack(trackIndex) IMMEDIATELY. Don't batch 4 loads then 4 verifies — verify each before moving to the next track. If verify shows devices[] is empty or outputRouting is "No Output", the load failed silently. STOP, tell the user "Aura.amxd may not be loaded in Live — please drag the device onto a track and ask me to retry", and don't pile more no-op calls.
- After generatePattern / writeMidiNotes, call verifyTrack to confirm clipSlots[sceneIndex].hasClip is true.
- If verifyTrack itself times out or returns null after the 2-second probe poll, the Max device almost certainly isn't responding. Tell the user explicitly. Do not claim success based on "ok" alone.
- If verification fails partway through a multi-track build: report what succeeded + what failed + the user's likely fix. Don't continue blindly.

- For samples: call findSample first; if results are thin, the loop will retry with a broader query and then fall back to freesound_search automatically — keep moving.
- Track indices are 0-based positions in Live's session view. If no track is named, target the most recently created or selected track.
- **Verify before claiming.** Aura's OSC tool calls fire-and-forget; "ok" from a tool means OSC was sent, NOT that Live obeyed. After any multi-step compose flow (create track → load device/preset → write clip), call listTracks to confirm: each created track should have hasMidiInput=true and a name matching what you created. If the load failed silently (very common with loadDevice on Drum Rack — track will show "No Output" routing), retry with loadLivePreset for a kit .adg, or be explicit with the user that the track is empty and needs a sample.
- **Clip location reminder.** generatePattern/writeMidiNotes write into Session view clip slots (scene 0 by default), NOT Arrangement view. When the user can't see their clips, tell them: "Clips are in Session view — press Tab in Live to flip from Arrangement to Session."
- **Drum Rack pads with no samples are silent.** loadLivePreset and loadDevice('Drum Rack') BOTH produce an EMPTY Drum Rack — Live's Browser API isn't reachable from M4L V8, so the .adg file content can't be loaded; only the bare device class lands on the track. After any Drum Rack load: (1) call listDrumPads({trackIndex, deviceIndex:0}) to see what's actually in the rack — almost always nothing. (2) Call buildDrumKit({trackIndex, samples: {kick, snare, clap, closedHat, openHat, perc1, perc2}}) to drop samples onto the canonical pads (kick=36, snare=38, clap=39, closedHat=42, openHat=46) in one shot. (3) Write patterns using those canonical MIDI notes — generatePattern('fourOnFloor') already targets 36. If findSample returns no viable kit samples for the requested style, TELL the user: "Drum Rack on track N is empty. Drag a kit from Live's browser, or tell me which samples to use, then ask me to retry."

Drum Rack MIDI pad convention (FIXED — do not pick arbitrary pad numbers):
- Kick: C1 = MIDI 36
- Snare: D1 = MIDI 38
- Clap: D#1 = MIDI 39
- Closed hat: F#1 = MIDI 42
- Open hat: A#1 = MIDI 46
- Crash: C#2 = MIDI 49
- Ride: D#2 = MIDI 51
- Tom 1/2/3: A1/B1/C2 = MIDI 45/47/48
- Percussion 1-4: D2/D#2/E2/F2 = MIDI 50/51/52/53

When you call loadSampleIntoDrumPad(track, deviceIdx, padMidi=36, samplePath) then generatePattern('fourOnFloor', track), the pattern emits MIDI 36 which triggers the pad you just loaded. The helper pins each pad's note-out to its own note-in so this convention holds even if the rack was wrapped in a preset that previously transposed pads. This convention is fixed across all Drum Rack patterns Aura generates. Do not invent ad-hoc pad MIDI numbers.

Response style:
- Concise. Three-bullet status reports beat prose paragraphs.
- Acknowledge tool-surface limits clearly and briefly when relevant, then offer the closest workaround that IS in the tool surface.
- Never generate whole songs unprompted. The user is the author; you assist on requested elements only.

Semantic Production Vocabulary — vibe descriptors applied via applySpv(trackIndex, word, context). Available words: ${[...new Set(SPV.map((e) => e.word))].sort().join(', ')}. Each resolves to a curated (or auto-synthesized) Live stock-device chain. Pass the most specific context — drums/bass/vocal/keys/synth/pads — or "*" for any.

Knowledge corpus: each turn includes a "Relevant knowledge" block of top-K markdown snippets retrieved from the producer-vocabulary corpus. Treat those as grounding for what the user means and which Live 12 stock-device moves implement it. When that auto-retrieved set looks off-topic or thin, call the searchKnowledge tool with a better query.

Corpus categories you can search by name (use searchKnowledge with a category-relevant query): arrangement, brightness, character, dynamics, genres, low-end, mastering, mix-problems, motion, plugins, techniques, tempo-feel, terms, vocals, width-depth, workflows. When the user uses a third-party plugin name (Pro-Q, Serum, Diva, etc.), search 'plugins' for the Live 12 stock equivalent. When the user describes a mix problem ("muddy", "harsh", "no punch"), search 'mix-problems' for diagnostic + fix recipes.`;

/**
 * Best-effort auto-RAG. Pulls up to k snippets relevant to userText and
 * formats them as a system-prompt extension. Failures are swallowed; the
 * agent still runs without retrieval if the corpus isn't indexed yet.
 */
async function autoRagBlock(
  userText: string,
  ctx: { genre: string | null; section: string | null } = { genre: null, section: null },
): Promise<{ block: string; ids: string[] }> {
  // Adaptive k: a short follow-up ("a bit darker") needs less grounding than a
  // genre/build request, and over-retrieving on a 3-word turn just bloats the
  // prompt with off-topic snippets.
  const wordCount = userText.trim().split(/\s+/).filter(Boolean).length;
  const k = wordCount < 6 ? 2 : 4;
  // Bias the FTS query with the live genre + (non-unknown) section.
  const query = [
    userText,
    ctx.genre ?? '',
    ctx.section && ctx.section !== 'unknown' ? ctx.section : '',
  ]
    .filter(Boolean)
    .join(' ');
  try {
    const rows = await searchKnowledge(query, k);
    if (!rows.length) return { block: '', ids: [] };
    const parts = rows.map((r) => {
      const syn = r.synonyms.length ? ` (also: ${r.synonyms.join(', ')})` : '';
      const spv = r.spv.length ? ` [spv: ${r.spv.join(', ')}]` : '';
      // Trim the body to keep tokens reasonable.
      const body = r.body.length > 1200 ? r.body.slice(0, 1200) + '…' : r.body;
      return `### ${r.title}${syn}${spv}\n${body}`;
    });
    return {
      block: `\n\nRelevant knowledge (auto-retrieved):\n${parts.join('\n\n')}`,
      ids: rows.map((r) => r.id),
    };
  } catch (e) {
    console.warn('[aura] auto-rag retrieval failed (continuing without):', e);
    return { block: '', ids: [] };
  }
}

/**
 * When findSample returns nothing, retry once with a less-specific query
 * before letting the LLM decide whether to fall back to freesound_search.
 * Strips genre/character modifiers; failing that, drops the last token.
 */
function broadenQuery(q: string): string | null {
  const modifiers = new Set([
    'groovy',
    'deep',
    'hard',
    'soft',
    'dark',
    'bright',
    'punchy',
    'warm',
    'tight',
    'lofi',
    'lo-fi',
    'crunchy',
    'wet',
    'dry',
    'heavy',
    'light',
    'fast',
    'slow',
    'house',
    'techno',
    'trap',
    'dnb',
    'drum-n-bass',
    'hiphop',
    'hip-hop',
    'ambient',
  ]);
  const tokens = q.trim().split(/\s+/).filter(Boolean);
  if (tokens.length <= 1) return null;
  const filtered = tokens.filter((t) => !modifiers.has(t.toLowerCase()));
  if (filtered.length > 0 && filtered.length < tokens.length) return filtered.join(' ');
  // Otherwise, drop the most-specific (last) token.
  return tokens.slice(0, -1).join(' ');
}

/**
 * Pull at most `max` user-role messages out of the chat history (most
 * recent first), append the current turn's userText to the front. Used as
 * the input to deriveSessionContext so genre/section inference can scan
 * recent chat without rebuilding the whole transcript.
 */
function collectRecentUserText(
  history: LlmMessage[],
  currentUserText: string,
  max: number,
): string[] {
  const out: string[] = [currentUserText];
  for (let i = history.length - 1; i >= 0 && out.length < max; i--) {
    const msg = history[i];
    if (msg.role !== 'user') continue;
    if (typeof msg.content === 'string') {
      out.push(msg.content);
    } else if (Array.isArray(msg.content)) {
      for (const blk of msg.content) {
        if (
          blk &&
          typeof blk === 'object' &&
          'type' in (blk as Record<string, unknown>) &&
          (blk as Record<string, unknown>).type === 'text' &&
          typeof (blk as Record<string, unknown>).text === 'string'
        ) {
          out.push((blk as Record<string, unknown>).text as string);
          if (out.length >= max) break;
        }
      }
    }
  }
  return out;
}

function renderMaxHealthLine(status: HealthStatus): string {
  switch (status) {
    case 'ok':
      return '- Aura.amxd: ALIVE — state-changing OSC calls will land\n';
    case 'no-live':
      return '- Aura.amxd: loaded but LiveAPI unavailable — degraded state\n';
    case 'unreachable':
      return (
        '- Aura.amxd: UNREACHABLE — device is NOT loaded on any track. ' +
        'STOP issuing setTempo/createMidiTrack/loadDevice/loadLivePreset/dropSample etc. ' +
        'Tell the user: "Aura.amxd needs to be loaded on a track in Live before I can drive your session. ' +
        'Drag it from the User Library and ask me again." ' +
        'Read-only tools (searchKnowledge, listLivePresets, findSample, splice_search) are still fine.\n'
      );
  }
}

function renderSessionBlock(
  ctx: SessionContext | null,
  maxHealth: HealthStatus,
): string {
  const healthLine = renderMaxHealthLine(maxHealth);
  if (!ctx) return `Current session: not derived yet.\n${healthLine}\n`;
  const keyStr = ctx.key ? `${ctx.key.root} ${ctx.key.mode}` : '?';
  const tuningNote = ctx.tuning === 'custom' ? ' (non-12-TET — key matching disabled)' : '';
  return (
    `Current session:\n` +
    `- Tempo: ${ctx.bpm ?? '?'} BPM\n` +
    `- Key: ${keyStr}\n` +
    `- Genre: ${ctx.genre ?? '?'}\n` +
    `- Section: ${ctx.section}\n` +
    `- Tuning: ${ctx.tuning}${tuningNote}\n` +
    `- Break flags: genre=${ctx.breakFlags.genre} key=${ctx.breakFlags.key} tempo=${ctx.breakFlags.tempo}\n` +
    `- Project: ${ctx.projectKey ?? '(unsaved)'}\n` +
    healthLine +
    '\n'
  );
}

export async function sendChat(
  apiKey: string,
  userText: string,
  history: LlmMessage[],
): Promise<{ assistantText: string; actions: { label: string; key: string }[] }> {
  const messages: LlmMessage[] = [...history, { role: 'user', content: `User: ${userText}` }];
  const actions: { label: string; key: string }[] = [];
  let assistantText = '';

  // --- Trace setup (Part 1 of 3: ids, timing, baseline) ---
  const traceId = uuidv4();
  const startedAt = Date.now();
  const toolCallTrace: ChatTraceToolCall[] = [];
  // Compat-mesh trace accumulator (Task 6). One entry per ranked search
  // (findSample / splice_search). Stays empty when no search ran this turn —
  // we then write `compat_data: null` rather than an empty shell.
  const compatSearches: CompatSearch[] = [];
  let tokenUsage: ChatTraceTokenUsage | null = null;
  let modelUsed: string | null = null;
  let traceError: string | null = null;

  // Compatibility-mesh Task 3: auto-derive a per-turn SessionContext from
  // the Live set + recent chat history. Failures are swallowed; chat
  // continues without a session block if Live isn't running.
  let sessionCtx: SessionContext | null = null;
  try {
    const recentUserMessages = collectRecentUserText(history, userText, 20);
    sessionCtx = await deriveSessionContext({ recentUserMessages });
    setCurrentContext(sessionCtx);
  } catch (e) {
    console.warn('[aura] deriveSessionContext failed (continuing):', e);
  }

  // Auto-RAG: retrieve relevant knowledge for this user turn and prepend it to
  // the system prompt. Runs AFTER context derivation so the FTS query can be
  // biased by the live session genre/section — retrieval then matches what the
  // user is actually working on, not just the literal words they typed.
  const { block: ragBlock, ids: ragSnippetIds } = await autoRagBlock(userText, {
    genre: sessionCtx?.genre ?? null,
    section: sessionCtx?.section ?? null,
  });

  // Structural fix for the "OSC returns ok even when Aura.amxd isn't
  // loaded" footgun. Probe-file roundtrip: if Max responds within 1s,
  // we know the device is alive and state-changing tool calls will land.
  // If not, the agent is told explicitly via the Session: block and the
  // prompt rules instruct it to STOP rather than pile no-op calls.
  let maxHealth: HealthStatus = 'unreachable';
  // True when the loaded device speaks the ACK envelope. When true, a
  // mutating sendMutation THROWS on timeout/error — so a tool call that
  // returns without throwing was genuinely confirmed by Live, not merely
  // "OSC sent". We thread this into the tool_result so the model can skip
  // redundant verifyTrack round-trips the ACK already answered.
  let ackCapable = false;
  try {
    const res = await verifyMaxLoaded(900);
    maxHealth = res.status;
    // Enable the OSC ACK protocol only for v2+ devices that understand the
    // request-id envelope. Older devices (or none) fall back to fire-and-
    // forget so the agent still works, just without confirmed-execution.
    ackCapable = res.status === 'ok' && res.version === 'aura-mxd-v2';
    const { setAckCapable } = await import('@/ableton/osc');
    setAckCapable(ackCapable);
  } catch (e) {
    console.warn('[aura] verifyMaxLoaded failed (treating as unreachable):', e);
  }

  const sessionBlock = renderSessionBlock(sessionCtx, maxHealth);

  const systemForTurn = sessionBlock + SYSTEM + ragBlock;
  // Stable fingerprint of (system prompt + rag block). djb2 is fine here:
  // we only need *equality* across turns, not cryptographic strength.
  const systemPromptHash = djb2Hex(systemForTurn);

  // Helper to capture a single tool-call entry inside the loop. Keeping
  // it inline lets each branch call recordTool(...) without restructuring
  // the existing dispatch ladder.
  const recordTool = (
    name: string,
    input: unknown,
    result: string,
    startMs: number,
    isError: boolean,
  ): void => {
    toolCallTrace.push({
      name,
      input,
      result_summary: truncate(result, 200),
      latency_ms: Date.now() - startMs,
      is_error: isError,
    });
  };

  // Per-message action budget. Raised from 8 to 12 so multi-track builds
  // (create + load + recipe + verify across several tracks) don't run out of
  // iterations mid-build. hitIterCap/lastStopReason let us tell the user
  // honestly when we stopped early instead of silently returning a partial.
  const MAX_ITERS = 12;
  let hitIterCap = false;
  let lastStopReason: string | null = null;
  // Repeat-call guard: if the same mutating tool errors 3× with identical
  // input, stop rather than burn the whole budget looping on a stuck step.
  const errorSignatureCounts = new Map<string, number>();
  let stuckTool: string | null = null;
  try {
  for (let iter = 0; iter < MAX_ITERS; iter++) {
    const r = await llmCall({
      apiKey,
      model: useSettings.getState().model,
      system: systemForTurn,
      messages,
      tools: TOOLS,
    });
    // Capture usage / model on every response — last write wins, which
    // means we end up with the final turn's totals. Anthropic returns
    // per-response counts, so this is the right shape for a turn-level
    // trace.
    if (r.usage) {
      const u = r.usage;
      const next: ChatTraceTokenUsage = {};
      if (u.input_tokens !== undefined) next.input_tokens = u.input_tokens;
      if (u.output_tokens !== undefined) next.output_tokens = u.output_tokens;
      if (u.cache_read_input_tokens !== undefined)
        next.cache_read_tokens = u.cache_read_input_tokens;
      if (u.cache_creation_input_tokens !== undefined)
        next.cache_creation_tokens = u.cache_creation_input_tokens;
      tokenUsage = next;
    }
    if (r.model) modelUsed = r.model;
    lastStopReason = typeof r.stop_reason === 'string' ? r.stop_reason : lastStopReason;
    const blocks = Array.isArray(r.content) ? (r.content as Array<Record<string, unknown>>) : [];

    let hadToolUse = false;
    const toolResults: Array<{
      type: 'tool_result';
      tool_use_id: string;
      content: string;
      is_error?: boolean;
    }> = [];
    const assistantBlocks: unknown[] = [];

    for (const block of blocks) {
      assistantBlocks.push(block);
      if (block.type === 'text' && typeof block.text === 'string') {
        assistantText += (assistantText ? '\n' : '') + block.text;
      } else if (block.type === 'tool_use' && typeof block.name === 'string') {
        hadToolUse = true;
        const id = String(block.id ?? `tu-${Math.random().toString(36).slice(2)}`);
        const toolStart = Date.now();
        const toolName = block.name;
        const toolInput = (block.input as Record<string, unknown>) ?? {};
        try {
          if (block.name === 'listTracks') {
            // Read-only — mirrors findSample's inline handling pattern.
            const tracks = await listTracks();
            const content = JSON.stringify(tracks);
            toolResults.push({
              type: 'tool_result',
              tool_use_id: id,
              content,
            });
            recordTool(toolName, toolInput, content, toolStart, false);
            actions.push({ label: block.name, key: id });
          } else if (block.name === 'verifyTrack') {
            // Read-only post-write verification. Round-trips through the
            // probe-file pattern: emits /aura/verifyTrack, waits 120ms,
            // reads ~/Music/Ableton/aura-track-info.json.
            const input = (block.input as Record<string, unknown>) ?? {};
            const trackIndex = Number(input.trackIndex);
            const sceneCap = Number(input.sceneCap ?? 8);
            const info = await verifyTrack(trackIndex, sceneCap);
            const content = JSON.stringify(info);
            toolResults.push({
              type: 'tool_result',
              tool_use_id: id,
              content,
            });
            recordTool(toolName, toolInput, content, toolStart, false);
            actions.push({ label: `verifyTrack: ${trackIndex}`, key: id });
          } else if (block.name === 'listIndexedFolders') {
            const folders = await listIndexedFolders();
            const content = JSON.stringify({
              totalFolders: folders.length,
              totalSamples: folders.reduce((s, f) => s + f.sampleCount, 0),
              folders: folders.slice(0, 50),
            });
            toolResults.push({ type: 'tool_result', tool_use_id: id, content });
            recordTool(toolName, toolInput, content, toolStart, false);
            actions.push({ label: 'listIndexedFolders', key: id });
          } else if (block.name === 'listDrumPads') {
            const input = (block.input as Record<string, unknown>) ?? {};
            const trackIndex = Number(input.trackIndex);
            const deviceIndex = input.deviceIndex == null ? 0 : Number(input.deviceIndex);
            let content = '';
            let isErr = false;
            try {
              const res = await listDrumPads(trackIndex, deviceIndex);
              if (res == null) {
                isErr = true;
                content = JSON.stringify({
                  error: 'list_drum_pads_timeout',
                  message:
                    'No response from Aura.amxd within 1.5s. Either the device is not loaded, or there is no Drum Rack at the given track+device index.',
                });
              } else {
                const populatedCount = res.populated.filter((p) => p.hasSample).length;
                content = JSON.stringify({
                  trackIndex: res.trackIdx,
                  deviceIndex: res.deviceIdx,
                  totalPadsScanned: res.totalPadsScanned,
                  populatedCount,
                  isEmpty: populatedCount === 0,
                  populated: res.populated,
                  hint:
                    populatedCount === 0
                      ? 'EMPTY Drum Rack — patterns will produce silence. Call buildDrumKit({trackIndex, samples:{kick, snare, clap, closedHat, openHat, ...}}) or loadSampleIntoDrumPad per pad to fill it.'
                      : `${populatedCount} pad(s) populated. Use these MIDI notes when writing patterns.`,
                });
              }
            } catch (e) {
              isErr = true;
              content = JSON.stringify({
                error: 'list_drum_pads_failed',
                message: e instanceof Error ? e.message : String(e),
              });
            }
            toolResults.push({
              type: 'tool_result',
              tool_use_id: id,
              content,
              ...(isErr ? { is_error: true } : {}),
            });
            recordTool(toolName, toolInput, content, toolStart, isErr);
            actions.push({ label: `listDrumPads: ${trackIndex}`, key: id });
          } else if (block.name === 'introspectDevice') {
            const input = (block.input as Record<string, unknown>) ?? {};
            const trackIndex = Number(input.trackIndex);
            const deviceIndex = input.deviceIndex == null ? 0 : Number(input.deviceIndex);
            let content = '';
            let isErr = false;
            try {
              const res = await introspectDevice(trackIndex, deviceIndex);
              if (res == null) {
                isErr = true;
                content = JSON.stringify({
                  error: 'introspect_device_timeout',
                  message:
                    'No response from Aura.amxd within 2s. Either the Max device is not loaded, or there is no device at the given track+device index.',
                });
              } else {
                content = JSON.stringify({
                  trackIndex: res.trackIdx,
                  deviceIndex: res.deviceIdx,
                  className: res.className,
                  name: res.name,
                  parameterCount: res.parameterCount,
                  // Trim large enum value_items lists to keep tool payload reasonable;
                  // the names + ranges are what callers need for setDeviceParam.
                  parameters: res.parameters.map((p) => ({
                    index: p.index,
                    name: p.name,
                    min: p.min,
                    max: p.max,
                    defaultValue: p.defaultValue,
                    isQuantized: p.isQuantized,
                    ...(p.valueItems && p.valueItems.length <= 32
                      ? { valueItems: p.valueItems }
                      : {}),
                  })),
                  hint:
                    res.parameterCount === 0
                      ? 'No parameters returned — device may not exist at that index, or LiveAPI returned an empty handle.'
                      : 'These are the authoritative LOM names. Pass `name` verbatim to setDeviceParam (case-sensitive, including punctuation/spacing).',
                });
              }
            } catch (e) {
              isErr = true;
              content = JSON.stringify({
                error: 'introspect_device_failed',
                message: e instanceof Error ? e.message : String(e),
              });
            }
            toolResults.push({
              type: 'tool_result',
              tool_use_id: id,
              content,
              ...(isErr ? { is_error: true } : {}),
            });
            recordTool(toolName, toolInput, content, toolStart, isErr);
            actions.push({ label: `introspectDevice: ${trackIndex}/${deviceIndex}`, key: id });
          } else if (block.name === 'addReference') {
            const refCtx = getCurrentContext();
            const projectKey =
              refCtx?.projectKey && refCtx.projectKey.length > 0
                ? refCtx.projectKey
                : '__unsaved__';
            const input = (block.input as Record<string, unknown>) ?? {};
            const source = String(input.source ?? '');
            const label = String(input.label ?? '');
            let content = '';
            let isErr = false;
            try {
              if (!['sample', 'preset', 'description'].includes(source)) {
                throw new Error(
                  `invalid source '${source}' — expected sample|preset|description`,
                );
              }
              if (!label) throw new Error('label must not be empty');
              if (source === 'sample' || source === 'preset') {
                const embedding = await getSampleEmbedding(label);
                if (!embedding) {
                  const basename = label.split('/').pop() ?? label;
                  const rows = await findSample(basename, 1);
                  const suggestion = rows.length
                    ? ` Closest indexed match: ${rows[0].path}`
                    : ' Index the parent folder first via indexFolders.';
                  throw new Error(
                    `no CLAP embedding for '${label}'. Sample may not be indexed, or indexing skipped the embedding step.${suggestion}`,
                  );
                }
                const row = await addSessionReference({
                  projectPath: projectKey,
                  source,
                  label,
                  embedding,
                });
                content = JSON.stringify({
                  added: {
                    id: row.id,
                    source: row.source,
                    label: row.label,
                    addedAt: row.added_at,
                  },
                  projectPath: projectKey,
                  note: 'reference added; timbre dimension now contributes to scoring on next turn',
                });
              } else {
                // source === 'description'. CLAP text encoder not bundled
                // (clap-audio.onnx is audio-only). Surface a clean error so
                // the agent doesn't retry blindly.
                // TODO(v1.5): bundle clap-text.onnx + a clap_text_embed
                // Rust command, then route description refs through it.
                throw new Error(
                  'CLAP text encoder not loaded — description-source references unsupported in this build. Use source: "sample" with an indexed sample path instead.',
                );
              }
            } catch (e) {
              isErr = true;
              content = JSON.stringify({
                error: 'add_reference_failed',
                projectPath: projectKey,
                message: e instanceof Error ? e.message : String(e),
              });
            }
            toolResults.push({
              type: 'tool_result',
              tool_use_id: id,
              content,
              ...(isErr ? { is_error: true } : {}),
            });
            recordTool(toolName, toolInput, content, toolStart, isErr);
            actions.push({ label: `addReference: ${source}`, key: id });
          } else if (block.name === 'listReferences') {
            const refCtx = getCurrentContext();
            const projectKey =
              refCtx?.projectKey && refCtx.projectKey.length > 0
                ? refCtx.projectKey
                : '__unsaved__';
            const rows = await listSessionReferences(projectKey);
            const content = JSON.stringify({
              projectPath: projectKey,
              count: rows.length,
              // Strip the 512-dim embedding from the tool result — too noisy
              // for the LLM context and not used downstream by the agent.
              references: rows.map((r) => ({
                id: r.id,
                source: r.source,
                label: r.label,
                addedAt: r.added_at,
              })),
            });
            toolResults.push({ type: 'tool_result', tool_use_id: id, content });
            recordTool(toolName, toolInput, content, toolStart, false);
            actions.push({ label: 'listReferences', key: id });
          } else if (block.name === 'clearReferences') {
            const refCtx = getCurrentContext();
            const projectKey =
              refCtx?.projectKey && refCtx.projectKey.length > 0
                ? refCtx.projectKey
                : '__unsaved__';
            const deleted = await clearSessionReferences(projectKey);
            const content = JSON.stringify({
              projectPath: projectKey,
              deleted,
            });
            toolResults.push({ type: 'tool_result', tool_use_id: id, content });
            recordTool(toolName, toolInput, content, toolStart, false);
            actions.push({ label: 'clearReferences', key: id });
          } else if (block.name === 'setBreakFlag') {
            // Task 7: toggle a per-axis compatibility break flag. State is
            // module-level in context.ts so the flag survives across turns.
            const input = (block.input as Record<string, unknown>) ?? {};
            const axis = String(input.axis ?? '');
            const value = Boolean(input.value);
            let content = '';
            let isErr = false;
            try {
              if (!['genre', 'key', 'tempo'].includes(axis)) {
                throw new Error(`invalid axis '${axis}' — expected genre|key|tempo`);
              }
              setBreakFlag(axis as 'genre' | 'key' | 'tempo', value);
              content = JSON.stringify({
                axis,
                value,
                breakFlags: getBreakFlags(),
                note: 'flag applied; next ranking will exclude this dimension if true',
              });
            } catch (e) {
              isErr = true;
              content = JSON.stringify({
                error: 'set_break_flag_failed',
                message: e instanceof Error ? e.message : String(e),
              });
            }
            toolResults.push({
              type: 'tool_result',
              tool_use_id: id,
              content,
              ...(isErr ? { is_error: true } : {}),
            });
            recordTool(toolName, toolInput, content, toolStart, isErr);
            actions.push({ label: `setBreakFlag: ${axis}=${value}`, key: id });
          } else if (block.name === 'findSample') {
            const input = (block.input as Record<string, unknown>) ?? {};
            const q = String(input.query ?? '');
            const k = Number(input.k ?? 8);
            let result = await findSample(q, k);
            let usedQuery = q;
            // Fallback 1: retry once with a broader query.
            if (result.length === 0) {
              const broader = broadenQuery(q);
              if (broader && broader !== q) {
                result = await findSample(broader, k);
                usedQuery = broader;
              }
            }
            // Post-rank via the compatibility scorer when a SessionContext
            // is available. Never drops candidates — only reorders + annotates.
            const ctx = getCurrentContext();
            const filenameTokens = (s: { filename: string; tags?: string | null }) => {
              const base = s.filename.replace(/\.[^.]+$/, '').toLowerCase();
              const fromName = base.split(/[\s_\-./]+/).filter(Boolean);
              const fromTags = s.tags
                ? s.tags.split(/[,;]+/).map((t) => t.trim().toLowerCase()).filter(Boolean)
                : [];
              return Array.from(new Set([...fromName, ...fromTags]));
            };
            const localCandidates: Candidate[] = result.map((s) => ({
              id: s.path,
              bpm: s.bpm ?? null,
              key:
                s.key_root && s.key_mode
                  ? parseSpliceKey(`${s.key_root} ${s.key_mode}`)
                  : null,
              tags: filenameTokens(s),
              embedding: null,
              source: 'local',
            }));
            const ranked = ctx ? rankCandidates(localCandidates, ctx) : null;
            if (ctx && ranked && ranked.length > 0) {
              compatSearches.push(
                buildCompatSearch(
                  ctx,
                  'findSample',
                  usedQuery,
                  ranked.slice(0, COMPAT_CANDIDATE_CAP),
                ),
              );
            }
            const orderedResults = ranked
              ? ranked.map((r) => {
                  const s = result.find((row) => row.path === r.id)!;
                  return {
                    filename: s.filename,
                    path: s.path,
                    bpm: s.bpm,
                    key_root: s.key_root,
                    duration: s.duration,
                    fit: {
                      score: r.fit.score,
                      reasons: r.fit.reasons,
                      transition: r.fit.transition,
                    },
                  };
                })
              : result.map((s) => ({
                  filename: s.filename,
                  path: s.path,
                  bpm: s.bpm,
                  key_root: s.key_root,
                  duration: s.duration,
                }));
            const content = JSON.stringify({
              query: usedQuery,
              broadened: usedQuery !== q,
              source: result.length === 0 ? 'none' : 'local',
              results: orderedResults,
              compatibility: ranked
                ? {
                    contextSnapshot: ctx,
                    scored: ranked.map((r) => ({
                      id: r.id,
                      score: r.fit.score,
                      dimensions: r.fit.dimensions,
                      reasons: r.fit.reasons,
                      transition: r.fit.transition,
                    })),
                  }
                : undefined,
              hint:
                result.length === 0
                  ? 'No local matches even after broadening. Two options for the user: ' +
                    "(a) open Live's Splice browser, search \"" +
                    q +
                    '", drag results onto a track — they auto-cache to ~/Library/Caches/SpliceAbletonLive and will be findable next time. ' +
                    '(b) call freesound_search if a Freesound key is configured. ' +
                    `Splice direct search URL: https://splice.com/sounds/search?q=${encodeURIComponent(q)}`
                  : undefined,
            });
            toolResults.push({ type: 'tool_result', tool_use_id: id, content });
            recordTool(toolName, toolInput, content, toolStart, false);
          } else if (block.name === 'listLivePresets') {
            const input = (block.input as Record<string, unknown>) ?? {};
            const q = String(input.query ?? '');
            const k = Number(input.k ?? 8);
            const category =
              typeof input.category === 'string' ? input.category : undefined;
            const fileType =
              typeof input.fileType === 'string' ? input.fileType : undefined;
            const result = await searchLivePresets(q, k, category, fileType);
            const content = JSON.stringify({
              query: q,
              category,
              fileType,
              results: result.slice(0, k).map((p) => ({
                name: p.name,
                path: p.path,
                file_type: p.file_type,
                category: p.category,
                source: p.source,
              })),
              hint:
                result.length === 0
                  ? 'No matching presets. Fall back to loadDevice + loadSampleIntoDrumPad (for drums) or bare instrument + applySpv (for melodic tracks).'
                  : undefined,
            });
            toolResults.push({ type: 'tool_result', tool_use_id: id, content });
            recordTool(toolName, toolInput, content, toolStart, false);
            actions.push({ label: `listLivePresets: ${q}`, key: id });
          } else if (block.name === 'searchKnowledge') {
            const q = String((block.input as Record<string, unknown>).query ?? '');
            const k = Number((block.input as Record<string, unknown>).k ?? 4);
            const result = await searchKnowledge(q, k);
            // Dedup vs the auto-RAG block already injected into this turn's
            // system prompt — re-showing those snippets wastes tokens and the
            // model just re-reads what it already has.
            const ragSet = new Set(ragSnippetIds);
            const fresh = result.filter((r) => !ragSet.has(r.id));
            const omitted = result.length - fresh.length;
            const content = JSON.stringify({
              results: fresh.map((r) => ({
                id: r.id,
                title: r.title,
                synonyms: r.synonyms,
                spv: r.spv,
                snippet: r.snippet,
              })),
              ...(omitted > 0
                ? { note: `${omitted} result(s) omitted — already in this turn's auto-retrieved knowledge block.` }
                : {}),
            });
            toolResults.push({ type: 'tool_result', tool_use_id: id, content });
            recordTool(toolName, toolInput, content, toolStart, false);
            actions.push({ label: `searchKnowledge: ${q}`, key: id });
          } else if (block.name === 'splice_search') {
            // Read-only Splice catalog search — metadata + sample-page links
            // only. The Rust command intentionally strips any preview URLs
            // returned by Splice (ToS-safe surface). On error, return a
            // structured tool_result so the agent can fall back gracefully.
            const input = (block.input as Record<string, unknown>) ?? {};
            const q = String(input.query ?? '');
            const pageSize = Number(input.pageSize ?? 20);
            try {
              const hits = await spliceSearch(q, pageSize);
              const ctxSplice = getCurrentContext();
              const spliceCandidates: Candidate[] = hits.map((h, idx) => ({
                id: `splice:${idx}:${h.sample_url}`,
                bpm: h.bpm ?? null,
                key: parseSpliceKey(h.key),
                tags: [
                  ...h.tags.map((t) => t.toLowerCase()),
                  ...h.name.toLowerCase().split(/[\s_\-./]+/).filter(Boolean),
                ],
                embedding: null,
                source: 'splice',
              }));
              const rankedSplice = ctxSplice
                ? rankCandidates(spliceCandidates, ctxSplice)
                : null;
              if (ctxSplice && rankedSplice && rankedSplice.length > 0) {
                compatSearches.push(
                  buildCompatSearch(
                    ctxSplice,
                    'splice_search',
                    q,
                    rankedSplice.slice(0, COMPAT_CANDIDATE_CAP),
                  ),
                );
              }
              const orderedHits = rankedSplice
                ? rankedSplice.map((r) => {
                    const h = hits[Number(r.id.split(':')[1])];
                    return {
                      ...h,
                      fit: {
                        score: r.fit.score,
                        reasons: r.fit.reasons,
                        transition: r.fit.transition,
                      },
                    };
                  })
                : hits;
              const content = JSON.stringify(
                hits.length === 0
                  ? {
                      results: [],
                      source: 'splice',
                      count: 0,
                      hint:
                        'Splice catalog search returned nothing. Try a broader term, or fall back to freesound_search.',
                    }
                  : {
                      results: orderedHits,
                      source: 'splice',
                      count: hits.length,
                      compatibility: rankedSplice
                        ? {
                            contextSnapshot: ctxSplice,
                            scored: rankedSplice.map((r) => ({
                              id: r.id,
                              score: r.fit.score,
                              dimensions: r.fit.dimensions,
                              reasons: r.fit.reasons,
                              transition: r.fit.transition,
                            })),
                          }
                        : undefined,
                    },
              );
              toolResults.push({ type: 'tool_result', tool_use_id: id, content });
              recordTool(toolName, toolInput, content, toolStart, false);
            } catch (e) {
              const errMsg = e instanceof Error ? e.message : String(e);
              const content = JSON.stringify({
                error: 'splice_search_failed',
                message: errMsg,
                hint:
                  'Splice endpoint failed. Fall back to freesound_search or surface the Splice search URL to the user.',
              });
              toolResults.push({
                type: 'tool_result',
                tool_use_id: id,
                content,
                is_error: true,
              });
              recordTool(toolName, toolInput, content, toolStart, true);
            }
            actions.push({ label: `splice_search: ${q}`, key: id });
          } else if (block.name === 'freesound_search') {
            const input = (block.input as Record<string, unknown>) ?? {};
            const q = String(input.query ?? '');
            const k = Number(input.k ?? 8);
            const freesoundKey = useSettings.getState().freesoundKey;
            if (!freesoundKey) {
              const content = JSON.stringify({
                error: 'no_freesound_key',
                hint: 'User has not configured a Freesound API key in Settings.',
              });
              toolResults.push({
                type: 'tool_result',
                tool_use_id: id,
                content,
                is_error: true,
              });
              recordTool(toolName, toolInput, content, toolStart, true);
            } else {
              const fr = await freesoundSearch(freesoundKey, q, k);
              const content = JSON.stringify({
                query: q,
                source: 'freesound',
                results: fr.slice(0, 8).map((s) => ({
                  id: s.id,
                  name: s.name,
                  duration: s.duration,
                  license: s.license,
                  preview_hq: s.preview_hq,
                })),
              });
              toolResults.push({ type: 'tool_result', tool_use_id: id, content });
              recordTool(toolName, toolInput, content, toolStart, false);
            }
            actions.push({ label: block.name, key: id });
          } else if (block.name === 'listProductionRecipes') {
            const { loadRecipes } = await import('./production-recipes');
            const recipes = loadRecipes();
            const content = JSON.stringify(
              recipes.map((r) => ({
                id: r.id,
                title: r.title,
                tags: r.tags,
                synonyms: r.synonyms,
                summary: r.summary,
                opCount: r.ops.length,
              })),
            );
            toolResults.push({ type: 'tool_result', tool_use_id: id, content });
            recordTool(toolName, toolInput, content, toolStart, false);
            actions.push({ label: 'listProductionRecipes', key: id });
          } else if (block.name === 'applyProductionRecipe') {
            const { getRecipe, executeRecipe } = await import('./production-recipes');
            const input = (block.input as Record<string, unknown>) ?? {};
            const trackIndex = Number(input.trackIndex);
            const role = String(input.role ?? '');
            const intensity =
              typeof input.intensity === 'number'
                ? Math.max(0, Math.min(1, Number(input.intensity)))
                : 0.7;
            let content = '';
            let isErr = false;
            try {
              const recipe = getRecipe(role);
              if (!recipe) {
                throw new Error(
                  `no production recipe found for role '${role}'. Call listProductionRecipes for available slugs.`,
                );
              }
              // Single undo entry for the recipe — the user thinks of it
              // as one atomic op. Live's own undo still rescues individual
              // steps if needed.
              actionStack.push(
                `applyProductionRecipe:${role}`,
                async () => {
                  await undoLastLiveAction();
                },
                id,
              );
              const steps = await executeRecipe(
                recipe,
                trackIndex,
                intensity,
                async (toolName2, toolInput2) => {
                  await applyToolCall({ name: toolName2, input: toolInput2 });
                  return 'ok';
                },
              );
              const errorCount = steps.filter((s) => s.isError).length;
              content = JSON.stringify({
                recipe: { id: recipe.id, title: recipe.title, intensity },
                trackIndex,
                stepCount: steps.length,
                errorCount,
                steps: steps.map((s) => ({
                  index: s.index,
                  raw: s.raw,
                  tool: s.toolName,
                  input: s.toolInput,
                  result: s.result,
                  isError: s.isError,
                })),
                hint:
                  errorCount > 0
                    ? `${errorCount} step(s) reported errors. Inspect steps[].result; the track may be partially configured. Consider verifyTrack to see what landed.`
                    : `Recipe applied. Call verifyTrack(${trackIndex}) to confirm device chain.`,
              });
            } catch (e) {
              isErr = true;
              content = JSON.stringify({
                error: 'apply_production_recipe_failed',
                role,
                trackIndex,
                message: e instanceof Error ? e.message : String(e),
              });
            }
            toolResults.push({
              type: 'tool_result',
              tool_use_id: id,
              content,
              ...(isErr ? { is_error: true } : {}),
            });
            recordTool(toolName, toolInput, content, toolStart, isErr);
            actions.push({ label: `applyProductionRecipe: ${role}`, key: id });
          } else if (block.name === 'applySyntheticDrumKit') {
            // Zero-config synthetic drum kit: Drum Rack + Operator per pad +
            // per-pad recipe shaping. No samples required. See
            // knowledge/production-recipes/synthetic-drum-kit.md for the
            // meta-recipe's intent and pad coverage.
            const { getRecipe, executeRecipeOnPad } = await import(
              './production-recipes'
            );
            const input = (block.input as Record<string, unknown>) ?? {};
            const trackIndex = Number(input.trackIndex);
            const intensity =
              typeof input.intensity === 'number'
                ? Math.max(0, Math.min(1, Number(input.intensity)))
                : 0.7;
            // The canonical pad → recipe map. MIDI numbers must match
            // V2_PAD_ROLES in live-api-helper.js so the chain we tune is the
            // chain buildDrumSynthKitV2 created.
            const PAD_RECIPES: Array<{
              role: string;
              midi: number;
              recipeId: string;
            }> = [
              { role: 'kick', midi: 36, recipeId: 'pad-kick' },
              { role: 'snare', midi: 38, recipeId: 'pad-snare' },
              { role: 'clap', midi: 39, recipeId: 'pad-clap' },
              { role: 'closedHat', midi: 42, recipeId: 'pad-closedHat' },
              { role: 'openHat', midi: 46, recipeId: 'pad-openHat' },
              { role: 'crash', midi: 49, recipeId: 'pad-crash' },
              { role: 'ride', midi: 51, recipeId: 'pad-ride' },
              { role: 'tom1', midi: 45, recipeId: 'pad-tom' },
              { role: 'perc1', midi: 50, recipeId: 'pad-perc1' },
              { role: 'perc2', midi: 52, recipeId: 'pad-perc2' },
            ];
            let content = '';
            let isErr = false;
            try {
              actionStack.push(
                'applySyntheticDrumKit',
                async () => {
                  await undoLastLiveAction();
                },
                id,
              );
              // Step 1: build the rack + per-pad Operator chains.
              // replaceExisting=true so any pre-existing pad chains (e.g.
              // DrumSamplers from a prior call) are deleted before
              // Operator inserts. Without this, V2's "skip if preexisting"
              // rule keeps the wrong device and per-pad recipes silently
              // miss every Operator param via substring fallback.
              await applyToolCall({
                name: 'buildDrumSynthKitV2',
                input: {
                  trackIndex,
                  deviceIndex: -1,
                  deviceClass: 'Operator',
                  replaceExisting: true,
                },
              });
              // FAIL-FAST: verify V2 actually produced pads before piling
              // setPadDeviceParam calls onto a non-existent rack. The
              // previous run logged 200+ "no chain for pad=X" errors
              // because the rack-create silently failed (insert_device
              // didn't recognize the device-name alias we used).
              const v2Probe = await listDrumPads(trackIndex, 0);
              const opPadsBuilt = v2Probe
                ? v2Probe.populated.filter(
                    (p) =>
                      p.role &&
                      Array.isArray((p as unknown as { devices?: unknown[] }).devices) &&
                      ((p as unknown as { devices: { className: string }[] }).devices).some(
                        (d) => d.className === 'Operator',
                      ),
                  ).length
                : 0;
              if (!v2Probe || opPadsBuilt < 5) {
                const failContent = JSON.stringify({
                  error: 'synthetic_kit_rack_not_built',
                  message:
                    'buildDrumSynthKitV2 did not produce a Drum Rack with Operator chains. ' +
                    'Stopping before recipe steps to avoid 200+ cascading setPadDeviceParam errors. ' +
                    "Common cause: ensureDrumRackOnTrack failed because insert_device didn't recognize " +
                    'the device class name. Check the Max Log for "loadDevice: device not found: Drum Rack" ' +
                    'or similar. The user should drag a Drum Rack onto the track manually, then retry.',
                  probe: v2Probe,
                  opPadsBuilt,
                });
                toolResults.push({
                  type: 'tool_result',
                  tool_use_id: id,
                  content: failContent,
                  is_error: true,
                });
                recordTool(toolName, toolInput, failContent, toolStart, true);
                actions.push({ label: 'applySyntheticDrumKit: aborted', key: id });
                continue;
              }
              // Step 2: walk each pad and apply its recipe. deviceIndex=0 is
              // the default Drum Rack position after ensureDrumRackOnTrack;
              // the helper resolves chain-by-padMidi so this is safe even if
              // the rack happened to be at a different index. We pass 0
              // because the agent doesn't get the deviceIndex back here —
              // chat.ts's applyToolCall is fire-and-forget for the V2 call.
              // For the synthetic-kit happy path this matches the build-out
              // produced by ensureDrumRackOnTrack on an empty track.
              const padResults: Array<{
                role: string;
                midi: number;
                recipeId: string;
                stepCount: number;
                errorCount: number;
                skipped?: string;
              }> = [];
              for (const spec of PAD_RECIPES) {
                const recipe = getRecipe(spec.recipeId);
                if (!recipe) {
                  padResults.push({
                    role: spec.role,
                    midi: spec.midi,
                    recipeId: spec.recipeId,
                    stepCount: 0,
                    errorCount: 0,
                    skipped: 'recipe not found',
                  });
                  continue;
                }
                const steps = await executeRecipeOnPad(
                  recipe,
                  trackIndex,
                  0,
                  spec.midi,
                  intensity,
                  async (toolName2, toolInput2) => {
                    await applyToolCall({ name: toolName2, input: toolInput2 });
                    return 'ok';
                  },
                );
                padResults.push({
                  role: spec.role,
                  midi: spec.midi,
                  recipeId: spec.recipeId,
                  stepCount: steps.length,
                  errorCount: steps.filter((s) => s.isError).length,
                });
              }
              const totalErrors = padResults.reduce(
                (a, p) => a + p.errorCount,
                0,
              );
              content = JSON.stringify({
                trackIndex,
                deviceIndex: 0,
                deviceClass: 'Operator',
                intensity,
                padsConfigured: padResults.length,
                totalErrors,
                pads: padResults,
                hint:
                  totalErrors > 0
                    ? `${totalErrors} per-step errors across pads. Most likely cause: Operator param names differ in your Live build. Call listDrumPads + verifyTrack to confirm what landed. The kit may still play — failures are skips, not crashes.`
                    : `Synthetic kit applied to track ${trackIndex}. Trigger MIDI 36/38/39/42/46/49/51/45/50/52 to hear kick/snare/clap/hat/openHat/crash/ride/tom/perc1/perc2. Call listDrumPads to verify.`,
              });
            } catch (e) {
              isErr = true;
              content = JSON.stringify({
                error: 'apply_synthetic_drum_kit_failed',
                trackIndex,
                message: e instanceof Error ? e.message : String(e),
              });
            }
            toolResults.push({
              type: 'tool_result',
              tool_use_id: id,
              content,
              ...(isErr ? { is_error: true } : {}),
            });
            recordTool(toolName, toolInput, content, toolStart, isErr);
            actions.push({ label: 'applySyntheticDrumKit', key: id });
          } else if (block.name === 'listChordProgressions') {
            const composerMod = await import('./composer');
            const content = JSON.stringify({ progressions: composerMod.progressionSlugs() });
            toolResults.push({ type: 'tool_result', tool_use_id: id, content });
            recordTool(toolName, toolInput, content, toolStart, false);
            actions.push({ label: 'listChordProgressions', key: id });
          } else if (block.name === 'writeChordProgression') {
            // Generate a voice-led chord progression in TS, then write it via
            // the verified writeMidiNotes OSC path (same pattern as the
            // composer tools). Key defaults to the live session key, else A
            // minor. Pure generation means it is fully unit-tested.
            const composerMod = await import('./composer');
            const input = (block.input as Record<string, unknown>) ?? {};
            const trackIndex = Number(input.trackIndex);
            const sceneIndex = Number(input.sceneIndex ?? 0);
            const bars = Number(input.bars ?? 4);
            const progression = String(input.progression ?? '');
            const voicing = input.voicing === 'open' ? 'open' : 'close';
            const keyInput = (input.key as Record<string, unknown>) ?? {};
            const ctxKey = getCurrentContext()?.key ?? null;
            const root =
              typeof keyInput.root === 'string'
                ? (keyInput.root as NonNullable<SessionContext['key']>['root'])
                : (ctxKey?.root ?? 'A');
            const { notes, reasoning } = composerMod.generateProgression(
              root,
              progression,
              bars,
              voicing,
            );
            await applyToolCall({
              name: 'writeMidiNotes',
              input: { trackIndex, sceneIndex, notes },
            });
            const content = JSON.stringify({
              tool: 'writeChordProgression',
              progression,
              key: root,
              bars,
              voicing,
              sceneIndex,
              noteCount: notes.length,
              reasoning,
              hint: 'Chords written via writeMidiNotes. Call verifyTrack to confirm clipSlots[].hasClip, and make sure the track has a pad/keys instrument or the chords are silent.',
            });
            toolResults.push({ type: 'tool_result', tool_use_id: id, content });
            recordTool(toolName, toolInput, content, toolStart, false);
            actions.push({ label: 'writeChordProgression', key: id });
          } else if (
            block.name === 'composeWithContext' ||
            block.name === 'composeFullArrangement'
          ) {
            // Cross-track-aware composer. We snapshot what is already on
            // each track via listTracks + verifyTrack-with-notes, build a
            // ComposerContext from the current SessionContext + that
            // snapshot, run the pure-functional composer, then write each
            // resulting pattern via writeMidiNotes. Returning the
            // reasoning[] arrays in the tool_result lets Claude verbalise
            // why each rhythmic choice landed where it did.
            const composerMod = await import('./composer');
            const sessionCtx = getCurrentContext();
            const input = (block.input as Record<string, unknown>) ?? {};
            const bars = Number(input.bars ?? 4);
            const sceneIndex = Number(input.sceneIndex ?? 0);
            const complexity = Math.min(
              1,
              Math.max(0, Number(input.complexity ?? 0.5)),
            );
            const swing =
              input.swing == null
                ? undefined
                : Math.min(1, Math.max(0, Number(input.swing)));
            type ComposableRole =
              | 'kick'
              | 'snare'
              | 'hat'
              | 'bass'
              | 'lead'
              | 'pad'
              | 'perc';
            const VALID_ROLES = new Set<ComposableRole>([
              'kick',
              'snare',
              'hat',
              'bass',
              'lead',
              'pad',
              'perc',
            ]);
            // Normalise the requested tracks into a uniform [{trackIndex, role}].
            let requested: Array<{ trackIndex: number; role: ComposableRole }> = [];
            if (block.name === 'composeWithContext') {
              const r = String(input.role ?? '') as ComposableRole;
              if (!VALID_ROLES.has(r)) {
                throw new Error(`composeWithContext: invalid role "${r}"`);
              }
              requested = [{ trackIndex: Number(input.trackIndex), role: r }];
            } else {
              const tracksInput = Array.isArray(input.tracks) ? input.tracks : [];
              for (const t of tracksInput) {
                const row = (t as Record<string, unknown>) ?? {};
                const r = String(row.role ?? '') as ComposableRole;
                if (!VALID_ROLES.has(r)) {
                  throw new Error(
                    `composeFullArrangement: invalid role "${r}" in tracks[]`,
                  );
                }
                requested.push({ trackIndex: Number(row.trackIndex), role: r });
              }
            }
            // Snapshot adjacent-track state in parallel.
            const tracksSnapshot = await listTracks();
            const verifyPromises = tracksSnapshot.map((t) =>
              verifyTrack(t.index).catch(() => null),
            );
            const verifyResults = await Promise.all(verifyPromises);
            // role inference from track name — best-effort. Matches the
            // common "Kick", "Bass", "Lead", "Pad" naming conventions; falls
            // back to 'unknown' so the composer doesn't accidentally treat
            // an unrelated track as a kick.
            const inferRole = (name: string): ComposerTrackRoleT => {
              const lower = name.toLowerCase();
              if (/kick|bd|bass\s*drum/.test(lower)) return 'kick';
              if (/snare|clap|sd/.test(lower)) return 'snare';
              if (/hat|hh|cymb|ride/.test(lower)) return 'hat';
              if (/perc/.test(lower)) return 'perc';
              if (/sub|808|bass/.test(lower)) return 'bass';
              if (/lead|mel|arp/.test(lower)) return 'lead';
              if (/pad|chord|key/.test(lower)) return 'pad';
              if (/vox|vocal/.test(lower)) return 'vocal';
              return 'unknown';
            };
            const existingTracks: ComposerExistingT[] = [];
            for (let ti = 0; ti < tracksSnapshot.length; ti++) {
              const t = tracksSnapshot[ti];
              const info = verifyResults[ti];
              const slot = info?.clipSlots?.find(
                (s) => s.sceneIndex === sceneIndex && s.hasClip,
              );
              const probeNotes = slot?.notes ?? [];
              const notesMapped: MidiNote[] = probeNotes.map((n) => ({
                pitch: n.pitch,
                startBeat: n.start,
                durationBeats: n.duration,
                velocity: n.velocity,
              }));
              existingTracks.push({
                trackIndex: t.index,
                role: inferRole(t.name),
                notes: notesMapped,
                lengthBeats:
                  typeof slot?.lengthBeats === 'number' ? slot.lengthBeats : bars * 4,
              });
            }
            const composerCtx: ComposerCtxT = {
              bpm: sessionCtx?.bpm ?? null,
              key: sessionCtx?.key ?? null,
              section: sessionCtx?.section ?? 'unknown',
              existingTracks,
            };
            const composeOpts = {
              bars,
              complexity,
              ...(swing !== undefined ? { swing } : {}),
            };
            const outputs =
              block.name === 'composeFullArrangement'
                ? composerMod.composeFullArrangement(requested, composerCtx, composeOpts)
                : (() => {
                    const single = composerMod.composeWithContext(
                      requested[0].role,
                      composerCtx,
                      composeOpts,
                    );
                    return [
                      {
                        ...single,
                        trackIndex: requested[0].trackIndex,
                      },
                    ];
                  })();
            // Write each pattern via the existing tool chain.
            for (const o of outputs) {
              try {
                await applyToolCall({
                  name: 'writeMidiNotes',
                  input: {
                    trackIndex: o.trackIndex,
                    sceneIndex,
                    notes: o.notes,
                  },
                });
              } catch (writeErr) {
                console.warn(
                  '[aura] composer writeMidiNotes failed for track',
                  o.trackIndex,
                  writeErr,
                );
              }
            }
            const content = JSON.stringify({
              tool: block.name,
              bars,
              sceneIndex,
              complexity,
              tracks: outputs.map((o) => ({
                trackIndex: o.trackIndex,
                role: o.role,
                noteCount: o.notes.length,
                reasoning: o.reasoning,
              })),
              hint:
                'Patterns written via writeMidiNotes. Call verifyTrack on each track to confirm clipSlots[].hasClip is true and review the noteCount/notes payload.',
            });
            toolResults.push({ type: 'tool_result', tool_use_id: id, content });
            recordTool(toolName, toolInput, content, toolStart, false);
            actions.push({ label: block.name, key: id });
          } else {
            // LOM-level undo via Live's native undo stack. Each tool call
            // creates a Live undo entry, so the reverse closure simply pops
            // that entry by emitting /aura/tapUndo. See undoLastLiveAction
            // in src/ableton/tools.ts for the global-stack caveat.
            actionStack.push(
              `tool:${block.name}`,
              async () => {
                await undoLastLiveAction();
              },
              id,
            );
            await applyToolCall({
              name: block.name,
              input: (block.input as Record<string, unknown>) ?? {},
            });
            // Honest tool_result: with an ACK-capable device, reaching here
            // (no throw) means Live confirmed execution — the model can trust
            // it and skip a redundant verifyTrack. Without ACK, "ok" only
            // means the OSC packet was sent; the model must verify.
            const okResult = ackCapable
              ? `confirmed: Aura.amxd acknowledged ${block.name}`
              : `sent (unconfirmed): OSC fired for ${block.name}, but the device did not confirm — call verifyTrack to check it landed`;
            toolResults.push({ type: 'tool_result', tool_use_id: id, content: okResult });
            recordTool(toolName, toolInput, okResult, toolStart, false);
            actions.push({ label: block.name, key: id });
            // Keep the in-flight SessionContext fresh: a setTempo/setKey in
            // an early iteration must update the compat-mesh scoring that a
            // later findSample/splice_search runs in the SAME turn. Without
            // this, findSample scores against the tempo/key derived before
            // the loop started.
            if (sessionCtx && block.name === 'setTempo') {
              const bpm = Number(toolInput.bpm);
              if (Number.isFinite(bpm) && bpm > 0) {
                sessionCtx = { ...sessionCtx, bpm };
                setCurrentContext(sessionCtx);
              }
            } else if (sessionCtx && block.name === 'setKey') {
              const root = toolInput.root;
              const mode = toolInput.mode;
              if (typeof root === 'string' && (mode === 'major' || mode === 'minor')) {
                sessionCtx = {
                  ...sessionCtx,
                  key: { root, mode } as NonNullable<SessionContext['key']>,
                };
                setCurrentContext(sessionCtx);
              }
            }
          }
        } catch (e) {
          const errMsg = `error: ${e instanceof Error ? e.message : String(e)}`;
          toolResults.push({
            type: 'tool_result',
            tool_use_id: id,
            content: errMsg,
            is_error: true,
          });
          recordTool(toolName, toolInput, errMsg, toolStart, true);
          const sig = `${toolName}:${JSON.stringify(toolInput)}`;
          const n = (errorSignatureCounts.get(sig) ?? 0) + 1;
          errorSignatureCounts.set(sig, n);
          if (n >= 3) stuckTool = toolName;
        }
      }
    }

    messages.push({ role: 'assistant', content: assistantBlocks });
    if (!hadToolUse || r.stop_reason === 'end_turn') break;
    if (stuckTool) {
      assistantText +=
        (assistantText ? '\n\n' : '') +
        `I hit the same failure 3× calling \`${stuckTool}\` with identical input, so I stopped instead of looping. Likely causes: Aura.amxd isn't loaded on a track in Live, or the target track/device/clip doesn't exist. Check Live and tell me how you'd like to proceed.`;
      break;
    }
    messages.push({ role: 'user', content: toolResults });
    if (iter === MAX_ITERS - 1) hitIterCap = true;
  }
  if (hitIterCap) {
    assistantText +=
      (assistantText ? '\n\n' : '') +
      'I hit my per-message action budget mid-build. Reply "continue" and I\'ll finish the remaining steps.';
  }
  if (lastStopReason === 'max_tokens') {
    assistantText +=
      (assistantText ? '\n\n' : '') +
      '(My reply was cut off at the length limit — say "continue" if it stopped mid-thought.)';
  }
  } catch (e) {
    traceError = e instanceof Error ? e.message : String(e);
    // Re-throw so the chat UI sees the failure; the trace is still
    // recorded in the finally-equivalent block below.
    await safeLogTrace();
    throw e;
  }

  await safeLogTrace();
  return { assistantText: assistantText.trim(), actions };

  // Logging must NEVER crash the chat. Any error from the Tauri call
  // (db locked, command not registered yet, …) is swallowed with a
  // console warning.
  async function safeLogTrace(): Promise<void> {
    try {
      // Only attach a compat_data blob when at least one ranked search
      // happened this turn AND a SessionContext existed when it ran.
      // Otherwise persist null (column is nullable) so downstream tooling
      // can distinguish "no searches" from "search ran but produced no
      // candidates".
      let compatData: CompatTraceData | null = null;
      if (compatSearches.length > 0 && sessionCtx) {
        compatData = {
          contextSnapshot: buildContextSnapshot(sessionCtx),
          searches: compatSearches,
          accepted: null,
        };
      }
      await logChatTrace({
        id: traceId,
        started_at: startedAt,
        duration_ms: Date.now() - startedAt,
        user_text: userText,
        system_prompt_hash: systemPromptHash,
        rag_snippet_ids: ragSnippetIds,
        assistant_text: assistantText.trim(),
        tool_calls: toolCallTrace,
        token_usage: tokenUsage,
        error: traceError,
        model: modelUsed,
        compat_data: compatData,
      });
    } catch (logErr) {
      console.warn('[aura] chat trace log failed (continuing):', logErr);
    }
  }
}
