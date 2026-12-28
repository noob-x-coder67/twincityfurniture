import {
  Color,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshStandardMaterial,
  RepeatWrapping,
  RGBAFormat,
} from 'three'

// Tileable, deterministic grain and woven loops share one small map each for
// colour and relief. Texture samples are linear reflectance, not sRGB colours.
function surface(wood: boolean) {
  const n = wood ? 512 : 256
  const data = new Uint8ClampedArray(n * n * 4)
  let seed = 123707
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const field = Float32Array.from({ length: 256 * 256 }, () => rand() - 0.5)
  function noise(x: number, y: number, w: number, h: number) {
    x *= w
    y *= h
    const a = Math.floor(x),
      b = Math.floor(y)
    x -= a
    y -= b
    x *= x * (3 - 2 * x)
    y *= y * (3 - 2 * y)
    const u = a & (w - 1),
      v = b & (h - 1)
    const p = (a + 1) & (w - 1),
      q = (b + 1) & (h - 1)
    return (
      (field[v * 256 + u] * (1 - x) + field[v * 256 + p] * x) * (1 - y) +
      (field[q * 256 + u] * (1 - x) + field[q * 256 + p] * x) * y
    )
  }
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x / n,
        v = y / n,
        i = (y * n + x) * 4
      if (wood) {
        const bend = 0.062 * noise(u, v, 4, 4) + 0.018 * noise(u, v, 8, 8) + 0.002 * noise(u, v, 16, 32)
        const b = v + bend
        const ring = Math.cos(Math.PI * 2 * (b * 22 + noise(u, b, 4, 16)))
        const pore = noise(u, b, 32, 256)
        const value =
          173 +
          58 * noise(u, b, 4, 32) +
          44 * noise(u, b, 8, 128) -
          28 * ring ** 12 +
          58 * pore +
          22 * (rand() - 0.5)
        data[i] = value
        data[i + 1] = value * 1.1 - 20
        data[i + 2] = value * 1.2 - 37
      } else {
        const sx = u + 0.023 * noise(u, v, 32, 32)
        const sy = v + 0.023 * noise(u, v, 32, 64)
        const loop = Math.cos(2 * Math.PI * 48 * sx) * Math.cos(2 * Math.PI * 48 * sy)
        const value = 205 + loop * 32 + 110 * noise(u, v, 64, 64) + 72 * (rand() - 0.5)
        data[i] = data[i + 1] = data[i + 2] = value
      }
      data[i + 3] = 255
    }
  }
  const map = new DataTexture(new Uint8Array(data.buffer), n, n, RGBAFormat)
  map.wrapS = map.wrapT = RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = LinearMipmapLinearFilter
  map.magFilter = LinearFilter
  map.anisotropy = 4
  map.needsUpdate = true
  return map
}

const woodTones: Record<string, string> = {
  walnut: '#985c39',
  dark: '#593627',
  oak: '#ecbc80',
}
const textiles: Record<string, string> = {
  ivory: '#ffead0',
  cognac: '#a5512d',
  olive: '#868047',
  charcoal: '#4e4b4b',
}

export function createMaterials() {
  const grain = surface(true),
    weave = surface(false)
  const wood = new MeshStandardMaterial({
    name: 'Frame',
    map: grain,
    bumpMap: grain,
    bumpScale: 0.035,
    roughness: 0.42,
  })
  const cloth = new MeshStandardMaterial({
    name: 'Upholstery',
    map: weave,
    bumpMap: weave,
    bumpScale: 0.095,
    roughness: 0.91,
  })
  const copper = new MeshStandardMaterial({
    name: 'Copper pins',
    color: 0xe09859,
    metalness: 0.57,
    roughness: 0.32,
  })
  const frameColor = new Color(),
    cushionColor = new Color(),
    target = new Color()
  const paper = new Color('#231e1a')
  let technical = 0
  function tint() {
    wood.color.copy(frameColor).lerp(paper, technical)
    cloth.color.copy(cushionColor).lerp(paper, technical)
    cloth.bumpScale = 0.095 * (1 - technical)
    wood.bumpScale = 0.035 * (1 - technical)
    wood.roughness = 0.42 + 0.58 * technical
    cloth.roughness = 0.91 + 0.09 * technical
  }
  function setFinish(frame: string, upholstery: string, amount = 1) {
    const alpha = Math.min(1, Math.max(0, amount))
    frameColor.lerp(target.set(woodTones[frame] ?? woodTones.walnut), alpha)
    cushionColor.lerp(target.set(textiles[upholstery] ?? textiles.ivory), alpha)
    tint()
  }
  setFinish('walnut', 'ivory')
  return {
    wood,
    cloth,
    copper,
    setFinish,
    setTechnical(amount: number) {
      technical = amount
      tint()
    },
    dispose() {
      for (const object of [wood, cloth, copper, grain, weave]) object.dispose()
    },
  }
}
