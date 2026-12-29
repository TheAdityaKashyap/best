#!/usr/bin/env python3
"""
Fetch real OpenStreetMap data for South Mumbai (Route 103 area).
Zero cost, ODbL data. Requires internet access once.

Usage:
    python tools/fetch_osm.py
Produces:
    data/south_mumbai.osm
"""
import os, sys, urllib.request, urllib.parse, time

# Bounding box covering Colaba → Malabar Hill (Route 103 corridor)
# (south, west, north, east)
BBOX = (18.8950, 72.8050, 18.9850, 72.8300)

OVERPASS = "https://overpass-api.de/api/interpreter"

QUERY = f"""
[out:xml][timeout:180];
(
  way["highway"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  way["building"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  way["natural"="water"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  way["waterway"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  way["leisure"="park"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  way["landuse"="grass"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  node["highway"="bus_stop"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
  relation["route"="bus"]({BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]});
);
out body;
>;
out skel qt;
"""

def main():
    os.makedirs("data", exist_ok=True)
    out = os.path.join("data", "south_mumbai.osm")
    print(f"[fetch_osm] Querying Overpass for bbox {BBOX}…")
    body = urllib.parse.urlencode({"data": QUERY}).encode()
    req = urllib.request.Request(OVERPASS, data=body, method="POST")
    req.add_header("User-Agent", "best-mumbai-103/0.1 (educational)")
    try:
        with urllib.request.urlopen(req, timeout=240) as r:
            xml = r.read()
    except Exception as e:
        print(f"[fetch_osm] FAILED: {e}", file=sys.stderr)
        print("  Overpass may be rate-limited. Retry in a few minutes,", file=sys.stderr)
        print("  or use a local .osm extract from Geofabrik.", file=sys.stderr)
        sys.exit(1)
    with open(out, "wb") as f:
        f.write(xml)
    print(f"[fetch_osm] Wrote {out} ({len(xml)/1024/1024:.1f} MB)")

if __name__ == "__main__":
    main()