import { fbm } from './noise.js';

export function renderWorld(canvas, state, biome) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.fillStyle = biome.bg;
  ctx.fillRect(0, 0, w, h);

  const N = 40;
  const heights = Array.from({ length: N + 1 }, () => new Float32Array(N + 1));
  for (let y = 0; y <= N; y++) {
    for (let x = 0; x <= N; x++) {
      const nx = (x / N) * state.scale;
      const ny = (y / N) * state.scale;
      heights[y][x] = fbm(nx, ny, state.seed, state.octaves);
    }
  }

  const tileW = 14.5;
  const tileH = 7.4;
  const elevScale = state.height;
  const cx = w / 2;
  const cy = 128;

  const iso = (x, y, z) => [cx + (x - y) * tileW * 0.68, cy + (x + y) * tileH * 0.68 - z * elevScale];

  let landSum = 0, waterCount = 0;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const h0 = heights[y][x], h1 = heights[y][x + 1], h2 = heights[y + 1][x + 1], h3 = heights[y + 1][x];
      const avg = (h0 + h1 + h2 + h3) / 4;
      const sea = state.sea;
      const isWater = avg < sea;
      if (isWater) waterCount++; else landSum += avg;

      const z0 = Math.max(h0, sea), z1 = Math.max(h1, sea), z2 = Math.max(h2, sea), z3 = Math.max(h3, sea);
      const p0 = iso(x, y, z0), p1 = iso(x + 1, y, z1), p2 = iso(x + 1, y + 1, z2), p3 = iso(x, y + 1, z3);

      let col = biome.water;
      if (!isWater) {
        if (avg < sea + 0.05) col = biome.shore;
        else if (avg < sea + 0.16) col = biome.low;
        else if (avg < sea + 0.28) col = biome.mid;
        else if (avg < sea + 0.40) col = biome.high;
        else col = biome.peak;
      }

      const slope = (h1 - h0) * state.sun + (h3 - h0) * 0.6;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.closePath(); ctx.fill();

      const shade = isWater ? 0.04 : Math.max(-0.22, Math.min(0.22, slope * 2.2));
      if (Math.abs(shade) > 0.01) {
        ctx.fillStyle = shade > 0 ? `rgba(255,248,235,${shade})` : `rgba(10,10,12,${-shade})`;
        ctx.fill();
      }
    }
  }
  return { waterRatio: waterCount / (N * N), avgElev: landSum / Math.max(1, N * N - waterCount) };
}
