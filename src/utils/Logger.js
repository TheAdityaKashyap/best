export const Log = {
  info: (...a) => console.log("[BEST]", ...a),
  warn: (...a) => console.warn("[BEST]", ...a),
  err:  (...a) => console.error("[BEST]", ...a),
};