# SYNTH — Procedural World & Audio Lab

Interactive **isometric 3D procedural terrain generator** (seeded FBM noise, 4 biome palettes, dynamic directional shading, PNG export) paired with a live **Web Audio soundscape engine** that adapts to elevation and water coverage.

**Live Demo:** https://berrring.github.io/synth/

## Backend (`backend/`) — TypeScript + Hono
- `GET /api/health`
- `GET /api/biomes`
- `POST /api/world/generate` — seeded 2D FBM heightmap & elevation stats
- `GET /api/world/wav?freq=55` — server-synthesized 16-bit PCM WAV ambient drone

```bash
cd backend && npm install && npm run typecheck && npm test
```
