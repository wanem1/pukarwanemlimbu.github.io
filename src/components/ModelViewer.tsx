import { useEffect, useRef, useState } from 'react'
import { Box, MousePointer2, RotateCcw, Sparkles } from 'lucide-react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { site, type ShapeName } from '../data/site'
import { Section, SectionHeading } from './ui'
import BlueprintCanvas from './BlueprintCanvas'

type Pass = 'Beauty' | 'Clay' | 'Wire' | 'Normals' | 'Flat'
type Detail = 'high' | 'low'

const passes: Pass[] = ['Beauty', 'Clay', 'Wire', 'Normals', 'Flat']

function geometryFor(shape: ShapeName, detail: Detail): THREE.BufferGeometry {
  const high = detail === 'high'
  switch (shape) {
    case 'sphere':
      return new THREE.SphereGeometry(1.3, high ? 40 : 14, high ? 28 : 10)
    case 'cube':
      return new THREE.BoxGeometry(2, 2, 2, high ? 6 : 2, high ? 6 : 2, high ? 6 : 2)
    case 'torus':
      return new THREE.TorusGeometry(1.15, 0.42, high ? 28 : 10, high ? 56 : 20)
    case 'cone':
      return new THREE.ConeGeometry(1.25, 2.5, high ? 32 : 10)
    default:
      return new THREE.TorusKnotGeometry(1, 0.32, high ? 120 : 48, high ? 18 : 6, 2, 3)
  }
}

function disposeObject(object: THREE.Object3D) {
  object.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose()
      const materials = Array.isArray(child.material) ? child.material : [child.material]
      materials.forEach((material) => material.dispose())
    }
  })
}

function countTriangles(object: THREE.Object3D) {
  let total = 0
  object.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const geometry = child.geometry as THREE.BufferGeometry
      total += geometry.index ? geometry.index.count / 3 : (geometry.attributes.position?.count ?? 0) / 3
    }
  })
  return Math.round(total)
}

function normalize(object: THREE.Object3D) {
  const box = new THREE.Box3().setFromObject(object)
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  const max = Math.max(size.x, size.y, size.z) || 1
  const scale = 2.7 / max
  object.scale.setScalar(scale)
  object.position.set(-center.x * scale, -center.y * scale, -center.z * scale)
}

export default function ModelViewer() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const pivotRef = useRef<THREE.Group | null>(null)
  const applyPassRef = useRef<(pass: Pass) => void>(() => {})
  const resetRef = useRef<() => void>(() => {})
  const originalsRef = useRef(new Map<THREE.Mesh, THREE.Material | THREE.Material[]>())
  const overridesRef = useRef<THREE.Material[]>([])
  const tokenRef = useRef(0)
  const passRef = useRef<Pass>('Beauty')
  const detailRef = useRef<Detail>('high')
  const autoRef = useRef(true)

  const [modelIndex, setModelIndex] = useState(0)
  const [pass, setPass] = useState<Pass>('Beauty')
  const [detail, setDetail] = useState<Detail>('high')
  const [autoRotate, setAutoRotate] = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [triangles, setTriangles] = useState(0)

  useEffect(() => {
    passRef.current = pass
    applyPassRef.current(pass)
  }, [pass])

  useEffect(() => {
    detailRef.current = detail
  }, [detail])

  useEffect(() => {
    autoRef.current = autoRotate
  }, [autoRotate])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
    camera.position.set(0, 0.45, 4.8)

    const renderer = new THREE.WebGLRenderer({ antialias: (window.devicePixelRatio || 1) < 1.5, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.1
    renderer.domElement.className = 'h-full w-full touch-none'
    container.appendChild(renderer.domElement)

    const pivot = new THREE.Group()
    pivot.rotation.set(0.2, -0.4, 0)
    pivotRef.current = pivot
    scene.add(pivot)

    const grid = new THREE.GridHelper(12, 24, 0x2a3a4d, 0x141c27)
    grid.position.y = -1.75
    scene.add(grid)

    scene.add(new THREE.HemisphereLight(0xffffff, 0x1a2230, 1.8))
    const key = new THREE.DirectionalLight(0xffffff, 2.4)
    key.position.set(3, 4, 5)
    scene.add(key)
    const rim = new THREE.PointLight(0xd8ff3e, 8, 12)
    rim.position.set(-3, 1.5, -2)
    scene.add(rim)

    applyPassRef.current = (nextPass: Pass) => {
      overridesRef.current.forEach((material) => material.dispose())
      overridesRef.current = []
      pivot.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return
        const original = originalsRef.current.get(child) ?? child.material
        let material: THREE.Material | null = null
        if (nextPass === 'Clay') material = new THREE.MeshStandardMaterial({ color: 0xb9b2a6, roughness: 0.9, metalness: 0.05 })
        if (nextPass === 'Wire') material = new THREE.MeshBasicMaterial({ color: 0xff8a3d, wireframe: true, transparent: true, opacity: 0.85 })
        if (nextPass === 'Normals') material = new THREE.MeshNormalMaterial()
        if (nextPass === 'Flat') material = new THREE.MeshStandardMaterial({ color: 0x9cb4ca, roughness: 0.65, flatShading: true })
        child.material = material ?? original
        if (material) overridesRef.current.push(material)
      })
    }

    resetRef.current = () => pivot.rotation.set(0.2, -0.4, 0)

    let dragging = false
    let lastX = 0
    let lastY = 0
    const onDown = (event: PointerEvent) => {
      dragging = true
      lastX = event.clientX
      lastY = event.clientY
      renderer.domElement.setPointerCapture(event.pointerId)
    }
    const onMove = (event: PointerEvent) => {
      if (!dragging) return
      const dx = event.clientX - lastX
      const dy = event.clientY - lastY
      lastX = event.clientX
      lastY = event.clientY
      pivot.rotation.y += dx * 0.007
      pivot.rotation.x = Math.max(-1.2, Math.min(1.2, pivot.rotation.x + dy * 0.007))
    }
    const onUp = () => {
      dragging = false
    }
    renderer.domElement.addEventListener('pointerdown', onDown)
    renderer.domElement.addEventListener('pointermove', onMove)
    renderer.domElement.addEventListener('pointerup', onUp)
    renderer.domElement.addEventListener('pointercancel', onUp)

    const resize = () => {
      const width = container.clientWidth
      const height = container.clientHeight
      if (!width || !height) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)
    resize()

    let visible = true
    const visibility = new IntersectionObserver((entries) => (visible = entries[0]?.isIntersecting ?? true))
    visibility.observe(container)

    let raf = 0
    let lastFrame = 0
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible || now - lastFrame < 33) return
      lastFrame = now
      if (autoRef.current && !dragging) pivot.rotation.y += 0.007
      renderer.render(scene, camera)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      resizeObserver.disconnect()
      visibility.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onDown)
      renderer.domElement.removeEventListener('pointermove', onMove)
      renderer.domElement.removeEventListener('pointerup', onUp)
      renderer.domElement.removeEventListener('pointercancel', onUp)
      disposeObject(pivot)
      pivot.clear()
      grid.geometry.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      pivotRef.current = null
    }
  }, [])

  useEffect(() => {
    const pivot = pivotRef.current
    if (!pivot) return
    const token = ++tokenRef.current
    overridesRef.current.forEach((material) => material.dispose())
    overridesRef.current = []
    disposeObject(pivot)
    pivot.clear()
    originalsRef.current.clear()

    const entry = site.models[modelIndex]
    const addShape = (shape: ShapeName) => {
      const material = new THREE.MeshStandardMaterial({ color: 0xd8dde5, roughness: 0.35, metalness: 0.25 })
      const mesh = new THREE.Mesh(geometryFor(shape, detailRef.current), material)
      originalsRef.current.set(mesh, material)
      pivot.add(mesh)
      applyPassRef.current(passRef.current)
      setTriangles(countTriangles(mesh))
      setLoading(false)
    }

    if (!entry.file) {
      setError(null)
      setLoading(true)
      addShape(entry.shape ?? 'knot')
      return
    }

    setLoading(true)
    setError(null)
    new GLTFLoader().load(
      entry.file,
      (gltf) => {
        if (token !== tokenRef.current) return
        normalize(gltf.scene)
        gltf.scene.traverse((child) => {
          if (child instanceof THREE.Mesh) originalsRef.current.set(child, child.material)
        })
        pivot.add(gltf.scene)
        applyPassRef.current(passRef.current)
        setTriangles(countTriangles(gltf.scene))
        setLoading(false)
      },
      undefined,
      () => {
        if (token !== tokenRef.current) return
        addShape('knot')
        setError(`Could not load ${entry.file}`)
      },
    )

    return () => {
      tokenRef.current++
    }
  }, [modelIndex, detail])

  return (
    <Section id="viewer">
      <SectionHeading
        index="03"
        eyebrow="Interactive viewer"
        title={
          <>
            Objects in <span className="font-display italic text-accent">motion</span>
          </>
        }
        description="Real-time WebGL inspection of jewelry and practice models. Drag to orbit, switch render passes, and compare mesh density."
      />

      <div className="grid gap-4 lg:grid-cols-[270px_1fr]">
        <div className="panel flex flex-col">
          <div className="border-b border-line p-4">
            <div className="label">Model library</div>
            <div className="mt-1 font-mono text-[10px] text-muted">{String(site.models.length).padStart(2, '0')} objects</div>
          </div>
          <div className="max-h-52 flex-1 overflow-y-auto p-2 sm:max-h-none">
            {site.models.map((model, index) => (
              <button
                key={model.name}
                type="button"
                onClick={() => setModelIndex(index)}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors sm:py-3 ${
                  modelIndex === index ? 'bg-accent text-ink' : 'text-muted hover:bg-panel-2 hover:text-paper'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="font-mono text-[10px] opacity-60">{String(index + 1).padStart(2, '0')}</span>
                  <span className="text-sm font-medium">{model.name}</span>
                </span>
                <span className="font-mono text-[9px] uppercase tracking-widest opacity-60">{model.file ? 'glb' : 'proc'}</span>
              </button>
            ))}
          </div>
          <div className="border-t border-line p-3">
            <BlueprintCanvas />
            <div className="mt-2 flex justify-between font-mono text-[9px] uppercase tracking-widest text-muted">
              <span>Wireframe rev 03</span>
              <span>Scale 1:1</span>
            </div>
          </div>
        </div>

        <div>
          <div ref={containerRef} className="panel relative h-[320px] overflow-hidden bg-black/30 sm:h-[520px]">
            <div className="pointer-events-none absolute inset-0 grid-fine opacity-10" />
            <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-mint" /> Live viewport / WebGL
            </div>
            <div className="pointer-events-none absolute right-4 top-4 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
              {triangles.toLocaleString()} triangles
            </div>
            <div className="pointer-events-none absolute bottom-4 left-4 font-mono text-[10px] uppercase tracking-[0.14em] text-paper">
              {site.models[modelIndex].name}
            </div>
            <div className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-muted">
              <MousePointer2 size={11} /> Drag to orbit
            </div>
            {loading && (
              <div className="pointer-events-none absolute inset-0 grid place-items-center bg-ink/40 ">
                <div className="flex flex-col items-center gap-3">
                  <span className="h-8 w-8 animate-spin border border-line border-t-accent" />
                  <span className="label">Loading geometry</span>
                </div>
              </div>
            )}
            {error && (
              <div className="pointer-events-none absolute inset-x-4 top-1/2 -translate-y-1/2 border border-accent/40 bg-ink/90 p-4 text-center text-xs text-accent-soft">
                {error} — showing a procedural fallback.
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="label mr-1 flex items-center gap-1.5">
              <Sparkles size={12} className="text-accent" /> Pass
            </span>
            {passes.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setPass(item)}
                className={`border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                  pass === item ? 'border-accent bg-accent text-ink' : 'border-line text-muted hover:border-paper hover:text-paper'
                }`}
              >
                {item}
              </button>
            ))}
            <span className="mx-2 hidden h-5 w-px bg-line sm:block" />
            <button
              type="button"
              onClick={() => setDetail(detail === 'high' ? 'low' : 'high')}
              className="border border-line px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted transition-colors hover:border-paper hover:text-paper"
              title="Toggle mesh density for procedural shapes"
            >
              {detail === 'high' ? 'Hi-poly' : 'Lo-poly'}
            </button>
            <button
              type="button"
              onClick={() => setAutoRotate((value) => !value)}
              className={`border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                autoRotate ? 'border-accent/60 text-accent' : 'border-line text-muted hover:text-paper'
              }`}
            >
              Auto-rotate {autoRotate ? 'on' : 'off'}
            </button>
            <button
              type="button"
              onClick={() => resetRef.current()}
              className="grid h-9 w-9 place-items-center border border-line text-muted transition-colors hover:border-accent hover:text-accent"
              aria-label="Reset view"
            >
              <RotateCcw size={14} />
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2 text-xs text-muted">
            <Box size={13} className="text-accent" />
            <span>Beauty uses the model's own materials; the other passes are generated live.</span>
          </div>
        </div>
      </div>
    </Section>
  )
}
