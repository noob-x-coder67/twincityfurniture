import * as T from 'three'
import { createChair } from './geometry'
import type { Finish } from '../data'

const smooth = (v: number, min: number, max: number) => {
  const a = T.MathUtils.clamp((v - min) / (max - min), 0, 1)
  return a * a * (3 - 2 * a)
}

export function setup(
  canvas: HTMLCanvasElement,
  day: boolean,
  finish: Finish,
  onPlaying: (active: boolean) => void,
  onLost: () => void,
) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = day ? 1.22 : 1.04
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(33.5, 1, 0.025, 20)
  const chair = createChair()
  chair.setFinish(finish.wood, finish.fabric)
  const sky = new T.HemisphereLight(0xfff6e8, 0xb68a68, day ? 1.95 : 1.35)
  const key = new T.DirectionalLight(0xffead5, day ? 2.8 : 2.12)
  key.position.set(2.4, 3.1, 1.25)
  key.castShadow = true
  key.shadow.camera.left = key.shadow.camera.bottom = -1.45
  key.shadow.camera.right = key.shadow.camera.top = 1.45
  key.shadow.camera.near = 0.1
  key.shadow.camera.far = 12
  key.shadow.mapSize.setScalar(1024)
  key.shadow.normalBias = 0.002
  key.shadow.bias = -0.0002
  key.shadow.radius = 5
  const fill = new T.DirectionalLight(day ? 0xfff6ec : 0xdde8ff, 0.95)
  fill.position.set(-2, 1, 2)
  const rim = new T.DirectionalLight(0xffc480, day ? 2.1 : 3)
  rim.position.set(1, 1.1, -1.7)
  const floor = new T.Mesh(new T.PlaneGeometry(24, 24), new T.ShadowMaterial({ opacity: day ? 0.23 : 0.32 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  // A soft pool of occlusion under the seat complements the cast shadow.
  const pad = document.createElement('canvas')
  pad.width = pad.height = 128
  const ctx = pad.getContext('2d')!
  const shade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  shade.addColorStop(0, '#100803')
  shade.addColorStop(0.47, '#10080395')
  shade.addColorStop(1, '#10080300')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, 128, 128)
  const poolMap = new T.CanvasTexture(pad)
  const pool = new T.Mesh(
    new T.PlaneGeometry(1.65, 1.4),
    new T.MeshBasicMaterial({
      map: poolMap,
      transparent: true,
      depthWrite: false,
      opacity: day ? 0.28 : 0.55,
    }),
  )
  pool.rotation.x = -Math.PI / 2
  pool.position.y = 0.0002
  scene.add(chair.root, key, fill, rim, sky, floor, pool)
  let spin = 0.49,
    pitch = 0.22,
    zoom = 1,
    explode = 0,
    blue = 0
  const goal = { spin, pitch, zoom, explode, blue }
  let renderID = 0,
    last = 0,
    elapsed = 0,
    active = !motion.matches,
    visible = true,
    dead = false,
    change = 0
  let tint = finish
  const request = () => {
    if (!renderID && !dead && !document.hidden && visible) renderID = requestAnimationFrame(draw)
  }
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 800 ? 1.5 : 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    request()
  }
  const switchPlayback = (next: boolean) => {
    active = next
    onPlaying(next)
  }
  const skip = () => {
    if (active) {
      switchPlayback(false)
      blue = 0
      explode = 0
      request()
    }
  }
  function draw(time: number) {
    renderID = 0
    if (dead || !visible || document.hidden) return
    const dt = last ? Math.min(0.064, (time - last) / 1000) : 0.016
    last = time
    const k = motion.matches ? 1 : 1 - Math.exp(-14 * dt)
    const step = (n: number, to: number) => (Math.abs(n - to) < 0.0007 ? to : n + (to - n) * k)
    spin = step(spin, goal.spin)
    pitch = step(pitch, goal.pitch)
    zoom = step(zoom, goal.zoom)
    if (active) {
      elapsed += dt
      explode = smooth(elapsed, 0.62, 1.05) * (1 - smooth(elapsed, 1.07, 1.67))
      blue = 1 - smooth(elapsed, 1.6, 2.23)
      if (elapsed >= 2.4 || motion.matches) skip()
    } else {
      explode = step(explode, goal.explode)
      blue = step(blue, goal.blue)
    }
    const stage = canvas.parentElement!
    stage.style.setProperty('--blue', String(blue))
    // A clipping edge travels over the actual projected model, including its outline pass.
    canvas.style.clipPath =
      active && elapsed < 0.65 ? 'inset(0 ' + 100 * (1 - smooth(elapsed, 0.1, 0.65)) + '% 0 0)' : 'none'
    if (change > 0) {
      change -= dt
      chair.setFinish(tint.wood, tint.fabric, change <= 0 ? 1 : k)
    }
    chair.setExploded(explode)
    chair.setBlueprint(blue)
    const distance = ((2.26 + explode * 1.02) * Math.max(1, 1.14 / camera.aspect)) / zoom
    const centre = 0.347 + explode * 0.191
    camera.position.set(
      Math.sin(spin) * Math.cos(pitch) * distance,
      centre + Math.sin(pitch) * distance,
      Math.cos(spin) * Math.cos(pitch) * distance - explode * 0.037,
    )
    camera.lookAt(0, centre, -0.037 * explode)
    renderer.shadowMap.needsUpdate = explode !== previous
    previous = explode
    renderer.render(scene, camera)
    if (
      active ||
      change > 0 ||
      spin !== goal.spin ||
      pitch !== goal.pitch ||
      zoom !== goal.zoom ||
      explode !== goal.explode ||
      blue !== goal.blue
    )
      request()
    else last = 0
  }
  let previous = -1
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  const visibility = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting
    request()
  })
  visibility.observe(canvas)
  const lost = (e: Event) => {
    e.preventDefault()
    onLost()
  }
  document.addEventListener('visibilitychange', request)
  canvas.addEventListener('webglcontextlost', lost)
  const wheel = (e: WheelEvent) => {
    if (e.ctrlKey) return
    e.preventDefault()
    magnify(Math.exp(-e.deltaY * 0.0015))
  }
  canvas.addEventListener('wheel', wheel, { passive: false })
  function magnify(by: number) {
    skip()
    goal.zoom = T.MathUtils.clamp(goal.zoom * by, 0.78, 1.7)
    request()
  }
  function rotate(dx: number, dy: number) {
    skip()
    goal.spin -= dx * 0.009
    goal.pitch = T.MathUtils.clamp(goal.pitch + dy * 0.007, 0.035, 1.25)
    request()
  }
  function view(angle = 0.49, tilt = 0.22) {
    skip()
    goal.spin = spin + Math.atan2(Math.sin(angle - spin), Math.cos(angle - spin))
    goal.pitch = tilt
    goal.zoom = 1
    request()
  }
  onPlaying(active)
  resize()
  return {
    skip,
    magnify,
    rotate,
    view,
    mode(exploded: boolean, drawing: boolean) {
      skip()
      goal.explode = +exploded
      goal.blue = +drawing
      if (exploded) goal.zoom = Math.min(goal.zoom, 1)
      request()
    },
    replay() {
      elapsed = 0
      view()
      goal.explode = goal.blue = 0
      switchPlayback(!motion.matches)
      request()
    },
    finish(next: Finish) {
      skip()
      tint = next
      change = motion.matches ? 0.001 : 0.24
      request()
    },
    dispose() {
      dead = true
      cancelAnimationFrame(renderID)
      observer.disconnect()
      visibility.disconnect()
      canvas.removeEventListener('wheel', wheel)
      canvas.removeEventListener('webglcontextlost', lost)
      document.removeEventListener('visibilitychange', request)
      floor.geometry.dispose()
      floor.material.dispose()
      key.shadow.dispose()
      pool.geometry.dispose()
      pool.material.dispose()
      poolMap.dispose()
      chair.dispose()
      renderer.dispose()
    },
  }
}
