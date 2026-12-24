# Bifrost Jewellery

Fine diamond jewellery, natural and lab-grown. Spec: `BIFROST_JEWELLERY_AGENTS_DOCS_PLAN.md`.

```bash
npm install
npm run dev    # http://localhost:3000
```

Current state: homepage, 22 pieces in 9 categories, custom ring designer, custom brief and guides. Bag and checkout work in test mode. No database or booking yet.

**Placeholders:** prices and specifications in `src/lib/catalog.ts` and the address in `src/lib/boutique.ts`. Nothing on the pages marks them, so replace them before launch. Set `SAMPLE_DATA` to `false` only then; until that, live payment keys are ignored.

## Images, video and 3D

Stills and video come from the Blender model in `tools/render`; the browser builds the same ring in `src/lib/ring`. Needs Python 3.13 with `bpy` and `numpy`.

```bash
python tools/render/stills.py solitaire out.png 1200 1500 96   # also: bands, pave, plain, macro, pendant, stones, boutique
python tools/render/catalogue.py grills out.png 1000 1250 48          # every other piece; names are in the file
python tools/render/hero.py out.png 1920 1080 160              # hero still
python tools/render/hero.py frames/ 1280 720 44 0 60 120       # first half of the loop; play it back in reverse for the rest
```

## Payments

Copy `.env.example` to `.env.local` and set a Midtrans **sandbox** server key to try the real payment page. On Vercel, add the same variable under Settings, Environment Variables, then redeploy. Do not take live payments before orders are stored in a database.

## Custom requests by email

Set `RESEND_API_KEY`, `CUSTOM_EMAIL_TO` and `EMAIL_FROM` (see `.env.example`) and redeploy. Without them the form opens the visitor's own email app with the text filled in.
