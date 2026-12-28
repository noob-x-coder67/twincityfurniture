import * as T from 'three'
import { createMaterials } from './materials'

const { sin, cos, PI, abs, pow, sign } = Math
const tau = 2 * PI
const clamp = (t: number) => Math.min(1, Math.max(0, t))
const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
type Face = [number, number, number, number]

/** Refine a closed quad cage. Each new edge uses both faces, so the leg,
 * sill and upright share a single tangent through the carved joint. */
function subdivide(points: T.Vector3[], faces: Face[], levels: number) {
  for (let level = 0; level < levels; level++) {
    const count = points.length
    const refined = points.map(() => new T.Vector3())
    const valence = new Uint8Array(count)
    const edges = new Map<number, number>()
    const quads: Face[] = []
    for (const face of faces) {
      const middle = new T.Vector3()
      for (const i of face) middle.add(points[i])
      middle.multiplyScalar(0.25)
      const center = refined.push(middle) - 1
      const edge = face.map((a, j) => {
        const b = face[(j + 1) % 4]
        refined[a].add(middle).add(points[a]).add(points[b])
        valence[a]++
        const id = a < b ? a * count + b : b * count + a
        let index = edges.get(id)
        if (index === undefined) {
          index = refined.push(points[a].clone().add(points[b]).multiplyScalar(0.25)) - 1
          edges.set(id, index)
        }
        refined[index].addScaledVector(middle, 0.25)
        return index
      })
      for (let j = 0; j < 4; j++) quads.push([face[j], edge[j], center, edge[(j + 3) % 4]])
    }
    for (let i = 0; i < count; i++) {
      const n = valence[i]
      refined[i].multiplyScalar(1 / (n * n)).addScaledVector(points[i], (n - 3) / n)
    }
    points = refined
    faces = quads
  }
  const result = new T.BufferGeometry().setFromPoints(points)
  const indices: number[] = []
  for (const [a, b, c, d] of faces) indices.push(a, b, c, c, d, a)
  result.setIndex(indices)
  result.computeVertexNormals()
  return result
}

function textureUV(geo: T.BufferGeometry, mapping: (x: number, y: number, z: number) => [number, number]) {
  const p = geo.getAttribute('position')
  const uv = new Float32Array(p.count * 2)
  for (let i = 0; i < p.count; i++) uv.set(mapping(p.getX(i), p.getY(i), p.getZ(i)), 2 * i)
  geo.setAttribute('uv', new T.BufferAttribute(uv, 2))
  return geo
}

function sideFrame() {
  // Outer and inner (depth,height) stations around the arm opening, then
  // half thickness. The foot branches continue two underside quads.
  const section = [
    [-0.287, 0.554, -0.184, 0.463, 0.042],
    [-0.101, 0.531, -0.102, 0.465, 0.043],
    [0.086, 0.526, 0.098, 0.462, 0.046],
    [0.223, 0.539, 0.155, 0.457, 0.05],
    [0.28, 0.527, 0.192, 0.43, 0.051],
    [0.315, 0.483, 0.21, 0.403, 0.051],
    [0.329, 0.362, 0.244, 0.373, 0.041],
    [0.331, 0.27, 0.229, 0.319, 0.042],
    [0.353, 0.172, 0.21, 0.283, 0.047],
    [0.234, 0.167, 0.155, 0.262, 0.044],
    [0.076, 0.19, 0.056, 0.247, 0.037],
    [-0.103, 0.171, -0.091, 0.234, 0.039],
    [-0.23, 0.148, -0.171, 0.245, 0.043],
    [-0.35, 0.159, -0.219, 0.295, 0.046],
    [-0.307, 0.271, -0.227, 0.343, 0.039],
    [-0.35, 0.402, -0.249, 0.405, 0.041],
    [-0.416, 0.533, -0.259, 0.457, 0.043],
    [-0.393, 0.58, -0.231, 0.472, 0.044],
  ]
  const points: T.Vector3[] = []
  const faces: Face[] = []
  for (const [z, y, iz, iy, r] of section) {
    points.push(v(r, y, z), v(r, iy, iz), v(-r, iy, iz), v(-r, y, z))
  }
  const rim = points.length
  for (let i = 0; i < rim; i += 4) {
    for (let j = 0; j < 4; j++) {
      const k = (j + 3) % 4
      const face: Face = [i + j, i + k, (i + 4 + k) % rim, (i + 4 + j) % rim]
      if (j !== 0 || (i !== 32 && i !== 48)) {
        faces.push(face)
        continue
      }
      const front = i === 32
      const direction = front ? 1 : -1
      let previous = face
      for (const [height, offset, depth, width] of [
        [0.113, 0.334, 0.035, 0.03],
        [0.026, 0.375, 0.022, 0.02],
        [0.003, 0.382, 0.02, 0.019],
        [0, 0.382, 0.02, 0.019],
        [0, 0.382, 0.017, 0.016],
      ]) {
        const z = offset * direction
        const n = points.length
        points.push(
          v(width, height, z + depth),
          v(-width, height, z + depth),
          v(-width, height, z - depth),
          v(width, height, z - depth),
        )
        for (let a = 0; a < 4; a++) {
          const b = (a + 1) % 4
          faces.push([previous[a], previous[b], n + b, n + a])
        }
        previous = [n, n + 1, n + 2, n + 3]
      }
      faces.push(previous)
    }
  }
  const geo = subdivide(points, faces, 3)
  return textureUV(geo, (x, y, z) => {
    const low = clamp((0.26 - y) / 0.111)
    const a = (z + 0.008) * 2.15,
      b = (Math.max(y, 0.208) - 0.37) * 3.9
    const grain = (a ** 4 + b ** 4) ** 0.25
    const curved = (grain - 0.65) * 1.54 + 0.055 * z
    const leg = 0.249 + (abs(z) - 0.322) * 3.05 + (y - 0.19) * 1.16
    return [(y + z * 0.84) / 0.63, curved * (1 - low) + x * 1.06 + low * leg]
  })
}

/** Arched rails run across the chair. Offsets bow out at the centre. */
function rail(length: number, height: number, depth: number, arch = 0, bow = 0) {
  const r = length / 2,
    points: T.Vector3[] = [],
    faces: Face[] = []
  for (const f of [-1, -0.99, -0.79, -0.47, 0, 0.47, 0.79, 0.99, 1]) {
    const bulge = 1 - f * f
    const y = arch * bulge,
      z = bow * bulge
    const h = height * (0.6 - 0.105 * bulge),
      d = depth * 0.56
    const n = points.length
    points.push(
      v(r * f, y + h, z + d),
      v(r * f, y - h, z + d),
      v(r * f, y - h, z - d),
      v(r * f, y + h, z - d),
    )
    if (n)
      for (let j = 0; j < 4; j++) {
        const k = (j + 1) % 4
        faces.push([n + j - 4, n + k - 4, n + k, n + j])
      }
  }
  const n = points.length
  faces.push([3, 2, 1, 0], [n - 4, n - 3, n - 2, n - 1])
  return textureUV(subdivide(points, faces, 2), (x, y, z) => [
    x / 0.75,
    (y + z + (x / r) ** 2 * (arch + bow)) * 4.5,
  ])
}

function rounded(t: number, power: number) {
  return sign(t) * pow(abs(t), power)
}

/** Closed upholstered shape. Rounded rectangular rings shrink toward
 * both crowns. Lean and curvature are built into the back pillow. */
function pillow(back: boolean) {
  const segments = 84,
    rows = 36
  const points: T.Vector3[] = [],
    uv: number[] = []
  const index: number[] = [],
    cord: T.Vector3[] = []
  const w = back ? 0.335 : 0.35,
    depth = back ? 0.202 : 0.342
  const thickness = back ? 0.092 : 0.106
  // Superellipse longitude with perimeter-spaced samples on each quadrant.
  const perimeter: T.Vector2[] = []
  const shape = new T.CatmullRomCurve3(
    Array.from({ length: 80 }, (_, i) => {
      const t = (tau * i) / 80
      return v(w * rounded(cos(t), 0.49), depth * rounded(sin(t), 0.49), 0)
    }),
    true,
  )
  for (let i = 0; i < segments; i++) {
    const p = shape.getPointAt(i / segments)
    perimeter.push(new T.Vector2(p.x, p.y))
  }
  for (let j = 0; j <= rows; j++) {
    const lat = (j / rows - 0.5) * PI
    const cosLat = Math.max(0, cos(lat))
    const radius = pow(cosLat, back ? 0.68 : 0.59)
    const d = thickness * rounded(sin(lat), 0.91)
    for (let i = 0; i < segments; i++) {
      const p = perimeter[i]
      const t = (tau * i) / segments
      // Slight eased fabric puckers and a tightened line under the piping.
      const tuck = 0.0017 * Math.exp(-abs(lat) * 31)
      const gathers = (0.00085 * sin(39 * t) + 0.0007 * cos(18 * t + lat * 0.7)) * pow(cosLat, 5)
      const size = radius * (1 - tuck / w + gathers)
      const x = p.x * size
      // Unfold both fabric panels out to the seam, allowing for the depth
      // of the box edge. A straight planar projection stretches the loops.
      const turned = (thickness - abs(d)) * size * size
      uv.push(4.9 * (x + (p.x / w) * turned), 4.9 * p.y * (size + turned / depth))
      const k = (x / w) ** 2
      let point: T.Vector3
      if (back) {
        const y = p.y * size
        const top = clamp(y / depth)
        const sweep = 0.051 * k + 0.009 * top
        point = v(x, y + (0.019 * k - 0.009) * top, d + sweep)
      } else {
        const z = -p.y * size
        const sink = 0.011 * Math.exp(-((x / 0.23) ** 2) - (z / 0.25) ** 2)
        point = v(x, d + z * 0.045 - sink * clamp(d / thickness), z + 0.014 * k)
      }
      const a = points.push(point) - 1,
        b = j * segments + ((i + 1) % segments)
      if (j > 0 && j < rows) index.push(a, b, a + segments)
      if (j < rows - 1) index.push(b, b + segments, a + segments)
      if (j === rows / 2) {
        const welt = point.clone()
        welt.x *= 1.01
        if (back) welt.y *= 1.018
        else welt.z *= 1.01
        cord.push(welt)
      }
    }
  }
  const geo = new T.BufferGeometry().setFromPoints(points)
  geo.setIndex(index)
  geo.computeVertexNormals()
  const normals = geo.getAttribute('normal')
  for (let i = 0; i < segments; i++) {
    normals.setXYZ(i, 0, back ? 0 : -1, back ? -1 : 0)
    normals.setXYZ(rows * segments + i, 0, back ? 0 : 1, back ? 1 : 0)
  }
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  const piping = new T.TubeGeometry(new T.CatmullRomCurve3(cord, true), 126, 0.0034, 6, true)
  textureUV(piping, (x, y, z) => [(x - y * 0.25) * 6, (z + y * 0.52) * 6])
  return { geo, piping }
}

// Back faces expand along their projected normal, making the outside
// contours legible at every viewing angle without exposing triangles.
function contour(color: number) {
  return new T.ShaderMaterial({
    side: T.BackSide,
    transparent: true,
    depthWrite: false,
    uniforms: { ink: { value: new T.Color(color) }, amount: { value: 0 } },
    vertexShader: `
      void main(){
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        vec3 n = normalMatrix * normal;
        p.xy += (projectionMatrix * vec4(n, 0.)).xy * 0.0021;
        gl_Position = p;
      }
    `,
    fragmentShader: `
      uniform vec3 ink;
      uniform float amount;
      void main(){
        gl_FragColor = vec4(ink, amount);
        #include <colorspace_fragment>
      }
    `,
  })
}

export function createChair() {
  const root = new T.Group()
  root.name = 'Arc • concept model'
  const surface = createMaterials()
  const walnutInk = contour(0xe6ac6f),
    threadInk = contour(0xfff2da)
  const outlines: T.Mesh[] = []
  const geometries = new Set<T.BufferGeometry>()
  const parts: { group: T.Group; from: T.Vector3; delta: T.Vector3 }[] = []

  function part(name: string, delta: T.Vector3, from = v(0, 0, 0)) {
    const group = new T.Group()
    group.name = name
    group.position.copy(from)
    parts.push({ group, from, delta })
    root.add(group)
    return group
  }

  function mount(parent: T.Group, shape: T.BufferGeometry, position: T.Vector3, material = surface.wood) {
    const mesh = new T.Mesh(shape, material)
    geometries.add(shape)
    mesh.castShadow = mesh.receiveShadow = true
    mesh.position.copy(position)
    parent.add(mesh)
    if (material !== surface.copper) {
      const edge = new T.Mesh(shape, material === surface.wood ? walnutInk : threadInk)
      edge.visible = false
      edge.renderOrder = 1
      outlines.push(edge)
      mesh.add(edge)
    }
    return mesh
  }

  const side = sideFrame()
  const pin = new T.CylinderGeometry(0.009, 0.009, 0.015, 24)
  for (const k of [-1, 1]) {
    const frame = part(k < 0 ? 'Left end frame' : 'Right end frame', v(k * 0.215, 0, 0), v(k * 0.374, 0, 0))
    const timber = mount(frame, side, v(0, 0, 0))
    // Seat the two pin heads flush with the local tangent after subdivision.
    for (const origin of [v(0, 0.454, 0.5), v(k * 0.17, 0.496, -0.323)]) {
      const direction = origin.x === 0 ? v(0, 0, -1) : v(-k, 0, 0)
      const hit = new T.Raycaster(origin, direction).intersectObject(timber, false)[0]
      if (hit?.normal) {
        const normal = hit.normal.normalize()
        mount(
          frame,
          pin,
          hit.point.addScaledVector(normal, -0.0066),
          surface.copper,
        ).quaternion.setFromUnitVectors(v(0, 1, 0), normal)
      }
    }
  }
  const bed = part('Seat rails and slats', v(0, 0.035, 0.025))
  mount(bed, rail(0.736, 0.063, 0.069, 0.009, 0.01), v(0, 0.213, 0.289))
  mount(bed, rail(0.736, 0.062, 0.061, 0.008, -0.009), v(0, 0.183, -0.288))
  const slat = rail(0.578, 0.026, 0.074)
  for (let i = -3; i <= 3; i++) {
    const piece = mount(bed, slat, v(i * 0.093, 0.215, 0))
    piece.rotation.order = 'YXZ'
    piece.rotation.y = -PI / 2
    piece.rotation.z = 0.05
  }
  const splat = part('Curved back support', v(0, 0.042, -0.126))
  mount(splat, rail(0.739, 0.078, 0.061, -0.022, -0.019), v(0, 0.524, -0.328))
  const post = rail(0.314, 0.036, 0.058)
  for (const k of [-1, 1]) {
    const m = mount(splat, post, v(k * 0.186, 0.348, -0.308))
    m.rotation.order = 'XZY'
    m.rotation.z = PI / 2
    m.rotation.x = -0.155
  }
  const seat = part('Seat cushion', v(0, 0.224, 0.066), v(0, 0.316, 0.049))
  const back = part('Back cushion', v(0, 0.368, -0.09), v(0, 0.563, -0.231))
  back.rotation.x = -0.355
  for (const cushion of [seat, back]) {
    const { geo, piping } = pillow(cushion === back)
    mount(cushion, geo, v(0, 0, 0), surface.cloth)
    mount(cushion, piping, v(0, 0, 0), surface.cloth)
  }

  // Maintain the catalogue envelope in metres, irrespective of sampled
  // spline resolution. The pivot stays on the floor when the arms separate.
  const bounds = new T.Box3().setFromObject(root, true)
  const size = bounds.getSize(new T.Vector3())
  root.scale.set(0.84 / size.x, 0.76 / size.y, 0.82 / size.z)
  root.position.set(0, -bounds.min.y * root.scale.y, (-(bounds.min.z + bounds.max.z) * root.scale.z) / 2)
  root.updateMatrixWorld()
  return {
    root,
    setFinish: surface.setFinish,
    setExploded(amount: number) {
      const t = clamp(amount)
      for (const { group, from, delta } of parts) group.position.copy(from).addScaledVector(delta, t)
    },
    setBlueprint(amount: number) {
      const t = clamp(amount)
      surface.setTechnical(t)
      walnutInk.uniforms.amount.value = t
      threadInk.uniforms.amount.value = t
      for (const outline of outlines) outline.visible = t > 0.001
    },
    dispose() {
      root.removeFromParent()
      for (const geo of geometries) geo.dispose()
      walnutInk.dispose()
      threadInk.dispose()
      surface.dispose()
    },
  }
}
