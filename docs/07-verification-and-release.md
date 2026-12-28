# 07 / Verification and release

**Planned checks · No application test results yet**  
Use this sheet to record evidence against a specific build. For each check, capture the commit, device, browser, viewport, expected result, observation and a screenshot or trace. Mark an unrun check as pending.

## Review gates

| Phase | Review evidence | Decision |
| --- | --- | --- |
| 0 · Direction | The Twin Hour mockups and motion study, earlier explorations, product storyboard and specifications | Approve the room-led homepage and the placement of Blueprint to Reality before implementation. |
| 1 · Signature experience | Working homepage, navigation, both visual themes, a genuine 3D demonstrator, a short recording and performance evidence | Review the opening, model controls and fallback before expanding the catalogue. |
| 2 · Customer tools | Demonstrations of collection browsing, product sharing, configuration, planning, selection and quote preparation | Review the complete customer journey. |
| 3 · Staff tools | Synthetic dashboard, catalogue edits, enquiry handling, quotation revision and printable output | Review both sides of the local handoff. |
| 4 · Verification | TypeScript, lint, tests, production build, browser regression results, desktop and mobile captures, clips, delivery report, technical README and deployment guide | Review delivery. Public release requires separate approval. |

Stop for review at each gate. Commit each approved milestone in the separate TwinCityFurniture repository. Keep the coming-soon project as the backup. Leave the existing remote, domain, DNS and hosting untouched.

## Two journeys to repeat

### Customer · Can I get it in olive?

- [ ] Start a fresh demo. Interrupt the walnut shutters. The collections link responds immediately. Switch Morning → Sunset → Evening, then change the interface theme. The room, selected piece and finish stay intact.
- [ ] Use the three living-room pins and matching text links. Each pair opens the same product. Check all four room links, search by SKU, combine filters, sort and clear an empty result. Reload a shared product URL without signing in.
- [ ] On the Arc chair, inspect all sides, test both zoom limits, choose a preset and reset. Try blueprint and exploded states independently. Set olive upholstery and natural walnut. Return from the viewer and verify both labels.
- [ ] Plan a 420 × 360 cm room. An 84 × 82 cm chair turns to an 82 × 84 cm footprint at 90°. Change units and back without moving it. Test edge contact, overlap and crossing a wall. Save, reload and compare the positions.
- [ ] Request one Crescent Sofa, two olive Arc chairs and one Orbit Coffee Table. Expect **PKR 310,000** for priced items and a pending table price. Confirm the same names, SKUs, quantities, choices and sample notes in the request, printout and WhatsApp draft. No message leaves the device.

### Dealer · Can I prepare the quote?

- [ ] From the reset dataset, verify 12 products, 9 available, 3 unavailable, 4 open enquiries and 2 pending quotations. Use **Copy to showroom demo** once on the customer request. Find the linked enquiry E-005 in the same browser profile.
- [ ] Follow New enquiry → Contacted → Quotation prepared → Negotiating → Order confirmed → Closed. Check open counts against the first four states. Staff status changes never imply a message was sent.
- [ ] Price the Orbit at PKR 40,000. Verify PKR 350,000 before discount and **PKR 340,000** after a PKR 10,000 discount. Block preparation with missing prices or an excessive discount. Print, revise, then compare the original with the new revision.
- [ ] Count Draft, Prepared and Shared as pending. Check Accepted, Declined and Expired separately. A state change must update the relevant list and count.
- [ ] Add, edit, preview and archive a separate sample item. Change its image, category, dimensions, options, price and stock. Check public visibility, stale selections and earlier quote history. Confirm reset restores only the demo.

## Device and failure checks

| Test condition | Pass condition |
| --- | --- |
| iPhone 16 Pro in Safari, tablet in both orientations, MacBook Pro M1 in Safari and Chrome | Test real hardware where available. Distinguish emulation in the report. Browser bars, rotation and safe areas leave controls reachable. No horizontal page spill at 320, 402, 768, 1024 or 1440 CSS pixels. |
| Keyboard, touch and VoiceOver | Logical focus order, clear focus indicator, named controls, 44 px touch targets, visible selected state and alternatives for every drag. Dialogs contain focus, close with Escape and return focus. Check contrast in both themes and all light settings. |
| Reduced motion or disabled WebGL | Show the open room and finished piece immediately. Allow direct light and view selection. Keep stills, dimensions, named finishes and enquiry actions usable. |
| Slow network, missing image, missing model, empty lists | Reserve media space, offer recovery without losing work, keep text links usable and explain the next step in empty catalogue, selection and quotation states. |
| Reload, conflicting edits, blocked storage | Preserve valid records, identify unsaved work, prevent duplicate copies and require confirmation before reset. |

## Performance targets

These are proposed budgets to measure on a cold production build. Record transferred bytes, first usable controls, active frame rate and idle rendering. Repeat with a warm cache and a throttled connection.

| Measure | Target | If exceeded |
| --- | --- | --- |
| First-route JavaScript | ≤180 KiB compressed, excluding deferred 3D | Split staff, planner and viewer bundles. Verify they stay out of the first request. |
| First mobile room image | ≤300 KiB | Export responsive AVIF or WebP. Defer alternate lighting states until the first image is usable. |
| Each inspection model | ≤3 MiB GLB | Simplify hidden geometry, reuse materials and compress textures. Measure any external dependencies separately. |
| Viewer pixel ratio | Cap at 1.5 on mobile and 2 on desktop | Reduce resolution before sacrificing controls. |
| Movement | Sustain at least 30 fps during a ten-second orbit | Reduce shadow cost and texture resolution. Offer a still if movement remains slow. Stop continuous rendering when idle, offscreen or hidden. |

## Static delivery plan

1. **Build locally.** Reproduce dependencies from the lockfile. Run type checking, lint, business-rule tests, the production build and browser journeys. Inspect the output for secrets, raw source assets, temporary recordings, design files and private data. Include only optimized, approved runtime media.
2. **Check routes.** Prepare a separate Cloudflare Pages project only after hosting approval. Pre-render the known public product routes for link previews. Test direct visits, refreshes, nested routes and missing assets against [Pages routing behaviour](https://developers.cloudflare.com/pages/configuration/serving-pages/). Keep a clear missing-product recovery path.
3. **Keep previews private.** Use access controls for any authorized preview. Keep indexing off with a robots meta directive or response header. Avoid blocking crawlers from reading the directive on publicly reachable pages. See [Google’s noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing).
4. **Review metadata.** Prepare a favicon, unique titles and descriptions, Open Graph images and clean canonical URLs on the approved host. Keep the sitemap unpublished until launch approval. Exclude demo, quote, selection, saved layouts, filtered duplicates and unpublished items. Keep synthetic offers and unverified claims out of metadata.
5. **Release and recover.** Preserve the previous approved build, configuration and route list. After explicit release approval, check public routes, privacy, printing and contact settings. If a critical check fails, restore the last working build of the new project under the approved release plan. Otherwise withdraw the failed preview. Verify the restored routes and record the incident. Never repoint the live domain as part of a demo rollback.

Related documents include [architecture](06-architecture.md), [customer workflows](03-customer-experience.md) and [showroom management](05-showroom-management.md).
