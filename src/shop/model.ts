import { asset, fabrics, rooms, woods, type Finish } from '../data'

export const roomKeys = ['living', 'bedroom', 'dining', 'workspace'] as const
export type RoomKey = (typeof roomKeys)[number]
export const roomName = (key: RoomKey) => rooms[roomKeys.indexOf(key)].name
export type Choice = { wood?: Finish['wood']; fabric?: Finish['fabric']; notes: string }
export type Product = {
  id: string
  slug: string
  sku: string
  name: string
  room: RoomKey
  category: string
  description: string
  material: string
  width: number
  depth: number
  height: number
  price: number | null
  available: boolean
  archived: boolean
  woods: Finish['wood'][]
  fabrics: Finish['fabric'][]
  custom: string
  images: { src: string; alt: string }[]
  updated: string
  pin?: [number, number]
  model?: 'arc'
}
export type Line = {
  id: string
  productId: string
  sku: string
  name: string
  choice: Choice
  qty: number
  unit: number | null
}
export type Selection = { productId: string; choice: Choice }
export type Placement = {
  id: string
  productId: string
  name: string
  width: number
  depth: number
  x: number
  y: number
  turn: number
}
export const units = { cm: 1, in: 2.54, ft: 30.48 }
export type Plan = { width: number; depth: number; unit: keyof typeof units; pieces: Placement[] }
export const enquiryStages = [
  'New enquiry',
  'Contacted',
  'Quotation prepared',
  'Negotiating',
  'Order confirmed',
  'Closed',
] as const
export const quoteStages = ['Draft', 'Prepared', 'Shared', 'Accepted', 'Declined', 'Expired'] as const
export type Enquiry = {
  id: string
  key: string
  status: (typeof enquiryStages)[number]
  lines: Line[]
  notes: string
  created: string
  history: { time: string; label: string }[]
}
export type Revision = {
  num: number
  status: (typeof quoteStages)[number]
  date: string
  discount: number
  notes: string
  lines: Line[]
}
export type Offer = { id: string; enquiry?: string; revisions: Revision[] }
export type Database = {
  products: Product[]
  selection: Selection[]
  lines: Line[]
  note: string
  plan: Plan | null
  enquiries: Enquiry[]
  offers: Offer[]
}
const specs: Record<string, [string, number | null, Finish['wood'][], Finish['fabric'][], string]> = {
  CRE: ['Sofa', 180000, ['walnut', 'dark'], ['ivory', 'olive', 'charcoal'], 'Overall width'],
  ORB: ['Coffee table', null, ['walnut', 'oak'], [], 'Top length'],
  ARC: [
    'Lounge chair',
    65000,
    ['walnut', 'dark', 'oak'],
    ['cognac', 'ivory', 'olive', 'charcoal'],
    'Seat height',
  ],
  COV: ['Bed', 155000, ['oak', 'walnut'], ['ivory', 'charcoal'], 'Mattress opening'],
  LIN: ['Bedside table', 24000, ['oak', 'walnut', 'dark'], [], 'Drawer pull'],
  VAU: ['Wardrobe', null, ['dark', 'oak'], [], 'Internal shelves'],
  PAV: ['Dining table', 125000, ['walnut', 'oak'], [], 'Top width'],
  REE: ['Dining chair', 28000, ['walnut', 'dark'], ['ivory', 'olive'], 'Seat height'],
  FLU: ['Sideboard', 96000, ['dark', 'walnut'], [], 'Shelf spacing'],
  RID: ['Desk', 78000, ['oak', 'walnut'], [], 'Cable slot position'],
  LOF: ['Bookcase', null, ['walnut', 'oak'], [], 'Shelf spacing'],
  AXI: ['Desk chair', 42000, ['dark', 'oak'], ['charcoal', 'cognac'], 'Arm height'],
}
export const slugify = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
export const now = () => new Date().toISOString()
export const uid = () => crypto.randomUUID()
export const money = (value: number) => 'PKR ' + new Intl.NumberFormat('en-PK').format(value)
export const date = (value: string) =>
  new Intl.DateTimeFormat('en-PK', { dateStyle: 'medium' }).format(new Date(value))
export const offerRevision = (offer: Offer) => offer.revisions[offer.revisions.length - 1]
export const choiceLabel = (choice: Choice) =>
  [choice.wood && woods[choice.wood], choice.fabric && fabrics[choice.fabric]].filter(Boolean).join(' / ')
export const defaults = (product: Product): Choice => ({
  wood: product.woods[0],
  fabric: product.fabrics[0],
  notes: '',
})
export const choiceKey = (productId: string, choice: Choice) =>
  JSON.stringify([productId, choice.wood ?? '', choice.fabric ?? '', choice.notes.trim()])
export const activeProducts = (products: Product[]) => products.filter((p) => !p.archived)
export const productLink = (product: Product) => '/products/' + product.slug
export const pricedSubtotal = (lines: Line[]) =>
  lines.reduce((total, line) => total + (line.unit ?? 0) * line.qty, 0)
export function choiceValid(product: Product, choice: Choice) {
  return (
    (choice.wood ? product.woods.includes(choice.wood) : !product.woods.length) &&
    (choice.fabric ? product.fabrics.includes(choice.fabric) : !product.fabrics.length)
  )
}
export function lineFrom(product: Product, choice: Choice): Line {
  const pending =
    !product.available || product.archived || !!choice.notes.trim() || !choiceValid(product, choice)
  return {
    id: uid(),
    productId: product.id,
    name: product.name,
    sku: product.sku,
    choice,
    qty: 1,
    unit: pending ? null : product.price,
  }
}
export function lineIssue(line: Line, products: Product[]) {
  const product = products.find((item) => item.id === line.productId)
  if (!product || product.archived) return 'Archived · showroom confirmation required'
  if (!product.available) return 'Unavailable · showroom confirmation required'
  if (!choiceValid(product, line.choice)) return 'Finish changed · showroom confirmation required'
  if (line.choice.notes.trim()) return 'Customization · showroom confirmation required'
  if (line.unit !== product.price) return 'Price changed · showroom confirmation required'
  if (line.unit === null) return 'Price on request'
  return ''
}
export function currentLines(lines: Line[], products: Product[]): Line[] {
  return lines.map((line) => (lineIssue(line, products) ? { ...line, unit: null } : line))
}
export function addLine(lines: Line[], line: Line): Line[] {
  const match = lines.find(
    (old) => choiceKey(old.productId, old.choice) === choiceKey(line.productId, line.choice),
  )
  return match
    ? lines.map((old) => (old.id === match.id ? { ...old, qty: Math.min(999, old.qty + line.qty) } : old))
    : [...lines, line]
}
export function requestText(lines: Line[], note: string) {
  const pending = lines.some((line) => line.unit === null)
  return [
    'Twin City Furniture · DEMO quote request',
    ...lines.map((line) =>
      [
        line.name + ' · ' + line.sku + ' · ×' + line.qty,
        choiceLabel(line.choice),
        line.unit === null ? 'Price on request' : money(line.unit) + ' each · ' + money(line.qty * line.unit),
        line.choice.notes,
      ]
        .filter(Boolean)
        .join(' | '),
    ),
    lines.some((line) => line.unit !== null)
      ? 'Known subtotal · ' + money(pricedSubtotal(lines))
      : 'Price on request',
    pending
      ? 'Showroom confirmation required for pending items and final total.'
      : 'Estimates subject to showroom confirmation.',
    note.trim() && 'Notes · ' + note.trim(),
  ]
    .filter(Boolean)
    .join('\n')
}
export function newPlan(): Plan {
  return { width: 420, depth: 360, unit: 'cm', pieces: [] }
}
export function place(product: Product, x: number, y: number, turn = 0): Placement {
  return {
    id: uid(),
    productId: product.id,
    name: product.name,
    width: product.width,
    depth: product.depth,
    x,
    y,
    turn,
  }
}
export function bounds(piece: Placement) {
  const turned = piece.turn % 180 !== 0
  const width = turned ? piece.depth : piece.width,
    depth = turned ? piece.width : piece.depth
  return {
    left: piece.x - width / 2,
    right: piece.x + width / 2,
    top: piece.y - depth / 2,
    bottom: piece.y + depth / 2,
    width,
    depth,
  }
}
export function warnings(plan: Plan, piece: Placement) {
  const box = bounds(piece),
    result: string[] = []
  const edges = [
    ['left', -box.left],
    ['right', box.right - plan.width],
    ['top', -box.top],
    ['bottom', box.bottom - plan.depth],
  ] as const
  for (const [edge, spill] of edges)
    if (spill > 0.00001) result.push(edge + ' wall by ' + Number(spill.toFixed(1)) + ' cm')
  for (const other of plan.pieces) {
    if (other.id === piece.id) continue
    const b = bounds(other)
    const x = Math.min(box.right, b.right) - Math.max(box.left, b.left)
    const y = Math.min(box.bottom, b.bottom) - Math.max(box.top, b.top)
    if (x > 0.00001 && y > 0.00001)
      result.push('Overlaps ' + other.name + ' by ' + Number(Math.min(x, y).toFixed(1)) + ' cm')
  }
  return result
}
export function samplePlan(products: Product[]): Plan {
  const pieces = (
    [
      ['CRE', 210, 76, 0],
      ['ORB', 210, 202, 0],
      ['ARC', 64, 202, 90],
      ['ARC', 356, 202, 270],
    ] as const
  ).flatMap(([id, x, y, turn]) => {
    const product = products.find((p) => p.id === id && !p.archived)
    return product ? [place(product, x, y, turn)] : []
  })
  return { ...newPlan(), pieces }
}
export function seed(): Database {
  const created = '2026-12-01T10:00:00.000Z'
  const products: Product[] = rooms.flatMap((room, index) =>
    room.pieces.map((piece) => {
      const [category, price, woods, fabrics, custom] = specs[piece.id]
      const [width, depth, height] = piece.size.split(' × ').map(Number)
      return {
        id: piece.id,
        slug: slugify(piece.name),
        sku: 'DEMO-' + piece.id + '-01',
        name: piece.name,
        room: roomKeys[index],
        category,
        description: piece.detail,
        material: fabrics.length ? 'Timber frame with upholstery' : 'Timber construction',
        width,
        depth,
        height,
        price,
        available: !['VAU', 'FLU', 'AXI'].includes(piece.id),
        archived: false,
        woods,
        fabrics,
        custom,
        updated: created,
        pin: piece.pin,
        model: piece.id === 'ARC' ? 'arc' : undefined,
        images: [{ src: asset(room.art), alt: room.alt }],
      }
    }),
  )
  const samples = ['ARC', 'PAV', 'COV', 'RID'].map((id) => {
    const p = products.find((item) => item.id === id)!
    return lineFrom(p, defaults(p))
  })
  const enquiries: Enquiry[] = samples.map((line, i) => ({
    id: 'E-00' + (i + 1),
    key: 'seed-' + i,
    status: enquiryStages[i],
    lines: [line],
    notes: [
      'Olive swatch sample requested.',
      'Please confirm seating dimensions.',
      'Can the opening be adjusted?',
      'Please confirm cable slot position.',
    ][i],
    created,
    history: [{ time: created, label: enquiryStages[i] }],
  }))
  const offers: Offer[] = [0, 1].map((i) => ({
    id: 'Q-00' + (i + 1),
    enquiry: enquiries[i].id,
    revisions: [
      {
        num: 1,
        status: i ? 'Prepared' : 'Draft',
        date: created,
        discount: 0,
        notes: '',
        lines: [samples[i]],
      },
    ],
  }))
  return { products, enquiries, offers, selection: [], lines: [], note: '', plan: null }
}
export const reference = (prefix: string, length: number) =>
  prefix + '-' + String(length + 1).padStart(3, '0')
