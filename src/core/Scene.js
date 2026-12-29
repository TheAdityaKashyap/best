import * as THREE from "three";
import { QUALITY, state } from "./Settings.js";

export function createScene(renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8fb8d8);
  scene.fog = new THREE.Fog(0x8fb8d8, 400, 1800);

  // Sky-ish hemisphere + sun (placeholder; M9 replaces with full sky)
  const hemi = new THREE.HemisphereLight(0xbfd8ff, 0x4a4030, 0.9);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff2d6, 2.2);
  sun.position.set(-300, 500, 200);
  sun.castShadow = QUALITY[state.quality].shadows;
  if (sun.castShadow) {
    const s = QUALITY[state.quality].shadowSize;
    sun.shadow.mapSize.set(s, s);
    const cam = sun.shadow.camera;
    cam.left = -500; cam.right = 500; cam.top = 500; cam.bottom = -500;
    cam.near = 1; cam.far = 1500;
    cam.updateProjectionMatrix();
  }
  scene.add(sun);
  scene.add(sun.target);

  return { scene, sun, hemi };
}