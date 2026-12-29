import { Log } from "../utils/Logger.js";

export function updateStats({ fps, drawCalls, tris }) {
  const el = document.getElementById("stats");
  if (el) el.textContent = `FPS ${fps.toFixed(0)} · draw ${drawCalls} · tris ${(tris/1000).toFixed(0)}k`;
}

export function hideLoading() {
  const el = document.getElementById("loading");
  if (el) { el.style.opacity = "0"; setTimeout(() => el.remove(), 500); }
}