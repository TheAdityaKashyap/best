#!/usr/bin/env python3
"""
Convert data/south_mumbai.osm -> data/{roads,buildings,water,parks,bus_stops}.json
Projects WGS84 to local meters via equirectangular approximation at origin.
Zero dependencies (uses xml.etree).

Usage:
    python tools/osm_to_json.py
"""
import os, json, math, xml.etree.ElementTree as ET

ORIGIN_LAT = 18.9249
ORIGIN_LON = 72.8310
M_PER_DEG_LAT = 110_540.0
M_PER_DEG_LON = 111_320.0 * math.cos(math.radians(ORIGIN_LAT))

def project(lat, lon):
    x = (lon - ORIGIN_LON) * M_PER_DEG_LON
    z = -(lat - ORIGIN_LAT) * M_PER_DEG_LAT   # north = -z (Three.js)
    return round(x, 2), round(z, 2)

def main():
    osm_path = os.path.join("data", "south_mumbai.osm")
    if not os.path.exists(osm_path):
        raise SystemExit("Run tools/fetch_osm.py first")
    tree = ET.parse(osm_path)
    root = tree.getroot()

    nodes = {}   # id -> (lat, lon)
    ways = []    # (id, tags, [node ids])
    for el in root:
        if el.tag == "node":
            nodes[int(el.attrib["id"])] = (float(el.attrib["lat"]), float(el.attrib["lon"]))
        elif el.tag == "way":
            ids = [int(nd.attrib["ref"]) for nd in el.findall("nd")]
            tags = {t.attrib["k"]: t.attrib["v"] for t in el.findall("tag")}
            ways.append((int(el.attrib["id"]), tags, ids))

    roads, buildings, water, parks, bus_stops = [], [], [], [], []

    for wid, tags, ids in ways:
        pts = [nodes[i] for i in ids if i in nodes]
        if len(pts) < 2:
            continue
        proj = [project(lat, lon) for lat, lon in pts]

        if "highway" in tags:
            roads.append({
                "id": wid,
                "kind": tags["highway"],
                "name": tags.get("name", ""),
                "oneway": tags.get("oneway") == "yes",
                "lanes": int(tags["lanes"]) if tags.get("lanes", "").isdigit() else 1,
                "points": proj,
            })
        elif "building" in tags:
            if len(proj) >= 3:
                levels = tags.get("building:levels", "2")
                h = float(levels) * 3.2 if levels.replace(".", "").isdigit() else 6.4
                buildings.append({"id": wid, "height": round(min(h, 60), 1), "points": proj})
        elif tags.get("natural") == "water" or "waterway" in tags:
            water.append({"id": wid, "kind": tags.get("waterway", "water"), "points": proj})
        elif tags.get("leisure") == "park" or tags.get("landuse") == "grass":
            if len(proj) >= 3:
                parks.append({"id": wid, "points": proj})

    for nid, (lat, lon) in nodes.items():
        pass  # bus stops handled below via tag scan
    # bus stops: re-scan nodes with tags
    for el in root.findall("node"):
        tags = {t.attrib["k"]: t.attrib["v"] for t in el.findall("tag")}
        if tags.get("highway") == "bus_stop":
            x, z = project(float(el.attrib["lat"]), float(el.attrib["lon"]))
            bus_stops.append({"id": int(el.attrib["id"]), "name": tags.get("name", ""), "x": x, "z": z})

    os.makedirs("data", exist_ok=True)
    for name, arr in [("roads", roads), ("buildings", buildings),
                      ("water", water), ("parks", parks), ("bus_stops", bus_stops)]:
        with open(os.path.join("data", f"{name}.json"), "w") as f:
            json.dump(arr, f, separators=(",", ":"))
        print(f"[osm_to_json] {name}: {len(arr)} features")

if __name__ == "__main__":
    main()