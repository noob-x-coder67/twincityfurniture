import { lazy, Suspense, useState } from 'react'
import { ArrowUpRight, Bookmark, Box, Check } from 'lucide-react'
import {
  choiceKey,
  defaults,
  activeProducts,
  money,
  productLink,
  roomName,
  type Choice,
  type Product,
} from './model'
import { Link } from './router'
import { addToRequest, toggleSelection, useShop } from './store'
import { Actions, Art, Choices, Empty, usesArcStills, useTheme } from './ui'

const Viewer = lazy(() => import('../viewer/Viewer'))

export function ProductDetail({
  product,
  studio = false,
  initial,
  preview = false,
}: {
  product: Product
  studio?: boolean
  initial?: Choice
  preview?: boolean
}) {
  const { db } = useShop()
  const { day } = useTheme()
  const [choice, setChoice] = useState(initial ?? defaults(product))
  const [image, setImage] = useState(0)
  const [context, setContext] = useState(false)
  const [angle, setAngle] = useState<'angle' | 'side' | undefined>(() =>
    usesArcStills(product) ? 'angle' : undefined,
  )
  const [inspect, setInspect] = useState(studio && product.model === 'arc')
  const [added, setAdded] = useState(false)
  const saved = db.selection.some(
    (item) => choiceKey(item.productId, item.choice) === choiceKey(product.id, choice),
  )
  const related = activeProducts(db.products)
    .filter((p) => p.id !== product.id && p.room === product.room)
    .slice(0, 3)
  const save = (
    <button className="button outline" onClick={() => toggleSelection(product, choice)} aria-pressed={saved}>
      {saved ? 'Saved to selection' : 'Save to selection'}{' '}
      {saved ? <Check size={18} /> : <Bookmark size={18} />}
    </button>
  )
  if (inspect && product.model && choice.wood && choice.fabric)
    return (
      <div className="shop-studio">
        <div className="studio-bar">
          <Link href={productLink(product)}>← {product.name}</Link>
          <span>Demo · Interactive 3D</span>
          {!studio && (
            <button type="button" onClick={() => setInspect(false)}>
              Close 3D view
            </button>
          )}
        </div>
        <Suspense
          fallback={
            <p className="loading-inline" role="status">
              Preparing the Arc Lounge Chair…
            </p>
          }
        >
          <Viewer
            day={day}
            finish={{ wood: choice.wood, fabric: choice.fabric }}
            setFinish={(finish) => {
              setChoice({ ...choice, ...finish })
              setAdded(false)
            }}
            saveButton={save}
            allowed={{ wood: product.woods, fabric: product.fabrics }}
          />
        </Suspense>
        <div className="studio-bottom">
          <Actions>
            <button
              className="button"
              disabled={!product.available}
              onClick={() => {
                addToRequest(product, choice)
                setAdded(true)
              }}
            >
              Add to quote <ArrowUpRight size={18} />
            </button>
            <Link className="button outline" href={'/planner?piece=' + product.id}>
              Check fit
            </Link>
            {added && (
              <Link href="/quote" role="status">
                Added · View request ↗
              </Link>
            )}
          </Actions>
        </div>
      </div>
    )
  return (
    <div className="page detail-page">
      <Link className="back-link" href={'/collections/' + product.room}>
        ← {roomName(product.room)}
      </Link>
      <div className="detail-grid">
        <div className="gallery">
          <Art
            product={product}
            choice={choice}
            detail={context || !!image || !product.pin || !!product.model}
            angle={angle}
            image={image}
            eager
          />
          {product.model === 'arc' && (
            <div className="gallery-views">
              <button aria-pressed={angle === 'angle'} onClick={() => setAngle('angle')}>
                Three-quarter
              </button>
              <button aria-pressed={angle === 'side'} onClick={() => setAngle('side')}>
                Side
              </button>
            </div>
          )}
          {!product.model && product.pin && (
            <div className="gallery-views">
              <button aria-pressed={!context} onClick={() => setContext(false)}>
                Piece close-up
              </button>
              <button
                aria-pressed={context}
                onClick={() => {
                  setContext(true)
                  setImage(0)
                }}
              >
                Room view
              </button>
            </div>
          )}
          {!!product.images.length &&
            !usesArcStills(product) &&
            (product.model === 'arc' || product.images.length > 1) && (
              <div className="gallery-views">
                {product.images.map((media, i) => (
                  <button
                    key={i}
                    aria-pressed={!angle && image === i}
                    onClick={() => {
                      setAngle(undefined)
                      setImage(i)
                    }}
                    title={media.alt}
                  >
                    {i === 0 ? 'Cover image' : 'View ' + (i + 1)}
                  </button>
                ))}
              </div>
            )}
          <p className="fine">
            Illustrative product imagery. Request a physical sample to confirm colour and finish.
          </p>
        </div>
        <div className="detail-info">
          <small>
            {product.category} · {product.sku}
          </small>
          <h1 tabIndex={-1}>{product.name}</h1>
          <p className="detail-price">
            {product.price === null ? 'Price on request' : money(product.price)}{' '}
            <span className="status-pill">
              {product.available ? 'Demo availability: In stock' : 'Unavailable'}
            </span>
          </p>
          <p>{product.description}</p>
          <dl className="dimensions">
            {(['width', 'depth', 'height'] as const).map((key) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{product[key]} cm</dd>
              </div>
            ))}
          </dl>
          <p className="fine">{product.material}</p>
          <Choices
            product={product}
            value={choice}
            change={(next) => {
              setChoice(next)
              setAdded(false)
            }}
          />
          {preview ? (
            <p className="notice">Draft preview · Save in the showroom desk to publish locally.</p>
          ) : (
            <>
              {product.model === 'arc' && (
                <button className="button outline inspect" onClick={() => setInspect(true)}>
                  Inspect in 3D <Box size={18} />
                </button>
              )}
              <Actions>
                <button
                  className="button"
                  disabled={!product.available}
                  onClick={() => {
                    addToRequest(product, choice)
                    setAdded(true)
                  }}
                >
                  Add to quote <ArrowUpRight size={18} />
                </button>
                {save}
              </Actions>
              {added && (
                <p role="status">
                  <Link href="/quote">Added to your request · View quote ↗</Link>
                </p>
              )}
              <Actions>
                <Link className="text-action" href={'/planner?piece=' + product.id}>
                  Check fit ↗
                </Link>
                <Link
                  className="text-action"
                  href={
                    '/contact?piece=' +
                    product.id +
                    (choice.wood ? '&wood=' + choice.wood : '') +
                    (choice.fabric ? '&fabric=' + choice.fabric : '')
                  }
                >
                  Enquire ↗
                </Link>
              </Actions>
            </>
          )}
        </div>
      </div>
      {!preview && !!related.length && (
        <section className="related">
          <h2>From the same room</h2>
          <div className="product-grid">
            {related.map((p) => (
              <Link className="product-card" key={p.id} href={productLink(p)}>
                <Art product={p} />
                <h3>
                  {p.name} <ArrowUpRight size={18} />
                </h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default function ProductPage({ slug, studio, url }: { slug?: string; studio?: boolean; url: URL }) {
  const { db } = useShop()
  const product = activeProducts(db.products).find((p) => (studio ? p.model === 'arc' : p.slug === slug))
  if (!product)
    return (
      <Empty
        title="Piece unavailable"
        text="This piece may have been archived. The other collections are still open."
      />
    )
  const wood = url.searchParams.get('wood') as Choice['wood'],
    fabric = url.searchParams.get('fabric') as Choice['fabric']
  const base = defaults(product)
  const initial = {
    ...base,
    wood: wood && product.woods.includes(wood) ? wood : base.wood,
    fabric: fabric && product.fabrics.includes(fabric) ? fabric : base.fabric,
  }
  return <ProductDetail key={url.pathname + url.search} product={product} studio={studio} initial={initial} />
}
