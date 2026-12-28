# Twin City Furniture

**The Twin Hour** is the local Phase 1 showroom. Walnut screens open on a living room overlooking the Margalla Hills. Changing the time of day changes the light. The courtyard map leads to four interiors, and the Arc Lounge Chair opens in an interactive studio.

## Run the showroom

Use Node.js 24 and npm. Run these commands from the project directory.

```sh
npm ci
npm run dev -- --port 5173
```

Open [the local showroom](http://127.0.0.1:5173/). Try the three light settings, then choose **Design studio** in the header or menu. In the studio, use **Blueprint** and **Explode** together, switch to oak and olive, and save the configuration. **Still view** offers two rendered angles for every finish combination.

```sh
npm run typecheck
npm run build
npm run preview
```

The production build is written to `dist/`. The local preview uses loopback and carries a noindex directive.

## Review the design and implementation

- [Phase 1 review and verification](docs/09-phase-1-review.md)
- [Desktop screenshot](output/phase-1/Twin-Hour-Desktop.png) · [Phone screenshot](output/phase-1/Twin-Hour-Phone.png) · [Studio screenshot](output/phase-1/Arc-Studio.png)
- [3D studio recording](output/phase-1/Arc-Studio.mp4) · [Original homepage motion study](design/phase-0/twin-hour/The-Twin-Hour.mp4)
- [Offline design guide](Showroom-Guide.html) · [20-page design book](output/pdf/Twin-City-Furniture-Design-Book.pdf)
- [Creative direction](docs/01-creative-direction.md) · [Homepage and motion](docs/02-twin-hour.md) · [Customer journey](docs/03-customer-experience.md) · [Catalogue specification](docs/04-demo-catalogue.md)
- [Staff workflows](docs/05-showroom-management.md) · [Architecture](docs/06-architecture.md) · [Release criteria](docs/07-verification-and-release.md) · [Dealer walkthrough](docs/08-dealer-walkthrough.md)

## Project layout

| Location | Responsibility |
| --- | --- |
| `src/main.tsx` | Navigation, themes, courtyard map, detail panels and browser-local selection |
| `src/Scene.tsx` | Opening motion, room artwork, calibrated hotspots and lighting dial |
| `src/data.ts` | Four concept rooms, sample pieces and Arc finishes |
| `src/viewer/` | Lazy-loaded Three.js renderer, original Arc geometry, materials and accessible controls |
| `public/images/` | Responsive WebP interior studies and 24 rendered chair stills |
| `design/` and `docs/` | Design source, concept art, provenance and specifications |

The room scenes are AI-generated concept illustrations. The Arc is an original procedural 3D model with illustrative dimensions and finishes. [Room artwork prompts](design/guide/rooms/prompts.md) and [original Twin Hour prompts](design/phase-0/twin-hour/studies/prompts.md) document the imagery.

Phase 1 is ready for review. The catalogue workflows, room fit planner and quotation tools are planned for Phase 2. Showroom management is planned for Phase 3. The current preview uses browser-local preferences and saved variants.
