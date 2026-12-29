import { Log } from "../utils/Logger.js";

export async function loadJson(path) {
  const r = await fetch(path);
  if (!r.ok) throw new Error(`Failed to load ${path}: ${r.status}`);
  return r.json();
}

export async function loadSouthMumbai() {
  Log.info("Loading South Mumbai geo data…");
  const [roads, buildings, water, parks, busStops] = await Promise.all([
    loadJson("/data/roads.json"),
    loadJson("/data/buildings.json"),
    loadJson("/data/water.json"),
    loadJson("/data/parks.json"),
    loadJson("/data/bus_stops.json"),
  ]);
  Log.info(`roads=${roads.length} buildings=${buildings.length} water=${water.length} parks=${parks.length} stops=${busStops.length}`);
  return { roads, buildings, water, parks, busStops };
}