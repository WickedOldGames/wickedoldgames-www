"""Cuts the hangar page's aircraft out of screenshots of the game's aircraft viewer.

    pictures.py SCREENSHOTS assets/aircraft [WIDTH]

SCREENSHOTS holds one for each aircraft, `<id>-01.jpg`, taken at 3840 x 2160 with `viewAircraft <id> 325 14 1.8`. Each
is cut out of the viewer's plain backdrop, onto nothing, and written as `<id>.webp`. It needs Pillow, numpy and scipy.

The backdrop is one flat color, so a pixel is the backdrop where it matches it closely, in the gaps between the wings
and the wires too. Only the pixels beside it are blended: a gray aircraft keeps its own gray. The viewer's panel, at the
top right, is cut away first, and an aircraft that touches it is an error.
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage


def cut_out(path):
    """The aircraft of the screenshot at `path`, cropped, on nothing; None if it touches the viewer's panel."""
    image = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    h, w, _ = image.shape
    back = np.median(image[int(h * .9):, :].reshape(-1, 3), axis=0)

    # the panel is whatever is joined to the top right corner
    solid = np.abs(image - back).max(axis=2) > 10
    labels, _ = ndimage.label(ndimage.binary_closing(solid, iterations=2))
    panel = labels[int(h * .02), int(w * .98)]
    if panel:
        held = labels == panel
        rows, cols = np.nonzero(held)
        if cols.min() < w * .69 or rows.max() > h * .41:
            return None
        image[ndimage.binary_dilation(held, iterations=4)] = back

    apart = np.abs(image - back).max(axis=2)
    clear = ndimage.binary_opening(apart <= 6, iterations=1)
    edge = ndimage.binary_dilation(clear, iterations=2) & ~clear
    alpha = np.where(clear, 0., 1.)
    alpha[edge] = np.clip((apart[edge] - 4) / 36, 0, 1)
    solid = alpha[..., None]
    color = np.where(solid > .02, (image - back * (1 - solid)) / np.maximum(solid, .02), 0)

    rows, cols = np.nonzero(alpha > .5)
    pad = int(.01 * w)
    box = (max(cols.min() - pad, 0), max(rows.min() - pad, 0), min(cols.max() + pad, w), min(rows.max() + pad, h))
    rgba = np.dstack((np.clip(color, 0, 255), alpha * 255)).round().astype(np.uint8)
    return Image.fromarray(rgba, "RGBA").crop(box)


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    screenshots, out = Path(sys.argv[1]), Path(sys.argv[2])
    width = int(sys.argv[3]) if len(sys.argv) > 3 else 720
    out.mkdir(parents=True, exist_ok=True)

    failed = 0
    for path in sorted(screenshots.glob("*-01.jpg")):
        name = path.stem[:-3]
        aircraft = cut_out(path)
        if aircraft is None:
            print(f"{name}: it touches the viewer's panel; take it again from farther off")
            failed += 1
            continue
        aircraft = aircraft.resize((width, round(aircraft.height * width / aircraft.width)), Image.LANCZOS)
        aircraft.save(out / f"{name}.webp", quality=84, method=6)
        print(f"{name}: {aircraft.width} x {aircraft.height}")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
