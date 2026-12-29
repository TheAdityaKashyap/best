import * as THREE from "three";
import { createRenderer } from "./core/Renderer.js";
import { createScene } from "./core/Scene.js";
import { loadSouthMumbai } from "./geo/GeoLoader.js";
import { buildRoads } from "./world/RoadBuilder.js";
import { buildBuildings } from "./world/BuildingBuilder.js";
import { buildGround, buildWater, buildParks } from "./world/TerrainBuilder.js";
import { createBusMarker } from "./vehicle/BusPlaceholder.js";
import { Route103 } from "./route/Route103Placeholder.js";
import { updateStats, hideLoading } from "./ui/Hud.js";
import { Log } from "./utils/Logger.js";

async function main() {
  const app = document.getElementById("app");
  const renderer = createRenderer(app);
  const { scene, sun } = createScene(renderer);

  const camera = new THREE.PerspectiveCamera(60, app.clientWidth / app.clientHeight, 0.1, 5000);
  camera.position.set(80, 60, 180);

  // Free-fly camera for M2 verification
  const keys = {};
  window.addEventListener("keydown", (e) => (keys[e.code] = true));
  window.addEventListener("keyup", (e) => (keys[e.code] = false));
  let yaw = Math.PI * 0.9, pitch = -0.25;
  window.addEventListener("mousemove", (e) => {
    if (e.buttons & 1) {
      yaw -= e.movementX * 0.0025;
      pitch -= e.movementY * 0.0025;
      pitch = Math.max(-1.4, Math.min(1.4, pitch));
    }
  });
  function updateCamera(dt) {
    const speed = keys.ShiftLeft ? 120 : 30;
    const dir = new THREE.Vector3(
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch)
    );
    const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
    const move = new THREE.Vector3();
    if (keys.KeyW) move.add(dir);
    if (keys.KeyS) move.sub(dir);
    if (keys.KeyA) move.sub(right);
    if (keys.KeyD) move.add(right);
    if (keys.KeyQ) move.y -= 1;
    if (keys.KeyE) move.y += 1;
    if (move.lengthSq() > 0) camera.position.addScaledVector(move.normalize(), speed * dt);
    if (keys.KeyR) { camera.position.set(80, 60, 180); yaw = Math.PI * 0.9; pitch = -0.25; }
    camera.lookAt(camera.position.clone().add(dir));
  }

  // Load real geography
  let geo;
  try {
    geo = await loadSouthMumbai();
  } catch (e) {
    Log.err("Could not load geo data. Did you run tools/fetch_osm.py and tools/osm_to_json.py?", e);
    document.getElementById("loading").textContent =
      "Missing data/*.json — run: python tools/fetch_osm.py && python tools/osm_to_json.py";
    return;
  }

  scene.add(buildGround());
  scene.add(buildWater(geo.water));
  scene.add(buildParks(geo.parks));
  scene.add(buildRoads(geo.roads));
  scene.add(buildBuildings(geo.buildings));

  // Marker at origin (R.C. Church, Colaba)
  scene.add(createBusMarker());

  // Route placeholder (M6 fills this)
  const route = new Route103();
  window.__route = route; // debug handle

  hideLoading();

  // Resize
  window.addEventListener("resize", () => {
    camera.aspect = app.clientWidth / app.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(app.clientWidth, app.clientHeight);
  });

  // Loop
  const clock = new THREE.Clock();
  let acc = 0, frames = 0;
  function tick() {
    const dt = Math.min(clock.getDelta(), 0.1);
    updateCamera(dt);
    renderer.render(scene, camera);
    frames++; acc += dt;
    if (acc >= 0.5) {
      const fps = frames / acc;
      updateStats({ fps, drawCalls: renderer.info.render.calls, tris: renderer.info.render.triangles });
      frames = 0; acc = 0;
    }
    requestAnimationFrame(tick);
  }
  tick();
}

main().catch((e) => { Log.err(e); });