# 09 · Phase 1 review

**The Twin Hour · Local implementation · 28 December 2026**

[Desktop](../output/phase-1/Twin-Hour-Desktop.png) · [Phone](../output/phase-1/Twin-Hour-Phone.png) · [Studio](../output/phase-1/Arc-Studio.png) · [3D studio recording](../output/phase-1/Arc-Studio.mp4)

## What to try

1. Visit the showroom in a fresh browser profile to see the walnut screens open. Move the sun dial from Morning through Sunset to Evening. Open the sofa or chair from its marker or the room's piece list.
2. Explore the four-room courtyard or use the matching room list. Try the Daylight and Espresso interface themes. Each room has a fixed illustrated view. The living room has three aligned lighting studies, and the other rooms each have one labelled lighting study.
3. Open the Design studio. Replay the blueprint assembly, orbit the chair, choose a camera preset, zoom and reset the view. Combine Blueprint and Explode to inspect the frame. Choose a wood and fabric, then save the variant and revisit it under Selection.
4. Switch to Still view and compare the same finishes from the three-quarter and side angles. The viewer also enters this mode when WebGL is unavailable. The chair, dimensions and materials are illustrative.

The MP4 shows the actual browser-rendered studio with a controlled animation clock. It covers the opening assembly, part separation, blueprint mode, a side view, finish changes and saving a variant. Its playback speed is independent of GPU throughput.

## Verification

| Check | Result |
| --- | --- |
| TypeScript and Vite production build | Passed using Node.js 24. |
| Room layout | Headless Chromium passed the four-room check without horizontal overflow at 320 × 568, 402 × 874, 768 × 1024, 874 × 402, 1024 × 768 and 1440 × 900 CSS pixels. |
| Input and accessibility | Verified touch navigation, keyboard light stops, menu focus and Escape, keyboard orbit and reset, reduced-motion opening and model views, and selection persistence after reload. |
| Recovery | Verified retry after a failed room image. Verified matching stills after WebGL context loss and when WebGL initialization was blocked. |
| Initial assets | Main JS measured 69.58 kB gzip, with 5.97 kB gzip of homepage CSS. The first phone room image is about 56 kB. The three living-room images are loaded for the dial. Courtyard and joinery artwork load near the viewport. |
| 3D loading and idle rendering | Browser resource requests confirmed the viewer was deferred until inspection. The renderer sets a pixel-ratio cap of 1.5 for narrow canvases or 2 for wide canvases. An earlier check of the same renderer observed no draw calls after animation settled. |
| Deferred bundle | Three.js and the renderer add 134.32 kB gzip on inspection. Vite reports the renderer chunk at 521.31 kB before compression, slightly above the default warning threshold. |
| Physical devices | Safari, VoiceOver and sustained orbit performance on the specified iPhone and Mac remain pending. The responsive checks used Chromium with emulated viewports and software WebGL. |

## Review boundary

The room guide is a sample layout. The implemented piece panels and local selection demonstrate discovery and configuration. The searchable catalogue, shareable product routes, interactive room fit planner, quote workflow and showroom management are specified in the design pack for later phases. Review Phase 1 before beginning Phase 2.

The build and test servers bind to loopback. The public site, DNS and hosting configuration were left untouched.
