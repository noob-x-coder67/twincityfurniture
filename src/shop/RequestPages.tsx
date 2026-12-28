import { useState } from 'react'
import { ArrowUpRight, Printer, X } from 'lucide-react'
import {
  choiceKey,
  choiceLabel,
  choiceValid,
  currentLines,
  defaults,
  lineFrom,
  lineIssue,
  money,
  pricedSubtotal,
  productLink,
  requestText,
  type Choice,
  type Line,
  type Selection,
} from './model'
import { Link } from './router'
import { addToRequest, change, submitEnquiry, toggleSelection, useShop } from './store'
import { Actions, Art, Choices, Empty, Heading, Modal, PrintSheet } from './ui'

export function SelectionPage() {
  const { db } = useShop()
  const [notice, setNotice] = useState('')
  const [edit, setEdit] = useState<{ original: Selection; draft: Choice }>()
  const editing = db.products.find((p) => p.id === edit?.original.productId)
  return (
    <div className="page">
      <Heading title="My selection" eyebrow="Saved in this browser" />
      {!db.selection.length ? (
        <Empty
          title="Your selection is empty"
          text="Save furniture and finish combinations from any product page."
        />
      ) : (
        <div className="record-list">
          {db.selection.map((item, index) => {
            const product = db.products.find((p) => p.id === item.productId)
            if (!product) return null
            const config = new URLSearchParams()
            if (item.choice.wood) config.set('wood', item.choice.wood)
            if (item.choice.fabric) config.set('fabric', item.choice.fabric)
            const href = productLink(product) + (config.size ? '?' + config.toString() : '')
            return (
              <div className="selection-card" key={index}>
                <Art product={product} choice={item.choice} />
                <div>
                  <small>{product.sku}</small>
                  <h2>{product.archived ? product.name : <Link href={href}>{product.name}</Link>}</h2>
                  <p>
                    {choiceLabel(item.choice)}
                    {item.choice.notes && <> · {item.choice.notes}</>}
                  </p>
                  <Actions>
                    <button
                      className="button outline"
                      disabled={!product.available || product.archived}
                      onClick={() => {
                        addToRequest(product, item.choice)
                        setNotice(product.name + ' added to your request.')
                      }}
                    >
                      Add to quote
                    </button>
                    {!product.archived && (
                      <button
                        className="text-action"
                        onClick={() => setEdit({ original: item, draft: item.choice })}
                      >
                        Edit configuration
                      </button>
                    )}
                  </Actions>
                </div>
                <button
                  className="icon-button"
                  aria-label={'Remove ' + product.name}
                  onClick={() => toggleSelection(product, item.choice)}
                >
                  <X size={20} />
                </button>
              </div>
            )
          })}
        </div>
      )}
      {notice && (
        <p className="notice" role="status">
          {notice} <Link href="/quote">View quote ↗</Link>
        </p>
      )}
      {edit && editing && (
        <Modal label="Edit saved configuration" close={() => setEdit(undefined)}>
          <h2>{editing.name}</h2>
          <Choices product={editing} value={edit.draft} change={(draft) => setEdit({ ...edit, draft })} />
          <Actions>
            <button
              className="button"
              onClick={() => {
                const original = choiceKey(edit.original.productId, edit.original.choice)
                const replacement = choiceKey(edit.original.productId, edit.draft)
                change((db) => ({
                  ...db,
                  selection: db.selection
                    .filter((item) => {
                      const key = choiceKey(item.productId, item.choice)
                      return key !== original && key !== replacement
                    })
                    .concat({ productId: editing.id, choice: edit.draft }),
                }))
                setEdit(undefined)
              }}
            >
              Save configuration
            </button>
            <button className="button outline" onClick={() => setEdit(undefined)}>
              Cancel
            </button>
          </Actions>
        </Modal>
      )}
    </div>
  )
}
export function QuotePage() {
  const { db } = useShop()
  const [panel, setPanel] = useState<'draft' | 'print'>()
  const [notice, setNotice] = useState('')
  const [entry, setEntry] = useState<{ id: string; text: string }>()
  const [edit, setEdit] = useState<{ id: string; choice: Choice }>()
  const [editError, setEditError] = useState('')
  const editingLine = db.lines.find((line) => line.id === edit?.id)
  const editingProduct = db.products.find((p) => p.id === editingLine?.productId && !p.archived)
  const displayLines = currentLines(db.lines, db.products)
  const subtotal = pricedSubtotal(displayLines)
  const text = requestText(displayLines, db.note)
  const updateLine = (id: string, patch: Partial<Line>) =>
    change((db) => ({
      ...db,
      lines: db.lines.map((line) => (line.id === id ? { ...line, ...patch } : line)),
    }))
  const send = () => {
    const request = submitEnquiry(displayLines, db.note)
    setEntry({ id: request.id, text })
  }
  function saveConfiguration() {
    if (!edit || !editingLine || !editingProduct || !choiceValid(editingProduct, edit.choice)) return
    const variant = choiceKey(editingProduct.id, edit.choice)
    const equivalent = db.lines.filter(
      (line) =>
        line.id !== edit.id &&
        line.unit === editingLine.unit &&
        choiceKey(line.productId, line.choice) === variant,
    )
    const qty = equivalent.reduce((total, line) => total + line.qty, editingLine.qty)
    if (qty > 999) {
      setEditError('This configuration exceeds 999 pieces. Reduce the quantities before combining them.')
      return
    }
    const merged = new Set(equivalent.map((line) => line.id))
    change((db) => ({
      ...db,
      lines: db.lines
        .filter((line) => !merged.has(line.id))
        .map((line) => (line.id === edit.id ? { ...line, qty, choice: edit.choice } : line)),
    }))
    setEdit(undefined)
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setNotice('Draft copied.')
    } catch {
      setNotice('Select the text to copy the draft manually.')
    }
  }
  return (
    <div className="page quote-page">
      <Heading title="Quote request" eyebrow="Your pieces · Illustrative PKR estimates" />
      {!db.lines.length ? (
        <Empty title="Your request is empty" text="Add a piece from the catalogue or your saved selection." />
      ) : (
        <div className="quote-layout">
          <div>
            {db.lines.map((line) => {
              const issue = lineIssue(line, db.products)
              const product = db.products.find((item) => item.id === line.productId)
              return (
                <div className="request-line" key={line.id}>
                  <div>
                    <small>{line.sku}</small>
                    <h2>{line.name}</h2>
                    <p>{choiceLabel(line.choice)}</p>
                    {!issue && line.unit !== null && (
                      <p className="fine">
                        {money(line.unit)} each · {money(line.unit * line.qty)}
                      </p>
                    )}
                    {issue && <p className="fine warning">{issue}</p>}
                    {product && !product.archived && !!(product.woods.length || product.fabrics.length) && (
                      <button
                        className="text-action"
                        onClick={() => {
                          setEditError('')
                          setEdit({
                            id: line.id,
                            choice: {
                              wood:
                                line.choice.wood && product.woods.includes(line.choice.wood)
                                  ? line.choice.wood
                                  : product.woods[0],
                              fabric:
                                line.choice.fabric && product.fabrics.includes(line.choice.fabric)
                                  ? line.choice.fabric
                                  : product.fabrics[0],
                              notes: line.choice.notes,
                            },
                          })
                        }}
                      >
                        Edit configuration
                      </button>
                    )}
                    {product && issue.startsWith('Price changed') && product.price !== null && (
                      <button
                        className="text-action"
                        onClick={() => updateLine(line.id, { unit: product.price })}
                      >
                        Use current estimate · {money(product.price)}
                      </button>
                    )}
                  </div>
                  <label className="field quantity">
                    Quantity
                    <input
                      type="number"
                      min="1"
                      max="999"
                      step="1"
                      key={line.qty}
                      defaultValue={line.qty}
                      onBlur={(e) => {
                        const n = e.currentTarget.valueAsNumber
                        if (Number.isInteger(n) && n >= 1 && n <= 999) updateLine(line.id, { qty: n })
                        else e.currentTarget.value = String(line.qty)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') e.currentTarget.blur()
                      }}
                    />
                  </label>
                  <button
                    className="icon-button"
                    aria-label={'Remove ' + line.name}
                    onClick={() =>
                      change((db) => ({ ...db, lines: db.lines.filter((item) => item.id !== line.id) }))
                    }
                  >
                    <X size={19} />
                  </button>
                  <label className="field line-notes">
                    Customization notes
                    <input
                      value={line.choice.notes}
                      maxLength={160}
                      onChange={(e) =>
                        updateLine(line.id, { choice: { ...line.choice, notes: e.target.value } })
                      }
                    />
                  </label>
                </div>
              )
            })}
            <label className="field">
              Request notes <span>Use sample notes and leave out personal contact details.</span>
              <textarea
                maxLength={600}
                rows={3}
                value={db.note}
                onChange={(e) => change((db) => ({ ...db, note: e.target.value }))}
                placeholder="Please confirm the table price and an olive fabric sample."
              />
            </label>
          </div>
          <aside className="summary-box">
            <small>Illustrative estimate</small>
            <h2>{displayLines.some((line) => line.unit !== null) ? money(subtotal) : 'Price on request'}</h2>
            <p>
              {displayLines.some((line) => line.unit === null)
                ? 'Known subtotal. Confirm pending prices and the final total with the showroom.'
                : 'Estimated subtotal. Confirm your offer with the showroom.'}
            </p>
            <button className="button" onClick={send}>
              Copy to showroom demo <ArrowUpRight size={17} />
            </button>
            {entry?.text === text && (
              <p role="status">
                <Link href={'/demo/enquiries?record=' + entry.id}>{entry.id} · Open local enquiry ↗</Link>
              </p>
            )}
            <button
              className="button outline"
              onClick={() => {
                setPanel('draft')
                setNotice('')
              }}
            >
              Prepare WhatsApp draft
            </button>
            <button className="button outline" onClick={() => setPanel('print')}>
              Print preview <Printer size={17} />
            </button>
          </aside>
        </div>
      )}
      {edit && editingProduct && (
        <Modal label="Edit quote configuration" close={() => setEdit(undefined)}>
          <h2>{editingProduct.name}</h2>
          <Choices
            product={editingProduct}
            value={edit.choice}
            change={(choice) => {
              setEdit({ ...edit, choice })
              setEditError('')
            }}
          />
          {editError && (
            <p className="error" role="alert">
              {editError}
            </p>
          )}
          <Actions>
            <button className="button" onClick={saveConfiguration}>
              Update quote line
            </button>
            <button className="button outline" onClick={() => setEdit(undefined)}>
              Cancel
            </button>
          </Actions>
        </Modal>
      )}
      {panel && (
        <Modal
          label={panel === 'draft' ? 'WhatsApp draft' : 'Quote request print preview'}
          close={() => setPanel(undefined)}
        >
          {panel === 'draft' ? (
            <>
              <h2>WhatsApp draft</h2>
              <p>Copy this text into a message when you have an approved recipient.</p>
              <textarea className="draft-text" readOnly rows={12} value={text} aria-label="Draft text" />
              <button className="button" onClick={copy}>
                Copy draft
              </button>
              {notice && <p role="status">{notice}</p>}
            </>
          ) : (
            <>
              <PrintSheet title="Quote request" lines={displayLines} notes={db.note} />
              <button className="button print-action" onClick={() => window.print()}>
                Print request <Printer size={18} />
              </button>
            </>
          )}
        </Modal>
      )}
    </div>
  )
}
export function AboutPage() {
  return (
    <div className="page about-page">
      <Heading title="From imagination to your home." eyebrow="Islamabad / Rawalpindi" />
      <div className="story-grid">
        <img src="/images/sunset.webp" alt="Concept furniture showroom overlooking the Margalla Hills" />
        <div>
          <h2>The Twin Hour</h2>
          <p>
            The light over the Margalla Hills sets the pace. Explore a room in morning light, at sunset, and
            after dusk. Move from the room to the furniture, then check whether the piece fits your space.
          </p>
          <p>
            The illustrations and live 3D study are fictional. The catalogue and showroom records use sample
            data.
          </p>
          <Link className="button" href="/collections">
            Explore collections <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  )
}
export function ContactPage({ url }: { url: URL }) {
  const { db } = useShop()
  const product = db.products.find((item) => item.id === url.searchParams.get('piece') && !item.archived)
  const fit = url.searchParams.get('fit')
  const size =
    fit && /^\d+(?:\.\d+)?x\d+(?:\.\d+)?$/.test(fit) ? fit.replace('x', ' × ') + ' cm footprint' : ''
  const base = product ? defaults(product) : undefined
  const wood = url.searchParams.get('wood') as Choice['wood'],
    fabric = url.searchParams.get('fabric') as Choice['fabric']
  const choice =
    product && base
      ? {
          ...base,
          wood: wood && product.woods.includes(wood) ? wood : base.wood,
          fabric: fabric && product.fabrics.includes(fabric) ? fabric : base.fabric,
          notes: size,
        }
      : undefined
  const [notes, setNotes] = useState('')
  const [ref, setRef] = useState('')
  return (
    <div className="page contact-page">
      <Heading
        title="Enquire about a piece"
        eyebrow="Local showroom demo"
        text="Prepare a sample question for the showroom desk. Use fictional notes and leave out phone numbers and other contact details."
      />
      <form
        className="contact-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (!notes.trim()) return
          setRef(submitEnquiry(product && choice ? [lineFrom(product, choice)] : [], notes).id)
        }}
      >
        {product && choice && (
          <div className="contact-product">
            <small>{product.sku}</small>
            <h2>{product.name}</h2>
            <p>
              {choiceLabel(choice)}
              {size && ' · ' + size}
            </p>
          </div>
        )}
        <label className="field">
          Your question
          <textarea
            value={notes}
            required
            rows={5}
            maxLength={600}
            onChange={(e) => {
              setNotes(e.target.value)
              setRef('')
            }}
            placeholder="Example: Could you show an olive swatch?"
          />
        </label>
        <button className="button" disabled={!notes.trim()}>
          Create local enquiry <ArrowUpRight size={18} />
        </button>
        {ref && (
          <p className="notice" role="status">
            <Link href={'/demo/enquiries?record=' + ref}>{ref} · Open in showroom management ↗</Link>
          </p>
        )}
      </form>
    </div>
  )
}
