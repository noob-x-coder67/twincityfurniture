import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Sun, Moon, Plus, X } from 'lucide-react'
import { rooms, asset, getPreference, remember, type Piece, type Room } from './data'

const stops = ['Morning', 'Sunset', 'Evening']
const backgrounds = ['morning', 'sunset', 'evening']
// A full page load resets this flag. In-app navigation keeps it for the current page.
let openingHandled = false
type Select = (p: Piece) => void

function Dial({ value, change }: { value: number; change: (n: number, dragging?: boolean) => void }) {
  const start = useRef(0)
  const fraction = value / 2
  return (
    <div className="dial">
      <div className="rail">
        <svg viewBox="0 0 500 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 47 Q250 -11 500 47" stroke="currentColor" fill="none" />
          {Array.from({ length: 49 }, (_, i) => {
            const x = i / 48,
              y = 47 - 116 * x * (1 - x)
            return i % 24 === 0 ? (
              <circle key={i} cx={x * 500} cy={y} r="3.4" fill="currentColor" />
            ) : (
              <path
                key={i}
                d={`M${x * 500} ${y + 5} v${i % 6 === 0 ? 7 : 3}`}
                stroke="currentColor"
                opacity=".65"
              />
            )
          })}
        </svg>
        <span
          className="sun-knob"
          style={{
            left: fraction * 100 + '%',
            top: ((47 - 116 * fraction * (1 - fraction)) / 60) * 100 + '%',
          }}
        >
          {value > 1.5 ? <Moon /> : <Sun />}
        </span>
        <input
          aria-label="Room light"
          aria-valuetext={stops[Math.round(value)]}
          type="range"
          min="0"
          max="2"
          step=".01"
          value={value}
          onFocus={() => {
            start.current = value
          }}
          onPointerDown={(e) => {
            start.current = value
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onChange={(e) => change(+e.target.value, true)}
          onPointerUp={(e) => change(Math.round(+e.currentTarget.value))}
          onPointerCancel={() => change(start.current)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              change(start.current)
              return
            }
            const d = ['ArrowLeft', 'ArrowDown'].includes(e.key)
              ? -1
              : ['ArrowUp', 'ArrowRight'].includes(e.key)
                ? 1
                : 0
            if (d) {
              e.preventDefault()
              change(Math.min(2, Math.max(0, Math.round(value) + d)))
            }
            if (['Home', 'End', 'PageUp', 'PageDown'].includes(e.key)) {
              e.preventDefault()
              change(['Home', 'PageDown'].includes(e.key) ? 0 : 2)
            }
          }}
        />
      </div>
      {stops.map((s, i) => (
        <button
          key={s}
          type="button"
          onClick={() => change(i)}
          aria-pressed={Math.round(value) === i}
          style={{ left: i * 50 + '%' }}
        >
          {s}
        </button>
      ))}
    </div>
  )
}

function Artwork({
  roomIndex,
  room,
  light,
  select,
}: {
  roomIndex: number
  room: Room
  light: number
  select: Select
}) {
  const outer = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 1000, h: 625 })
  const [ready, setReady] = useState<string[]>([])
  const [retry, setRetry] = useState(0)
  const [failed, setFailed] = useState<string[]>([])
  const [pin, setPin] = useState<Piece>()
  const active = useRef<HTMLButtonElement | null>(null)
  const bubble = useRef<HTMLButtonElement>(null)
  const [all, setAll] = useState(false)
  useEffect(() => {
    const observer = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }))
    observer.observe(outer.current!)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!pin) return
    const cancel = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPin(undefined)
        active.current?.focus()
      }
    }
    const dismiss = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest('.hotspot, .pin-preview, .dial, dialog')) setPin(undefined)
    }
    window.addEventListener('keydown', cancel)
    window.addEventListener('pointerdown', dismiss)
    bubble.current?.focus({ preventScroll: true })
    bubble.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    return () => {
      window.removeEventListener('keydown', cancel)
      window.removeEventListener('pointerdown', dismiss)
    }
  }, [pin])
  const images = roomIndex === 0 ? backgrounds : [room.art]
  const w = Math.max(box.w, box.h * 1.6),
    h = w / 1.6
  const fx = roomIndex === 1 ? 0.1 : roomIndex === 0 ? 0.86 : 0.42,
    fy = box.w > box.h * 1.85 ? 0.72 : 0.51
  const x0 = (box.w - w) * fx,
    y0 = (box.h - h) * fy
  const coords = (p: Piece) => [(p.pin[0] / 100) * w + x0, (p.pin[1] / 100) * h + y0]
  const [px, py] = pin ? coords(pin) : [0, 0]
  const which = roomIndex === 0 ? light : 0
  const available = images.filter((a) => ready.includes(a))
  const best = available
    .slice()
    .sort((a, b) => Math.abs(images.indexOf(a) - which) - Math.abs(images.indexOf(b) - which))[0]
  const blend = images.every((a) => ready.includes(a))
  const missing = failed.includes(images[Math.round(which)])
  return (
    <div className="art" data-room={roomIndex} ref={outer}>
      <div
        className="frames"
        style={{ width: w, height: h, top: y0, left: x0 }}
        role="img"
        aria-label={room.alt}
      >
        {images.map(
          (a, i) =>
            (all || i === Math.round(which) || i === 0) && (
              <picture
                key={a + retry}
                style={{
                  opacity: blend
                    ? Math.min(1, Math.max(0, 1 + which - i))
                    : best
                      ? Number(best === a)
                      : Number(i === Math.round(which)),
                }}
              >
                <source media="(max-width: 800px)" srcSet={asset(a, true)} />
                <img
                  alt=""
                  src={asset(a)}
                  fetchPriority={i === Math.round(which) ? 'high' : 'low'}
                  onError={() => {
                    setFailed((f) => (f.includes(a) ? f : [...f, a]))
                    setAll(true)
                  }}
                  onLoad={() => {
                    setReady((prev) => (prev.includes(a) ? prev : [...prev, a]))
                    setAll(true)
                  }}
                />
              </picture>
            ),
        )}
      </div>
      <div className="shade" />
      {missing && (
        <span className="scene-error">
          Image unavailable.{' '}
          <button
            onClick={() => {
              setFailed([])
              setRetry((n) => n + 1)
            }}
          >
            Retry
          </button>
        </span>
      )}
      {best &&
        room.pieces.map((p) => {
          const [x, y] = coords(p)
          if (x < 22 || x > box.w - 22 || y < 22 || y > box.h - 22) return null
          return (
            <button
              key={p.id}
              className="hotspot"
              style={{ left: x, top: y }}
              aria-expanded={pin === p}
              aria-label={p.name}
              onClick={(e) => {
                active.current = e.currentTarget
                setPin(pin === p ? undefined : p)
              }}
            >
              {pin === p ? <X /> : <Plus />}
            </button>
          )
        })}
      {pin && (
        <div
          className="pin-preview"
          style={{ left: Math.max(142, Math.min(box.w - 142, px)), top: Math.max(6, py - 135) }}
        >
          <button onClick={() => select(pin)} ref={bubble}>
            <small>Concept piece</small>
            <strong>{pin.name}</strong>
            <ArrowUpRight size={19} />
          </button>
          <button
            aria-label="Close preview"
            onClick={() => {
              setPin(undefined)
              active.current?.focus()
            }}
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  )
}

export function Scene({
  roomIndex,
  onRoom,
  select,
  list,
  showroomRooms = rooms,
}: {
  roomIndex: number
  onRoom: (i: number) => void
  select: Select
  list: () => void
  showroomRooms?: Room[]
}) {
  const [light, setLight] = useState(() =>
    Math.min(2, Math.max(0, Math.round(Number(getPreference('light')) || 0))),
  )
  const [preview, setPreview] = useState(light)
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  const changeLight = (value: number, dragging = false) => {
    cancelAnimationFrame(frame.current)
    setLight(value)
    if (!dragging) remember('light', String(Math.round(value)))
    if (dragging || matchMedia('(prefers-reduced-motion: reduce)').matches || preview === value) {
      setPreview(value)
      return
    }
    const start = performance.now()
    const blend = (now: number) => {
      const p = Math.max(0, Math.min(1, (now - start) / 520))
      setPreview(preview + (value - preview) * p * p * (3 - 2 * p))
      if (p < 1) frame.current = requestAnimationFrame(blend)
    }
    frame.current = requestAnimationFrame(blend)
  }
  const [intro, setIntro] = useState(
    () => !openingHandled && !matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const room = showroomRooms[roomIndex]
  useEffect(() => {
    openingHandled = true
    if (!intro) return
    const skip = () => setIntro(false)
    const timer = window.setTimeout(skip, 1850)
    const events = ['pointerdown', 'keydown', 'wheel', 'touchstart']
    events.forEach((e) => window.addEventListener(e, skip, { passive: true }))
    return () => {
      clearTimeout(timer)
      events.forEach((e) => window.removeEventListener(e, skip))
    }
  }, [intro])
  return (
    <section
      aria-label="The Twin Hour"
      id="home"
      tabIndex={-1}
      className={'hero' + (intro ? ' opening' : '')}
    >
      <Artwork key={roomIndex} roomIndex={roomIndex} room={room} select={select} light={preview} />
      {intro && (
        <div className="screens" aria-hidden>
          {[0, 1].map((i) => (
            <div key={i}>
              {Array.from({ length: 8 }, (_, k) => (
                <span key={k} />
              ))}
            </div>
          ))}
        </div>
      )}
      <div className="intro">
        <span className="kicker">
          Islamabad <i>/</i> Rawalpindi
        </span>
        <h1>
          From <em>imagination</em> <span>to your home.</span>
        </h1>
        <a className="underline" href="#collections">
          Explore collections <ArrowRight size={24} />
        </a>
      </div>
      <div className="controls">
        <div className="room">
          <button className="circle" aria-label="Previous room" onClick={() => onRoom((roomIndex + 3) % 4)}>
            <ArrowLeft size={19} />
          </button>
          <button className="circle" aria-label="Next room" onClick={() => onRoom((roomIndex + 1) % 4)}>
            <ArrowRight size={19} />
          </button>
          <div aria-live="polite">
            <small>Room &nbsp; 0{roomIndex + 1} / 04</small>
            <h2>{room.name}</h2>
            <span className="sr-only">{room.pieces.length} pieces</span>
          </div>
        </div>
        {roomIndex === 0 ? (
          <Dial value={light} change={changeLight} />
        ) : (
          <span className="single-light">
            {roomIndex === 3 ? <Moon /> : <Sun />} {['', 'Morning', 'Sunset', 'Evening'][roomIndex]} study
          </span>
        )}
        <button className="button view-all" onClick={list}>
          {room.pieces.length ? `View all ${room.pieces.length} pieces` : 'Browse collections'}{' '}
          <ArrowUpRight size={21} />
        </button>
        <a className="mobile-explore underline" href="#collections">
          Explore collections <ArrowRight size={20} />
        </a>
      </div>
    </section>
  )
}
