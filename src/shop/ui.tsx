import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowUpRight, Bookmark, Menu, Moon, Sun, X } from 'lucide-react'
import { asset, fabrics, getPreference, remember, woods } from '../data'
import { choiceLabel, date, money, pricedSubtotal, type Choice, type Line, type Product } from './model'
import { Link } from './router'
import { retryStorage, useShop } from './store'

export function useTheme() {
  const [day, setDay] = useState(() => getPreference('theme') === 'day')
  return {
    day,
    toggle: () => {
      remember('theme', day ? 'dark' : 'day')
      setDay(!day)
    },
  }
}
export function Wordmark() {
  return (
    <Link className="brand" href="/" aria-label="Twin City Furniture home">
      <b>TC</b>
      <span>
        Twin City<small>Furniture</small>
      </span>
    </Link>
  )
}
export function Modal({ label, close, children }: { label: string; close: () => void; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = box.current!
    const last = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    node.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      node.close()
      document.body.style.overflow = overflow
      last?.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      className="shop-modal"
      ref={box}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClick={(event) => {
        if (event.target === box.current) close()
      }}
    >
      <div className="modal-content">
        <button className="icon-button dismiss" aria-label="Close" autoFocus onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  )
}
const mainLinks = [
  ['/collections', 'Collections'],
  ['/studio', 'Design studio'],
  ['/planner', 'Room planner'],
  ['/quote', 'Quote request'],
] as const
export function Frame({ children, staff = false }: { children: ReactNode; staff?: boolean }) {
  const [menu, setMenu] = useState(false)
  const theme = useTheme()
  const { db, healthy } = useShop()
  return (
    <div className="showroom shop" data-theme={staff || theme.day ? 'day' : 'espresso'}>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="shop-top">
        <Wordmark />
        <nav aria-label="Primary">
          {staff ? (
            <Link href="/">
              Back to showroom <ArrowUpRight size={16} />
            </Link>
          ) : (
            mainLinks.map(([href, label]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))
          )}
        </nav>
        <div className="tools">
          {!staff && (
            <button
              className="icon-button"
              aria-label={theme.day ? 'Use espresso theme' : 'Use daylight theme'}
              onClick={theme.toggle}
            >
              {theme.day ? <Moon /> : <Sun />}
            </button>
          )}
          {!staff && (
            <Link
              className="shop-count"
              href="/selection"
              aria-label={'My selection, ' + db.selection.length + ' saved'}
            >
              <Bookmark size={20} /> <b>{db.selection.length}</b>
            </Link>
          )}
          <button
            className="icon-button"
            aria-expanded={menu}
            aria-label="Open menu"
            onClick={() => setMenu(true)}
          >
            <Menu />
          </button>
        </div>
      </header>
      {!healthy && (
        <aside className="notice storage" role="status">
          Storage is unavailable. Changes are temporary. <button onClick={retryStorage}>Retry saving</button>
        </aside>
      )}
      <main id="content" tabIndex={-1}>
        {children}
      </main>
      <footer className="shop-footer">
        <Wordmark />
        <div>
          <Link href="/about">Our story</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/demo">
            Showroom management <ArrowUpRight size={16} />
          </Link>
        </div>
        {!staff && <p>Demo · Sample furniture and prices</p>}
      </footer>
      {menu && (
        <Modal label="Showroom navigation" close={() => setMenu(false)}>
          <nav className="shop-menu" aria-label="Showroom">
            {[
              ['/', 'Showroom'],
              ...mainLinks,
              ['/selection', 'My selection'],
              ['/about', 'Our story'],
              ['/contact', 'Contact'],
              ['/demo', 'Showroom management'],
            ].map(([href, label]) => (
              <Link key={href} href={href} onClick={() => setMenu(false)}>
                {label}
                <ArrowUpRight size={18} />
              </Link>
            ))}
          </nav>
        </Modal>
      )}
    </div>
  )
}
export function Heading({
  title,
  eyebrow,
  text,
  children,
}: {
  title: string
  eyebrow?: string
  text?: string
  children?: ReactNode
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <small>{eyebrow}</small>}
        <h1 tabIndex={-1}>{title}</h1>
        {text && <p>{text}</p>}
      </div>
      {children}
    </div>
  )
}
export function Empty({
  title,
  text,
  href = '/collections',
  action = 'Explore collections',
}: {
  title: string
  text: string
  href?: string
  action?: string
}) {
  return (
    <div className="empty-note">
      <h2>{title}</h2>
      <p>{text}</p>
      <Link className="button" href={href}>
        {action}
        <ArrowUpRight size={18} />
      </Link>
    </div>
  )
}
export function usesArcStills(product: Product) {
  return (
    product.model === 'arc' &&
    (!product.images.length || (product.images.length === 1 && product.images[0].src === asset('morning')))
  )
}

export function Art({
  product,
  choice,
  angle,
  image = 0,
  detail = false,
  eager = false,
}: {
  product: Product
  choice?: Choice
  angle?: 'angle' | 'side'
  image?: number
  detail?: boolean
  eager?: boolean
}) {
  const [failed, setFailed] = useState('')
  const media = product.images[image]
  const generate = product.model === 'arc' && (!!angle || usesArcStills(product))
  const frame = choice?.wood ?? product.woods[0] ?? 'walnut',
    fabric = choice?.fabric ?? product.fabrics[0] ?? 'cognac'
  const src = generate ? asset('arc/' + frame + '-' + fabric + '-' + (angle ?? 'angle')) : media?.src
  const crop = !generate && !detail && product.pin && media?.src.startsWith('/images/')
  const zoom = ['CRE', 'COV', 'PAV', 'RID'].includes(product.id) ? 1.65 : 2.35
  const shift = (ratio: number) => 50 - Math.max(50 / zoom, Math.min(100 - 50 / zoom, ratio))
  const cropStyle =
    crop && product.pin
      ? ({
          '--crop-zoom': zoom,
          '--crop-x': shift(product.pin[0]) + '%',
          '--crop-y': shift(product.pin[1]) + '%',
        } as CSSProperties)
      : undefined
  return (
    <div className={'product-art' + (generate ? ' rendered' : '') + (crop ? ' cropped' : '')}>
      {src && failed !== src ? (
        <img
          src={src}
          loading={eager ? 'eager' : 'lazy'}
          alt={generate ? product.name + ' in ' + woods[frame] + ' and ' + fabrics[fabric] : media?.alt}
          style={cropStyle}
          onError={() => setFailed(src)}
        />
      ) : (
        <span className="art-placeholder">
          {product.name}
          <small>Image unavailable</small>
        </span>
      )}
    </div>
  )
}
export function Choices({
  product,
  value,
  change,
  customize = true,
}: {
  product: Product
  value: Choice
  change: (choice: Choice) => void
  customize?: boolean
}) {
  return (
    <div className="finish-fields">
      {!!product.woods.length && (
        <fieldset>
          <legend>
            Frame <strong>{value.wood && woods[value.wood]}</strong>
          </legend>
          <div>
            {product.woods.map((wood) => (
              <button
                key={wood}
                type="button"
                title={woods[wood]}
                aria-label={woods[wood]}
                aria-pressed={value.wood === wood}
                onClick={() => change({ ...value, wood })}
              >
                <span className={'swatch wood ' + wood} />
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {!!product.fabrics.length && (
        <fieldset>
          <legend>
            Upholstery <strong>{value.fabric && fabrics[value.fabric]}</strong>
          </legend>
          <div>
            {product.fabrics.map((fabric) => (
              <button
                key={fabric}
                type="button"
                title={fabrics[fabric]}
                aria-label={fabrics[fabric]}
                aria-pressed={value.fabric === fabric}
                onClick={() => change({ ...value, fabric })}
              >
                <span className={'swatch fabric ' + fabric} />
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {customize && product.custom && (
        <label className="field">
          Customization request <span>{product.custom} · optional</span>
          <input
            maxLength={160}
            value={value.notes}
            onChange={(e) => change({ ...value, notes: e.target.value })}
            placeholder="Example: increase the seat height by 3 cm"
          />
        </label>
      )}
    </div>
  )
}
export function Actions({ children }: { children: ReactNode }) {
  return <div className="page-actions">{children}</div>
}
export function PrintSheet({
  title,
  reference,
  time,
  lines,
  notes,
  discount,
  status,
}: {
  title: string
  reference?: string
  time?: string
  lines: Line[]
  notes?: string
  discount?: number
  status?: string
}) {
  const subtotal = pricedSubtotal(lines)
  const known = lines.some((line) => line.unit !== null)
  return (
    <article className="print-sheet">
      <div className="print-top">
        <div>
          <small>Twin City Furniture · Demo</small>
          <h2>{title}</h2>
        </div>
        <p>
          {reference}
          {reference && time && <br />}
          {time && date(time)}
          {status && (
            <>
              <br />
              {status}
            </>
          )}
        </p>
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">Piece / Finish</th>
            <th scope="col">Qty</th>
            <th scope="col">Unit estimate</th>
            <th scope="col">Amount</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => (
            <tr key={line.id}>
              <td>
                <strong>{line.name}</strong>
                <span>{line.sku}</span>
                <span>{choiceLabel(line.choice)}</span>
                {line.choice.notes && <span>{line.choice.notes}</span>}
              </td>
              <td>{line.qty}</td>
              <td>{line.unit === null ? 'On request' : money(line.unit)}</td>
              <td>{line.unit === null ? 'Pending' : money(line.unit * line.qty)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="print-total">
        <p>
          {lines.some((line) => line.unit === null) ? 'Known subtotal' : 'Subtotal'}{' '}
          <strong>{known ? money(subtotal) : 'Price on request'}</strong>
        </p>
        {discount !== undefined && (
          <>
            <p>
              Discount <strong>{money(discount)}</strong>
            </p>
            <p>
              Illustrative total <strong>{known ? money(subtotal - discount) : 'Pending'}</strong>
            </p>
          </>
        )}
      </div>
      {notes?.trim() && (
        <p className="print-notes">
          <strong>Notes</strong>
          <br />
          {notes}
        </p>
      )}
      <p className="fine">
        {lines.some((line) => line.unit === null)
          ? 'Confirm pending prices and the final total with the showroom.'
          : 'Illustrative demo totals. No payment due.'}
      </p>
    </article>
  )
}
