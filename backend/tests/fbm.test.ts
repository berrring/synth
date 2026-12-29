import assert from 'node:assert/strict';
import test from 'node:test';

import { fbm, generateHeightmap } from '../src/fbm.ts';
import { renderAmbientWav } from '../src/wav.ts';

test('fbm is deterministic and bounded in [0, 1]', () => {
  const a = fbm(1.25, 2.5, 1042, 4);
  const b = fbm(1.25, 2.5, 1042, 4);
  assert.equal(a, b);
  assert.ok(a >= 0 && a <= 1);
});

test('generateHeightmap produces expected grid dimensions', () => {
  const m = generateHeightmap({ seed: 7, size: 16, scale: 3.0, octaves: 4, seaLevel: 0.45 });
  assert.equal(m.heights.length, 16);
  assert.equal(m.heights[0].length, 16);
  assert.ok(m.waterRatio >= 0 && m.waterRatio <= 1);
});

test('renderAmbientWav returns valid RIFF WAVE header', () => {
  const wav = renderAmbientWav(55, 1);
  assert.equal(wav.subarray(0, 4).toString('ascii'), 'RIFF');
  assert.equal(wav.subarray(8, 12).toString('ascii'), 'WAVE');
});
