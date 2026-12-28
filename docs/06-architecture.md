# 06 / How the showroom fits together

**Proposed architecture · Phase 0**  
The Twin Hour preview illustrates a customer journey. The planned application, storage and production services below have yet to be built.

## One chair across five views

The chair pin in the living room points to product `prod-arc`. Its public link uses `/products/arc-lounge-chair`. The quote prints `DEMO-ARC-01`. A visitor can swap cognac for olive, turn the chair in a plan and request two of them. The room lighting, viewing angle and number of chairs in the plan never silently change that request.

| View | Data it owns | What crosses the boundary |
| --- | --- | --- |
| The Twin Hour | Room, light setting, active pin | Product ID and a return location |
| Product and studio | Frame and upholstery choices | Product ID, allowed finish IDs and selected options |
| Planner | Room dimensions, units, individual placements | A copy of each footprint and its configuration |
| Selection and quote | Saved variants, quantities, notes | An explicit request with a snapshot of each line |
| Showroom demo | Enquiries, quotations and revisions | A printable seller quotation with its own reference |

## Routes and responsibilities

| Route | Responsibility |
| --- | --- |
| `/` | Render the opening room, controls and conventional links before loading optional effects. |
| `/collections` and `/collections/{room}` | Share one result set between the floorplan and list. Room keys are `living`, `bedroom`, `dining` and `workspace`. Preserve search, filters and sort in the URL. |
| `/products/{slug}` and `/studio` | Resolve the same product record, finish combinations and optional Drawing Room viewer. Recover gracefully from an unknown slug or missing model. |
| `/planner` | Convert units, test bounds and overlaps, and draw the plan to a common scale. |
| `/selection` and `/quote` | Keep saved items separate from requested quantities. Generate print and draft text from the same validated lines. |
| `/about` and `/contact` | Show approved business information. Keep live channels disabled until verified and approved. |
| `/demo` | Load a separate staff workspace on demand. Label every view and printout as synthetic. |

## Build boundaries

Use React and TypeScript with Vite. Before adding dependencies, inspect the repository and choose compatible releases. Record the runtime, package manager and lockfile. Prefer native transitions for panels. Add an animation library only where coordinating a sequence warrants it.

1. **Presentation** owns navigation, focus, visual themes and input. Customer pages and staff screens share accessible controls and formatting. Each loads independently.
2. **Business rules** calculate dimensions, allowed configurations, stock visibility, quote totals and status transitions without drawing a screen or reading browser storage.
3. **Repositories** expose operations for catalogue, media, saved layouts, selections, enquiries and quotations. Validate records on both read and write. Return distinct results for missing, invalid, stale and unsaved data.
4. **Storage adapters** implement those operations. Start with browser storage. A future server adapter must pass the same business scenarios before a switch.

Keep the brand, room scenes, units, currency, locale, approved channels and feature availability in a showroom configuration. A new dealer gets a separate data namespace and media inventory. Use the same calculations and controls across dealers.

## Scene and asset contract

**The Twin Hour.** Use three aligned views from a locked camera. Record each pin as a product ID and normalized coordinates per crop. Map it to the displayed image after sizing. When a crop hides an item, retain its text link in the room list. A light change affects only the scene. Preserve the selected product and interface theme. Keep the last good image visible during loading or failure.

**The Drawing Room.** Load Three.js through React Three Fiber only for a model-enabled inspection. Provide a still first. Use a named mesh group per moving component, explicit assembly positions, offsets and pivots, and independent frame and upholstery material slots. Check the model in metres against catalogue dimensions in centimetres, with its floor contact at zero. Fit the camera to both assembled and exploded bounds. Restore the current finish after leaving blueprint mode.

**From concept to inventory.** Register the rights holder, permitted use, product ID, verified measurements, descriptive text, fallback image, finish IDs and file revision. Check material scale, grain direction, lighting, shadows, seams and phone rendering. Replace each illustrative image or model only after dealer review. Keep the concept label wherever synthetic content remains.

## Local demonstration

Use a versioned IndexedDB database per showroom for synthetic records and image blobs. Seed the 12 products and sample work queues once. Keep only lightweight preferences such as theme in local storage. A demo runs in one browser profile on one origin. Clearing site data may remove every saved change. Devices do not sync.

| Event | Required behaviour |
| --- | --- |
| Save or edit | Require unique SKU and slug, valid references, positive finite dimensions and whole positive quantities. Keep unknown prices null and priced amounts in whole PKR. Recalculate totals from the validated items. |
| Another tab updates a record | Compare revisions before saving. Offer reload or review of the pending edit. Keep previous quotations intact. |
| Copy to showroom demo | Save the request and linked enquiry together. Reuse the request ID on retries to avoid duplicates. No network delivery occurs. |
| Storage blocked, full or corrupt | Keep the last readable records. Preserve unsaved work in memory and mark it temporary. Offer retry or an explicit reset. Never claim a failed save succeeded. |
| Reset | Explain the data that will be lost, require confirmation, then reseed only this showroom’s demo records. |

Use fictional names and sample notes only. Keep real customer information, phone numbers, private files and credentials out of the demo. Exclude notes, draft contents and saved plans from URLs and analytics.

## Future production boundary

Treat a live operation as a separate project decision. Start with a clean database and import only dealer-approved catalogue and media. Leave all demo leads and quotations behind.

- **Data model.** In Supabase or an equivalent backend, relate showrooms and staff memberships to products, variants, media, enquiries, quotations, revisions, lines and activity history. Enforce unique SKUs per showroom and prevent references across showrooms.
- **Access.** Authenticate staff. Limit visitors to published catalogue fields. Authorize staff by membership and job function for each operation. Restrict grants, apply [row-level policies](https://supabase.com/docs/guides/database/postgres/row-level-security) to exposed tables and enforce [media access policies](https://supabase.com/docs/guides/storage/security/access-control). Keep privileged credentials on the server.
- **Requests.** A dedicated submission service validates allowed fields, product availability, pricing, discounts and duplicate requests. Store related changes together. Log the actor and revision for staff changes. Review consent, retention, deletion and recovery before accepting any personal data.
- **Cutover.** Test two independent showrooms, anonymous browsing, staff permissions, revoked access and recovery from a backup. Confirm that an old quotation still prints the same lines after a price edit. Activate production only after approval.

Continue to [verification and release](07-verification-and-release.md).
