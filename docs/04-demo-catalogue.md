# 04 / The twelve-piece catalogue

**Design data only · 12 fictional products · 9 available · 3 unavailable**

Use these records to rehearse product discovery, finish changes, room planning and quotation. Every size, material, price and stock state is illustrative. Keep a visible **Demo catalogue** label on the collection, detail pages, staff view and printouts.

## The room register

Read dimensions as **width × depth × height in centimetres**. Prices are whole Pakistani rupees per item. **Request** means the price is unknown. An unavailable item may still have a sample price.

| Room | Product | SKU | W × D × H | PKR | Demo status |
| --- | --- | --- | --- | ---: | --- |
| Living | Crescent Sofa | DEMO-CRE-01 | 238 × 104 × 78 | 180,000 | Available |
| Living | Orbit Coffee Table | DEMO-ORB-01 | 120 × 62 × 34 | Request | Available |
| Living | Arc Lounge Chair | DEMO-ARC-01 | 84 × 82 × 76 | 65,000 | Available |
| Bedroom | Cove Bed | DEMO-COV-01 | 190 × 218 × 108 | 155,000 | Available |
| Bedroom | Line Bedside Table | DEMO-LIN-01 | 48 × 40 × 52 | 24,000 | Available |
| Bedroom | Vault Wardrobe | DEMO-VAU-01 | 180 × 62 × 220 | Request | Unavailable |
| Dining | Pavilion Dining Table | DEMO-PAV-01 | 180 × 90 × 76 | 125,000 | Available |
| Dining | Reed Dining Chair | DEMO-REE-01 | 50 × 56 × 84 | 28,000 | Available |
| Dining | Flute Sideboard | DEMO-FLU-01 | 155 × 45 × 82 | 96,000 | Unavailable |
| Workspace | Ridge Desk | DEMO-RID-01 | 140 × 70 × 75 | 78,000 | Available |
| Workspace | Loft Bookcase | DEMO-LOF-01 | 96 × 35 × 185 | Request | Available |
| Workspace | Axis Desk Chair | DEMO-AXI-01 | 58 × 60 × 88 | 42,000 | Unavailable |

## Materials and choices

The first entry in each finish column is the default. A dash hides that control. The listed combinations share the same illustrative unit price. Requests in the last column require showroom review and move the affected line to **Price on request** until priced.

| Piece | Category | Design description | Wood finish | Upholstery | Special request |
| --- | --- | --- | --- | --- | --- |
| Crescent | Sofa | A curved fabric seat on a low timber plinth | Natural walnut, dark walnut | Ivory, olive, charcoal | Overall width |
| Orbit | Coffee table | An oval timber top over a recessed base | Natural walnut, oak | — | Top length |
| Arc | Lounge chair | A sculpted timber frame with separate upholstered cushions and copper pins | Natural walnut, dark walnut, oak | Cognac, ivory, olive, charcoal | Seat height |
| Cove | Bed | A curved fabric headboard above a timber surround | Oak, natural walnut | Ivory, charcoal | Mattress opening |
| Line | Bedside table | A shallow drawer within a timber case | Oak, natural walnut, dark walnut | — | Drawer pull |
| Vault | Wardrobe | Full-height timber doors with recessed handles | Dark walnut, oak | — | Internal shelves |
| Pavilion | Dining table | A broad timber top on two end supports | Natural walnut, oak | — | Top width |
| Reed | Dining chair | A slender timber back and upholstered seat | Natural walnut, dark walnut | Ivory, olive | Seat height |
| Flute | Sideboard | A long timber cabinet with fluted fronts | Dark walnut, natural walnut | — | Shelf spacing |
| Ridge | Desk | A slim timber desktop with a rear cable slot | Oak, natural walnut | — | Cable slot position |
| Loft | Bookcase | Open timber shelves with a low cupboard | Natural walnut, oak | — | Shelf spacing |
| Axis | Desk chair | A timber frame with a wraparound upholstered back | Dark walnut, oak | Charcoal, cognac | Arm height |

## One record from room to quote

| Field | Arc Lounge Chair example | Rule |
| --- | --- | --- |
| Identity | `prod-arc`, `DEMO-ARC-01`, `arc-lounge-chair` | Each row uses a stable ID from its three-letter code and a unique SKU. Start with the hyphenated lowercase name as the slug. Preserve the URL on rename. |
| Discovery | `living`, Lounge chair, Arc Lounge Chair | Room drives the floorplan. Category drives filtering. Store the description independently. |
| Dimensions | Width 84, depth 82, height 76 | Store positive measurements in cm. Use width and depth for the floorplan. |
| Finishes | `natural-walnut` and `cognac` | Store stable IDs for defaults and allowed values. An olive selection changes only the upholstery ID. For unupholstered pieces, omit the upholstery choice. |
| Pricing | PKR 65,000, available, active | Store an unknown price as `null`. Keep availability distinct from whether the record is archived. |
| Gallery | Cognac appears in the room. Ivory and olive appear in studies. | Each image needs an ordered position, alt text, finish IDs and source classification. Label concept art. Never relabel an ivory image as olive. |
| Model | Arc is the proposed Blueprint demonstrator | Leave the model reference empty until the asset exists. A validated model needs a fallback still and named frame and upholstery materials. |
| Relationships | `prod-cre` and `prod-orb` | For this sample set, suggest the other two pieces in the same room. Omit archived references. |
| Configuration | Natural walnut, olive, two units | A saved variant links the product and finish IDs. Keep requested changes and quantities separate from catalogue defaults. |

## Check the handoff

1. **Browse.** All four rooms start with three pieces each. Available-only filtering yields nine. A search for `DEMO-ARC-01` yields one. The three request-only prices belong to Orbit, Vault and Loft.
2. **Edit.** Change Arc to unavailable in the demo. The catalogue still shows twelve pieces, with eight available. The shopper can ask about availability. Existing quote lines keep their recorded choices and show a review notice.
3. **Archive.** Archive Arc. The active catalogue now has eleven pieces. Remove the marker and update the room count. Preserve the copied enquiry and any staff quotation as historical snapshots.
4. **Restore.** Confirm a full demo reset. Restore all twelve original records, including the cognac default for Arc. Repeat the [customer walkthrough](03-customer-experience.md) to recover the PKR 310,000 known subtotal.
