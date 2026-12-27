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
        })
        # one that flies on another's airframe, whose model is the other's
        if "model" in data:
            roster[-1]["model"] = data["model"]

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
