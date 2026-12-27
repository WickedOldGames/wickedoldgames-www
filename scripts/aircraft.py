"""Builds data/aircraft.json, the roster that /aces/aircraft/ renders, and data/credits.json, who made its models.

    python3 -I scripts/aircraft.py [AIRCRAFT_DIR [README]]

Reads every `*/aircraft.json` under aces-data's `target/aces/models/aircraft/`. Those files are JSON
with `//` comments, which are stripped here, never touching a `//` inside a string (a URL, say).
The debut year and the one-paragraph overview are not in them; they are in the Entente and Central
Powers tables of the aces game's README, which are read for each aircraft's title. An aircraft that
has no row there is an error, so that the roster never drifts from the game's own account of it, but for
an airship, which no player flies. Its team is that of the first of its nations, its builder.

The credits are the aircraft's among those that the game's own credits page shows, aces-data's
`target/aces/docs/credits.json`.

`-I` ignores the environment, so the default paths are built from the home directory, and the
sibling checkouts are expected where AGENTS.md puts them: `~/Coding/aces-data` and `~/Coding/quetoo`.
"""

import json
import sys
from pathlib import Path

CODING = Path.home() / "Coding"
AIRCRAFT_DIR = CODING / "aces-data" / "target" / "aces" / "models" / "aircraft"
README = CODING / "quetoo" / "src" / "game" / "aces" / "README.md"
OUTPUT = Path(__file__).resolve().parent.parent / "data" / "aircraft.json"
CREDITS = OUTPUT.with_name("credits.json")

TEAMS = ("entente", "central")

# Where each model came from, a key of data/sources.yaml, and who made it, as its record says, aces-data's
# target/aces/docs/models-<model>.txt. Every maker is named there; None would be one who is not.
BARANGER = ("flightgear", "Emmanuel Baranger")
MGG8 = ("sketchfab", "mgg8")
SOURCES = {
    "aeg-g4": MGG8,
    "airco-dh2": BARANGER,
    "albatros-b2": BARANGER,
    "albatros-c3": ("flightgear", "Lester Boffo and the artists of Fighter Squadron-WWI"),
    "albatros-d1": ("flightgear", "Lester Boffo"),
    "albatros-d3": ("flightgear", "ArgonV and the artists of Fighter Squadron-WWI"),
    "albatros-d5": ("x-plane", "W. E. Stephens and Kurt Schwabauer"),
    "ansaldo-sva5": BARANGER,
    "breguet-14": BARANGER,
    "bristol-scout": ("flightgear", "Lester Boffo, 3DP and ArgonV"),
    "caproni-ca3": BARANGER,
    "caudron-g3": BARANGER,
    "caudron-g4": BARANGER,
    "fokker-d7": ("cgtrader", "crazyyaun"),
    "fokker-d8": ("sketchfab", "Jonpupu"),
    "fokker-dr1": ("flightgear", "Erik Hofman"),
    "fokker-e3": BARANGER,
    "gotha-g5": BARANGER,
    "halberstadt-d3": ("cgtrader", "wayokama72"),
    "handley-page-o400": BARANGER,
    "nieuport-11": BARANGER,
    "nieuport-17": ("x-plane", "Paolo Matricardi and Dan Hopgood"),
    "nieuport-28": ("cgtrader", "wadimwall"),
    "pfalz-d3": ("x-plane", "Timothy Rogers and Dan Hopgood"),
    "raf-be12": ("flightgear", "Lester Boffo, 3DP and ArgonV"),
    "raf-se5a": BARANGER,
    "rumpler-c4": MGG8,
    "siemens-schuckert-d4": ("x-plane", "Gasthood"),
    "sopwith-camel": ("flightgear", "AJ MacLeod and Vivian Meazza"),
    "sopwith-dolphin": MGG8,
    "sopwith-pup": MGG8,
    "sopwith-snipe": MGG8,
    "sopwith-strutter": MGG8,
    "sopwith-triplane": ("x-plane", "BSquared18"),
    "spad-s13": ("x-plane", "Paolo Matricardi"),
    "spad-s7": BARANGER,
    "staaken-r6": MGG8,
}
CENTRAL_NATIONS = ("germany", "austria-hungary")


def strip_comments(text):
    """Returns text without its `//` comments, leaving the contents of strings alone."""
    out = []
    i = 0
    in_string = False
    while i < len(text):
        c = text[i]
        if in_string:
            out.append(c)
            if c == "\\" and i + 1 < len(text):
                out.append(text[i + 1])
                i += 1
            elif c == '"':
                in_string = False
        elif c == '"':
            in_string = True
            out.append(c)
        elif text.startswith("//", i):
            while i < len(text) and text[i] != "\n":
                i += 1
            continue
        else:
            out.append(c)
        i += 1
    return "".join(out)


def readme_rows(readme):
    """Returns {title: (debut, overview)} from the README's `| Aircraft | Debut | Overview |` tables."""
    rows = {}
    in_table = False
    for line in readme.read_text(encoding="utf-8").splitlines():
        if not line.startswith("|"):
            in_table = False
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if cells[:3] == ["Aircraft", "Debut", "Overview"]:
            in_table = True
        elif in_table and len(cells) == 3 and cells[1].isdigit():
            rows[cells[0]] = (int(cells[1]), cells[2])
    return rows


def main():
    aircraft_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else AIRCRAFT_DIR
    readme = Path(sys.argv[2]) if len(sys.argv) > 2 else README
    rows = readme_rows(readme)

    roster = []
    for path in sorted(aircraft_dir.glob("*/aircraft.json")):
        data = json.loads(strip_comments(path.read_text(encoding="utf-8")))
        title = data["title"]
        if "gasVolume" in data:
            continue
        if title not in rows:
            sys.exit(f"{path}: {title!r} has no row in {readme}")
        debut, overview = rows[title]
        model = data.get("model", path.parent.name)
        if model not in SOURCES:
            sys.exit(f"{path}: say in SOURCES where the model of {model} came from")
        source, maker = SOURCES[model]
        roster.append({
            "id": path.parent.name,
            "title": title,
            "team": "central" if data["nations"][0] in CENTRAL_NATIONS else "entente",
            "debut": debut,
            "crew": data["crew"],
            "power": data["power"],
            "maxSpeed": data["maxSpeed"],
            "ceiling": data["ceiling"],
            "overview": overview,
            "model": model,  # another's, for one that flies on its airframe
            "source": source,
            "maker": maker,
        })

    roster.sort(key=lambda a: (TEAMS.index(a["team"]), a["debut"], a["title"]))

    OUTPUT.parent.mkdir(exist_ok=True)
    OUTPUT.write_text(json.dumps(roster, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{len(roster)} aircraft -> {OUTPUT}")

    sections = json.loads(strip_comments((aircraft_dir.parent.parent / "docs" / "credits.json").read_text(encoding="utf-8")))
    makers = next(s["credits"] for s in sections if s["section"] == "Aircraft")
    CREDITS.write_text(json.dumps(makers, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{len(makers)} makers -> {CREDITS}")


if __name__ == "__main__":
    main()
