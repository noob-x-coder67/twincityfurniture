# 05 / Showroom management

**Phase 3 specification · Proposed staff route `/demo` · Synthetic records only**

The staff view should answer three questions at the counter. Which pieces are available? Which enquiries need a reply? Which quotations still need a decision?

## A working desk for the dealer

Use a narrow walnut rail with **Overview**, **Catalogue**, **Enquiries** and **Quotations**. Set the working area on warm ivory. Reserve copper for the current section and the next action. Give statuses text labels. Keep quantities and money right-aligned with tabular numerals.

On a phone, move navigation into the same sliding frame used in the showroom. Replace wide rows with a name, status and next action. Opening a record reveals its details. Keep **Preview as customer** and **Back to showroom** distinct.

Display **Demo · Sample records · Saved in this browser** on every screen. Use fictional reference numbers in place of customer names. Exclude real contact data from forms, notes, images and printouts.

### Overview after a reset

| Measure | Example | Counting rule and destination |
| --- | ---: | --- |
| Catalogue | 12 | Active products. Open the full list. |
| Available | 9 | Active products marked available. Show the matching rows. |
| Unavailable | 3 | Active products marked unavailable. Open the stock review list. |
| Open enquiries | 4 | Count the first four stages below. Show the oldest waiting first. |
| Pending quotations | 2 | Count each quotation once if its current revision is Draft, Prepared or Shared. |

Below the totals, list recently updated products by last saved change, newest first. Show the thumbnail, SKU, name, availability and change time. An empty list should offer **Add product**. All figures come from the same local records as their linked views.

## Catalogue operations

1. **Add or edit.** Search by name or SKU. Keep an immutable internal ID. Require a unique SKU across active and archived records, name, room, category, description, material and positive width, depth and height in centimetres.
2. **Set the offer.** Choose a positive price in whole PKR or **Price on request**. Clear the numeric amount for the latter. Set availability separately. Select valid frame and upholstery choices, defaults and customization options. A table can omit upholstery.
3. **Arrange images.** Add, replace, reorder or remove approved sample images. Choose a cover and supply descriptive alternative text. Provide move buttons alongside drag. A failed upload preserves the old image. A missing image shows the product name and a placeholder.
4. **Preview and save.** Preview the draft in the customer detail layout. Save only after validation. Cancel preserves the previous record. Refresh the local collection, product page, room markers and dashboard after a successful save.
5. **Archive or restore.** Confirm archiving. Hide the item from new selections and related products. Preserve existing enquiry and quotation lines. Flag unavailable, archived or changed items in open selections for review. Restore only after checking price, finishes and stock.

## Enquiries

**Copy to showroom demo** creates a local enquiry from the request. Carry over SKUs, quantities, selected finishes, notes and price status. A single-product question can start a record without a quote. Keep the original request intact. Reopening the same saved request should return to its existing enquiry.

| Stage | What staff record |
| --- | --- |
| New enquiry | Check the requested pieces and identify missing prices or finishes. |
| Contacted | Record a simulated clarification, such as a fabric sample request. |
| Quotation prepared | Link a priced revision ready for review. |
| Negotiating | Record a requested change and revise the offer when needed. |
| Order confirmed | Record explicit demo confirmation against an accepted revision. |
| Closed | Record the outcome, including enquiries that ended without an order. |

Allow an enquiry to close at any stage. Keep a dated history of changes. Neither a status update nor a printed sheet sends a message, reserves stock or takes payment.

## Quotations

Create an itemized draft from an enquiry or directly from the catalogue. Staff can add or remove lines, edit quantities and unit prices, change supported finishes, and record customization notes. An override affects this quotation only. Require positive whole quantities and at least one line. Resolve all missing prices and requested changes to dimensions before applying a discount or preparing a final offer.

**Worked example · All amounts in PKR**

After a reset, the first new request creates **E-005**. Its note reads “Please confirm the Orbit price and an olive fabric sample.” Opening a new quotation creates **Q-003**, revision 1.

| Item | SKU | Finish | Qty | Staff unit price | Line amount |
| --- | --- | --- | ---: | ---: | ---: |
| Crescent Sofa | DEMO-CRE-01 | Natural walnut, ivory | 1 | 180,000 | 180,000 |
| Arc Lounge Chair | DEMO-ARC-01 | Natural walnut, olive | 2 | 65,000 | 130,000 |
| Orbit Coffee Table | DEMO-ORB-01 | Natural walnut | 1 | 40,000 | 40,000 |
| **Priced subtotal** | | | | | **350,000** |
| Fixed discount | | | | | −10,000 |
| **Illustrative offer** | | | | | **340,000** |

The customer request still shows **PKR 310,000** for known prices and a pending table price. Entering PKR 40,000 for the table completes the staff subtotal. A fixed discount must fall between zero and that subtotal. Keep whole rupees in this example. Do not infer tax, delivery fees or warranty terms.

| Quotation status | Behaviour |
| --- | --- |
| Draft | Save incomplete work. Label any preview with unresolved prices as a draft. |
| Prepared | Validate every line, save a dated revision and allow printing. |
| Shared | Record a simulated handover manually. Printing alone leaves the status unchanged. |
| Accepted | Freeze the accepted revision and remove it from pending work. Confirm the order separately. |
| Declined | Retain the proposal and outcome for reference. |
| Expired | Mark an unaccepted offer as expired. Review prices before issuing a replacement. |

When terms change after preparation, copy the current offer to a new numbered draft under the same quotation ID. Retain past revisions with their original prices and finishes. Print the chosen revision with **DEMO**, date, reference, line items, notes, subtotal, discount, total and status. Repeat table headings across pages and keep totals together. Exclude internal notes and interface controls.

## Checks before showing the demo

| Action | Expected result |
| --- | --- |
| Mark one available product unavailable | 12 active products, 8 available and 4 unavailable. Restore it to return to 9 and 3. |
| Save a duplicate SKU or invalid dimension | Focus the invalid field. Keep the previous catalogue entry intact. |
| Copy the sample request twice, then create one draft | 5 open enquiries and 3 pending quotations, including E-005 and Q-003. |
| Leave Orbit unpriced or enter a discount above PKR 350,000 | Keep the offer in Draft and explain the blocking field. |
| Print the prepared example, then revise its quantities | The original printout remains reproducible at PKR 340,000. Both revisions together count as one quote. |
| Accept Q-003, then confirm its order | Pending quotations return to 2. Open enquiries return to 4 after order confirmation. |
| Storage becomes unavailable | Warn that edits cannot persist. Keep unsaved changes visible and offer a retry. |

The demo has no cross-device sync or authenticated staff access. A confirmed **Reset demo** restores sample data in this browser only. A production service would require authenticated staff, scoped permissions, validated writes, durable storage and a separate deployment decision.
