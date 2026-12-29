import * as THREE from "three";
import { QUALITY, state } from "../core/Settings.js";

// Extrude OSM building footprints into simple boxes (footprint = real, height = OSM levels).
// M3 will replace with façade PBR + rooftop detail. M2 goal: prove geography.
export function buildBuildings(buildings) {
  const group = new THREE.Group();
  group.name = "Buildings";
  const q = QUALITY[state.quality];
  const limit = Math.floor(buildings.length * q.buildings);

  const mat = new THREE.MeshStandardMaterial({
    color: 0xb9b2a4, roughness: 0.9, metalness: 0.0,
    flatShading: true,
  });

  const positions = [], normals = [], indices = [];
  let vOff = 0;

  for (let i = 0; i < limit; i++) {
    const b = buildings[i];
    const pts = b.points;
    if (pts.length < 3) continue;
    const h = b.height;

    // Simple: extrude each edge as a quad + cap.
    // (Proper triangulation via ShapeUtils for concave footprints.)
    for (let j = 0; j < pts.length; j++) {
      const p0 = pts[j], p1 = pts[(j + 1) % pts.length];
      const a = [p0[0], 0, p0[1]];
      const bb = [p1[0], 0, p1[1]];
      const c = [p1[0], h, p1[1]];
      const d = [p0[0], h, p0[1]];

      positions.push(...a, ...bb, ...c, ...d);
      // normal from edge
      const ex = p1[0] - p0[0], ez = p1[1] - p0[1];
      const nlen = Math.hypot(ex, ez) || 1;
      const nx = -ez / nlen, nz = ex / nlen;
      for (let k = 0; k < 4; k++) normals.push(nx, 0, nz);

      indices.push(vOff, vOff + 1, vOff + 2, vOff, vOff + 2, vOff + 3);
      vOff += 4;
    }
    // Rooftop cap via fan (works for convex; acceptable for M2)
    const base = vOff;
    for (const p of pts) {
      positions.push(p[0], h, p[1]);
      normals.push(0, 1, 0);
      vOff++;
    }
    for (let j = 1; j < pts.length - 1; j++) {
      indices.push(base, base + j, base + j + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  geo.computeBoundingSphere();

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  mesh.name = "Buildings";
  group.add(mesh);
  return group;
}