import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const vertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const fragment = `
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uRes;
  uniform vec3 uPaper;
  uniform vec3 uInk;
  uniform vec3 uSignal;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec2 px = vUv * uRes;
    float grain = hash(floor(px * 0.75) + floor(uTime * 2.0) * 0.001);
    float fiber = hash(vec2(floor(px.x * 0.18), floor(px.y * 1.4)));
    vec3 col = uPaper;
    col -= (grain - 0.5) * 0.028 + (fiber - 0.5) * 0.018;

    vec2 cell = fract(px / 96.0);
    float rule = (1.0 - step(1.0 / max(uRes.x, 1.0), cell.x)) + (1.0 - step(1.0 / max(uRes.y, 1.0), cell.y));
    col = mix(col, uInk, clamp(rule, 0.0, 1.0) * 0.05);

    vec2 m = uMouse * uRes;
    float dx = abs(px.x - m.x);
    float dy = abs(px.y - m.y);
    float crosshair = (1.0 - smoothstep(0.0, 1.2, dx)) * (1.0 - step(36.0, dy));
    crosshair += (1.0 - smoothstep(0.0, 1.2, dy)) * (1.0 - step(36.0, dx));
    float ring = 1.0 - smoothstep(0.0, 1.5, abs(length(px - m) - 34.0));
    col = mix(col, uSignal, clamp(crosshair + ring, 0.0, 1.0) * 0.22);

    gl_FragColor = vec4(col, 1.0);
  }
`

export default function AmbientScene() {
  const hostRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: false, antialias: false, powerPreference: 'low-power' })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(host.clientWidth, host.clientHeight)
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uRes: { value: new THREE.Vector2(host.clientWidth, host.clientHeight) },
      uPaper: { value: new THREE.Color('#e8e3d7') },
      uInk: { value: new THREE.Color('#151412') },
      uSignal: { value: new THREE.Color('#d9381c') },
    }
    const material = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms,
      depthTest: false,
      depthWrite: false,
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
    scene.add(mesh)

    const syncTheme = () => {
      const light = document.documentElement.dataset.theme !== 'dark'
      uniforms.uPaper.value.set(light ? '#e8e3d7' : '#151412')
      uniforms.uInk.value.set(light ? '#151412' : '#e8e3d7')
      uniforms.uSignal.value.set(light ? '#d9381c' : '#ff4d2e')
    }
    syncTheme()
    const observer = new MutationObserver(syncTheme)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    const onPointer = (event: PointerEvent) => {
      uniforms.uMouse.value.set(event.clientX / window.innerWidth, 1 - event.clientY / window.innerHeight)
    }
    window.addEventListener('pointermove', onPointer, { passive: true })

    const resize = () => {
      const w = host.clientWidth || window.innerWidth
      const h = host.clientHeight || window.innerHeight
      renderer.setSize(w, h)
      uniforms.uRes.value.set(w, h)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    let raf = 0
    const clock = new THREE.Clock()
    const loop = () => {
      uniforms.uTime.value = clock.getElapsedTime()
      renderer.render(scene, camera)
      raf = requestAnimationFrame(loop)
    }
    if (reduce) renderer.render(scene, camera)
    else raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onPointer)
      mesh.geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={hostRef} className="ambient-substrate" aria-hidden="true" />
}
