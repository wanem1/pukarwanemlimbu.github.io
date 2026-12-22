import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { site } from '../data/site'

type Mode = 'DISPLACE' | 'INK' | 'SHEAR'

const fragment = `
  precision mediump float;
  varying vec2 vUv;
  uniform sampler2D uTex;
  uniform vec2 uMouse;
  uniform float uTime;
  uniform float uAspect;
  uniform int uMode;
  uniform vec3 uInk;
  uniform vec3 uPaper;
  uniform vec3 uSignal;

  void main() {
    vec2 uv = vUv;
    vec2 m = uMouse;
    vec2 d = (uv - m) * vec2(uAspect, 1.0);
    float dist = length(d);
    float field = exp(-dist * dist * 9.0);
    vec2 sampleUv = uv;

    if (uMode == 0) {
      sampleUv += normalize(d + 0.0001) * field * 0.075;
    } else if (uMode == 2) {
      sampleUv.x += sin(uv.y * 90.0 + uTime * 2.0) * 0.012 * field;
      sampleUv.x += (field - 0.5) * 0.04;
    }

    vec3 src = texture2D(uTex, clamp(sampleUv, 0.002, 0.998)).rgb;
    float lum = dot(src, vec3(0.299, 0.587, 0.114));

    if (uMode == 1) {
      float halftone = sin(uv.x * 420.0) * sin(uv.y * 420.0);
      float threshold = 0.42 + halftone * 0.18 + field * 0.22;
      vec3 poster = mix(uInk, uPaper, step(threshold, lum));
      src = mix(poster, uSignal, field * step(0.55, lum) * 0.65);
    } else {
      src = mix(uInk, src, 0.92);
      src = mix(src, uSignal, field * 0.32);
    }

    float ring = smoothstep(0.008, 0.0, abs(dist - 0.18));
    src = mix(src, uSignal, ring * 0.7);
    gl_FragColor = vec4(src, 1.0);
  }
`

const swatches = [
  site.projects[0],
  site.projects[3],
  site.projects[12],
]

export default function SignalDistortion() {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const stateRef = useRef({ mouse: new THREE.Vector2(0.5, 0.5), mode: 0, texture: null as THREE.Texture | null, uniforms: null as Record<string, THREE.IUniform> | null })
  const [mode, setMode] = useState<Mode>('DISPLACE')
  const [source, setSource] = useState(0)
  const [error, setError] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false })
    } catch {
      setError(true)
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const uniforms: Record<string, THREE.IUniform> = {
      uTex: { value: null },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uMode: { value: 0 },
      uInk: { value: new THREE.Color('#151412') },
      uPaper: { value: new THREE.Color('#e8e3d7') },
      uSignal: { value: new THREE.Color('#d9381c') },
    }
    const material = new THREE.ShaderMaterial({
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.0,1.0); }',
      fragmentShader: fragment,
      uniforms,
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
    scene.add(mesh)
    stateRef.current.uniforms = uniforms

    const loader = new THREE.TextureLoader()
    loader.setCrossOrigin('anonymous')
    const texture = loader.load(`/images/${swatches[source].images[0]}`, () => {
      uniforms.uTex.value = texture
      renderer.render(scene, camera)
    }, undefined, () => setError(true))
    texture.minFilter = THREE.LinearFilter
    texture.magFilter = THREE.LinearFilter
    stateRef.current.texture = texture

    const resize = () => {
      const w = host.clientWidth || 600
      const h = host.clientHeight || 420
      renderer.setSize(w, h)
      uniforms.uAspect.value = w / h
      renderer.render(scene, camera)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(host)
    resize()

    const onMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect()
      uniforms.uMouse.value.set((event.clientX - rect.left) / rect.width, 1 - (event.clientY - rect.top) / rect.height)
    }
    host.addEventListener('pointermove', onMove, { passive: true })

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const clock = new THREE.Clock()
    let raf = 0
    const loop = () => {
      uniforms.uTime.value = clock.getElapsedTime()
      if (uniforms.uTex.value) renderer.render(scene, camera)
      raf = requestAnimationFrame(loop)
    }
    if (!reduce) raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      host.removeEventListener('pointermove', onMove)
      texture.dispose()
      mesh.geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [source])

  useEffect(() => {
    const u = stateRef.current.uniforms
    if (u) u.uMode.value = mode === 'DISPLACE' ? 0 : mode === 'INK' ? 1 : 2
  }, [mode])

  return (
    <div className="signal-lab">
      <div className="signal-lab__head">
        <div>
          <span className="label">Experiment / GLSL image distortion</span>
          <h3>Signal displacement field</h3>
        </div>
        <div className="signal-lab__modes" role="group" aria-label="Distortion mode">
          {(['DISPLACE', 'INK', 'SHEAR'] as Mode[]).map((m) => (
            <button key={m} type="button" className={mode === m ? 'is-active' : ''} onClick={() => setMode(m)} data-cursor="SET">{m}</button>
          ))}
        </div>
      </div>
      <div className="signal-lab__stage" ref={hostRef} data-cursor="DISTORT">
        {error && <p className="signal-lab__error">WebGL unavailable — the GLSL experiment requires a WebGL-capable browser.</p>}
      </div>
      <div className="signal-lab__foot">
        <span className="label">Source plate / {swatches[source].title}</span>
        <div className="signal-lab__sources">
          {swatches.map((p, i) => (
            <button key={p.title} type="button" className={source === i ? 'is-active' : ''} onClick={() => setSource(i)} data-cursor="LOAD">
              <img src={`/images/${p.images[0]}`} alt="" loading="lazy" />
              <span>{String(i + 1).padStart(2, '0')}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
