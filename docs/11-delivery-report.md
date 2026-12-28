# 11 · Showroom delivery report

## Review the build

| Experience | Evidence |
| --- | --- |
| Homepage | [Desktop](../output/final/Home-Desktop.png) · [Phone](../output/final/Home-Phone.png) |
| Interactive Arc | [Studio screenshots](../output/phase-1/Arc-Studio.png) · [Assembly and finish recording](../output/phase-1/Arc-Studio.mp4) |
| Customer workflow | [Walkthrough](../output/final/Customer-Walkthrough.mp4) · [Product](../output/final/Product-Desktop.png) · [Planner](../output/final/Planner-Desktop.png) · [Request](../output/final/Request-Desktop.png) |
| Staff sign-in | [Desktop](../output/final/Staff-Sign-In-Desktop.png) · [Phone](../output/final/Staff-Sign-In-Phone.png) |
| Staff workflow | [Walkthrough](../output/final/Showroom-Desk-Walkthrough.mp4) · [Overview](../output/final/Desk-Desktop.png) · [Prepared quotation](../output/final/Quotation-Desktop.png) |
| Mobile | [Catalogue](../output/final/Catalogue-Phone.png) · [Planner](../output/final/Planner-Phone.png) · [Staff overview](../output/final/Desk-Phone.png) |

## Implementation

The public route opens on the approved room-led homepage. The Arc construction animation lives in the Design studio and supports accessible camera presets, blueprint and exploded modes, and matching still views on devices without WebGL. Living room artwork has three lighting studies. Each of the other rooms has one.

The catalogue seeds twelve clearly labelled samples. The interactive planner stores measurements in centimetres and converts for display. The quote builder retains names, SKUs, finish choices, prices and sample notes. Unpriced, stale and custom items remain pending until staff review. The WhatsApp action prepares a copyable draft. Quote requests can be sent to the sample inbox on the same origin by choosing **Copy to showroom demo**.

The staff desk manages sample product records, sizes, availability, prices, finish options, image ordering and archive status. It tracks enquiries and generates separate printable quotations. Revised offers retain previous terms. Archived items disappear from browsing while snapshots remain in earlier requests and offers.

The demo uses a versioned browser storage adapter. Stock, saved pieces, plans and staff records are scoped to the current browser profile. Images selected by staff are reduced in size and stored with sample data. Browser quotas apply, and temporary writes report when storage is unavailable. This implementation uses browser-local persistence in place of the proposed IndexedDB design.

## Verification results

- TypeScript, ESLint and the Vite production build passed.
- All seven Chromium tests passed. The suite covered room markers, product routes, search, saved finishes, the room planner, quote drafts, the customer-to-staff handoff, catalogue validation and archiving, and the mobile layout and WebGL fallback.
- Final checks verified that a customer can change a finish directly in the quote and combine matching items. An uploaded Arc cover appears in the customer gallery and the rendered chair angles remain available. Staff sign-in checks cover invalid credentials, deep-link return, tab-scoped sessions and sign-out. The opening curtains replay on a full reload and respect reduced motion.
- The worked example displayed PKR 310,000 in known customer estimates. With a PKR 40,000 table price and a PKR 10,000 staff discount, the prepared offer displayed PKR 340,000. That total remained available in the first revision after creating a new draft.
- Vite code-splits the planner, desk and 3D viewer. The renderer chunk is about 134 kB gzip and triggers the default size warning before compression. The catalogue image and studio still routes work without loading the renderer.
- Checks ran against a local production build in Chromium. Benchmarks on the requested physical iPhone and MacBook, Safari, and assistive technology remain pending.

For setup and handover, open the [technical README](../README.md) and [deployment guide](10-deployment.md).
