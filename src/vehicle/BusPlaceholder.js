import * as THREE from "three";

// Milestone 4 will replace this with a real BEST AC e-bus.
// For M1+M2 we place a simple marker so you can locate the origin.
export function createBusMarker() {
  const g = new THREE.Group();
  g.name = "BusPlaceholder";
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 3.0, 10),
    new THREE.MeshStandardMaterial({ color: 0xd42a2a, roughness: 0.6 })
  );
  body.position.y = 1.5;
  body.castShadow = true;
  g.add(body);
  // windshield
  const ws = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 1.6, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x223344, roughness: 0.1, metalness: 0.4 })
  );
  ws.position.set(0, 2.1, 5.02);
  g.add(ws);
  return g;
}