# BEST Mumbai – Route 103 Simulator (Browser)

Zero-cost, browser-based 3D bus simulator for BEST Route 103
(R.C. Church, Colaba → Kamla Nehru Park, Malabar Hill).

## Status — honest

| Milestone | State |
|---|---|
| M1 Engine bootstrap (WebGL2, PBR, shadows, presets) | ✅ code delivered, needs your run |
| M2 Real OSM South Mumbai roads + buildings | ✅ code delivered, needs your run |
| M3 Environment art pass | ❌ not started |
| M4 BEST e-bus model | ❌ not started |
| M5 Driving physics + cockpit | ❌ not started |
| M6 Route 103 + navigation | ❌ not started |
| M7 Traffic AI + signals | ❌ not started |
| M8 Pedestrians + passengers | ❌ not started |
| M9 Weather, lighting, audio | ❌ not started |
| M10 Menus, settings, controls | ❌ not started |
| M11 Optimisation, testing | ❌ not started |
| M12 Final build | ❌ not started |

## Requirements
- Node.js 18+ (free) — https://nodejs.org
- Python 3.9+ (free) — https://python.org
- Chrome or Edge (WebGL2)

## Run

```bash
# 1. install JS deps
npm install

# 2. fetch real OSM data (needs internet once)
python tools/fetch_osm.py

# 3. convert OSM → browser JSON
python tools/osm_to_json.py

# 4. start dev server (opens browser)
npm run dev