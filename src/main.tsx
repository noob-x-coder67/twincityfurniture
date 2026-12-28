import { createRoot } from 'react-dom/client'
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, ArrowUpRight, Bookmark, Box, Check, ChevronDown, Moon, Sun, X } from 'lucide-react'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource-variable/dm-sans'
import './style.css'
import { rooms, asset, fabrics, woods, getPreference, remember, type Finish, type Piece } from './data'
import { Link, useURL, restoreNavigation, go } from './shop/router'
import { useShop, toggleSelection } from './shop/store'
import { choiceKey, defaults, productLink, roomKeys } from './shop/model'
import { Scene } from './Scene'

const Viewer = lazy(() => import('./viewer/Viewer'))
const Customer = lazy(() => import('./shop/Customer'))
const StaffEntry = lazy(() => import('./staff/StaffEntry'))
type Panel = 'menu' | 'list' | 'piece' | 'studio'
const products = rooms.flatMap((r) => r.pieces)
const arc = products.find((p) => p.id === 'ARC')!
const firstFinish: Finish = { wood: 'walnut', fabric: 'cognac' }
let lastRoom = 0
function Logo() {
  return (
    <a className="brand" href="#home" aria-label="Twin City Furniture home">
      <b>TC</b>
      <span>
        Twin City<small>Furniture</small>
      </span>
    </a>
  )
}
function Overlay({ panel, close, children }: { panel: Panel; close: () => void; children: ReactNode }) {
  const modal = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = modal.current!,
      previous = document.body.style.overflow
    const trigger = document.activeElement as HTMLElement | null
    el.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = previous
      trigger?.focus({ preventScroll: true })
    }
  }, [])
  useLayoutEffect(() => {
    modal.current?.querySelector<HTMLButtonElement>('.dismiss')?.focus()
  }, [panel])
  return (
    <dialog
      ref={modal}
      className={'dialog ' + panel}
      aria-label={
        {
          menu: 'Navigation',
          list: 'Pieces in room',
          piece: 'Concept piece',
          studio: 'Design studio',
        }[panel]
      }
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === modal.current) close()
      }}
    >
      <div className="sheet" key={panel}>
        <button className="icon-button dismiss" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  )
}
function Thumbnail({
  item,
  hero = false,
  variant = firstFinish,
}: {
  item: Piece
  hero?: boolean
  variant?: Finish
}) {
  if (item.id === 'ARC')
    return (
      <div className={'thumbnail specimen' + (hero ? ' feature' : '')}>
        <img
          src={asset('arc/' + variant.wood + '-' + variant.fabric + '-angle')}
          alt={'Arc chair in ' + woods[variant.wood] + ' and ' + fabrics[variant.fabric]}
        />
      </div>
    )
  const room = rooms.find((r) => r.pieces.some((p) => p.id === item.id))!
  return (
    <div className={'thumbnail' + (hero ? ' feature' : '')}>
      <img
        src={asset(room.art, true)}
        alt=""
        style={{
          objectPosition: item.pin[0] + '% ' + item.pin[1] + '%',
          transformOrigin: item.pin[0] + '% ' + item.pin[1] + '%',
        }}
      />
    </div>
  )
}
// Reserve the image area but defer the large lower studies until the visitor approaches.
function Study({ name, alt }: { name: string; alt: string }) {
  const node = useRef<HTMLImageElement>(null)
  const [near, setNear] = useState(false)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    if (!node.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setNear(true)
        observer.disconnect()
      },
      { rootMargin: '60px' },
    )
    observer.observe(node.current)
    return () => observer.disconnect()
  }, [])
  return (
    <img
      ref={node}
      className={'study' + (loaded ? ' loaded' : '')}
      alt={alt}
      src={near ? asset(name) : undefined}
      srcSet={near ? asset(name, true) + ' 800w, ' + asset(name) + ' 1536w' : undefined}
      sizes="(max-width: 900px) 100vw, 65vw"
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(true)}
    />
  )
}
function Home() {
  const [day, setDay] = useState(() => getPreference('theme') === 'day')
  const [roomIndex, setRoom] = useState(lastRoom)
  const onRoom = (index: number) => {
    lastRoom = index
    setRoom(index)
  }
  const [panel, setPanel] = useState<Panel>()
  const [piece, setPiece] = useState(arc)
  const { db, healthy } = useShop()
  const [finish, setFinish] = useState<Finish>(firstFinish)
  const active = db.products.filter((item) => !item.archived)
  const current = active.find((item) => item.id === piece.id)
  const arcProduct = active.find((item) => item.model === 'arc')
  const choice = current
    ? current.model === 'arc'
      ? { ...finish, notes: '' }
      : defaults(current)
    : { notes: '' }
  const isSaved = db.selection.some(
    (item) => choiceKey(item.productId, item.choice) === choiceKey(piece.id, choice),
  )
  const showroomRooms = rooms.map((room) => ({
    ...room,
    pieces: room.pieces.flatMap((pin) => {
      const product = active.find((item) => item.id === pin.id && item.room === roomKeys[rooms.indexOf(room)])
      if (!product) return []
      return [
        {
          ...pin,
          name: product.name,
          detail: product.description,
          size: [product.width, product.depth, product.height].join(' × '),
        },
      ]
    }),
  }))
  const switchTheme = () => {
    remember('theme', day ? 'dark' : 'day')
    setDay(!day)
  }
  const studio = () => {
    if (!arcProduct) {
      go('/studio')
      return
    }
    setPiece(arc)
    setFinish((prior) => ({
      wood: arcProduct.woods.includes(prior.wood) ? prior.wood : arcProduct.woods[0],
      fabric: arcProduct.fabrics.includes(prior.fabric) ? prior.fabric : arcProduct.fabrics[0],
    }))
    setPanel('studio')
  }
  const select = (p: Piece, variant?: Finish) => {
    setPiece(p)
    if (variant) setFinish(variant)
    setPanel('piece')
  }
  const openRoom = (i: number) => {
    onRoom(i)
    setPanel(undefined)
    document.getElementById('home')?.scrollIntoView()
    document.getElementById('home')?.focus({ preventScroll: true })
  }
  const room = showroomRooms[roomIndex]
  const close = () => setPanel(undefined)
  const theme = (
    <button
      className="icon-button"
      onClick={switchTheme}
      aria-label={day ? 'Use espresso theme' : 'Use daylight theme'}
    >
      {day ? <Moon /> : <Sun />}
    </button>
  )
  const saveButton = (
    <button
      className="button"
      aria-pressed={isSaved}
      onClick={() => current && toggleSelection(current, choice)}
    >
      {isSaved ? 'Saved to selection' : 'Save to selection'}
      {isSaved ? <Check /> : <Bookmark />}
    </button>
  )
  return (
    <div className="showroom" data-theme={day ? 'day' : 'espresso'}>
      <a href="#collections" className="skip">
        Skip to collections
      </a>
      <header className="top">
        <Logo />
        <nav aria-label="Primary">
          <Link href="/collections">
            Collections <ChevronDown size={16} />
          </Link>
          <button onClick={studio}>Design studio</button>
          <Link href="/planner">Room planner</Link>
          <Link href="/quote">Quote request</Link>
        </nav>
        <div className="tools">
          {theme}
          <Link
            className="saved-link"
            href="/selection"
            aria-label={'My selection, ' + db.selection.length + ' saved'}
          >
            <Bookmark />
            <span>Selection</span>
            <b>({db.selection.length})</b>
          </Link>
          <button
            className="icon-button menu-icon"
            aria-label="Open menu"
            aria-expanded={panel === 'menu'}
            onClick={() => setPanel('menu')}
          >
            <i />
            <i />
          </button>
        </div>
      </header>
      <main>
        <Scene
          roomIndex={roomIndex}
          onRoom={onRoom}
          select={select}
          showroomRooms={showroomRooms}
          list={() => (room.pieces.length ? setPanel('list') : go('/collections/' + roomKeys[roomIndex]))}
        />
        <section className="collections" id="collections" tabIndex={-1}>
          <div className="room-links">
            <small>Collections &nbsp; / &nbsp; House 01</small>
            <h2>
              Room by <em>room.</em>
            </h2>
            <p>Choose a room to see its furniture.</p>
            {rooms.map((r, i) => (
              <button key={r.name} onClick={() => openRoom(i)}>
                <small>0{i + 1}</small>
                {r.name}
                <ArrowUpRight />
              </button>
            ))}
            <Link href="/collections" className="underline">
              Browse all furniture <ArrowUpRight size={18} />
            </Link>
          </div>
          <div className="map">
            <div>
              <Study name="courtyard" alt="A miniature home with four rooms around a central courtyard" />
              {rooms.map((r, i) => (
                <button
                  key={i}
                  aria-label={'Enter ' + r.name}
                  style={{ left: r.map[0] + '%', top: r.map[1] + '%' }}
                  onClick={() => openRoom(i)}
                >
                  0{i + 1}
                </button>
              ))}
            </div>
          </div>
        </section>
        <section id="design" className="material">
          <Study name="joinery" alt="Study of a walnut joint, copper pin and upholstery samples" />
          <div>
            <small>Design studio &nbsp; / &nbsp; The Arc Lounge Chair</small>
            <h2>
              Grain &amp; <em>weave.</em>
            </h2>
            <p>
              Follow a chair from the first construction lines to the final stitch. Turn the frame, take it
              apart and choose your finishes.
            </p>
            <button className="button" onClick={studio}>
              Inspect in 3D <Box size={21} />
            </button>
          </div>
        </section>
        <section id="story" className="story" tabIndex={-1}>
          <small>Our story &nbsp; / &nbsp; Islamabad and Rawalpindi</small>
          <h2>
            From imagination <em>to your home.</em>
          </h2>
          <p>
            The changing light over the Margalla Hills inspired this furniture study. Look at the same room
            through the day, then take a closer look at a single piece.
          </p>
          <p className="fine">
            Design preview · The rooms are AI-generated concepts. Furniture, finishes and dimensions are
            illustrative. Browse the sample catalogue or create a local enquiry.
          </p>
        </section>
      </main>
      <footer>
        <Logo />
        <div className="home-footer-links">
          <Link href="/about">Our story</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/demo">
            Showroom management <ArrowUpRight size={17} />
          </Link>
        </div>
      </footer>
      {panel && (
        <Overlay panel={panel} close={close}>
          {panel === 'menu' && (
            <>
              <div className="lap">
                <img src={asset('workspace', true)} alt="" />
                <small>04 &nbsp; / &nbsp; Workspace</small>
              </div>
              <nav aria-label="Showroom">
                <small>Twin City Furniture</small>
                <a href="#home" onClick={close}>
                  Showroom
                  <ArrowUpRight aria-hidden="true" size={21} />
                </a>
                <Link href="/collections" onClick={close}>
                  Collections <ArrowUpRight aria-hidden="true" size={21} />
                </Link>
                <button onClick={studio}>
                  Design studio
                  <ArrowUpRight aria-hidden="true" size={21} />
                </button>
                <Link href="/planner" onClick={close}>
                  Room planner <ArrowUpRight size={21} />
                </Link>
                <Link href="/selection" onClick={close}>
                  My selection <ArrowUpRight size={21} />
                </Link>
                <Link href="/quote" onClick={close}>
                  Quote request <ArrowUpRight size={21} />
                </Link>
                <Link href="/contact" onClick={close}>
                  Contact <ArrowUpRight size={21} />
                </Link>
                <Link href="/demo" onClick={close}>
                  Showroom management <ArrowUpRight size={21} />
                </Link>
                <button className="theme-choice" onClick={switchTheme}>
                  {day ? <Moon /> : <Sun />}
                  {day ? 'Espresso' : 'Daylight'} theme
                </button>
              </nav>
            </>
          )}
          {panel === 'list' && (
            <>
              <small>{room.name} &nbsp; / &nbsp; Concept collection</small>
              <h2>Pieces in this room</h2>
              {room.pieces.map((p) => (
                <button className="row" onClick={() => select(p)} key={p.id}>
                  <Thumbnail item={p} />
                  <span>
                    {p.name}
                    <small>View piece</small>
                  </span>
                  <ArrowUpRight />
                </button>
              ))}
              <Link href={'/collections/' + roomKeys[roomIndex]} onClick={close} className="underline">
                Browse this collection <ArrowRight />
              </Link>
            </>
          )}
          {panel === 'piece' && current && (
            <>
              <small>Concept piece &nbsp; / &nbsp; {current.sku}</small>
              <h2>{piece.name}</h2>
              <Thumbnail item={piece} variant={finish} hero />
              <p>{piece.detail}</p>
              <p>W × D × H &nbsp; {piece.size} cm</p>
              {current.model === 'arc' && (
                <>
                  <p>
                    Selected · {woods[finish.wood]} / {fabrics[finish.fabric]}
                  </p>
                  <button className="button" onClick={studio}>
                    Inspect in 3D <Box />
                  </button>
                </>
              )}
              <Link
                className="button"
                href={
                  productLink(current) +
                  (current.model === 'arc' ? '?wood=' + finish.wood + '&fabric=' + finish.fabric : '')
                }
                onClick={close}
              >
                View full details <ArrowUpRight size={18} />
              </Link>
              {saveButton}
              <p className="fine">Illustrative room study. Dimensions and finishes are examples.</p>
            </>
          )}
          {panel === 'studio' && (
            <Suspense fallback={<p className="loader">Opening the Arc study…</p>}>
              <Viewer
                day={day}
                finish={finish}
                setFinish={setFinish}
                saveButton={saveButton}
                allowed={arcProduct && { wood: arcProduct.woods, fabric: arcProduct.fabrics }}
              />
            </Suspense>
          )}
          {!healthy && <p role="status">Storage is unavailable. Changes are temporary.</p>}
        </Overlay>
      )}
    </div>
  )
}
function App() {
  const route = useURL()
  const url = new URL(route, location.origin)
  const { db } = useShop()
  useEffect(() => {
    const slug = url.pathname.split('/')[2]
    const product =
      url.pathname.startsWith('/products/') &&
      db.products.find((item) => !item.archived && item.slug === slug)
    const routeName = url.pathname.split('/').filter(Boolean).at(-1) || 'Showroom'
    document.title =
      (url.pathname === '/'
        ? 'The Twin Hour'
        : product
          ? product.name
          : routeName
              .split('-')
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(' ')) + ' — Twin City Furniture'
  }, [url.pathname, db.products])
  useEffect(() => restoreNavigation(), [route])
  return url.pathname === '/' ? (
    <Home />
  ) : (
    <Suspense fallback={<p className="loading-inline">Opening showroom…</p>}>
      {url.pathname === '/demo' || url.pathname.startsWith('/demo/') ? (
        <StaffEntry url={url} />
      ) : (
        <Customer url={url} />
      )}
    </Suspense>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
