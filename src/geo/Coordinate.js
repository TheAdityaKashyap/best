// Must match tools/osm_to_json.py
export const ORIGIN = { lat: 18.9249, lon: 72.8310 };

export function latLonToWorld(lat, lon) {
  const mPerDegLat = 110540;
  const mPerDegLon = 111320 * Math.cos(ORIGIN.lat * Math.PI / 180);
  const x = (lon - ORIGIN.lon) * mPerDegLon;
  const z = -(lat - ORIGIN.lat) * mPerDegLat;
  return { x, z };
}