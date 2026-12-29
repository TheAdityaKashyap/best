import * as THREE from "three";

// Ground plane + water + parks (flat for M2; M3 adds elevation).
export function buildGround() {
  const g = new THREE.PlaneGeometry(4000, 4000, 1, 1);
  const m = new THREE.MeshStandardMaterial({ color: 0x5a5f52, roughness: 1 });
  const mesh = new THREE.Mesh(g, m);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -0.05;
  mesh.receiveShadow = true;
  mesh.name = "Ground";
  return mesh;
}

export function buildWater(water) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0x1b3a52, roughness: 0.2, metalness: 0.1,
    transparent: true, opacity: 0.9,
  });
  for (const w of water) {
    if (w.points.length < 3) continue;
    const shape = new THREE.Shape();
    w.points.forEach(([x, z], i) => (i === 0 ? shape.moveTo(x, z) : shape.lineTo(x, z)));
    const geo = new THREE.ShapeGeometry(shape);
    geo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = 0.01;
    mesh.name = "Water";
    group.add(mesh);
  }
  return group;
}

export function buildParks(parks) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x3f6b3a, roughness: 1 });
  for (const p of parks) {
    if (p.points.length < 3) continue;
    const shape = new THREE.Shape();
    p.points.forEach(([x, z], i) => (i === 0 ? shape.moveTo(x, z) : shape.lineTo(x, z)));
    const geo = new THREE.ShapeGeometry(shape);
    geo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = 0.02;
    mesh.name = "Park";
    group.add(mesh);
  }
  return group;
}