// Milestone 6. Real Route 103 stop sequence + GPX/GeoJSON import.
// For now: a stub with the correct signature so callers don't change later.
export class Route103 {
  constructor() {
    this.stops = []; // populated in M6 from data/route103_stops.geojson
    this.path = [];  // populated in M6 from data/route103_path.geojson
  }
  loadFromGeoJSON(_json) { /* TODO M6 */ }
  loadFromGPX(_text) { /* TODO M6 */ }
}