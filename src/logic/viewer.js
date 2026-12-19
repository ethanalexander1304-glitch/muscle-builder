import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { REGION_SHAPES } from '../data/regionShapes.js'

// Volume zones. Weekly "effective sets" per region.
// The 10 and 20 cutoffs follow a commonly cited rule of thumb,
// not a hard scientific rule. Adjust to taste.
export const ZONES = [
  { max: 0, color: '#3a3835', label: 'None' },
  { max: 10, color: '#d9a441', label: 'Under 10' },
  { max: 20, color: '#4caf6a', label: '10-20' },
  { max: Infinity, color: '#d9534f', label: 'Over 20' },
]

export function volumeColor(volume) {
  if (volume <= 0) return ZONES[0].color
  if (volume < 10) return ZONES[1].color
  if (volume <= 20) return ZONES[2].color
  return ZONES[3].color
}

function makeGeometry(shape) {
  if (shape.type === 'box') return new THREE.BoxGeometry(...shape.size)
  if (shape.type === 'sphere') return new THREE.SphereGeometry(shape.size[0], 24, 16)
  if (shape.type === 'capsule') return new THREE.CapsuleGeometry(shape.size[0], shape.size[1], 6, 16)
  throw new Error('Unknown shape type: ' + shape.type)
}

export function createViewer(container) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#171614')

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
  camera.position.set(0, 0.5, 10)

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(window.devicePixelRatio)
  container.appendChild(renderer.domElement)

  // Lights: one soft light everywhere, plus a front and a back light
  // so the figure is visible from both sides.
  scene.add(new THREE.AmbientLight(0xffffff, 0.7))
  const front = new THREE.DirectionalLight(0xffffff, 1.2)
  front.position.set(3, 5, 6)
  scene.add(front)
  const back = new THREE.DirectionalLight(0xffffff, 0.8)
  back.position.set(-3, 3, -6)
  scene.add(back)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(0, 0.5, 0)
  controls.enableDamping = true

  // A plain head so you can tell which way the figure faces.
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 24, 16),
    new THREE.MeshStandardMaterial({ color: '#2a2826' })
  )
  head.position.set(0, 3.4, 0)
  scene.add(head)

  // Build one mesh per region (two when mirrored left/right).
  const meshes = {} // regionId -> list of meshes
  for (const shape of REGION_SHAPES) {
    meshes[shape.id] = []
    const sides = shape.mirror ? [1, -1] : [1]
    for (const side of sides) {
      const mesh = new THREE.Mesh(
        makeGeometry(shape),
        new THREE.MeshStandardMaterial({ color: ZONES[0].color })
      )
      mesh.position.set(shape.pos[0] * side, shape.pos[1], shape.pos[2])
      scene.add(mesh)
      meshes[shape.id].push(mesh)
    }
  }

  function resize() {
    const w = container.clientWidth
    const h = container.clientHeight
    renderer.setSize(w, h)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  window.addEventListener('resize', resize)
  resize()

  function loop() {
    requestAnimationFrame(loop)
    controls.update()
    renderer.render(scene, camera)
  }
  loop()

  // Call this whenever the volumes change.
  function update(volume) {
    for (const [regionId, list] of Object.entries(meshes)) {
      const color = volumeColor(volume[regionId] ?? 0)
      for (const mesh of list) mesh.material.color.set(color)
    }
  }

    // Make one region glow so it stands out. Pass null to clear.
  function highlight(regionId) {
    for (const list of Object.values(meshes)) {
      for (const mesh of list) mesh.material.emissive.set('#000000')
    }
    for (const mesh of meshes[regionId] ?? []) {
      mesh.material.emissive.set('#666666')
    }
  }

  return { update, highlight }
}