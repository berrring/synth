import { WorldAudio } from './audio.js';
import { BIOMES } from './biomes.js';
import { renderWorld } from './terrain.js';

let biomeKey = 'kyoto';
const state = { seed: 1042, scale: 3.4, octaves: 4, sea: 0.44, height: 118, sun: 1.4 };
let stats = { waterRatio: 0.4, avgElev: 0.55 };

const audio = new WorldAudio();
const canvas = document.getElementById('worldCanvas');

const CONTROLS = [
  ['scale', 'Noise Scale', 1.4, 7.0, 0.2, (v) => v.toFixed(1)],
  ['octaves', 'FBM Octaves', 1, 6, 1, (v) => `${v}`],
  ['sea', 'Water Level', 0.2, 0.72, 0.02, (v) => `${Math.round(v * 100)}%`],
  ['height', 'Elevation', 40, 190, 5, (v) => `${v}m`],
  ['sun', 'Sun Angle', -2.5, 2.5, 0.1, (v) => v.toFixed(1)],
];

const slidersEl = document.getElementById('sliders');
CONTROLS.forEach(([k, lbl, min, max, step, fmt]) => {
  const row = document.createElement('label'); row.className = 'ctrl';
  const top = document.createElement('div'); top.className = 'ctrl-top';
  const val = document.createElement('strong'); val.className = 'mono'; val.textContent = fmt(state[k]);
  top.append(Object.assign(document.createElement('span'), { textContent: lbl }), val);
  const inp = document.createElement('input'); inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step; inp.value = state[k];
  inp.oninput = () => { state[k] = Number(inp.value); val.textContent = fmt(state[k]); draw(); };
  row.append(top, inp); slidersEl.append(row);
});

const biomeTabs = document.getElementById('biomeTabs');
Object.entries(BIOMES).forEach(([k, b], i) => {
  const btn = document.createElement('button');
  btn.className = `tab${i === 0 ? ' active' : ''}`; btn.textContent = b.name;
  btn.onclick = () => {
    biomeKey = k;
    biomeTabs.querySelectorAll('.tab').forEach((x) => x.classList.remove('active'));
    btn.classList.add('active'); draw();
  };
  biomeTabs.append(btn);
});

function draw() {
  const biome = BIOMES[biomeKey];
  stats = renderWorld(canvas, state, biome);
  document.getElementById('seedTag').textContent = `SEED ${state.seed} · WATER ${Math.round(stats.waterRatio * 100)}%`;
  if (audio.on) audio.update(stats, biome);
}

const audioBtn = document.getElementById('audioBtn');
audioBtn.onclick = () => {
  const on = audio.toggle(stats, BIOMES[biomeKey]);
  audioBtn.textContent = on ? 'Mute Soundscape' : 'Enable Soundscape';
  audioBtn.classList.toggle('active', on);
};

document.getElementById('seedBtn').onclick = () => { state.seed = Math.floor(Math.random() * 9999); draw(); };
document.getElementById('exportBtn').onclick = () => {
  const a = document.createElement('a'); a.download = `synth-${biomeKey}-${state.seed}.png`;
  a.href = canvas.toDataURL('image/png'); a.click();
};
draw();
