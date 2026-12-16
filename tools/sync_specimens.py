"""Bring the site's specimens up to date with the Nature / Code asset atlas.

    python3 tools/sync_specimens.py          copy every plate js/specimens.js lists, fresh from the atlas
    python3 tools/sync_specimens.py --check  change nothing; say what is out of date and what is new

The atlas lives in workspaces/fui-dashboards/src/library. The site keeps its own copy in specimens/,
so it still works when published on its own. Only the files the site lists are copied, plus the two
helpers every plate needs (plate-kit.js, palettes.js, and facts-ledger.js for the core plates' rules and parameters).
When a 3D plate is listed, the 3D engine comes too (three-stage.js, overt-engine.js, three.js and its glTF loader),
and the Earth globes' coastline data, which the plates fetch as ./data/earth-coast.json, goes to the site's own data/.
New plates in the atlas are listed, never added: to use one, add a line to SPECIMENS in js/specimens.js and run this again.
"""
from __future__ import annotations

import argparse
import filecmp
import re
import shutil
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
ATLAS = SITE.parent.parent / "fui-dashboards" / "src" / "library"
HELPERS = ["plate-kit.js", "palettes.js", "facts-ledger.js"]
HELPERS_3D = ["three-stage.js", "overt-engine.js", "vendor/three.module.min.js", "vendor/three.core.min.js",
              "vendor/GLTFLoader.js", "vendor/BufferGeometryUtils.js", "data/earth-coast.json"]


def target(rel: str) -> Path:
    """Where a file of the atlas goes in the site: data beside the page, everything else in specimens/."""
    return SITE / rel if rel.startswith("data/") else SITE / "specimens" / rel


def listed() -> list[str]:
    text = (SITE / "js" / "specimens.js").read_text(encoding="utf-8")
    return sorted(set(re.findall(r"file:\s*'([^']+)'", text)))


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--check", action="store_true", help="change nothing, only report")
    args = ap.parse_args()
    if not ATLAS.is_dir():
        print(f"The atlas is not where it should be: {ATLAS}")
        return 1

    plates = listed()
    files = HELPERS + (HELPERS_3D if any("plates-3d-" in f for f in plates) else []) + plates
    stale, missing = [], []
    for rel in files:
        src, dst = ATLAS / rel, target(rel)
        if not src.exists():
            missing.append(rel)
            continue
        if not dst.exists() or not filecmp.cmp(src, dst, shallow=False):
            stale.append(rel)
            if not args.check:
                dst.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(src, dst)

    used = {Path(f).name for f in files}
    new = sorted(p.name for p in (ATLAS / "plates" / "generated").glob("plate*.js") if p.name not in used)

    verb = "out of date" if args.check else "updated"
    print(f"{len(stale)} {verb}: {', '.join(stale) or 'none'}")
    if missing:
        print(f"Listed but gone from the atlas: {', '.join(missing)}")
    print(f"{len(new)} plates in the atlas the site does not use yet:")
    for n in new:
        print(f"  {n}")
    return 1 if (args.check and stale) or missing else 0


if __name__ == "__main__":
    sys.exit(main())
