export type RoomId = 'ocean-suite' | 'garden-room' | 'pool-villa' | 'executive-suite'

export type TimeOfDay = 'morning' | 'afternoon' | 'dusk' | 'night'

export type ViewPresetKey = 'overview' | 'window' | 'detail' | 'plan'

export interface Vec3Tuple {
  position: [number, number, number]
  target: [number, number, number]
}

export interface HotspotInfo {
  id: string
  title: string
  tag: string
  description: string
  stat: string
}

export type PlanShapeKind =
  | 'bed'
  | 'sofa'
  | 'table'
  | 'bath'
  | 'desk'
  | 'rug'
  | 'pool'
  | 'tea'
  | 'shower'
  | 'vanity'
  | 'partition'

/** 二维户型图与三维模型共用米制坐标（原点在室内地面中心，z 负方向为景观窗） */
export interface FloorPlanShape {
  x: number
  z: number
  w: number
  d: number
  kind: PlanShapeKind
}

export interface RoomImage {
  src: string
  alt: string
  caption: string
}

export interface AmenityItem {
  icon: string
  label: string
}

export interface Room {
  id: RoomId
  name: string
  enName: string
  subtitle: string
  category: 'sea' | 'garden' | 'villa' | 'business'
  badge: string
  price: number
  originalPrice: number
  areaLabel: string
  dimensions: {
    width: number
    depth: number
    height: number
    terraceDepth: number
  }
  bed: string
  maxGuests: number
  floor: string
  viewLabel: string
  orientation: string
  description: string
  longDescription: string
  features: string[]
  amenities: AmenityItem[]
  images: RoomImage[]
  hotspots: HotspotInfo[]
  floorPlan: FloorPlanShape[]
  rating: number
  reviewCount: number
  review: {
    author: string
    tag: string
    content: string
  }
}

export interface BookingDraft {
  name: string
  phone: string
  email: string
  checkIn: string
  checkOut: string
  roomId: RoomId
  guests: number
  notes: string
  promoCode: string
}

export interface BookingReceipt {
  orderNo: string
  createdAt: string
  roomId: RoomId
  roomName: string
  checkIn: string
  checkOut: string
  nights: number
  guests: number
  name: string
  phone: string
  email: string
  notes: string
  subtotal: number
  discount: number
  total: number
  promoApplied: boolean
}
