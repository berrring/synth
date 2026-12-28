function hash2(x: number, y: number, seed: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

const smooth = (t: number): number => t * t * (3 - 2 * t);

function valueNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = smooth(x - xi);
  const yf = smooth(y - yi);
  const a = hash2(xi, yi, seed);
  const b = hash2(xi + 1, yi, seed);
  const c = hash2(xi, yi + 1, seed);
  const d = hash2(xi + 1, yi + 1, seed);
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
}

export function fbm(x: number, y: number, seed: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i += 1) {
    sum += valueNoise(x * freq, y * freq, seed + i * 31) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm;
}

export interface WorldOptions {
  seed: number;
  size: number;
  scale: number;
  octaves: number;
  seaLevel: number;
}

export function generateHeightmap(opts: WorldOptions) {
  const size = Math.max(8, Math.min(64, opts.size));
  const heights: number[][] = [];
  let water = 0;
  let elevSum = 0;
  for (let y = 0; y < size; y += 1) {
    const row: number[] = [];
    for (let x = 0; x < size; x += 1) {
      const h = fbm((x / size) * opts.scale, (y / size) * opts.scale, opts.seed, opts.octaves);
      if (h < opts.seaLevel) water += 1;
      else elevSum += h;
      row.push(Number(h.toFixed(4)));
    }
    heights.push(row);
  }
  const total = size * size;
  return {
    seed: opts.seed,
    size,
    waterRatio: Number((water / total).toFixed(3)),
    avgLandElevation: Number((elevSum / Math.max(1, total - water)).toFixed(3)),
    heights,
  };
}
