'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { interpolatePose, poseFor, lidStickers } from './timeline.mjs'
import { DEVICE, HINGE_Z, LID_Y, employerArt } from './device.mjs'
import { SCREEN, quadMatrix } from './screen.mjs'

const { width: W, depth: D, baseHeight: H, lidHeight: LH } = DEVICE
const metal = { color: '#d2d4d6', metalness: .72, roughness: .34, envMapIntensity: 1.05 }
const darkMetal = { color: '#18191b', metalness: .55, roughness: .46 }
const deckSurface = { color: '#c8cacc', metalness: .72, roughness: .39, envMapIntensity: 1.05 }
const keyMaterial = { color: '#141519', metalness: .04, roughness: .65 }

function roundedRect(w, d, r) {
  const s = new THREE.Shape()
  const x = -w/2, y = -d/2
  const c = Math.min(r,w/2,d/2)
  s.moveTo(x+c,y); s.lineTo(x+w-c,y); s.quadraticCurveTo(x+w,y,x+w,y+c)
  s.lineTo(x+w,y+d-c); s.quadraticCurveTo(x+w,y+d,x+w-c,y+d)
  s.lineTo(x+c,y+d); s.quadraticCurveTo(x,y+d,x,y+d-c)
  s.lineTo(x,y+c); s.quadraticCurveTo(x,y,x+c,y); s.closePath()
  return s
}

// A machined enclosure is not a rounded cube: the horizontal corner radius
// is much larger than the bevel of its thin aluminium edge. Generate both
// independently, with proper bevel normals so the highlights follow the edge.
function slabGeometry(w, h, d, radius, bevel) {
  const b = Math.min(bevel, h*.45, w*.12, d*.12)
  const geo = new THREE.ExtrudeGeometry(
    roundedRect(w-2*b, d-2*b, Math.max(.001, radius-b)),
    { depth: Math.max(.0001,h-2*b), bevelEnabled: b>0, bevelSize:b, bevelThickness:b,
      bevelSegments:3, steps:1, curveSegments:12 },
  )
  geo.rotateX(-Math.PI/2)
  geo.center()
  geo.computeVertexNormals()
  return geo
}

function Slab({ args, position, radius = .035, bevel = .008, material = metal, rotation }) {
  const [w,h,d] = args
  const geometry = useMemo(() => slabGeometry(w,h,d,radius,bevel), [w,h,d,radius,bevel])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh geometry={geometry} position={position} rotation={rotation}>
    <meshStandardMaterial {...material} />
  </mesh>
}

function useCanvasTexture(width, height, paint, dependencies) {
  const result = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    paint(canvas.getContext('2d'), canvas)
    return { canvas, texture }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies)
  useEffect(() => () => result.texture.dispose(), [result])
  return result
}

function round(ctx, x, y, w, h, radius) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, radius)
}

function Sticker({ name, placement: s, index, onChoose, chosen }) {
  const { invalidate } = useThree()
  const art = useMemo(() => employerArt(name), [name])
  const label = name.split(' (')[0]
  const width = 640, height = Math.round(width*s.height/s.width)
  const { texture, canvas } = useCanvasTexture(width, height, (ctx) => {
    if (art) return
    round(ctx, 8, 8, width-16, height-16, height*.18)
    ctx.fillStyle='#ffffff';ctx.fill()
    ctx.fillStyle='#252526';ctx.font='700 '+Math.round(height*.33)+'px Arial'
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,width/2,height/2,width-40)
  }, [width, height, label, art?.src])
  useEffect(() => {
    if (!art) return
    const img = new Image()
    let live = true
    img.onload = () => {
      if (!live) return
      const ctx=canvas.getContext('2d')
      ctx.clearRect(0,0,width,height)
      const scale=Math.min(width/img.width,height/img.height)
      const w=img.width*scale,h=img.height*scale
      ctx.drawImage(img,(width-w)/2,(height-h)/2,w,h)
      texture.needsUpdate=true; invalidate()
    }
    img.src=art.src
    return () => { live=false }
  }, [art, canvas, texture, width, height, invalidate])
  return <mesh
    position={[s.x, LH/2+.0015, s.z-HINGE_Z]}
    rotation={[-Math.PI/2,0,s.angle]}
    onClick={chosen ? e => { e.stopPropagation(); onChoose(index) } : undefined}
  >
    <planeGeometry args={[s.width,s.height]} />
    <meshStandardMaterial map={texture} alphaTest={.08} roughness={.78} metalness={0} envMapIntensity={.35}/>
  </mesh>
}

function LidMark() {
  const { invalidate } = useThree()
  const { canvas,texture } = useCanvasTexture(512, 600, () => {}, [])
  useEffect(() => {
    let live=true
    const img=new Image()
    img.onload=()=>{
      if (!live) return
      const ctx=canvas.getContext('2d')
      const scale=Math.min(512/img.width,600/img.height)*.96
      const w=img.width*scale,h=img.height*scale
      ctx.drawImage(img,(512-w)/2,(600-h)/2,w,h)
      ctx.globalCompositeOperation='source-in';ctx.fillStyle='#36383d';ctx.fillRect(0,0,512,600)
      texture.needsUpdate=true;invalidate()
    }
    img.src='/studio/employers/apple.png'
    return()=>{live=false}
  },[canvas,texture,invalidate])
  return <mesh position={[0,LH/2+.001, -HINGE_Z]} rotation={[-Math.PI/2,0,Math.PI]}>
    <planeGeometry args={[.43,.50]} />
    <meshStandardMaterial map={texture} alphaTest={.09} roughness={.19} metalness={.92} envMapIntensity={1.2} />
  </mesh>
}

const boardW=2.51, boardD=1.015, boardZ=-.43
const row = (...items) => items.map(item => typeof item==='string' ? [item,1] : item)
const rows = [
  row(['esc',1.25],...Array.from({length:12},(_,i)=>'F'+(i+1)),['●',1.10]),
  row('~','1','2','3','4','5','6','7','8','9','0','−','=','delete'),
  row(['tab',1.5],'Q','W','E','R','T','Y','U','I','O','P','[',']',['\\',1.15]),
  row(['caps lock',1.75],'A','S','D','F','G','H','J','K','L',';',"' ",['return',1.65]),
  row(['shift',2.17],'Z','X','C','V','B','N','M',',','.','/',['shift',2.17]),
  row(['fn',.9],['control',.9],['option',.9],['command',1.22],['',5.2],['command',1.22],['option',.9],['←',.9],['↑↓',.9],['→',.9]),
]
const keyPositions=rows.flatMap((keys,ri)=>{
  const total=keys.reduce((n,k)=>n+k[1],0)
  const pitch=(boardW-.056)/total
  const z=boardZ-boardD/2+.093+ri*.166
  let x=-(boardW-.056)/2
  return keys.map(([label,units])=>{
    const span=units*pitch
    const key={label,x:x+span/2,z,w:span-.013,d:ri===0?.128:.146,ri}
    x+=span
    return key
  })
})

function Keyboard() {
  const mesh=useRef(null)
  const geometry=useMemo(()=>slabGeometry(1,.05,1,.065,.011),[])
  useEffect(()=>()=>geometry.dispose(),[geometry])
  useEffect(()=>{
    const dummy=new THREE.Object3D()
    keyPositions.forEach(({x,z,w,d},i)=>{
      dummy.position.set(x,H+.005,z);dummy.scale.set(w,.26,d);dummy.updateMatrix()
      mesh.current.setMatrixAt(i,dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate=true
  },[])
  const { texture }=useCanvasTexture(2048,828,(ctx)=>{
    const xOf=x=>(x/boardW+.5)*2048
    const yOf=z=>((z-boardZ)/boardD+.5)*828
    ctx.fillStyle='#d8d9da';ctx.textAlign='center';ctx.textBaseline='middle'
    for (const {label,x,z,ri,w,d} of keyPositions) {
      if (!label) continue
      ctx.font=(label.length>2?14:ri===0?18:26)+'px Arial, sans-serif'
      ctx.fillText(label,xOf(x),yOf(z),Math.max(10,w/boardW*2048-10))
      // Secondary number-row symbols, like small real key legends.
      if (ri===1 && /^[0-9]$/.test(label)) {
        ctx.font='14px Arial';ctx.fillText(')!@#$%^&*('[Number(label)],xOf(x),yOf(z)-19)
      }
    }
  },[])
  return <>
    <Slab args={[boardW+.018,.006,boardD+.012]} position={[0,H-.001,boardZ]} radius={.044} bevel={.002} material={{color:'#101113',roughness:.66}} />
    <instancedMesh ref={mesh} args={[geometry,undefined,keyPositions.length]}><meshStandardMaterial {...keyMaterial} /></instancedMesh>
    <mesh position={[0,H+.012,boardZ]} rotation={[-Math.PI/2,0,0]}>
      <planeGeometry args={[boardW,boardD]} />
      <meshBasicMaterial map={texture} alphaTest={.10} toneMapped={false} />
    </mesh>
  </>
}

function SpeakerGrilles() {
  const { texture } = useCanvasTexture(160,760,(ctx)=>{
    ctx.clearRect(0,0,160,760)
    for(let y=9;y<755;y+=13) for(let x=8;x<153;x+=13) {
      ctx.beginPath();ctx.arc(x+(Math.floor(y/13)%2)*5,y,2.5,0,Math.PI*2)
      ctx.fillStyle='rgba(10,11,13,.90)';ctx.fill()
    }
  },[])
  return [-1,1].map(sign=><mesh key={sign} position={[sign*1.40,H+.0009,-.43]} rotation={[-Math.PI/2,0,0]}>
    <planeGeometry args={[.178,.99]} /><meshBasicMaterial map={texture} transparent depthWrite={false}/>
  </mesh>)
}

function Port({side,z,width,height,roundness=.01}) {
  const geo=useMemo(()=>new THREE.ShapeGeometry(roundedRect(width,height,roundness),8),[width,height,roundness])
  useEffect(()=>()=>geo.dispose(),[geo])
  return <group position={[side*(W/2+.0007),H*.46,z]} rotation={[0,side*Math.PI/2,0]}>
    <mesh geometry={geo}><meshBasicMaterial color="#101113"/></mesh>
    <mesh geometry={geo} position={[0,0,.0005]} scale={[.79,.64,1]}><meshBasicMaterial color="#36383b"/></mesh>
  </group>
}

function Ports() {
  return <>
    <Port side={-1} z={-.81} width={.168} height={.028}/>
    <Port side={-1} z={-.56} width={.094} height={.029}/>
    <Port side={-1} z={-.40} width={.094} height={.029}/>
    <Port side={-1} z={-.19} width={.045} height={.045} roundness={.022}/>
    <Port side={1} z={-.80} width={.153} height={.042} roundness={.006}/>
    <Port side={1} z={-.56} width={.094} height={.029}/>
    <Port side={1} z={-.27} width={.25} height={.019} roundness={.004}/>
  </>
}
function Screen({ screen }) {
  // This physical glass plane is also the anchor for the live DOM browser.
  // There is no second canvas-painted gallery to fade or switch to.
  return <mesh ref={screen} position={[0, SCREEN.y, SCREEN.z]} rotation={[Math.PI/2,0,0]}>
    <planeGeometry args={[SCREEN.width,SCREEN.height]}/>
    <meshBasicMaterial color="#111214" toneMapped={false}/>
  </mesh>
}

function Shadow() {
  const { texture }=useCanvasTexture(512,384,(ctx)=>{
    ctx.clearRect(0,0,512,384)
    ctx.filter='blur(37px)'
    round(ctx,68,60,376,264,28);ctx.fillStyle='rgba(33,29,23,.22)';ctx.fill()
    ctx.filter='blur(12px)'
    round(ctx,93,81,326,222,16);ctx.fillStyle='rgba(25,23,20,.27)';ctx.fill()
  },[])
  return <mesh rotation={[-Math.PI/2,0,0]} position={[.025,-DEVICE.footHeight-.001,.035]}>
    <planeGeometry args={[4.75,3.5]} />
    <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false}/>
  </mesh>
}

function Model({ hinge, screen, employers, workCount, onChoose }) {
  return <>
    <Shadow />
    {/* One seamless unibody, subtly machined edge, and thin inset bottom plate. */}
    <Slab args={[W,H,D]} position={[0,H/2,0]} radius={DEVICE.corner} bevel={.012} material={metal}/>
    <Slab args={[W-.055,.008,D-.06]} position={[0,.001,0]} radius={DEVICE.corner-.015} bevel={.002} material={metal}/>
    {/* Feet remain below the enclosure, rather than floating above the studio floor. */}
    {[-1,1].flatMap(x=>[-1,1].map(z=><mesh key={x+','+z} position={[x*(W/2-.235),-.003,z*(D/2-.24)]}>
      <cylinderGeometry args={[.095,.082,.009,32]}/><meshStandardMaterial color="#17181a" roughness={.96}/>
    </mesh>))}
    {/* Recessed deck, proper keyboard layout, speakers, and flush glass trackpad. */}
    <Keyboard />
    <SpeakerGrilles />
    <Slab args={[1.38,.004,.785]} position={[0,H+.001,.56]} radius={.042} bevel={.0015} material={{color:'#1e2023',metalness:.4,roughness:.6}}/>
    <Slab args={[1.363,.004,.767]} position={[0,H+.002,.56]} radius={.039} bevel={.0015} material={{...deckSurface,color:'#bfc2c5',roughness:.45}}/>
    <Ports/>
    <Slab args={[.43,.022,.014]} position={[0,H*.72,D/2-.004]} radius={.006} bevel={.002} material={darkMetal}/>
    {/* Hinge is hidden in the seam when closed and rotates the display alone. */}
    <mesh position={[0,H-.008,HINGE_Z+.045]} rotation={[0,0,Math.PI/2]}>
      <cylinderGeometry args={[.035,.035,2.71,32]}/><meshStandardMaterial {...darkMetal}/>
    </mesh>
    <group ref={hinge} position={[0,LID_Y,HINGE_Z]}>
      <Slab args={[W,LH,D-.012]} position={[0,0,(D-.012)/2]} radius={DEVICE.corner} bevel={.007} />
      <Slab args={[W-.055,.005,D-.065]} position={[0,-LH/2-.0005,(D-.012)/2]} radius={.048} bevel={.001} material={{color:'#08090b',metalness:.18,roughness:.37}}/>
      <Screen screen={screen}/>
      {/* Display notch and camera, on the inside of the lid only. */}
      <Slab args={[.209,.002,.065]} position={[0,-LH/2-.005,D-.087]} radius={.012} bevel={.0005} material={{color:'#08090b',roughness:.54}}/>
      <mesh position={[0,-LH/2-.0067,D-.084]} rotation={[Math.PI/2,0,0]}><circleGeometry args={[.010,24]}/><meshBasicMaterial color="#232936"/></mesh>
      <LidMark/>
      {lidStickers(employers).map(({name, placement, workIndex})=><Sticker key={name} name={name} placement={placement} index={workIndex} chosen={workIndex !== null && workIndex<workCount} onChoose={onChoose}/>)}
    </group>
  </>
}

function StudioLights({dark}) {
  return <>
    {/* A small locally generated HDR-like studio environment. Softboxes produce
        satin aluminium reflections, without any asset/network dependencies. */}
    <Environment resolution={128} frames={1}>
      <Lightformer form="rect" color="#fffbf4" intensity={dark?2:3.2} position={[-3,5,3]} scale={[5,5,1]} target={[0,0,0]}/>
      <Lightformer form="rect" color="#e8efff" intensity={1.75} position={[5,2,-2]} scale={[2.5,5,1]} target={[0,0,0]}/>
      <Lightformer form="rect" color="#ffffff" intensity={1.35} position={[0,4,-5]} scale={[6,1.5,1]} target={[0,0,0]}/>
      <Lightformer form="rect" color="#36383a" intensity={.5} position={[0,-3,1]} scale={[7,7,1]} target={[0,0,0]}/>
    </Environment>
    <ambientLight intensity={dark ? .45 : .65}/>
    <hemisphereLight args={['#fff9ef','#8a8c90',dark ? .7 : 1.15]}/>
    <directionalLight position={[-3,6,4]} intensity={dark?1.1:1.65} color="#fff8ef"/>
    <directionalLight position={[4,3,-3]} intensity={.65} color="#e9efff"/>
  </>
}

function Scene({ beats, scrollRef, invalidateRef, employers, workCount, onChoose, screenRef, dark }) {
  const hinge=useRef(null)
  const screen=useRef(null)
  const initialized=useRef(false)
  const {camera,size,invalidate}=useThree()
  const direction=useMemo(()=>new THREE.Vector3(),[])
  const right=useMemo(()=>new THREE.Vector3(),[])
  const up=useMemo(()=>new THREE.Vector3(),[])
  const target=useMemo(()=>new THREE.Vector3(),[])
  const desiredEye=useMemo(()=>new THREE.Vector3(),[])
  const actualTarget=useMemo(()=>new THREE.Vector3(),[])
  const worldUp=useMemo(()=>new THREE.Vector3(0,1,0),[])
  const screenCorners=useMemo(()=>[
    [-SCREEN.width/2,SCREEN.height/2],[SCREEN.width/2,SCREEN.height/2],
    [SCREEN.width/2,-SCREEN.height/2],[-SCREEN.width/2,-SCREEN.height/2],
  ].map(([x,y])=>new THREE.Vector3(x,y,0)),[])
  const projected=useMemo(()=>new THREE.Vector3(),[])
  const normal=useMemo(()=>new THREE.Vector3(),[])
  const center=useMemo(()=>new THREE.Vector3(),[])
  useEffect(()=>{
    invalidateRef.current=invalidate;invalidate()
    return()=>{invalidateRef.current=null}
  },[invalidate,invalidateRef])
  useFrame((_,dt)=>{
    const {from,to,t}=scrollRef.current
    const aspect=size.width/Math.max(1,size.height),mobile=size.width<760
    const pose=interpolatePose(poseFor(beats[from]||beats[0],aspect,mobile),poseFor(beats[to]||beats[0],aspect,mobile),t)
    direction.fromArray(pose.direction).normalize()
    right.crossVectors(worldUp,direction).normalize()
    up.crossVectors(direction,right).normalize()
    const halfHeight=pose.distance*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))
    target.fromArray(pose.target)
      .addScaledVector(right,-pose.position[0]*halfHeight*aspect)
      .addScaledVector(up,-pose.position[1]*halfHeight)
    desiredEye.copy(target).addScaledVector(direction,pose.distance)
    // Time-based damping absorbs noisy wheel/touch deltas without rounding
    // away the camera track. Keep rendering only while the rig is in motion.
    const alpha=initialized.current?1-Math.exp(-20*Math.min(dt,.048)):1
    initialized.current=true
    camera.position.lerp(desiredEye,alpha)
    actualTarget.lerp(target,alpha)
    camera.up.copy(worldUp);camera.lookAt(actualTarget)
    if(hinge.current) hinge.current.rotation.x=THREE.MathUtils.lerp(hinge.current.rotation.x,pose.lid,alpha)
    const surface=screenRef.current
    if(surface && screen.current) {
      camera.updateMatrixWorld()
      screen.current.updateWorldMatrix(true,false)
      const matrix=screen.current.matrixWorld
      normal.set(0,0,1).transformDirection(matrix)
      center.setFromMatrixPosition(matrix)
      const facing=normal.dot(projected.copy(camera.position).sub(center)) > .025
      let corners=null
      if(facing) {
        corners=screenCorners.map(point=>{
          projected.copy(point).applyMatrix4(matrix).project(camera)
          return [(projected.x+1)*size.width/2,(1-projected.y)*size.height/2,projected.z]
        })
      }
      const transform=corners && corners.every(p=>p[2]>-1 && p[2]<1)
        ? quadMatrix(corners.map(p=>p.slice(0,2)),Number(surface.dataset.width),Number(surface.dataset.height)) : null
      surface.style.visibility=transform?'visible':'hidden'
      if(transform) surface.style.transform='matrix3d('+transform.join(',')+')'
    }
    const error=camera.position.distanceTo(desiredEye)+actualTarget.distanceTo(target)+Math.abs((hinge.current?.rotation.x||0)-pose.lid)
    if(error>.0008) invalidate()
  })
  return <>
    <StudioLights dark={dark}/>
    <Model hinge={hinge} screen={screen} employers={employers} workCount={workCount} onChoose={onChoose}/>
  </>
}

export default function LaptopModel(props) {
  return <Canvas frameloop="demand" dpr={[1,1.5]} camera={{fov:38,near:.04,far:100,position:[0,5,5]}} gl={{alpha:true,antialias:true,powerPreference:'low-power'}}>
    <Scene {...props}/>
  </Canvas>
}
