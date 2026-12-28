import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  CirclePlay,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  Box,
  ScanLine,
  MoveHorizontal,
  Image,
} from 'lucide-react'
import { asset, fabrics, woods, type Finish } from '../data'
import type { setup } from './render'
import './viewer.css'

type Props = {
  finish: Finish
  setFinish: (f: Finish) => void
  day: boolean
  saveButton: ReactNode
  allowed?: { wood: Finish['wood'][]; fabric: Finish['fabric'][] }
}
type Model = ReturnType<typeof setup>
export default function Viewer({ day, finish, setFinish, saveButton, allowed }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const model = useRef<Model | null>(null)
  const [playing, setPlaying] = useState(false),
    [status, setStatus] = useState<'loading' | '3d' | 'fallback' | 'still'>('loading')
  const [blue, setBlue] = useState(false),
    [explode, setExplode] = useState(false)
  const [angle, setAngle] = useState('Three-quarter')
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const initial = useRef(finish)
  const angles: Record<string, [number, number]> = {
    'Three-quarter': [0.49, 0.22],
    Front: [0, 0.15],
    Side: [Math.PI / 2, 0.15],
    Rear: [Math.PI, 0.2],
    Above: [0.18, 1.14],
  }
  const still = status === 'fallback' || status === 'still'
  useEffect(() => {
    if (still) return
    let cancelled = false
    import('./render')
      .then(({ setup }) => {
        if (cancelled || !ref.current) return
        model.current = setup(ref.current, day, initial.current, setPlaying, () => setStatus('fallback'))
        setStatus('3d')
      })
      .catch(() => {
        if (!cancelled) setStatus('fallback')
      })
    return () => {
      cancelled = true
      model.current?.dispose()
      model.current = null
    }
  }, [day, still])
  useEffect(() => {
    if (finish !== initial.current) {
      model.current?.finish(finish)
      initial.current = finish
    }
  }, [finish])
  const view = (key: string) => {
    setAngle(key)
    model.current?.view(...angles[key])
  }
  const mode = (x: boolean, b: boolean) => {
    model.current?.mode(x, b)
    setBlue(b)
    setExplode(x)
  }
  const [side, setSide] = useState(false)
  const stillName = 'arc/' + finish.wood + '-' + finish.fabric + (side ? '-side' : '-angle')
  const [missing, setMissing] = useState<string>()
  return (
    <div className="inspection">
      <div className="stage">
        {!still && (
          <canvas
            ref={ref}
            tabIndex={0}
            aria-label="Arc chair. Use arrow keys to rotate, plus and minus to zoom, or Home to reset."
            onKeyDown={(e) => {
              const keys: Record<string, () => void> = {
                ArrowLeft: () => model.current?.rotate(28, 0),
                ArrowRight: () => model.current?.rotate(-28, 0),
                ArrowUp: () => model.current?.rotate(0, 20),
                ArrowDown: () => model.current?.rotate(0, -20),
                '+': () => model.current?.magnify(1.12),
                '=': () => model.current?.magnify(1.12),
                '-': () => model.current?.magnify(0.89),
                Home: () => view('Three-quarter'),
              }
              if (keys[e.key]) {
                e.preventDefault()
                keys[e.key]()
                if (e.key.startsWith('Arrow')) setAngle('Custom')
              }
            }}
            onPointerDown={(e) => {
              drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
              e.currentTarget.setPointerCapture(e.pointerId)
              model.current?.skip()
            }}
            onPointerMove={(e) => {
              if (drag.current?.id === e.pointerId) {
                model.current?.rotate(e.clientX - drag.current.x, e.clientY - drag.current.y)
                drag.current.x = e.clientX
                drag.current.y = e.clientY
                setAngle('Custom')
              }
            }}
            onLostPointerCapture={() => (drag.current = null)}
          />
        )}
        {status === 'loading' && (
          <p className="loading" role="status">
            Preparing the model…
          </p>
        )}
        {still &&
          (missing === stillName ? (
            <button className="retry" onClick={() => setMissing(undefined)}>
              Retry chair image
            </button>
          ) : (
            <img
              src={asset(stillName)}
              alt={'Arc chair, ' + woods[finish.wood] + ' and ' + fabrics[finish.fabric]}
              onError={() => setMissing(stillName)}
            />
          ))}
        {status === '3d' && (
          <div className="stage-label">
            {playing ? (
              <button onClick={() => model.current?.skip()}>
                Skip assembly <ArrowIcon />
              </button>
            ) : (
              <span>
                <MoveHorizontal size={18} /> Drag to rotate
              </span>
            )}
            <span>W 84 × D 82 × H 76 cm</span>
          </div>
        )}
      </div>
      <div className="inspector">
        <small>Design studio &nbsp; / &nbsp; Concept piece</small>
        <h2>Arc Lounge Chair</h2>
        {status === '3d' && (
          <>
            <div className="viewport-tools">
              <select aria-label="Camera view" value={angle} onChange={(e) => view(e.target.value)}>
                {angle === 'Custom' && <option disabled>Custom</option>}
                {Object.keys(angles).map((key) => (
                  <option key={key}>{key}</option>
                ))}
              </select>
              <button aria-label="Zoom out" onClick={() => model.current?.magnify(0.89)}>
                <Minus />
              </button>
              <button aria-label="Zoom in" onClick={() => model.current?.magnify(1.12)}>
                <Plus />
              </button>
              <button aria-label="Reset camera" onClick={() => view('Three-quarter')}>
                <RotateCcw />
              </button>
            </div>
            <div className="modes">
              <button aria-pressed={blue} onClick={() => mode(explode, !blue)}>
                <ScanLine /> Blueprint
              </button>
              <button aria-pressed={explode} onClick={() => mode(!explode, blue)}>
                <Layers /> {explode ? 'Assemble' : 'Explode'}
              </button>
            </div>
          </>
        )}
        {still && (
          <>
            <p className="fine" role="status">
              {status === 'fallback' ? '3D unavailable. ' : ''}Still view · W 84 × D 82 × H 76 cm
            </p>
            <div className="modes">
              <button aria-pressed={!side} onClick={() => setSide(false)}>
                Three-quarter
              </button>
              <button aria-pressed={side} onClick={() => setSide(true)}>
                Side
              </button>
            </div>
          </>
        )}
        {(['wood', 'fabric'] as const).map((key) => {
          const options = key === 'wood' ? woods : fabrics
          return (
            <fieldset key={key}>
              <legend>
                {key === 'wood' ? 'Frame' : 'Upholstery'}
                <strong>{key === 'wood' ? woods[finish.wood] : fabrics[finish.fabric]}</strong>
              </legend>
              {Object.entries(options)
                .filter(([value]) => !allowed || (allowed[key] as string[]).includes(value))
                .map(([value, caption]) => (
                  <button
                    key={value}
                    title={caption}
                    aria-label={caption}
                    aria-pressed={finish[key] === value}
                    onClick={() => {
                      setFinish({ ...finish, [key]: value })
                      if (blue) mode(explode, false)
                    }}
                  >
                    <span className={'chip ' + key + ' ' + value} />
                  </button>
                ))}
            </fieldset>
          )
        })}
        {saveButton}
        <div className="secondary">
          {status === '3d' && (
            <button
              className="replay"
              onClick={() => {
                setAngle('Three-quarter')
                setExplode(false)
                setBlue(false)
                model.current?.replay()
              }}
            >
              <CirclePlay />
              Replay assembly
            </button>
          )}
          {status !== 'loading' && (
            <button
              onClick={() => {
                setAngle('Three-quarter')
                setBlue(false)
                setExplode(false)
                setPlaying(false)
                setStatus(still ? 'loading' : 'still')
              }}
            >
              {still ? <Box /> : <Image />}
              {still ? 'Try 3D' : 'Still view'}
            </button>
          )}
        </div>
        <p className="fine">Demo finishes. Check a physical sample for colour.</p>
      </div>
    </div>
  )
}
function ArrowIcon() {
  return <span aria-hidden>→</span>
}
