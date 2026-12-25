'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { interpolatePose, poseFor, stickerFor } from './timeline.mjs'

const W = 3.4, D = 2.27
const hingeZ = -D / 2
const metal = { color: '#3c3e41', metalness: .62, roughness: .39 }
const edge = { color: '#57595c', metalness: .65, roughness: .35 }

function Shell({ args, position, radius = .035, material = metal }) {
  return <RoundedBox args={args} radius={radius} smoothness={3} position={position}>
    <meshStandardMaterial {...material} />
  </RoundedBox>
}

function useCanvasTexture(width, height, paint, dependencies) {
  // All canvases are made inside the client-only WebGL component.
  const result = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    paint(canvas.getContext('2d'), canvas)
    return { canvas, texture }
    // The caller passes the exact values that affect the artwork.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies)
  useEffect(() => () => result.texture.dispose(), [result])
  return result
}

function round(ctx, x, y, w, h, radius) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, radius)
}

function Sticker({ job, index, onChoose, chosen }) {
  const s = stickerFor(index)
  const label = job.name.split(' (')[0]
  // This first-pass artwork is a local employer-name sticker, not an
  // externally loaded favicon. Replace with approved brand artwork here.
  const { texture } = useCanvasTexture(768, 300, (ctx) => {
    round(ctx, 9, 10, 750, 280, 43)
    ctx.fillStyle = '#f8f7f3'; ctx.fill()
    round(ctx, 21, 22, 726, 256, 35)
    ctx.fillStyle = s.color; ctx.fill()
    ctx.fillStyle = s.ink
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    let fontSize = 108
    do { ctx.font = '700 ' + fontSize + 'px Arial, sans-serif'; fontSize -= 3 } while (ctx.measureText(label).width > 660 && fontSize > 36)
    ctx.fillText(label, 384, 154)
  }, [label, s.color, s.ink])
  return <mesh
    position={[s.x, .054, s.z - hingeZ]}
    rotation={[-Math.PI / 2, 0, s.angle]}
    onClick={chosen ? (e) => { e.stopPropagation(); onChoose(index) } : undefined}
  >
    <planeGeometry args={[s.width, .41]} />
    <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
  </mesh>
}

function Keyboard() {
  const mesh = useRef()
  const positions = useMemo(() => {
    const keys = []
    const rows = [14, 14, 13, 12, 8]
    rows.forEach((count, row) => {
      const w = row === 4 ? .31 : .171
      const stride = row === 4 ? .33 : .187
      const offset = (count - 1) * stride / 2
      for (let k = 0; k < count; k++) keys.push([k * stride - offset, .084, -.73 + row * .19, w])
    })
    return keys
  }, [])
  useEffect(() => {
    const dummy = new THREE.Object3D()
    positions.forEach(([x,y,z,w], i) => {
      dummy.position.set(x,y,z); dummy.scale.set(w,.028,.154); dummy.updateMatrix()
      mesh.current.setMatrixAt(i,dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  }, [positions])
  return <instancedMesh ref={mesh} args={[undefined, undefined, positions.length]}>
    <boxGeometry args={[1,1,1]} />
    <meshStandardMaterial color="#151719" roughness={.77} />
  </instancedMesh>
}

function Screen({ projects }) {
  const { invalidate } = useThree()
  const preview = useMemo(() => projects.filter(p => p.media).slice(0, 6), [projects])
  const { texture, canvas } = useCanvasTexture(1200, 760, (ctx) => {
    ctx.fillStyle = '#f5f4f0'; ctx.fillRect(0, 0, 1200, 760)
    ctx.fillStyle = '#e4e3df'; ctx.fillRect(0, 0, 1200, 62)
    for (const [i, color] of ['#b8b5ae','#a9a7a0','#97958e'].entries()) {
      ctx.beginPath(); ctx.arc(30 + i * 24, 31, 7, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill()
    }
    ctx.fillStyle = '#f9f9f8'; round(ctx, 222, 12, 756, 38, 10); ctx.fill()
    ctx.fillStyle = '#575654'; ctx.font = '20px Arial'; ctx.textAlign = 'center'; ctx.fillText('j6n.ca / projects', 600, 37)
    ctx.textAlign = 'left'; ctx.fillStyle = '#232321'; ctx.font = '700 56px Arial'; ctx.fillText('Things I build.', 48, 143)
    for (const [i, project] of preview.entries()) {
      const x = 48 + i % 3 * 373, y = 182 + Math.floor(i / 3) * 273
      ctx.fillStyle = '#e5e5e1'; round(ctx, x, y, 356, 192, 12); ctx.fill()
      ctx.fillStyle = '#252525'; ctx.font = '700 25px Arial'; ctx.fillText(project.title, x, y + 226)
      ctx.font = '19px Arial'; ctx.fillStyle = '#6d6d68'; ctx.fillText(project.category, x, y + 251)
    }
  }, [preview])
  useEffect(() => {
    let cancelled = false
    const ctx = canvas.getContext('2d')
    preview.forEach((project, i) => {
      const image = new Image()
      image.onload = () => {
        if (cancelled) return
        const x = 48 + i % 3 * 373, y = 182 + Math.floor(i / 3) * 273
        const scale = Math.max(356 / image.width, 192 / image.height)
        ctx.save(); round(ctx, x, y, 356, 192, 12); ctx.clip()
        ctx.drawImage(image, x + (356 - image.width * scale) / 2, y + (192 - image.height * scale) / 2, image.width * scale, image.height * scale)
        ctx.restore(); texture.needsUpdate = true; invalidate()
      }
      image.src = project.media.src
    })
    return () => { cancelled = true }
  }, [canvas, texture, preview, invalidate])
  return <mesh position={[0, -.052, D / 2]} rotation={[Math.PI / 2, 0, 0]}>
    <planeGeometry args={[3.22, 2.03]} />
    <meshBasicMaterial map={texture} toneMapped={false} />
  </mesh>
}

function Shadow() {
  const { texture } = useCanvasTexture(256, 256, ctx => {
    const g = ctx.createRadialGradient(128,128,4,128,128,124)
    g.addColorStop(0, 'rgba(22,20,18,.4)')
    g.addColorStop(.5, 'rgba(22,20,18,.22)')
    g.addColorStop(1, 'rgba(22,20,18,0)')
    ctx.fillStyle = g; ctx.fillRect(0,0,256,256)
  }, [])
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[.07, -.105, .13]} scale={[5.2,3.6,1]}>
    <planeGeometry args={[1,1]} />
    <meshBasicMaterial map={texture} transparent depthWrite={false} />
  </mesh>
}

function Model({ hinge, employers, workCount, onChoose, projects }) {
  return <>
    <Shadow />
    <Shell args={[W,.13,D]} position={[0,-.005,0]} radius={.046} />
    <Shell args={[W-.07,.025,D-.075]} position={[0,.065,0]} radius={.011} material={edge} />
    <Shell args={[2.83,.015,1.03]} position={[0,.083,-.35]} radius={.007} material={{ color: '#242526', roughness: .6 }} />
    <Keyboard />
    <Shell args={[1.36,.009,.69]} position={[0,.082,.68]} radius={.004} material={{ color: '#5a5b5e', metalness:.4,roughness:.48 }} />
    {[-1,1].map(sign => <group key={sign}>
      <Shell args={[.14,.012,.98]} position={[sign*1.53,.078,-.37]} radius={.004} material={{ color:'#27282a',roughness:.8 }} />
      <Shell args={[.016,.045,.78]} position={[sign*1.695,-.006,.15]} radius={.007} material={{ color:'#171819',roughness:.8 }} />
    </group>)}
    <Shell args={[.46,.035,.012]} position={[0,.018,D/2+.003]} radius={.006} material={{ color:'#26282a',roughness:.5 }} />
    <mesh position={[0,.087,hingeZ+.035]} rotation={[0,0,Math.PI/2]}>
      <cylinderGeometry args={[.051,.051,3.13,24]} />
      <meshStandardMaterial color="#292b2d" metalness={.5} roughness={.48} />
    </mesh>
    <group ref={hinge} position={[0,.132,hingeZ]}>
      <Shell args={[W,.075,D]} position={[0,0,D/2]} radius={.032} />
      <Shell args={[3.31,.018,2.17]} position={[0,-.038,D/2]} radius={.008} material={{ color:'#0c0c0d',roughness:.42 }} />
      <Screen projects={projects} />
      <mesh position={[0,-.048,D-.119]}><boxGeometry args={[.2,.005,.04]} /><meshBasicMaterial color="#101011" /></mesh>
      {employers.slice(0,7).map((job,i) => <Sticker key={job.name} index={i} job={job} chosen={i < workCount} onChoose={onChoose} />)}
    </group>
  </>
}

function Scene({ beats, scrollRef, invalidateRef, employers, workCount, onChoose, projects, dark }) {
  const hinge = useRef(null)
  const { camera, size, invalidate } = useThree()
  const direction = useMemo(() => new THREE.Vector3(), [])
  const right = useMemo(() => new THREE.Vector3(), [])
  const up = useMemo(() => new THREE.Vector3(), [])
  const target = useMemo(() => new THREE.Vector3(), [])
  const worldUp = useMemo(() => new THREE.Vector3(0, 1, 0), [])
  useEffect(() => {
    invalidateRef.current = invalidate
    invalidate()
    return () => { invalidateRef.current = null }
  }, [invalidate, invalidateRef])
  useFrame(() => {
    const { from, to, t } = scrollRef.current
    const aspect = size.width / Math.max(1, size.height)
    const mobile = size.width < 760
    const start = beats[from] || beats[0]
    const transition = start.kind === 'experience' ? Math.max(0, (t - .25) / .75) : t
    const p = interpolatePose(poseFor(start, aspect, mobile), poseFor(beats[to] || beats[0], aspect, mobile), transition)
    direction.fromArray(p.direction).normalize()
    right.crossVectors(worldUp, direction).normalize()
    up.crossVectors(direction, right).normalize()
    const halfHeight = p.distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    target.fromArray(p.target)
      .addScaledVector(right, -p.position[0] * halfHeight * aspect)
      .addScaledVector(up, -p.position[1] * halfHeight)
    camera.position.copy(target).addScaledVector(direction, p.distance)
    camera.up.copy(worldUp); camera.lookAt(target)
    if (hinge.current) hinge.current.rotation.x = p.lid
  })
  return <>
    <ambientLight intensity={dark ? .85 : 1.4} />
    <hemisphereLight args={[dark ? '#c8d7ff' : '#fff4e3', '#686b73', dark ? 1.5 : 2.3]} />
    <directionalLight position={[-3,6,4]} intensity={dark ? 2 : 3} color="#fff6e9" />
    <directionalLight position={[4,3,-3]} intensity={1.4} color="#d3e1ff" />
    <Model hinge={hinge} employers={employers} workCount={workCount} onChoose={onChoose} projects={projects} />
  </>
}

export default function LaptopModel(props) {
  return <Canvas frameloop="demand" dpr={[1, 1.5]} camera={{ fov: 38, near: .1, far: 100, position: [0,5,5] }} gl={{ alpha:true, antialias:true, powerPreference:'low-power' }}>
    <Scene {...props} />
  </Canvas>
}
