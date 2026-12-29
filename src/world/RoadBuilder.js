import * as THREE from "three";

// Extrude each OSM road polyline into a flat ribbon at y=0.
// Real geography, no invented roads. Milestone 2.
export function buildRoads(roads) {
  const group = new THREE.Group();
  group.name = "Roads";

  const matAsphalt = new THREE.MeshStandardMaterial({
    color: 0x2b2b2f, roughness: 0.95, metalness: 0.0,
  });
  const matArterial = new THREE.MeshStandardMaterial({
    color: 0x3a3a40, roughness: 0.9, metalness: 0.0,
  });

  const widths = {
    primary: 14, secondary: 11, tertiary: 9, residential: 7,
    service: 5, unclassified: 6, living_street: 5, trunk: 16,
    motorway: 16, pedestrian: 4, footway: 2.5, path: 2,
  };

  for (const road of roads) {
    const w = widths[road.kind] ?? 6;
    const mat = ["primary", "trunk", "motorway"].includes(road.kind) ? matArterial : matAsphalt;
    const geo = ribbonGeometry(road.points, w);
    if (!geo) continue;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    mesh.castShadow = false;
    mesh.userData = { osmId: road.id, kind: road.kind, name: road.name };
    group.add(mesh);
  }
  return group;
}

function ribbonGeometry(points, width) {
  if (points.length < 2) return null;
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  const half = width / 2;
  let dist = 0;

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    let dx = next[0] - prev[0], dz = next[1] - prev[1];
    const len = Math.hypot(dx, dz) || 1;
    dx /= len; dz /= len;
    const nx = -dz, nz = dx; // perpendicular

    const lx = p[0] + nx * half, lz = p[1] + nz * half;
    const rx = p[0] - nx * half, rz = p[1] - nz * half;

    positions.push(lx, 0.02, lz, rx, 0.02, rz);
    normals.push(0, 1, 0, 0, 1, 0);
    if (i > 0) dist += Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]);
    uvs.push(0, dist / 8, 1, dist / 8);

    if (i < points.length - 1) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeBoundingSphere();
  return g;
}