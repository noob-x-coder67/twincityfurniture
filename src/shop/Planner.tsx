import { useRef, useState } from 'react'
import { Copy, RotateCw, Save, Trash2 } from 'lucide-react'
import {
  activeProducts,
  bounds,
  newPlan,
  place,
  samplePlan,
  units,
  warnings,
  type Placement,
  type Plan,
} from './model'
import { change, useShop } from './store'
import { Heading } from './ui'
import { Link } from './router'

function Measurement({
  label,
  value,
  unit,
  update,
  position = false,
}: {
  label: string
  value: number
  unit: Plan['unit']
  update: (n: number) => void
  position?: boolean
}) {
  const factor = units[unit]
  const format = (value: number) => String(Number((value / factor).toFixed(unit === 'cm' ? 2 : 4)))
  const [draft, setDraft] = useState<string>()
  const [error, setError] = useState(false)
  function commit() {
    if (draft === undefined) return
    const cm = Number(draft) * factor
    if (!draft.trim() || !Number.isFinite(cm) || (!position && cm < 1) || Math.abs(cm) > 10000) {
      setError(true)
      return
    }
    if (draft !== format(value)) update(cm)
    setError(false)
    setDraft(undefined)
  }
  return (
    <label className="field">
      {label} ({unit})
      <input
        type="number"
        step="any"
        inputMode="decimal"
        value={draft ?? format(value)}
        aria-invalid={error || undefined}
        onChange={(e) => {
          setDraft(e.target.value)
          setError(false)
        }}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            e.currentTarget.blur()
          }
          if (e.key === 'Escape') {
            setDraft(undefined)
            setError(false)
          }
        }}
      />
      {error && (
        <span className="error">Enter {position ? 'a valid coordinate' : 'a positive measurement'}.</span>
      )}
    </label>
  )
}
const colours = ['#c5ab88', '#7a523b', '#788064', '#96826e']
export default function Planner({ url }: { url: URL }) {
  const { db } = useShop()
  const products = activeProducts(db.products)
  const requested = products.find((p) => p.id === url.searchParams.get('piece'))
  const [plan, setPlan] = useState<Plan>(() => {
    const current = db.plan ?? newPlan()
    if (!requested) return current
    return { ...current, pieces: [...current.pieces, place(requested, current.width / 2, current.depth / 2)] }
  })
  const [productId, setProductId] = useState(requested?.id ?? products[0]?.id ?? '')
  const [focused, setFocused] = useState(requested ? plan.pieces.at(-1)?.id : undefined)
  const [status, setStatus] = useState('')
  const [confirm, setConfirm] = useState(false)
  const diagram = useRef<SVGSVGElement>(null)
  const drag = useRef<{ id: string; pointer: number; x: number; y: number } | null>(null)
  const selection = plan.pieces.find((piece) => piece.id === focused)
  const chosenProduct = products.find((product) => product.id === productId)
  const source = products.find((product) => product.id === selection?.productId)
  const update = (next: (p: Plan) => Plan) => {
    setPlan(next)
    setStatus('')
  }
  const patchPiece = (id: string, patch: Partial<Placement>) =>
    update((p) => ({
      ...p,
      pieces: p.pieces.map((piece) => (piece.id === id ? { ...piece, ...patch } : piece)),
    }))
  function add(piece: Placement) {
    update((p) => ({ ...p, pieces: [...p.pieces, piece] }))
    setFocused(piece.id)
  }
  function coordinates(x: number, y: number) {
    const matrix = diagram.current?.getScreenCTM()
    return matrix ? new DOMPoint(x, y).matrixTransform(matrix.inverse()) : null
  }
  const report = plan.pieces.flatMap((piece) =>
    warnings(plan, piece).map((problem) => piece.name + ' · ' + problem),
  )
  const boundary = Math.max(plan.width, plan.depth) * 0.12
  return (
    <div className="page planner-page">
      <Heading
        title="Room fit planner"
        eyebrow="Measure · Place · Compare"
        text="Draw the room to scale and check where furniture overlaps or crosses a wall."
      />
      <div className="planner-layout">
        <div className="plan-controls">
          <div className="control-label">
            <h2>Room dimensions</h2>
            <label className="field">
              <span className="sr-only">Unit</span>
              <select
                value={plan.unit}
                onChange={(e) => update((p) => ({ ...p, unit: e.target.value as Plan['unit'] }))}
              >
                <option value="cm">Centimetres</option>
                <option value="in">Inches</option>
                <option value="ft">Feet</option>
              </select>
            </label>
          </div>
          <div className="field-pair">
            <Measurement
              key={'width' + plan.unit}
              label="Room width"
              value={plan.width}
              unit={plan.unit}
              update={(width) => update((p) => ({ ...p, width }))}
            />
            <Measurement
              key={'depth' + plan.unit}
              label="Room length"
              value={plan.depth}
              unit={plan.unit}
              update={(depth) => update((p) => ({ ...p, depth }))}
            />
          </div>
          <div className="plan-add">
            <label className="field">
              Furniture
              <select value={productId} onChange={(e) => setProductId(e.target.value)}>
                {!products.length && <option value="">No active pieces</option>}
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="button"
              disabled={!chosenProduct}
              onClick={() => chosenProduct && add(place(chosenProduct, plan.width / 2, plan.depth / 2))}
            >
              Add to room
            </button>
          </div>
          <div className="plan-list" aria-label="Placed furniture">
            {plan.pieces.map((piece, i) => (
              <button
                key={piece.id}
                type="button"
                aria-pressed={focused === piece.id}
                onClick={() => setFocused(piece.id)}
              >
                <span className="plan-chip" style={{ background: colours[i % colours.length] }} />
                {piece.name} <span>{i + 1}</span>
              </button>
            ))}
          </div>
          {selection && (
            <div className="placement-settings" key={selection.id + plan.unit}>
              <h2>{selection.name}</h2>
              <div className="field-pair">
                <Measurement
                  label="Furniture width"
                  value={selection.width}
                  unit={plan.unit}
                  update={(width) => patchPiece(selection.id, { width })}
                />
                <Measurement
                  label="Furniture depth"
                  value={selection.depth}
                  unit={plan.unit}
                  update={(depth) => patchPiece(selection.id, { depth })}
                />
                <Measurement
                  label="Centre X"
                  value={selection.x}
                  unit={plan.unit}
                  position
                  update={(x) => patchPiece(selection.id, { x })}
                />
                <Measurement
                  label="Centre Y"
                  value={selection.y}
                  unit={plan.unit}
                  position
                  update={(y) => patchPiece(selection.id, { y })}
                />
              </div>
              <div className="placement-tools">
                <button
                  className="button outline"
                  onClick={() => patchPiece(selection.id, { turn: (selection.turn + 90) % 360 })}
                >
                  <RotateCw size={16} /> Rotate {selection.turn}°
                </button>
                <button
                  className="icon-button"
                  aria-label="Duplicate placement"
                  onClick={() =>
                    add({ ...selection, id: crypto.randomUUID(), x: selection.x + 15, y: selection.y + 15 })
                  }
                >
                  <Copy size={18} />
                </button>
                <button
                  className="icon-button"
                  aria-label="Remove placement"
                  onClick={() => {
                    update((p) => ({ ...p, pieces: p.pieces.filter((item) => item.id !== selection.id) }))
                    setFocused(undefined)
                  }}
                >
                  <Trash2 size={18} />
                </button>
              </div>
              {source && (
                <Link
                  className="text-action"
                  href={
                    '/contact?piece=' +
                    source.id +
                    '&fit=' +
                    Number(selection.width.toFixed(2)) +
                    'x' +
                    Number(selection.depth.toFixed(2))
                  }
                >
                  Enquire about this footprint ↗
                </Link>
              )}
            </div>
          )}
        </div>
        <div className="drawing">
          <div className="drawing-head">
            <small>Scaled floor plan</small>
            <span>
              {Number((plan.width / units[plan.unit]).toFixed(2))} ×{' '}
              {Number((plan.depth / units[plan.unit]).toFixed(2))} {plan.unit}
            </span>
          </div>
          <svg
            className="plan-svg"
            ref={diagram}
            aria-label="Room and furniture footprint. Use the placement controls to move with a keyboard."
            viewBox={[-boundary, -boundary, plan.width + boundary * 2, plan.depth + boundary * 2].join(' ')}
            onPointerMove={(e) => {
              if (drag.current?.pointer !== e.pointerId) return
              const point = coordinates(e.clientX, e.clientY)
              if (point)
                patchPiece(drag.current.id, { x: point.x - drag.current.x, y: point.y - drag.current.y })
            }}
            onLostPointerCapture={() => {
              drag.current = null
            }}
          >
            <defs>
              <pattern id="plan-grid" width={30} height={30} patternUnits="userSpaceOnUse">
                <path d="M 30 0 H 0 V 30" fill="none" stroke="#c4ac8d" strokeWidth=".65" />
              </pattern>
            </defs>
            <rect width={plan.width} height={plan.depth} fill="#f5ead8" />
            <rect
              width={plan.width}
              height={plan.depth}
              fill="url(#plan-grid)"
              stroke="#6b442d"
              strokeWidth="3"
              vectorEffect="non-scaling-stroke"
            />
            {plan.pieces.map((piece, i) => {
              const bad = warnings(plan, piece).length > 0
              const size = bounds(piece)
              const labelSize = Math.min(plan.width, plan.depth) * 0.035
              return (
                <g
                  key={piece.id}
                  className="footprint"
                  transform={'translate(' + piece.x + ' ' + piece.y + ')'}
                  onPointerDown={(e) => {
                    const point = coordinates(e.clientX, e.clientY)
                    if (!point) return
                    setFocused(piece.id)
                    drag.current = {
                      id: piece.id,
                      pointer: e.pointerId,
                      x: point.x - piece.x,
                      y: point.y - piece.y,
                    }
                    diagram.current?.setPointerCapture(e.pointerId)
                  }}
                >
                  <rect
                    x={-size.width / 2}
                    y={-size.depth / 2}
                    width={size.width}
                    height={size.depth}
                    rx={3}
                    fill={colours[i % colours.length]}
                    stroke={bad ? '#9f2526' : focused === piece.id ? '#20180e' : '#594432'}
                    strokeWidth={bad || focused === piece.id ? 3 : 1.2}
                    vectorEffect="non-scaling-stroke"
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={labelSize}
                    fill={i % 4 === 0 ? '#2b1d12' : '#fff8ed'}
                  >
                    {i + 1}
                  </text>
                </g>
              )
            })}
          </svg>
          <div className="drawing-status" role="status">
            {report.length ? (
              <ul>
                {report.map((issue, i) => (
                  <li key={i}>{issue}</li>
                ))}
              </ul>
            ) : (
              <p>
                {plan.pieces.length
                  ? 'No overlaps or wall crossings.'
                  : 'Add furniture to check the footprint.'}
              </p>
            )}
          </div>
          <p className="fine">Approximate layout. Measure your space before ordering.</p>
        </div>
      </div>
      <div className="planner-toolbar">
        <button
          className="button"
          onClick={() =>
            setStatus(
              change((db) => ({ ...db, plan }))
                ? 'Layout saved in this browser.'
                : 'Layout is temporary. Browser storage is unavailable.',
            )
          }
        >
          Save layout <Save size={17} />
        </button>
        <button
          className="button outline"
          onClick={() => {
            update(() => samplePlan(products))
            setFocused(undefined)
          }}
        >
          Load sample layout
        </button>
        <button className="button outline" onClick={() => setConfirm(!confirm)}>
          Clear layout
        </button>
        {confirm && (
          <span>
            Remove all placements?{' '}
            <button
              className="text-action"
              onClick={() => {
                update(() => newPlan())
                setConfirm(false)
                setFocused(undefined)
              }}
            >
              Confirm clear
            </button>
          </span>
        )}
        {status && <span role="status">{status}</span>}
      </div>
    </div>
  )
}
