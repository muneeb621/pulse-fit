# PulseFit — Presentation Deck

**PulseFit is a product by Team Rylen — a four-person team led by Rylen.**

The cinematic **PulseFit Product Dossier** is delivered as a landscape Word document:

- `../../PulseFit_Product_Dossier.docx` — 19 pages, 16:9, full-bleed
- `../../PulseFit_Product_Dossier.pdf` — the same deck, ready to present

This folder contains the editable source used to build it.

## What is here

| File | Purpose |
|---|---|
| `slides.html` | The 19 slide designs, 1600 × 900 px each |
| `shots/` | Real, authenticated screenshots captured from the running app |
| `render.js` | Renders every slide to a 2× JPEG with headless Chrome |
| `build-docx.js` | Packs the rendered pages into the full-bleed `.docx` |
| `package.json` | Local build tooling |

## Rebuild

Requirements: Node 18+, Google Chrome, and the app running at `http://localhost:5173` only if you want to refresh screenshots.

```bash
cd docs/presentation
npm install
npm run render     # writes ./render/slide-01.jpg … slide-19.jpg
npm run docx       # writes ./PulseFit_Product_Dossier.docx
```

To export the PDF, open the `.docx` in Word and use **Save As → PDF**, or run the Word COM command documented in the project notes. The delivered PDF was exported by Word, so every page is exactly 13.333 × 7.5 in.

## Editing

- **Copy and brand** live directly in `slides.html` (search for `Team Rylen`). Only the collective team brand and founder/lead Rylen are shown — individual team members stay private.
- **Screenshots** can be recaptured from the live app; `capture.js` in the build workspace logs in as the demo member and admin accounts.
- **Colours** follow the product: lime `#c8f751`, mint `#5eead4`, near-black `#060906`, Sora + Inter + JetBrains Mono.
- After editing, run `npm run render && npm run docx` and re-export the PDF.

> The `.docx` is intentionally image-based so the typography and layout survive on any machine. Edit the HTML, not the Word file, if you need changes.
