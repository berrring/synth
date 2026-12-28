export function renderAmbientWav(baseFreq = 55, durationSec = 2, sampleRate = 22050): Buffer {
  const numSamples = Math.floor(sampleRate * durationSec);
  const dataSize = numSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  let last = 0;
  for (let i = 0; i < numSamples; i += 1) {
    const t = i / sampleRate;
    const drone = Math.sin(2 * Math.PI * baseFreq * t) * 0.25 + Math.sin(2 * Math.PI * baseFreq * 1.5 * t) * 0.12;
    last = (last + 0.03 * (Math.random() * 2 - 1)) / 1.03;
    const env = Math.min(1, t * 4) * Math.min(1, (durationSec - t) * 4);
    const sample = Math.max(-1, Math.min(1, (drone + last * 0.4) * env));
    buf.writeInt16LE(Math.round(sample * 32767), 44 + i * 2);
  }
  return buf;
}
