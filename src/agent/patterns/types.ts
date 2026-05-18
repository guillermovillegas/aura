export type Note = {
  pitch: number; // MIDI note number 0–127
  startBeat: number; // beats since clip start
  durationBeats: number;
  velocity: number; // 1–127
};
