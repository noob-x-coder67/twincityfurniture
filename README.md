# Twin City Furniture

**The Twin Hour** opens on a room overlooking the Margalla Hills. Turn the sun dial, browse through the courtyard and take the Arc chair from blueprint to finished wood and fabric. The customer can check a footprint and prepare a quote request. The showroom desk turns that request into a priced, printable quotation.

## Run locally

Use Node.js 24 and npm. From this directory:

```sh
npm ci
npm run dev -- --port 5173 --strictPort
```

Open [the showroom](http://127.0.0.1:5173/) or [the showroom desk](http://127.0.0.1:5173/demo).

**Staff demo login** · Username `staff` · Password `TwinCityDemo!`

The public sample credentials unlock the staff interface in the current tab. This browser-only gate is for a static demo with synthetic records. Production access requires server-side authentication.

| Route | What it does |
| --- | --- |
| `/` | The Twin Hour, room map, furniture markers and 3D inspection |
| `/collections` | Room and category filters, SKU search, stock filter and sorting |
| `/products/arc-lounge-chair` and `/studio` | Shareable product details, finish selection, Arc assembly and still views |
| `/planner` | Scaled floor plan with drag, numeric placement, rotation, overlap checks and saving |
| `/selection` and `/quote` | Saved configurations, quantities, customization, printable request and WhatsApp draft |
| `/about` and `/contact` | Concept story and local sample enquiries |
| `/demo` | Overview, catalogue editing, enquiry stages and quotation revisions |

## Verify and deliver

```sh
npm run lint
npm run build
npx playwright install chromium
npm test
```

The production build is written to `dist/`. See the [delivery report](docs/11-delivery-report.md) for browser results and the [deployment guide](docs/10-deployment.md) for preview settings.

- [Offline design guide](Showroom-Guide.html) · [Design book](output/pdf/Twin-City-Furniture-Design-Book.pdf)
- [Customer walkthrough](output/final/Customer-Walkthrough.mp4) · [Showroom desk walkthrough](output/final/Showroom-Desk-Walkthrough.mp4) · [Arc 3D recording](output/phase-1/Arc-Studio.mp4)
- [Catalogue](output/final/Catalogue-Desktop.png) · [Room planner](output/final/Planner-Desktop.png) · [Showroom desk](output/final/Desk-Desktop.png) · [Phone previews](output/final/)

## Source layout

| Location | Responsibility |
| --- | --- |
| `src/main.tsx` and `src/Scene.tsx` | Homepage, navigation, room transitions, product markers |
| `src/shop/` | Storefront routes, catalogue and quote calculations, browser storage |
| `src/staff/` | Staff dashboard, product editing, enquiry workflow and quote revisions |
| `src/viewer/` | Lazy Three.js renderer, original Arc model, materials and controls |
| `public/images/` | WebP room illustrations and rendered fallback chair views |
| `tests/` | Production-build browser journeys |
| `design/` and `docs/` | Design source, specs, provenance and verification |

The room scenes are AI-generated concept illustrations. The Arc is an original procedural model. Furniture, dimensions, stock, prices and enquiries are illustrative. [View the room artwork prompts](design/guide/rooms/prompts.md). Use sample information only. Records, edits and layouts are saved in the current browser profile. The quote workflow prepares copyable text and local records without sending messages or taking payment.
