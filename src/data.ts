export type Piece = {
  id: string
  name: string
  detail: string
  pin: [number, number]
  size: string
}
export type Room = {
  name: string
  art: string
  alt: string
  pieces: Piece[]
  map: [number, number]
}
export const rooms: Room[] = [
  {
    name: 'Living room',
    art: 'morning',
    map: [22, 54],
    alt: 'A curved ivory sofa, walnut table and cognac chair facing the Margalla Hills.',
    pieces: [
      {
        id: 'CRE',
        name: 'Crescent Sofa',
        detail: 'Ivory upholstery on a low walnut plinth.',
        pin: [52.6, 56.9],
        size: '238 × 104 × 78',
      },
      {
        id: 'ORB',
        name: 'Orbit Coffee Table',
        detail: 'A low oval in natural walnut.',
        pin: [49, 74.5],
        size: '120 × 62 × 34',
      },
      {
        id: 'ARC',
        name: 'Arc Lounge Chair',
        detail: 'A sculpted walnut frame and a choice of four upholstery finishes.',
        pin: [91, 69.5],
        size: '84 × 82 × 76',
      },
    ],
  },
  {
    name: 'Bedroom',
    art: 'bedroom',
    map: [32.5, 26],
    alt: 'A linen-covered bed, floating drawer and dark wardrobe in early sunlight.',
    pieces: [
      {
        id: 'COV',
        name: 'Cove Bed',
        detail: 'Soft upholstery inside a curved timber surround.',
        pin: [44, 45],
        size: '190 × 218 × 108',
      },
      {
        id: 'LIN',
        name: 'Line Bedside Table',
        detail: 'A floating bedside drawer with a slim timber edge.',
        pin: [21.5, 63],
        size: '48 × 40 × 52',
      },
      {
        id: 'VAU',
        name: 'Vault Wardrobe',
        detail: 'Full-height dark walnut doors with recessed handles.',
        pin: [9, 68],
        size: '180 × 62 × 220',
      },
    ],
  },
  {
    name: 'Dining room',
    art: 'dining',
    map: [69.5, 29],
    alt: 'A broad walnut dining table and woven chairs against a slatted sideboard.',
    pieces: [
      {
        id: 'PAV',
        name: 'Pavilion Dining Table',
        detail: 'A long walnut top with rounded corners and two broad supports.',
        pin: [50, 56],
        size: '180 × 90 × 76',
      },
      {
        id: 'REE',
        name: 'Reed Dining Chair',
        detail: 'A woven back and an upholstered seat.',
        pin: [61, 65],
        size: '50 × 56 × 84',
      },
      {
        id: 'FLU',
        name: 'Flute Sideboard',
        detail: 'A long timber cabinet with ribbed fronts.',
        pin: [32, 50],
        size: '155 × 45 × 82',
      },
    ],
  },
  {
    name: 'Workspace',
    art: 'workspace',
    map: [71, 54],
    alt: 'A sculpted desk and timber shelving with a leather chair at twilight.',
    pieces: [
      {
        id: 'RID',
        name: 'Ridge Desk',
        detail: 'A tapered writing desk with shallow drawers.',
        pin: [63, 55.5],
        size: '140 × 70 × 75',
      },
      {
        id: 'LOF',
        name: 'Loft Bookcase',
        detail: 'Open walnut shelves for books and objects.',
        pin: [35.5, 41],
        size: '96 × 35 × 185',
      },
      {
        id: 'AXI',
        name: 'Axis Desk Chair',
        detail: 'A wraparound upholstered seat on a swivel base.',
        pin: [38, 68],
        size: '58 × 60 × 88',
      },
    ],
  },
]
export const woods = { walnut: 'Natural walnut', dark: 'Dark walnut', oak: 'Oak' }
export const fabrics = { cognac: 'Cognac', ivory: 'Ivory', olive: 'Olive', charcoal: 'Charcoal' }
export type Finish = { wood: keyof typeof woods; fabric: keyof typeof fabrics }
export function asset(key: string, small = false) {
  return '/images/' + key + (small ? '-sm' : '') + '.webp'
}
export function getPreference(key: string) {
  try {
    return localStorage.getItem('tcf.v1.' + key)
  } catch {
    return null
  }
}
export function remember(key: string, value: string) {
  try {
    localStorage.setItem('tcf.v1.' + key, value)
    return true
  } catch {
    return false
  }
}
