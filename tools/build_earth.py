"""Build the Earth maps (img/earth.jpg, img/earth-lights.jpg) from public sources.

img/earth.jpg packs three maps into one 4096 x 2048 picture, read by the screen pass in js/field.js:
  red   = height of the land  (NASA Blue Marble: Next Generation topography, GEBCO data)
  green = land (255) or sea (0), with a soft edge  (Natural Earth 1:110m land outlines, data/earth-coast.json,
          joined with every point NASA's height map puts above about 25 m)
  blue  = clouds  (NASA Blue Marble clouds, 2048 px, scaled up)
img/earth-lights.jpg = city lights  (NASA Black Marble 2016, grayscale, 3 km)

Sources, fetched once into a folder of your choice (not kept in the project):
  https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/topography/gebco_08_rev_elev_5400x2700.jpg
  https://assets.science.nasa.gov/content/dam/science/esd/eo/content-feature/bluemarble/images/cloud_combined_2048.jpg
  https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/144000/144897/BlackMarble_2016_3km_gray.jpg
Pages: science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/topography-bathymetry-maps,
  .../the-blue-marble-true-color-global-imagery-at-1km-resolution/, .../earth-at-night/maps
Natural Earth (naturalearthdata.com) is in the public domain. NASA asks to be named as the source.

Usage:  uv run --with pillow --with numpy python tools/build_earth.py <folder with the three NASA files>
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

Image.MAX_IMAGE_PIXELS = None
W, H = 4096, 2048
ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1])


def grey(name, size=(W, H)):
    return np.asarray(Image.open(SRC / name).convert("L").resize(size, Image.LANCZOS)).astype(np.float64)


# land: the outlines drawn at twice the size (even-odd, so lakes cut out of land stay water), then halved for a soft edge
S = 2
mask = Image.new("1", (W * S, H * S), 0)
for ring in json.loads((ROOT / "data/earth-coast.json").read_text()):
    one = Image.new("1", mask.size, 0)
    ImageDraw.Draw(one).polygon([((lon + 180) / 360 * W * S, (90 - lat) / 180 * H * S) for lon, lat in ring], fill=1)
    mask = ImageChops.logical_xor(mask, one)
outline = np.asarray(mask.convert("L").resize((W, H), Image.BOX)).astype(np.float64)

elev = grey("gebco_08_rev_elev_5400x2700.jpg")  # 0..255 for 0..6400 m
land = np.maximum(outline, np.where(elev >= 1.5, 255.0, 0.0))
land = np.asarray(Image.fromarray(land.astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))).astype(np.float64)

# height: NASA's metres, spread over the same range the shader was tuned on (a gentle curve lifts the lowlands)
height = np.clip((elev / 255.0) ** 0.75 * 255.0, 0, 255) * (land / 255.0)

clouds = grey("cloud_combined_2048.jpg")

packed = np.dstack([height, land, clouds]).round().astype(np.uint8)
Image.fromarray(packed, "RGB").save(ROOT / "img/earth.jpg", quality=88, optimize=True)

# city lights: averaging 13500 px down to 4096 dims single towns, so a square-root curve brings them back
lights = grey("BlackMarble_2016_3km_gray.jpg")
lights = np.clip((lights / 255.0) ** 0.5 * 255.0, 0, 255).round().astype(np.uint8)
Image.fromarray(lights, "L").save(ROOT / "img/earth-lights.jpg", quality=86, optimize=True)

print("land share", round(float((land > 127).mean()), 3))
for name in ("earth.jpg", "earth-lights.jpg"):
    print(name, (ROOT / "img" / name).stat().st_size, "bytes")
