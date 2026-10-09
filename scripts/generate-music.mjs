import { mkdirSync, writeFileSync } from "node:fs";
// Original synthesized ambient phrase; dedicated to the public domain (CC0).
// No third-party recording or composition is incorporated.
const sampleRate = 22050,
  duration = 32,
  count = sampleRate * duration;
const samples = new Float64Array(count);
const notes = [
  261.63, 329.63, 392, 523.25, 220, 261.63, 329.63, 440, 174.61, 220, 261.63,
  349.23, 196, 246.94, 293.66, 392,
];
for (let n = 0; n < notes.length; n++) {
  const start = n * 1.7;
  for (
    let i = 0;
    i < sampleRate * 5 && Math.floor(start * sampleRate) + i < count;
    i++
  ) {
    const t = i / sampleRate,
      env = Math.min(1, t / 0.04) * Math.exp(-t * 1.15);
    const tone =
      Math.sin(2 * Math.PI * notes[n] * t) * 0.75 +
      Math.sin(2 * Math.PI * notes[n] * 2 * t) * 0.18 +
      Math.sin(2 * Math.PI * notes[n] * 3 * t) * 0.05;
    samples[Math.floor(start * sampleRate) + i] += tone * env * 0.19;
  }
}
const buffer = Buffer.alloc(44 + count * 2);
buffer.write("RIFF", 0);
buffer.writeUInt32LE(36 + count * 2, 4);
buffer.write("WAVEfmt ", 8);
buffer.writeUInt32LE(16, 16);
buffer.writeUInt16LE(1, 20);
buffer.writeUInt16LE(1, 22);
buffer.writeUInt32LE(sampleRate, 24);
buffer.writeUInt32LE(sampleRate * 2, 28);
buffer.writeUInt16LE(2, 32);
buffer.writeUInt16LE(16, 34);
buffer.write("data", 36);
buffer.writeUInt32LE(count * 2, 40);
for (let i = 0; i < count; i++) {
  const fade = Math.min(1, i / sampleRate, (count - i) / (sampleRate * 3));
  buffer.writeInt16LE(
    Math.round(Math.max(-1, Math.min(1, samples[i] * fade)) * 32767),
    44 + i * 2,
  );
}
mkdirSync("public/music", { recursive: true });
writeFileSync("public/music/quiet-promise.wav", buffer);
