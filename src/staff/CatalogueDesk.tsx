import { useState, type FormEvent } from 'react'
import { ArrowDown, ArrowUp, ArrowUpRight, Plus, X } from 'lucide-react'
import { asset, fabrics, woods } from '../data'
import { Art, Actions, Heading, Modal } from '../shop/ui'
import { ProductDetail } from '../shop/ProductPage'
import { change, useShop } from '../shop/store'
import {
  date,
  money,
  now,
  productLink,
  roomKeys,
  roomName,
  slugify,
  uid,
  type Product,
  type RoomKey,
} from '../shop/model'
import { go, Link } from '../shop/router'

function blank(): Product {
  return {
    id: uid(),
    slug: '',
    sku: '',
    name: '',
    room: 'living',
    category: '',
    description: '',
    material: '',
    width: 0,
    depth: 0,
    height: 0,
    price: null,
    available: true,
    archived: false,
    woods: ['walnut'],
    fabrics: [],
    custom: '',
    images: [],
    updated: '',
  }
}

async function imageData(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 12_000_000) {
    throw Error('Choose a JPEG, PNG or WebP of 12 MB or less.')
  }
  const bitmap = await createImageBitmap(file)
  try {
    const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const context = canvas.getContext('2d')
    if (!context) throw Error('Image processing is unavailable.')
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const data = canvas.toDataURL('image/webp', 0.78)
    if (data.length > 400_000) throw Error('Use an image with fewer details or a smaller file.')
    return data
  } finally {
    bitmap.close()
  }
}

function ProductEditor({ product, created }: { product: Product; created: boolean }) {
  const { db } = useShop()
  const [draft, setDraft] = useState<Product>(product)
  const [baseline, setBaseline] = useState(product.updated)
  const [isRequest, setRequest] = useState(product.price === null)
  const [message, setMessage] = useState('')
  const [preview, setPreview] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [pending, setPending] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const edit = (patch: Partial<Product>) => {
    setDraft((p) => ({ ...p, ...patch }))
    setMessage('')
  }
  const option = <K extends 'woods' | 'fabrics'>(key: K, value: Product[K][number]) => {
    setDraft((p) => {
      const items = p[key] as string[]
      return {
        ...p,
        [key]: items.includes(value) ? items.filter((item) => item !== value) : [...items, value],
      }
    })
  }
  function move(index: number, step: number) {
    const images = [...draft.images]
    const destination = index + step
    if (destination < 0 || destination >= images.length) return
    ;[images[index], images[destination]] = [images[destination], images[index]]
    edit({ images })
  }
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleaned = {
      ...draft,
      name: draft.name.trim(),
      sku: draft.sku.trim().toUpperCase(),
      material: draft.material.trim(),
      category: draft.category.trim(),
      description: draft.description.trim(),
      slug: product.slug || slugify(draft.name),
      price: isRequest ? null : draft.price,
      updated: now(),
    }
    const errors: Record<string, string> = {}
    for (const key of ['name', 'sku', 'description', 'category', 'material'] as const)
      if (!cleaned[key]) errors[key] = 'Required.'
    if (!/^[A-Z0-9][A-Z0-9-]{1,31}$/.test(cleaned.sku)) errors.sku = 'Use 2–32 letters, numbers or hyphens.'
    if (db.products.some((p) => p.id !== product.id && p.sku === cleaned.sku))
      errors.sku = 'This SKU is already in use.'
    if (!cleaned.slug || db.products.some((p) => p.id !== product.id && p.slug === cleaned.slug))
      errors.name = 'Choose a unique name with letters or numbers.'
    for (const key of ['width', 'depth', 'height'] as const)
      if (!Number.isFinite(cleaned[key]) || cleaned[key] <= 0 || cleaned[key] > 10000)
        errors[key] = 'Enter a positive measurement up to 10,000 cm.'
    if (
      !isRequest &&
      (!Number.isInteger(cleaned.price) ||
        cleaned.price === null ||
        cleaned.price <= 0 ||
        cleaned.price > 1_000_000_000)
    )
      errors.price = 'Enter a positive whole rupee amount.'
    if (cleaned.model && (!cleaned.woods.length || !cleaned.fabrics.length))
      errors.woods = 'The 3D chair requires at least one frame and fabric.'
    if (cleaned.images.some((item) => !item.alt.trim()))
      errors.images = 'Add descriptive alternative text for each image.'
    if (!created && db.products.find((item) => item.id === product.id)?.updated !== baseline) {
      setMessage('This product changed in another view. Return to the catalogue and reopen it before saving.')
      return
    }
    setFieldErrors(errors)
    if (Object.keys(errors).length) {
      setMessage('Review the highlighted fields.')
      event.currentTarget.querySelector<HTMLElement>('[name="' + Object.keys(errors)[0] + '"]')?.focus()
      return
    }
    change((db) => ({
      ...db,
      products: created
        ? [cleaned, ...db.products]
        : db.products.map((p) => (p.id === product.id ? cleaned : p)),
    }))
    setBaseline(cleaned.updated)
    setMessage('Product saved.')
    go('/demo/catalogue?record=' + cleaned.id)
  }
  function archive() {
    change((db) => ({
      ...db,
      products: db.products.map((p) =>
        p.id === product.id ? { ...p, archived: !p.archived, updated: now() } : p,
      ),
    }))
    go('/demo/catalogue')
  }
  const textField = (name: 'name' | 'sku' | 'category' | 'material', label: string) => (
    <label className="field">
      {label}
      <input
        name={name}
        value={draft[name]}
        maxLength={110}
        aria-invalid={!!fieldErrors[name]}
        onChange={(e) => edit({ [name]: e.target.value })}
      />
      {fieldErrors[name] && <span className="error">{fieldErrors[name]}</span>}
    </label>
  )
  return (
    <>
      <Link className="back-link" href="/demo/catalogue">
        ← Catalogue
      </Link>
      <Heading title={created ? 'Add product' : product.name} eyebrow="Catalogue editor" />
      <form className="edit-form" noValidate onSubmit={save}>
        <div className="edit-section">
          <h2>Product record</h2>
          <div className="field-pair">
            {textField('name', 'Product name')}
            {textField('sku', 'SKU')}
            <label className="field">
              Room
              <select value={draft.room} onChange={(e) => edit({ room: e.target.value as RoomKey })}>
                {roomKeys.map((key) => (
                  <option value={key} key={key}>
                    {roomName(key)}
                  </option>
                ))}
              </select>
            </label>
            {textField('category', 'Category')}
            {textField('material', 'Material')}
            <label className="field">
              Customization option
              <input
                maxLength={100}
                value={draft.custom}
                onChange={(e) => edit({ custom: e.target.value })}
                placeholder="Example: Seat height"
              />
            </label>
          </div>
          <label className="field">
            Description
            <textarea
              name="description"
              maxLength={1200}
              rows={3}
              value={draft.description}
              aria-invalid={!!fieldErrors.description}
              onChange={(e) => edit({ description: e.target.value })}
            />
            {fieldErrors.description && <span className="error">{fieldErrors.description}</span>}
          </label>
          <div className="field-trio">
            {(['width', 'depth', 'height'] as const).map((key) => (
              <label className="field" key={key}>
                {key[0].toUpperCase() + key.slice(1)} (cm)
                <input
                  name={key}
                  type="number"
                  step="any"
                  value={draft[key] || ''}
                  aria-invalid={!!fieldErrors[key]}
                  onChange={(e) => edit({ [key]: e.target.valueAsNumber || 0 })}
                />
                {fieldErrors[key] && <span className="error">{fieldErrors[key]}</span>}
              </label>
            ))}
          </div>
        </div>
        <div className="edit-section">
          <h2>Offer and finishes</h2>
          <div className="field-pair">
            <label className="check">
              <input
                type="checkbox"
                checked={draft.available}
                onChange={(e) => edit({ available: e.target.checked })}
              />{' '}
              Available
            </label>
            <label className="check">
              <input type="checkbox" checked={isRequest} onChange={(e) => setRequest(e.target.checked)} />{' '}
              Price on request
            </label>
          </div>
          {!isRequest && (
            <label className="field">
              Price (PKR)
              <input
                name="price"
                type="number"
                step={1}
                value={draft.price ?? ''}
                aria-invalid={!!fieldErrors.price}
                onChange={(e) => edit({ price: e.target.value === '' ? null : e.target.valueAsNumber })}
              />
              {fieldErrors.price && <span className="error">{fieldErrors.price}</span>}
            </label>
          )}
          <fieldset className="finish-editor">
            <legend>Allowed frame finishes</legend>
            {Object.entries(woods).map(([key, label]) => (
              <label className="check" key={key}>
                <input
                  name="woods"
                  type="checkbox"
                  checked={draft.woods.includes(key as keyof typeof woods)}
                  onChange={() => option('woods', key as keyof typeof woods)}
                />
                {label}
              </label>
            ))}
          </fieldset>
          <fieldset className="finish-editor">
            <legend>Allowed upholstery finishes</legend>
            {Object.entries(fabrics).map(([key, label]) => (
              <label className="check" key={key}>
                <input
                  type="checkbox"
                  checked={draft.fabrics.includes(key as keyof typeof fabrics)}
                  onChange={() => option('fabrics', key as keyof typeof fabrics)}
                />
                {label}
              </label>
            ))}
          </fieldset>
          {fieldErrors.woods && <p className="error">{fieldErrors.woods}</p>}
          {draft.woods.length > 1 && (
            <label className="field">
              Default frame
              <select
                value={draft.woods[0]}
                onChange={(e) => {
                  const v = e.target.value as keyof typeof woods
                  edit({ woods: [v, ...draft.woods.filter((k) => k !== v)] })
                }}
              >
                {draft.woods.map((key) => (
                  <option key={key} value={key}>
                    {woods[key]}
                  </option>
                ))}
              </select>
            </label>
          )}
          {draft.fabrics.length > 1 && (
            <label className="field">
              Default upholstery
              <select
                value={draft.fabrics[0]}
                onChange={(e) => {
                  const v = e.target.value as keyof typeof fabrics
                  edit({ fabrics: [v, ...draft.fabrics.filter((k) => k !== v)] })
                }}
              >
                {draft.fabrics.map((key) => (
                  <option key={key} value={key}>
                    {fabrics[key]}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <section className="edit-section media-editor">
          <h2>Gallery</h2>
          <p>Use approved sample imagery. The first image is the cover.</p>
          <Actions>
            <label className="field">
              Add sample image
              <input
                name="images"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={pending || draft.images.length >= 6}
                onChange={async (e) => {
                  const file = e.currentTarget.files?.[0]
                  e.currentTarget.value = ''
                  if (!file) return
                  setPending(true)
                  try {
                    const src = await imageData(file)
                    setDraft((p) => ({
                      ...p,
                      images: [...p.images, { src, alt: draft.name.trim() || 'Sample furniture' }],
                    }))
                    setMessage('Image added to draft.')
                  } catch (error) {
                    setMessage(error instanceof Error ? error.message : 'Image could not be read.')
                  } finally {
                    setPending(false)
                  }
                }}
              />
            </label>
            <button
              type="button"
              className="button outline"
              disabled={draft.images.length >= 6}
              onClick={() =>
                edit({
                  images: [
                    ...draft.images,
                    {
                      src: asset(['morning', 'bedroom', 'dining', 'workspace'][roomKeys.indexOf(draft.room)]),
                      alt: roomName(draft.room) + ' concept illustration',
                    },
                  ],
                })
              }
            >
              Use room study
            </button>
          </Actions>
          <div className="media-list">
            {draft.images.map((media, index) => (
              <div className="media-row" key={index}>
                <img src={media.src} alt="" />
                <label className="field">
                  {index === 0 ? 'Cover description' : 'Image description'}
                  <input
                    value={media.alt}
                    maxLength={180}
                    onChange={(e) =>
                      edit({
                        images: draft.images.map((item, i) =>
                          i === index ? { ...item, alt: e.target.value } : item,
                        ),
                      })
                    }
                  />
                </label>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={'Move image ' + (index + 1) + ' up'}
                  disabled={!index}
                  onClick={() => move(index, -1)}
                >
                  <ArrowUp size={17} />
                </button>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={'Move image ' + (index + 1) + ' down'}
                  disabled={index === draft.images.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <ArrowDown size={17} />
                </button>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={'Remove image ' + (index + 1)}
                  onClick={() => edit({ images: draft.images.filter((_, i) => i !== index) })}
                >
                  <X size={17} />
                </button>
              </div>
            ))}
          </div>
          {fieldErrors.images && <p className="error">{fieldErrors.images}</p>}
        </section>
        <div className="edit-commands">
          <Actions>
            <button className="button" disabled={pending}>
              Save product
            </button>
            <button type="button" className="button outline" onClick={() => setPreview(true)}>
              Preview draft
            </button>
            {!created && !product.archived && (
              <Link className="text-action" href={productLink(product)}>
                Preview as customer ↗
              </Link>
            )}
            <Link className="text-action" href="/demo/catalogue">
              Cancel
            </Link>
            {!created && (
              <button type="button" className="text-action" onClick={() => setConfirm(true)}>
                {product.archived ? 'Restore product' : 'Archive product'}
              </button>
            )}
          </Actions>
          {message && (
            <p className="notice" role="status">
              {message}
            </p>
          )}
        </div>
      </form>
      {preview && (
        <Modal label="Customer preview" close={() => setPreview(false)}>
          <ProductDetail product={draft} preview />
        </Modal>
      )}
      {confirm && (
        <Modal
          label={product.archived ? 'Restore product' : 'Archive product'}
          close={() => setConfirm(false)}
        >
          <h2>
            {product.archived ? 'Restore' : 'Archive'} {product.name}?
          </h2>
          <p>
            {product.archived
              ? 'It will reappear in collections. Confirm the current price and availability.'
              : 'It will disappear from the showroom and new selections. Existing request and quotation records retain their original lines.'}
          </p>
          <Actions>
            <button className="button" onClick={archive}>
              {product.archived ? 'Confirm restore' : 'Confirm archive'}
            </button>
            <button className="button outline" onClick={() => setConfirm(false)}>
              Cancel
            </button>
          </Actions>
        </Modal>
      )}
    </>
  )
}

export default function CatalogueDesk({ url }: { url: URL }) {
  const { db } = useShop()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState(url.searchParams.get('stock') ?? 'active')
  const id = url.searchParams.get('record')
  const product = db.products.find((p) => p.id === id)
  const [empty] = useState(blank)
  if (id === 'new') return <ProductEditor key="new" product={empty} created />
  if (product) return <ProductEditor key={product.id} product={product} created={false} />
  const needle = search.trim().toLowerCase()
  const products = db.products.filter(
    (p) =>
      (p.name + ' ' + p.sku).toLowerCase().includes(needle) &&
      (filter === 'all' ||
        (filter === 'archived'
          ? p.archived
          : !p.archived && (filter === 'active' || p.available === (filter === 'available')))),
  )
  return (
    <>
      <Heading title="Catalogue" eyebrow="Products and availability">
        <Link className="button" href="/demo/catalogue?record=new">
          Add product <Plus size={18} />
        </Link>
      </Heading>
      <div className="staff-filters">
        <label className="field">
          Search products
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name or SKU"
          />
        </label>
        <label className="field">
          Show
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="active">Active</option>
            <option value="available">Available</option>
            <option value="unavailable">Unavailable</option>
            <option value="archived">Archived</option>
            <option value="all">All records</option>
          </select>
        </label>
      </div>
      <div className="desk-rows">
        {products.map((item) => (
          <Link
            className="desk-row product-desk-row"
            key={item.id}
            href={'/demo/catalogue?record=' + item.id}
          >
            <Art product={item} />
            <div>
              <h2>{item.name}</h2>
              <p>
                {item.sku} · {roomName(item.room)}
              </p>
            </div>
            <span className="desk-date">{date(item.updated)}</span>
            <span>{item.price === null ? 'On request' : money(item.price)}</span>
            <span className="status-pill">
              {item.archived ? 'Archived' : item.available ? 'Available' : 'Unavailable'}
            </span>
            <ArrowUpRight size={18} />
          </Link>
        ))}
      </div>
      {!products.length && (
        <p className="empty-note">No matching products. Try a different search or filter.</p>
      )}
    </>
  )
}
