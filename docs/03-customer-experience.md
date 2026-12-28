# 03 / The customer experience

**Phase 0 · Proposed journeys and acceptance checks · Fictional data**

> “Can I see the chairs in olive, and would two of them fit beside that table?”

The customer can answer the first question in the studio and explore the second in a measured plan. A single request then carries the chosen fabric, quantities and remaining question to the showroom demo.

## 01 / Find a piece

On **The Twin Hour** at `/`, the light changes while the furniture stays put. Select the chair at sunset and the same chair should still be selected at dusk. Open its marker, follow **Arc Lounge Chair** to `/products/arc-lounge-chair`, then use Back to restore the room, light and focus. **View all 3 pieces** provides a list for customers who skip the animation or cannot use the scene.

| Destination | Customer action | Expected result |
| --- | --- | --- |
| `/collections` | Choose a room in the cutaway or use a text link | The view moves into that collection. Reduced motion opens it directly. |
| `/collections/{room}` | Choose `living`, `bedroom`, `dining` or `workspace` | Keep the room, query, category, availability and sort order in the URL. Restore the result position after visiting a product. |
| `/products/{slug}` | Open or share a product without signing in | Show the gallery, SKU, description, labelled dimensions, materials, availability, price status, customization choices and related items. Offer **Save**, **Add to quote**, **Check fit** and **Enquire**. |
| `/studio` | Choose a piece and compatible finishes | Show the same product, choices and price status used on its detail page. Retain the configuration on return. |

Search names and SKUs without regard to case or outer spaces. Combine active filters. Offer alphabetical order and both price directions. Place unpriced pieces after known prices in either direction. An empty result offers **Clear filters**. An empty room offers **All collections**. Missing media keeps the product name, dimensions and actions visible. An unavailable product still offers an enquiry and alternatives.

## 02 / See the difference

The living room shows **natural walnut and cognac**. In the studio, keep the frame and switch the seat to **Olive**. Update the fabric only. Preserve the camera, room light and frame. Display the swatch name, selection mark and a reminder to check a physical sample.

**Inspect in 3D** opens the Arc construction study when its model is ready. Provide rotation, bounded zoom, camera presets and reset. Blueprint and exploded views work independently. With reduced motion, start assembled. If 3D fails, keep a labelled still and the choices. If a matching still is missing, label the pictured finish explicitly and show the selected swatch separately.

**Save** keeps a configuration in `/selection`. **Add to quote** adds a line to `/quote`. Editing one saved variant leaves other variants untouched. Two matching olive chairs can share a line with quantity two. A cognac chair needs a separate line. Merge only when the product, finishes, requested dimensions and customization notes match. Keep quantities positive and whole. Use **Remove** to delete a line. Duplicating a chair in a plan leaves quote quantities unchanged.

## 03 / Test the footprint

Open `/planner` with a selected product or add one from the catalogue. Enter room width and length, then check each footprint. A custom width or depth applies to that placement only. The customer must explicitly carry a requested size into a quote for price confirmation.

Keep measurements in centimetres. One inch equals 2.54 cm and one foot equals 30.48 cm. Round for display only. Draw both axes at the same scale. Let customers drag or enter centre coordinates, rotate in quarter turns, duplicate and remove pieces. Label dimensions and show a readable warning beside the affected item.

### Worked plan · 420 × 360 cm

Measure *x* to the right and *y* down from the top-left corner. Rotation is clockwise around each centre. The last two columns give the footprint after rotation.

| Piece | Centre (x, y) cm | Turn | Horizontal span, cm | Vertical span, cm |
| --- | --- | --- | --- | --- |
| Crescent Sofa | (210, 76) | 0° | 91–329 | 24–128 |
| Orbit Coffee Table | (210, 202) | 0° | 150–270 | 171–233 |
| Arc Lounge Chair, left | (64, 202) | 90° | 23–105 | 160–244 |
| Arc Lounge Chair, right | (356, 202) | 270° | 315–397 | 160–244 |

The table sits 43 cm from the sofa and 45 cm from either chair. These gaps describe this drawing only. They do not certify walking clearance, door swing, delivery access or comfort. Show **Approximate layout. Measure your space before ordering.**

| Check | Expected outcome |
| --- | --- |
| Move the left chair to (130, 202) | Its right edge reaches 171 cm. Flag a 21 cm overlap with the table. |
| Move it to (109, 202) | Edges touch at 150 cm. There is no overlap and zero clearance. |
| Move it to (35, 202) | The left edge sits 6 cm outside the room. Name the boundary and distance. |
| Enter zero, a negative number or an empty required measurement | Explain the error and preserve the last valid drawing. |
| Save, switch units twice, then reload | Restore all four instances, their rotations and the original dimensions without cumulative rounding. If saving fails, keep the current drawing and say it is unsaved. |

## 04 / Prepare a request

**Illustrative customer copy · PKR · No payment due**

| Item and SKU | Chosen finish | Qty | Unit estimate | Line estimate |
| --- | --- | ---: | ---: | ---: |
| Crescent Sofa · DEMO-CRE-01 | Natural walnut, ivory | 1 | 180,000 | 180,000 |
| Arc Lounge Chair · DEMO-ARC-01 | Natural walnut, olive | 2 | 65,000 | 130,000 |
| Orbit Coffee Table · DEMO-ORB-01 | Natural walnut | 1 | On request | Pending |

**Known subtotal · PKR 310,000**

The showroom must confirm the Orbit price and the final total.

> Please confirm the Orbit price and an olive fabric sample.

Update the subtotal after each edit. Only include lines with known prices. If every price is pending, display **Price on request** in place of a numeric total. Apply no customer discount. Prompt for review when prices, finishes or availability change. Keep unresolved lines visible and explain what needs confirmation.

**Print** includes the demo label, SKUs, choices, quantities, estimates, pending lines and notes. **Prepare WhatsApp draft** previews the same information with a copy action. Leave the recipient unset and external sending disabled.

**Copy to showroom demo** creates a local enquiry, E-005 after a fresh reset, for a staff member to review. Repeating the action on the same request opens the existing enquiry. The [staff quotation](05-showroom-management.md) is a separate record.

## 05 / Leave and return

**Enquire** prefills the product SKU and selected choices in a local draft. `/about` describes the design concept. `/contact` explains the demonstration and offers a local enquiry. Use fictional notes only. Collect no real contact details. Never show an unverified address, phone number or delivery promise.

An empty selection or quote links back to collections. Clearing a layout leaves saved configurations and quote lines intact. A confirmed full demo reset restores the [twelve sample products](04-demo-catalogue.md) and removes local changes. Explain that another browser or device cannot retrieve these records.
