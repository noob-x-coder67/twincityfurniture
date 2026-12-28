# 02 · The Twin Hour

**Homepage and motion specification · Proposed interaction**

[Play the 11-second motion study](../design/phase-0/twin-hour/The-Twin-Hour.mp4) · [Open the looping preview](../design/phase-0/twin-hour/The-Twin-Hour.gif)

The film demonstrates a possible customer gesture. The brief opening plays when the homepage loads, including after a full reload. People choose when to change the light, inspect furniture or switch rooms. Never tie lighting to an inferred visitor location or a live weather feed.

## First screen

The opening room is Living. Use Morning for the introductory reveal. The sunset view is the editorial cover and the poster for the film. Remember the last explicit choice in this browser when storage works. Offer a visible route back to the default. Returning to the homepage through in-app navigation restores the scene without replaying the shutters. A full reload plays them again unless reduced motion is enabled.

| Area | Behaviour |
| --- | --- |
| Header | TC returns home. Collections, Design studio, Room planner and Our story are real links. Selection shows the number of saved configurations. The menu holds all destinations and the theme control. |
| Headline | Keep “From imagination to your home.” as selectable text with an immediately available Explore collections link. Keep the Islamabad / Rawalpindi line subtle. |
| Room | Pin the three illustrated pieces to stable points on the same camera view. Give every pin a product name. The floor lamp and accessories are scenery. |
| Lower rail | Previous and Next switch rooms. Show the room name, position in the set, the sun control and the number of linked pieces. |
| Below the room | Offer the four-room map, an invitation to inspect the Arc chair and a route to plan a room. Finish with Our story, Contact and the separately labelled Management demo. |

## The film, shot by shot

| Preview time | What happens | Interaction rule |
| --- | --- | --- |
| 0–1.76 s | Paired walnut screens fold out. The title settles on the wall. | Draw the poster and header first. The first input skips remaining motion and still performs its intended action. |
| 1.76–3.25 s | The three furniture markers and controls settle. | Hold indefinitely in the live experience. Announce the room and piece count once. |
| 3.25–5.12 s | The recording moves the sun from Morning to Sunset. | Follow horizontal drag. Tapping a label takes the same route. |
| 5.12–5.98 s | A held sunset shows the sofa edge and timber. | Do not start a timer. Preserve the selected product. |
| 5.98–7.92 s | The recording moves into Evening as the lamp glows. | Keep product IDs, prices, camera position and layout fixed. |
| 7.92–11.00 s | The pointer reaches the sofa. A short preview identifies Crescent Sofa. | Open a named detail link with one tap and provide a close button. Keep the full room list available. |

The looping GIF starts at sunset and closes the screens to repeat. That closing movement is for the loop only. The 11-second MP4 is the reference for the first visit. The mockups show simulated controls and concept art.

## A dial anyone can use

Use a three-position control with **Morning**, **Sunset** and **Evening**. Arrow keys step between stops, Home and End reach the limits, and the accessible value names the lighting state. Preview the blend during a drag. Commit the nearest stop on release. Cancel returns to the last committed stop. Provide buttons for the three states so exact pointing is optional.

Anchor the dial to the room, independent of page scroll. Keep vertical scrolling available on touch. Show a selected glyph and text, retain keyboard focus after a change and announce the resulting value once. If another light has not loaded, keep the last valid frame. A failed frame gets a retry action. Avoid flashing through a white background.

## Product markers and the room list

The 1600 × 1000 living-room board places pins at the following reference coordinates. They are relative to the original scene. Recalculate the offset from the actual crop. A pin outside the visible area moves to the list rather than pointing at the wrong furniture.

| Piece | Reference point in px | Product destination |
| --- | --- | --- |
| Crescent Sofa | 842, 569 | `/products/crescent-sofa` |
| Orbit Coffee Table | 803, 786 | `/products/orbit-coffee-table` |
| Arc Lounge Chair | 1457, 730 | `/products/arc-lounge-chair` |

Use a labelled button for each pin. Show a compact preview with the product name, concept label and detail link. Open one preview at a time. Close with Escape, a close control or a deliberate outside tap. Retain a normal tab sequence for an inline preview. A modal bottom sheet traps focus until closed and returns focus to the trigger. Persist the room and chosen light in history when a detail page opens.

**View all 3 pieces** opens the same products as a conventional text list. Refetch availability from the catalogue. Remove archived markers and recalculate the count. An unavailable piece may remain visible with its status. If no products remain, show the room name and a working link to Collections.

## The phone layout

![Mobile home, room list and inspection controls](../design/guide/boards/mobile.png)

Use the scene as a landscape window within a portrait layout. Keep the dial beneath it so fingers do not cover the products. The list remains reachable without opening a marker. On a shorter phone, reduce the stage height and spacing first. Allow controls to flow below the fold. In landscape, use a compact header and place controls under the image if they obstruct the furniture. Avoid locking orientation.

The menu opens as two panels meeting at a lap joint in 240 ms. On a phone the links travel as a single panel with the same joint detail. Focus the close control, make the page behind inert, keep Tab in the panel and restore focus when it closes. Follow a real link by moving focus to the new page title.

## Layered motion

| Interaction | Proposed timing | Low-motion alternative |
| --- | --- | --- |
| Room change | 450 ms along one horizontal axis. Carry the light to the next room when available. | Change directly. A room with one study labels its available light. |
| Floor plan | 480 ms approach to the chosen room. Back restores the overview and selected link. | Open the category immediately. |
| Swatches | 180 ms material transition. Leave other surfaces and camera fixed. | Replace the material instantly. |
| Product view | 320 ms to a preset angle. Stop on drag or new input. | Snap to the angle. |
| Catalogue | 140 ms image lift on pointer focus, 180 ms section entrance on first view. | Use a stationary underline and visible text. |

## Form in Motion at product level

The Arc is the first model study. Start the **Blueprint to Reality** sequence on an explicit inspection. A 0.20 s grid locates the feet. Draw the frame to 0.65 s, separate components to 1.05 s, join rails and cushions to 1.65 s, reveal materials to 2.20 s and finish controls by 2.40 s. Offer Skip and Replay. The requested control must respond even during playback.

Allow a full horizontal turn, bounded elevation, zoom between fitted overview and close inspection, and front, side, rear and three-quarter presets. Reset restores the default framing. Keep material versus blueprint and assembled versus exploded independent. Preserve finishes, use part-specific pivots and expand framing to avoid clipping separated components.

Reduced motion starts fully assembled. For a slow device or unavailable WebGL, use a labelled gallery with alternate views, finish names, dimensions and all catalogue actions. Expose no inert 3D controls. Pause rendering when hidden, offscreen or idle. Load close-up textures and 3D only after intent.
