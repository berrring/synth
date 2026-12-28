import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';

import { generateHeightmap } from './fbm.ts';
import { renderAmbientWav } from './wav.ts';

const BIOMES = [
  { id: 'kyoto', name: 'Kyoto Cedar', freq: 55 },
  { id: 'alpine', name: 'Alpine Snow', freq: 73 },
  { id: 'volcanic', name: 'Volcanic Coast', freq: 49 },
  { id: 'canyon', name: 'Arid Canyon', freq: 65 },
];

const app = new Hono();
app.use('*', cors());

app.get('/api/health', (c) => c.json({ service: 'synth-ts-hono', status: 'ok' }));
app.get('/api/biomes', (c) => c.json(BIOMES));

app.post('/api/world/generate', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const map = generateHeightmap({
    seed: Number(body.seed ?? 1042),
    size: Number(body.size ?? 24),
    scale: Number(body.scale ?? 3.4),
    octaves: Number(body.octaves ?? 4),
    seaLevel: Number(body.seaLevel ?? 0.44),
  });
  return c.json(map);
});

app.get('/api/world/wav', (c) => {
  const freq = Number(c.req.query('freq') ?? 55);
  const wav = renderAmbientWav(Math.max(30, Math.min(440, freq)), 2);
  return new Response(new Uint8Array(wav), {
    headers: { 'Content-Type': 'audio/wav', 'Cache-Control': 'no-store' },
  });
});

serve({ fetch: app.fetch, port: 8086 }, () => {
  console.log('SYNTH TypeScript Hono API listening on :8086');
});
