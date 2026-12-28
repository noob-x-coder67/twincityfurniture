import { ArrowUpRight, Search } from 'lucide-react'
import { asset } from '../data'
import { activeProducts, money, productLink, roomKeys, roomName, type RoomKey } from './model'
import { go, Link } from './router'
import { Art, Empty, Heading } from './ui'
import { useShop } from './store'

export default function Collections({ url }: { url: URL }) {
  const { db } = useShop()
  const room = url.pathname.split('/')[2] as RoomKey | undefined
  if (room && !roomKeys.includes(room))
    return <Empty title="Room unavailable" text="Choose one of the showroom's collections." />
  const q = url.searchParams.get('q') ?? ''
  const category = url.searchParams.get('category') ?? ''
  const only = url.searchParams.get('stock') === 'available'
  const sort = url.searchParams.get('sort') ?? 'room'
  const all = activeProducts(db.products)
  const categories = [...new Set(all.map((product) => product.category))].sort()
  const needle = q.trim().toLowerCase()
  const results = all.filter(
    (product) =>
      (!room || product.room === room) &&
      (!category || product.category === category) &&
      (!only || product.available) &&
      (product.name + ' ' + product.sku).toLowerCase().includes(needle),
  )
  if (sort === 'name') results.sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'low' || sort === 'high')
    results.sort((a, b) => {
      if (a.price === null || b.price === null) return Number(a.price === null) - Number(b.price === null)
      return (sort === 'low' ? 1 : -1) * (a.price - b.price)
    })
  const set = (key: string, value: string) => {
    const params = new URLSearchParams(url.search)
    if (value) params.set(key, value)
    else params.delete(key)
    go(url.pathname + (params.size ? '?' + params.toString() : ''), true)
  }
  return (
    <div className="page catalogue-page">
      <Heading
        title={room ? roomName(room) : 'The collections'}
        eyebrow="Twin City Furniture · Concept catalogue"
        text="Explore furniture through the rooms it was designed for."
      />
      <div className="room-tabs" aria-label="Choose a room">
        <Link href={'/collections' + url.search} aria-current={!room ? 'page' : undefined}>
          All rooms
        </Link>
        {roomKeys.map((key) => (
          <Link
            key={key}
            href={'/collections/' + key + url.search}
            aria-current={room === key ? 'page' : undefined}
          >
            {roomName(key)}
          </Link>
        ))}
      </div>
      <div className="catalogue-filters">
        <label className="field search-field">
          Find a piece
          <div>
            <Search size={18} />
            <input
              type="search"
              value={q}
              onChange={(e) => set('q', e.target.value)}
              placeholder="Name or SKU"
            />
          </div>
        </label>
        <label className="field">
          Category
          <select value={category} onChange={(e) => set('category', e.target.value)}>
            <option value="">All categories</option>
            {categories.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Sort
          <select value={sort} onChange={(e) => set('sort', e.target.value === 'room' ? '' : e.target.value)}>
            <option value="room">Room order</option>
            <option value="name">Name A–Z</option>
            <option value="low">Price low to high</option>
            <option value="high">Price high to low</option>
          </select>
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={only}
            onChange={(e) => set('stock', e.target.checked ? 'available' : '')}
          />{' '}
          Available only
        </label>
      </div>
      <p className="result-count" role="status">
        {results.length} {results.length === 1 ? 'piece' : 'pieces'}
      </p>
      {!results.length ? (
        <Empty
          title="No pieces found"
          text="Try a different search or clear the filters."
          href={url.pathname}
          action="Clear filters"
        />
      ) : (
        <div className="product-grid">
          {results.map((product) => (
            <Link
              className="product-card"
              href={productLink(product)}
              key={product.id}
              id={'card-' + product.id}
            >
              <Art product={product} />
              <div className="card-meta">
                <small>
                  {roomName(product.room)} · {product.category}
                </small>
                <h2>
                  {product.name}
                  <ArrowUpRight size={22} />
                </h2>
                <p>
                  {product.price === null ? 'Price on request' : money(product.price)}
                  {!product.available && <span>Unavailable</span>}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
      {room && (
        <div
          className="collection-tail"
          style={{
            backgroundImage:
              'url(' + asset(['morning', 'bedroom', 'dining', 'workspace'][roomKeys.indexOf(room)]) + ')',
          }}
        >
          <Link className="button" href="/">
            See the showroom <ArrowUpRight size={18} />
          </Link>
        </div>
      )}
    </div>
  )
}
