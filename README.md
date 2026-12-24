# Bifrost Jewellery

Fine diamond jewellery, natural and lab-grown. Spec: `BIFROST_JEWELLERY_AGENTS_DOCS_PLAN.md`.

```bash
npm install
npm run dev    # http://localhost:3000
```

Current state: homepage only. No database, catalogue, checkout or booking yet.

## Images, video and 3D

All of it comes from one Blender model in `tools/render`. Needs Python 3.13 with `bpy` and `numpy`.

```bash
python tools/render/stills.py solitaire out.png 1200 1500 96   # also: bands, pendant, stones, boutique
python tools/render/hero.py out.png 1920 1080 160              # hero still
python tools/render/hero.py frames/ 1280 720 44 0 60 120       # first half of the loop; play it back in reverse for the rest
python tools/render/export_web.py public/3d/solitaire.bin      # model for the browser
```
