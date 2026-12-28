import { useSyncExternalStore } from 'react'
import { getPreference, type Finish } from '../data'
import {
  addLine,
  choiceKey,
  choiceValid,
  defaults,
  lineFrom,
  now,
  reference,
  seed,
  type Choice,
  type Database,
  type Enquiry,
  type Line,
  type Product,
} from './model'

const key = 'tcf.showroom.v2'
function read(value: string | null): Database | undefined {
  if (!value) return
  try {
    const data = JSON.parse(value) as Database
    if (
      Array.isArray(data.products) &&
      data.products.every(
        (p) =>
          typeof p.id === 'string' &&
          Array.isArray(p.images) &&
          Array.isArray(p.woods) &&
          Array.isArray(p.fabrics),
      ) &&
      Array.isArray(data.enquiries) &&
      Array.isArray(data.offers) &&
      Array.isArray(data.selection) &&
      Array.isArray(data.lines) &&
      typeof data.note === 'string'
    )
      return data
  } catch {
    /* Keep the last readable state. */
  }
}
function initial() {
  const sample = seed()
  try {
    const persisted = read(localStorage.getItem(key))
    if (persisted) return persisted
    const legacy = JSON.parse(getPreference('saved') || '[]') as { id: string; finish?: Finish }[]
    sample.selection = legacy.flatMap((item) => {
      const product = sample.products.find((p) => p.id === item.id)
      if (!product) return []
      const choice = item.finish ? { ...item.finish, notes: '' } : defaults(product)
      return choiceValid(product, choice) ? [{ productId: item.id, choice }] : []
    })
  } catch {
    /* A new or blocked profile starts with the sample records. */
  }
  return sample
}
let value = initial()
let healthy = true
const listeners = new Set<() => void>()
let snapshot = { db: value, healthy }
function publish() {
  snapshot = { db: value, healthy }
  listeners.forEach((listener) => listener())
}
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== key || !healthy) return
    const next = read(event.newValue)
    if (next) {
      value = next
      publish()
    }
  })
}
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
export const useShop = () => useSyncExternalStore(subscribe, () => snapshot)
export function change(update: (db: Database) => Database) {
  value = update(value)
  try {
    localStorage.setItem(key, JSON.stringify(value))
    healthy = true
  } catch {
    healthy = false
  }
  publish()
  return healthy
}
export const reset = () => change(() => seed())
export const retryStorage = () => change((db) => db)
export function toggleSelection(product: Product, choice: Choice) {
  const id = choiceKey(product.id, choice)
  return change((db) => {
    const proposed = db.selection.filter((item) => choiceKey(item.productId, item.choice) !== id)
    if (proposed.length === db.selection.length) proposed.push({ productId: product.id, choice })
    return { ...db, selection: proposed }
  })
}
export const addToRequest = (product: Product, choice: Choice) =>
  change((db) => ({ ...db, lines: addLine(db.lines, lineFrom(product, choice)) }))
export function submitEnquiry(lines: Line[], notes: string): Enquiry {
  const signature = JSON.stringify([notes.trim(), lines.map(({ id: _id, ...line }) => line)])
  const existing = value.enquiries.find((entry) => entry.key === signature)
  if (existing) return existing
  const created = now()
  const entry: Enquiry = {
    id: reference('E', value.enquiries.length),
    key: signature,
    status: 'New enquiry',
    lines: structuredClone(lines),
    notes: notes.trim(),
    created,
    history: [{ time: created, label: 'New enquiry' }],
  }
  change((db) => ({ ...db, enquiries: [...db.enquiries, entry] }))
  return entry
}
