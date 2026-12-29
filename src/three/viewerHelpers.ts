import * as THREE from 'three'
import { disposeObject3D } from './materials'

function makeLabelSprite(text: string): THREE.Sprite {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = 'rgba(11, 43, 62, 0.92)'
  ctx.beginPath()
  ctx.roundRect(16, 22, 480, 84, 42)
  ctx.fill()
  ctx.strokeStyle = '#d4b87c'
  ctx.lineWidth = 4
  ctx.stroke()
  ctx.fillStyle = '#f8f4ea'
  ctx.font = '600 40px Inter, "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 256, 65)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(2.6, 0.65, 1)
  sprite.renderOrder = 999
  return sprite
}

export function createDimensionGroup(W: number, D: number, H: number): THREE.Group {
  const group = new THREE.Group()
  const points: number[] = []
  const pushSeg = (a: [number, number, number], b: [number, number, number]) => {
    points.push(...a, ...b)
  }

  // 面宽标注（前侧）
  const zLine = D / 2 + 1.1
  pushSeg([-W / 2, 0.05, zLine], [W / 2, 0.05, zLine])
  pushSeg([-W / 2, 0.05, zLine - 0.35], [-W / 2, 0.05, zLine + 0.35])
  pushSeg([W / 2, 0.05, zLine - 0.35], [W / 2, 0.05, zLine + 0.35])
  pushSeg([-W / 2, 0.05, D / 2], [-W / 2, 0.05, zLine + 0.45])
  pushSeg([W / 2, 0.05, D / 2], [W / 2, 0.05, zLine + 0.45])
  const wLabel = makeLabelSprite(`开间 ${W.toFixed(2)} m`)
  wLabel.position.set(0, 0.45, zLine + 0.25)
  group.add(wLabel)

  // 进深标注（右侧）
  const xLine = W / 2 + 1.1
  pushSeg([xLine, 0.05, -D / 2], [xLine, 0.05, D / 2])
  pushSeg([xLine - 0.35, 0.05, -D / 2], [xLine + 0.35, 0.05, -D / 2])
  pushSeg([xLine - 0.35, 0.05, D / 2], [xLine + 0.35, 0.05, D / 2])
  pushSeg([W / 2, 0.05, -D / 2], [xLine + 0.45, 0.05, -D / 2])
  pushSeg([W / 2, 0.05, D / 2], [xLine + 0.45, 0.05, D / 2])
  const dLabel = makeLabelSprite(`进深 ${D.toFixed(2)} m`)
  dLabel.position.set(xLine + 0.75, 0.45, 0)
  group.add(dLabel)

  const widthDepthPoints = [...points]
  points.length = 0

  // 层高标注（独立分组，顶视户型时隐藏避免出画）
  const heightGroup = new THREE.Group()
  const hx = -W / 2 - 0.8
  const hz = D / 2 + 0.5
  const hp = [
    hx, 0, hz, hx, H, hz,
    hx - 0.3, 0, hz, hx + 0.3, 0, hz,
    hx - 0.3, H, hz, hx + 0.3, H, hz,
    -W / 2, H, hz, hx - 0.4, H, hz,
  ]
  const hGeo = new THREE.BufferGeometry()
  hGeo.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3))
  const hLines = new THREE.LineSegments(
    hGeo,
    new THREE.LineBasicMaterial({ color: '#c5a35e', depthTest: false, transparent: true, opacity: 0.95 }),
  )
  hLines.renderOrder = 998
  const hLabel = makeLabelSprite(`层高 ${H.toFixed(2)} m`)
  hLabel.position.set(hx + 1.2, H + 0.35, hz - 0.8)
  heightGroup.add(hLines, hLabel)
  group.add(heightGroup)
  group.userData.heightGroup = heightGroup

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(widthDepthPoints, 3))
  const lines = new THREE.LineSegments(
    geo,
    new THREE.LineBasicMaterial({ color: '#c5a35e', depthTest: false, transparent: true, opacity: 0.95 }),
  )
  lines.renderOrder = 998
  group.add(lines)
  group.visible = false
  return group
}

export function disposeDimensionGroup(group: THREE.Group): void {
  group.traverse((obj) => {
    if (obj instanceof THREE.Sprite) {
      obj.material.map?.dispose()
      obj.material.dispose()
    }
  })
  disposeObject3D(group)
}

export interface PostcardMeta {
  roomName: string
  areaLabel: string
  bed: string
  priceText: string
  sceneLabel: string
  timeLabel: string
}

export function renderPostcard(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  meta: PostcardMeta,
): string {
  renderer.render(scene, camera)
  const source = renderer.domElement

  const W = 1600
  const H = 1000
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#f7f4ed'
  ctx.fillRect(0, 0, W, H)

  // 等比裁切铺满上方画面
  const targetH = 865
  const srcRatio = source.width / source.height
  const dstRatio = W / targetH
  let sw = source.width
  let sh = source.height
  let sx = 0
  let sy = 0
  if (srcRatio > dstRatio) {
    sw = source.height * dstRatio
    sx = (source.width - sw) / 2
  } else {
    sh = source.width / dstRatio
    sy = (source.height - sh) / 2
  }
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, W, targetH)

  // 顶部微渐变角标
  const grad = ctx.createLinearGradient(0, 0, 0, 120)
  grad.addColorStop(0, 'rgba(6,26,38,0.55)')
  grad.addColorStop(1, 'rgba(6,26,38,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, 120)
  ctx.fillStyle = '#ffffff'
  ctx.font = '600 26px Inter, "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillText(`STARLAN HARBOR  ·  3D 云看房  ·  ${meta.timeLabel}`, 44, 64)

  // 底部信息栏
  ctx.fillStyle = '#0b2b3e'
  ctx.fillRect(0, targetH, W, 135)
  ctx.fillStyle = '#d4b87c'
  ctx.fillRect(44, targetH + 30, 5, 74)

  ctx.fillStyle = '#ffffff'
  ctx.font = '600 38px "Noto Serif SC", "Songti SC", serif'
  ctx.fillText(meta.roomName, 70, targetH + 66)
  ctx.fillStyle = 'rgba(255,255,255,0.72)'
  ctx.font = '400 24px Inter, "PingFang SC", sans-serif'
  ctx.fillText(`${meta.sceneLabel}  |  ${meta.areaLabel}  |  ${meta.bed}`, 70, targetH + 106)

  ctx.fillStyle = '#d4b87c'
  ctx.font = '600 38px Inter, "Noto Serif SC", serif'
  ctx.textAlign = 'right'
  ctx.fillText(meta.priceText, W - 44, targetH + 72)
  ctx.fillStyle = 'rgba(255,255,255,0.6)'
  ctx.font = '400 20px Inter, "PingFang SC", sans-serif'
  ctx.fillText('官网实时 3D 渲染 · 课程设计作品', W - 44, targetH + 108)
  ctx.textAlign = 'left'

  return canvas.toDataURL('image/png')
}
