import { useState } from 'react'
import { ArrowUpRight, Plus, Printer, X } from 'lucide-react'
import { fabrics, woods } from '../data'
import {
  activeProducts,
  choiceLabel,
  date,
  defaults,
  enquiryStages,
  lineFrom,
  money,
  now,
  offerRevision,
  pricedSubtotal,
  reference,
  type Enquiry,
  type Line,
  type Offer,
  type Revision,
} from '../shop/model'
import { change, useShop } from '../shop/store'
import { go, Link } from '../shop/router'
import { Actions, Heading, Modal, PrintSheet } from '../shop/ui'

function newOffer(enquiry?: Enquiry) {
  let created = ''
  change((db) => {
    const existing = enquiry && db.offers.find((offer) => offer.enquiry === enquiry.id)
    if (existing) {
      created = existing.id
      return db
    }
    created = reference('Q', db.offers.length)
    const offer: Offer = {
      id: created,
      enquiry: enquiry?.id,
      revisions: [
        {
          num: 1,
          status: 'Draft',
          date: now(),
          discount: 0,
          notes: enquiry?.notes ?? '',
          lines: structuredClone(enquiry?.lines ?? []),
        },
      ],
    }
    return { ...db, offers: [offer, ...db.offers] }
  })
  go('/demo/quotations?record=' + created)
}
export function EnquiriesDesk({ url }: { url: URL }) {
  const { db } = useShop()
  const [filter, setFilter] = useState('open')
  const [memo, setMemo] = useState('')
  const [error, setError] = useState('')
  const entry = db.enquiries.find((e) => e.id === url.searchParams.get('record'))
  const [status, setStatus] = useState<Enquiry['status']>()
  if (entry) {
    const related = db.offers.filter((offer) => offer.enquiry === entry.id)
    const target = status ?? entry.status
    function update() {
      if (!entry) return
      if (
        target === 'Quotation prepared' &&
        !related.some((offer) => offerRevision(offer).status !== 'Draft')
      ) {
        setError('Prepare a linked quotation first.')
        return
      }
      if (
        target === 'Order confirmed' &&
        !related.some((offer) => offerRevision(offer).status === 'Accepted')
      ) {
        setError('Accept a linked quotation before confirming the order.')
        return
      }
      if (target === entry.status && !memo.trim()) return
      change((db) => ({
        ...db,
        enquiries: db.enquiries.map((item) =>
          item.id === entry.id
            ? {
                ...item,
                status: target,
                history: [
                  ...item.history,
                  { time: now(), label: [target, memo.trim()].filter(Boolean).join(' · ') },
                ],
              }
            : item,
        ),
      }))
      setMemo('')
      setError('')
    }
    return (
      <>
        <Link className="back-link" href="/demo/enquiries">
          ← Enquiries
        </Link>
        <Heading title={'Enquiry ' + entry.id} eyebrow={'Sample request · ' + date(entry.created)}>
          <span className="status-pill">{entry.status}</span>
        </Heading>
        <div className="desk-detail-grid">
          <div>
            {entry.lines.length ? (
              <PrintSheet
                title="Customer request"
                reference={entry.id}
                time={entry.created}
                lines={entry.lines}
                notes={entry.notes}
              />
            ) : (
              <div className="empty-note">
                <h2>Customer question</h2>
                <p>{entry.notes}</p>
              </div>
            )}
            <Actions>
              <button className="button" onClick={() => newOffer(entry)}>
                {related.length ? 'Open staff quotation' : 'Create quotation'} <ArrowUpRight size={17} />
              </button>
            </Actions>
            {related.map((offer) => (
              <Link key={offer.id} className="text-action" href={'/demo/quotations?record=' + offer.id}>
                {offer.id} · {offerRevision(offer).status} ↗
              </Link>
            ))}
          </div>
          <aside className="edit-section">
            <h2>Stage and notes</h2>
            <label className="field">
              Enquiry stage
              <select
                value={target}
                onChange={(e) => {
                  setStatus(e.target.value as Enquiry['status'])
                  setError('')
                }}
              >
                {enquiryStages.map((stage) => (
                  <option key={stage}>{stage}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Staff note
              <textarea
                rows={3}
                value={memo}
                maxLength={450}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="Example: Sample requested"
              />
            </label>
            <button className="button" onClick={update}>
              Save enquiry update
            </button>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <h3>Activity</h3>
            <ol className="timeline">
              {[...entry.history].reverse().map((item, i) => (
                <li key={i}>
                  <small>{date(item.time)}</small>
                  {item.label}
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </>
    )
  }
  const entries = db.enquiries
    .filter(
      (e) =>
        filter === 'all' || (filter === 'open' ? enquiryStages.indexOf(e.status) < 4 : e.status === filter),
    )
    .sort((a, b) => a.created.localeCompare(b.created) || a.id.localeCompare(b.id))
  return (
    <>
      <Heading title="Enquiries" eyebrow="Sample customer requests" />
      <div className="staff-filters">
        <label className="field">
          Show
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="open">Open enquiries</option>
            <option value="all">All enquiries</option>
            {enquiryStages.map((stage) => (
              <option key={stage}>{stage}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="desk-rows">
        {entries.map((item) => (
          <Link className="desk-row" key={item.id} href={'/demo/enquiries?record=' + item.id}>
            <div>
              <h2>{item.id}</h2>
              <p>{item.lines.map((l) => l.name).join(', ') || item.notes}</p>
            </div>
            <span className="desk-date">{date(item.created)}</span>
            <span>
              {item.lines.length} {item.lines.length === 1 ? 'line' : 'lines'}
            </span>
            <span className="status-pill">{item.status}</span>
            <ArrowUpRight size={18} />
          </Link>
        ))}
      </div>
      {!entries.length && <p className="empty-note">There are no enquiries in this view.</p>}
    </>
  )
}

function QuoteEditor({ offer }: { offer: Offer }) {
  const { db } = useShop()
  const current = offerRevision(offer)
  const products = activeProducts(db.products)
  const [draft, setDraft] = useState(current)
  const [selected, setSelected] = useState(current.num)
  const [newItem, setNewItem] = useState(products[0]?.id ?? '')
  const [preview, setPreview] = useState(false)
  const [status, setStatus] = useState('')
  const revision = offer.revisions.find((item) => item.num === selected) ?? current
  const editable = revision.num === current.num && current.status === 'Draft'
  const sheet = editable ? draft : revision
  const subtotal = pricedSubtotal(sheet.lines)
  const pending = sheet.lines.some((item) => item.unit === null)
  const replace = (next: Revision) =>
    change((db) => ({
      ...db,
      offers: db.offers.map((item) =>
        item.id === offer.id
          ? {
              ...item,
              revisions: item.revisions.map((row) => (row.num === next.num ? next : row)),
            }
          : item,
      ),
    }))
  const updateLine = (id: string, patch: Partial<Line>) =>
    setDraft((d) => ({ ...d, lines: d.lines.map((line) => (line.id === id ? { ...line, ...patch } : line)) }))
  function save(prepare: boolean) {
    if (!draft.lines.length) {
      setStatus('Add an item before saving the quotation.')
      return
    }
    if (
      draft.lines.some(
        (line) =>
          !Number.isInteger(line.qty) ||
          line.qty < 1 ||
          line.qty > 999 ||
          (line.unit !== null &&
            (!Number.isInteger(line.unit) || line.unit <= 0 || line.unit > 1_000_000_000)),
      )
    ) {
      setStatus('Enter whole quantities from 1 to 999 and positive whole rupee prices.')
      return
    }
    if (
      !Number.isInteger(draft.discount) ||
      draft.discount < 0 ||
      draft.discount > subtotal ||
      (pending && draft.discount > 0)
    ) {
      setStatus('Enter a discount within the subtotal after resolving every price.')
      return
    }
    if (prepare && pending) {
      setStatus('Resolve every unit price before preparing the quotation.')
      return
    }
    const next: Revision = { ...draft, status: prepare ? 'Prepared' : 'Draft', date: now() }
    replace(next)
    setDraft(next)
    setStatus(prepare ? 'Quotation prepared.' : 'Draft saved.')
  }
  function revise() {
    const copy: Revision = { ...structuredClone(current), num: current.num + 1, status: 'Draft', date: now() }
    change((db) => ({
      ...db,
      offers: db.offers.map((item) =>
        item.id === offer.id ? { ...item, revisions: [...item.revisions, copy] } : item,
      ),
    }))
    setDraft(copy)
    setSelected(copy.num)
    setStatus('New draft created. Earlier revisions are retained.')
  }
  const allowed: Revision['status'][] =
    current.status === 'Prepared'
      ? ['Shared', 'Accepted', 'Declined', 'Expired']
      : current.status === 'Shared'
        ? ['Accepted', 'Declined', 'Expired']
        : []
  return (
    <>
      <Link className="back-link" href="/demo/quotations">
        ← Quotations
      </Link>
      <Heading title={'Quotation ' + offer.id} eyebrow="Sample offer">
        <span className="status-pill">{revision.status}</span>
      </Heading>
      <div className="room-tabs">
        {offer.revisions.map((item) => (
          <button
            type="button"
            key={item.num}
            aria-pressed={item.num === selected}
            onClick={() => {
              setSelected(item.num)
              setStatus('')
            }}
          >
            Revision {item.num}
          </button>
        ))}
        {offer.enquiry && (
          <Link href={'/demo/enquiries?record=' + offer.enquiry}>Enquiry {offer.enquiry} ↗</Link>
        )}
      </div>
      <div className="desk-detail-grid">
        <section className="edit-section">
          {editable ? (
            <>
              <h2>Line items</h2>
              {draft.lines.map((line) => {
                const product = db.products.find((p) => p.id === line.productId)
                return (
                  <div className="staff-quote-line" key={line.id}>
                    <div className="staff-line-title">
                      <div>
                        <small>{line.sku}</small>
                        <strong>{line.name}</strong>
                      </div>
                      <button
                        className="icon-button"
                        aria-label={'Remove ' + line.name}
                        onClick={() =>
                          setDraft((d) => ({ ...d, lines: d.lines.filter((row) => row.id !== line.id) }))
                        }
                      >
                        <X size={17} />
                      </button>
                    </div>
                    <div className="field-pair">
                      <label className="field">
                        Quantity
                        <input
                          type="number"
                          min="1"
                          max="999"
                          value={line.qty || ''}
                          onChange={(e) => updateLine(line.id, { qty: e.target.valueAsNumber || 0 })}
                        />
                      </label>
                      <label className="field">
                        Unit price (PKR)
                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={line.unit ?? ''}
                          onChange={(e) =>
                            updateLine(line.id, {
                              unit: e.target.value === '' ? null : e.target.valueAsNumber,
                            })
                          }
                        />
                      </label>
                      {product?.woods.length ? (
                        <label className="field">
                          Frame
                          <select
                            value={line.choice.wood ?? ''}
                            onChange={(e) =>
                              updateLine(line.id, {
                                choice: { ...line.choice, wood: e.target.value as keyof typeof woods },
                              })
                            }
                          >
                            <option value="" disabled>
                              Select frame
                            </option>
                            {[
                              ...new Set([...product.woods, ...(line.choice.wood ? [line.choice.wood] : [])]),
                            ].map((key) => (
                              <option key={key} value={key}>
                                {woods[key]}
                              </option>
                            ))}
                          </select>
                        </label>
                      ) : null}
                      {product?.fabrics.length ? (
                        <label className="field">
                          Upholstery
                          <select
                            value={line.choice.fabric ?? ''}
                            onChange={(e) =>
                              updateLine(line.id, {
                                choice: { ...line.choice, fabric: e.target.value as keyof typeof fabrics },
                              })
                            }
                          >
                            <option value="" disabled>
                              Select upholstery
                            </option>
                            {[
                              ...new Set([
                                ...product.fabrics,
                                ...(line.choice.fabric ? [line.choice.fabric] : []),
                              ]),
                            ].map((key) => (
                              <option key={key} value={key}>
                                {fabrics[key]}
                              </option>
                            ))}
                          </select>
                        </label>
                      ) : null}
                    </div>
                    {!product && <p className="fine">{choiceLabel(line.choice)}</p>}
                    <label className="field">
                      Customization notes
                      <input
                        maxLength={160}
                        value={line.choice.notes}
                        onChange={(e) =>
                          updateLine(line.id, { choice: { ...line.choice, notes: e.target.value } })
                        }
                      />
                    </label>
                  </div>
                )
              })}
              <div className="plan-add">
                <label className="field">
                  Product to add
                  <select value={newItem} onChange={(e) => setNewItem(e.target.value)}>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  className="button outline"
                  disabled={!products.some((p) => p.id === newItem)}
                  onClick={() => {
                    const p = products.find((item) => item.id === newItem)
                    if (p) setDraft((d) => ({ ...d, lines: [...d.lines, lineFrom(p, defaults(p))] }))
                  }}
                >
                  Add line <Plus size={17} />
                </button>
              </div>
              <label className="field">
                Quotation notes
                <textarea
                  rows={3}
                  maxLength={650}
                  value={draft.notes}
                  onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
                />
              </label>
            </>
          ) : (
            <PrintSheet
              title="Showroom quotation"
              reference={offer.id + ' / Rev ' + sheet.num}
              time={sheet.date}
              status={sheet.status}
              lines={sheet.lines}
              discount={sheet.discount}
              notes={sheet.notes}
            />
          )}
        </section>
        <aside className="summary-box">
          <small>Revision {sheet.num}</small>
          <h2>{sheet.lines.some((line) => line.unit !== null) ? money(subtotal) : 'Price pending'}</h2>
          <p>{pending ? 'Known subtotal · Pending prices remain.' : 'Subtotal before discount'}</p>
          {editable && (
            <label className="field">
              Fixed discount (PKR)
              <input
                type="number"
                step="1"
                min="0"
                value={draft.discount}
                onChange={(e) => setDraft((d) => ({ ...d, discount: Number(e.target.value) }))}
              />
            </label>
          )}
          {subtotal > 0 && !pending && (
            <p>
              Total after discount <strong>{money(Math.max(0, subtotal - sheet.discount))}</strong>
            </p>
          )}
          {editable && (
            <>
              <button className="button" onClick={() => save(true)}>
                Prepare quotation
              </button>
              <button className="button outline" onClick={() => save(false)}>
                Save draft
              </button>
            </>
          )}
          {selected === current.num && !editable && (
            <>
              <button className="button outline" onClick={revise}>
                Create revision
              </button>
              {!!allowed.length && (
                <div className="stage-actions">
                  {allowed.map((next) => (
                    <button
                      className="text-action"
                      key={next}
                      onClick={() => {
                        replace({ ...current, status: next })
                        setStatus('Marked as ' + next.toLowerCase() + '.')
                      }}
                    >
                      Mark {next.toLowerCase()}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
          <button className="button outline" disabled={!sheet.lines.length} onClick={() => setPreview(true)}>
            Print preview <Printer size={17} />
          </button>
          {status && (
            <p className="notice" role="status">
              {status}
            </p>
          )}
        </aside>
      </div>
      {preview && (
        <Modal label="Staff quotation print preview" close={() => setPreview(false)}>
          <PrintSheet
            title="Showroom quotation"
            reference={offer.id + ' / Rev ' + sheet.num}
            time={sheet.date}
            status={sheet.status}
            lines={sheet.lines}
            discount={sheet.discount}
            notes={sheet.notes}
          />
          <button className="button print-action" onClick={() => window.print()}>
            Print quotation <Printer size={17} />
          </button>
        </Modal>
      )}
    </>
  )
}
export function QuotationsDesk({ url }: { url: URL }) {
  const { db } = useShop()
  const offer = db.offers.find((item) => item.id === url.searchParams.get('record'))
  const [pending, setPending] = useState(url.searchParams.get('view') === 'pending')
  if (offer) return <QuoteEditor key={offer.id} offer={offer} />
  const items = db.offers.filter(
    (item) => !pending || ['Draft', 'Prepared', 'Shared'].includes(offerRevision(item).status),
  )
  return (
    <>
      <Heading title="Quotations" eyebrow="Sample offers and revisions">
        <button className="button" onClick={() => newOffer()}>
          New quotation <Plus size={18} />
        </button>
      </Heading>
      <div className="staff-filters">
        <label className="check">
          <input type="checkbox" checked={pending} onChange={(e) => setPending(e.target.checked)} /> Pending
          only
        </label>
      </div>
      <div className="desk-rows">
        {items.map((offer) => {
          const revision = offerRevision(offer)
          return (
            <Link className="desk-row" key={offer.id} href={'/demo/quotations?record=' + offer.id}>
              <div>
                <h2>{offer.id}</h2>
                <p>
                  {offer.enquiry ?? 'Catalogue offer'} · Revision {revision.num}
                </p>
              </div>
              <span className="desk-date">{date(revision.date)}</span>
              <span>
                {revision.lines.some((line) => line.unit !== null)
                  ? money(pricedSubtotal(revision.lines) - revision.discount)
                  : 'Pending price'}
              </span>
              <span className="status-pill">{revision.status}</span>
              <ArrowUpRight size={18} />
            </Link>
          )
        })}
      </div>
      {!items.length && <p className="empty-note">There are no quotations in this view.</p>}
    </>
  )
}
