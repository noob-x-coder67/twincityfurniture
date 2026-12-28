import { createRoot } from 'react-dom/client'
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, ArrowUpRight, Bookmark, Box, Check, ChevronDown, Moon, Sun, X } from 'lucide-react'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource-variable/dm-sans'
import './style.css'
import { rooms, asset, fabrics, woods, getPreference, remember, type Finish, type Piece } from './data'
import { Scene } from './Scene'

const Viewer = lazy(() => import('./viewer/Viewer'))
type Panel = 'menu' | 'list' | 'piece' | 'studio' | 'saved' | 'plan'
type Saved = { id: string; finish?: Finish }
const products = rooms.flatMap((r) => r.pieces)
const arc = products.find((p) => p.id === 'ARC')!
const firstFinish: Finish = { wood: 'walnut', fabric: 'cognac' }
const identify = (s: Saved) => s.id + '-' + (s.finish ? s.finish.wood + '-' + s.finish.fabric : '')
function initialSaved(): Saved[] {
  try {
    return JSON.parse(getPreference('saved') || '[]').filter(
      (s: Saved) =>
        products.some((p) => s.id === p.id) &&
        (s.id !== 'ARC' ||
          (s.finish && Object.hasOwn(woods, s.finish.wood) && Object.hasOwn(fabrics, s.finish.fabric))),
    )
  } catch {
    return []
  }
}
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
          saved: 'My selection',
          plan: 'Room planning example',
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
  if (item === arc)
    return (
      <div className={'thumbnail specimen' + (hero ? ' feature' : '')}>
        <img
          src={asset('arc/' + variant.wood + '-' + variant.fabric + '-angle')}
          alt={'Arc chair in ' + woods[variant.wood] + ' and ' + fabrics[variant.fabric]}
        />
      </div>
    )
  const room = rooms.find((r) => r.pieces.includes(item))!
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
function App() {
  const [day, setDay] = useState(() => getPreference('theme') === 'day')
  const [roomIndex, onRoom] = useState(0)
  const [panel, setPanel] = useState<Panel>()
  const [piece, setPiece] = useState(arc)
  const [saved, setSaved] = useState<Saved[]>(initialSaved)
  const [stored, setStored] = useState(true)
  const [finish, setFinish] = useState<Finish>(firstFinish)
  const current: Saved = piece === arc ? { id: piece.id, finish } : { id: piece.id }
  const isSaved = saved.some((s) => identify(s) === identify(current))
  const save = (s: Saved) => {
    const list = saved.some((it) => identify(s) === identify(it))
      ? saved.filter((it) => identify(s) !== identify(it))
      : [...saved, s]
    setSaved(list)
    setStored(remember('saved', JSON.stringify(list)))
  }
  const switchTheme = () => {
    remember('theme', day ? 'dark' : 'day')
    setDay(!day)
  }
  const studio = () => {
    setPiece(arc)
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
  const room = rooms[roomIndex]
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
    <button className="button" aria-pressed={isSaved} onClick={() => save(current)}>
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
          <a href="#collections">
            Collections <ChevronDown size={16} />
          </a>
          <button onClick={studio}>Design studio</button>
          <button onClick={() => setPanel('plan')}>Room guide</button>
          <a href="#story">Our story</a>
        </nav>
        <div className="tools">
          {theme}
          <button
            className="saved-link"
            aria-label={'My selection, ' + saved.length + ' saved'}
            onClick={() => setPanel('saved')}
          >
            <Bookmark />
            <span>Selection</span>
            <b>({saved.length})</b>
          </button>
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
        <Scene roomIndex={roomIndex} onRoom={onRoom} select={select} list={() => setPanel('list')} />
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
            illustrative. Live enquiries are disabled.
          </p>
        </section>
      </main>
      <footer>
        <Logo />
        <a href="#home" className="underline">
          Back to the room <ArrowUpRight />
        </a>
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
                <a href="#collections" onClick={close}>
                  Collections
                  <ArrowUpRight aria-hidden="true" size={21} />
                </a>
                <button onClick={studio}>
                  Design studio
                  <ArrowUpRight aria-hidden="true" size={21} />
                </button>
                <button onClick={() => setPanel('plan')}>
                  Room guide
                  <ArrowUpRight aria-hidden="true" size={21} />
                </button>
                <button onClick={() => setPanel('saved')}>
                  My selection
                  <ArrowUpRight aria-hidden="true" size={21} />
                </button>
                <a href="#story" onClick={close}>
                  Our story
                  <ArrowUpRight aria-hidden="true" size={21} />
                </a>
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
              <a href="#collections" onClick={close} className="underline">
                Browse all rooms <ArrowRight />
              </a>
            </>
          )}
          {panel === 'piece' && (
            <>
              <small>Concept piece &nbsp; / &nbsp; DEMO-{piece.id}-01</small>
              <h2>{piece.name}</h2>
              <Thumbnail item={piece} variant={finish} hero />
              <p>{piece.detail}</p>
              <p>W × D × H &nbsp; {piece.size} cm</p>
              {piece === arc && (
                <>
                  <p>
                    Selected · {woods[finish.wood]} / {fabrics[finish.fabric]}
                  </p>
                  <button className="button" onClick={studio}>
                    Inspect in 3D <Box />
                  </button>
                </>
              )}
              {saveButton}
              <p className="fine">Illustrative room study. Dimensions and finishes are examples.</p>
            </>
          )}
          {panel === 'saved' && (
            <>
              <small>Saved on this device</small>
              <h2>My selection</h2>
              {!saved.length && <p>Save a piece from any room to revisit it here.</p>}
              {saved.map((s) => {
                const p = products.find((item) => item.id === s.id)!
                return (
                  <div className="saved-row" key={identify(s)}>
                    <button className="row" onClick={() => select(p, s.finish)}>
                      <Thumbnail item={p} variant={s.finish} />
                      <span>
                        {p.name}
                        {s.finish && (
                          <small>
                            {woods[s.finish.wood]} / {fabrics[s.finish.fabric]}
                          </small>
                        )}
                      </span>
                    </button>
                    <button className="icon-button" aria-label={'Remove ' + p.name} onClick={() => save(s)}>
                      <X />
                    </button>
                  </div>
                )
              })}
              <button className="button" onClick={() => setPanel('list')}>
                See this room <ArrowRight />
              </button>
            </>
          )}
          {panel === 'plan' && (
            <>
              <small>Room guide &nbsp; / &nbsp; Sample layout</small>
              <h2>Will it fit?</h2>
              <svg
                className="room-sample"
                viewBox="0 0 420 360"
                role="img"
                aria-label="Illustrative 420 by 360 cm living room with a sofa, coffee table and two rotated chairs"
              >
                <rect x="91" y="24" width="238" height="104" rx="26" fill="#d0bda6" />
                <rect x="150" y="171" width="120" height="62" rx="31" fill="#67402d" />
                {[23, 315].map((x) => (
                  <rect key={x} x={x} y="160" width="82" height="84" rx="18" fill="#656648" />
                ))}
                <text x="210" y="83" textAnchor="middle">
                  Crescent Sofa
                </text>
                <text x="210" y="208" textAnchor="middle" fill="white">
                  Orbit
                </text>
                {[64, 356].map((x) => (
                  <text key={x} x={x} y="208" textAnchor="middle" fill="white">
                    Arc
                  </text>
                ))}
                <text x="210" y="311" textAnchor="middle">
                  420 × 360 cm
                </text>
              </svg>
              <p>
                This example leaves 43 cm between sofa and table, and 45 cm to each chair. Measure your room
                and allow for doors and walking space.
              </p>
              <p className="fine">
                Illustrative footprint only. Interactive planning is planned for Phase 2.
              </p>
              <button className="button" onClick={studio}>
                Inspect the chair <ArrowRight />
              </button>
            </>
          )}
          {panel === 'studio' && (
            <Suspense fallback={<p className="loader">Opening the Arc study…</p>}>
              <Viewer day={day} finish={finish} setFinish={setFinish} saveButton={saveButton} />
            </Suspense>
          )}
          {!stored && <p role="status">Storage is unavailable. Changes are temporary.</p>}
        </Overlay>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
