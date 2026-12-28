import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CREATURES } from '../../data/oceanData'

function setCursor(active) {
  document.body.style.cursor = active ? 'pointer' : 'auto'
}

// 1. Shimmering School of Reef Fish (InstancedMesh)
function FishSchool({ onSelect, selected }) {
  const count = 130
  const meshRef = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const fishData = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        radiusX: 4.5 + Math.random() * 8.5,
        radiusZ: 3.5 + Math.random() * 5.5,
        yOffset: (Math.random() - 0.5) * 8.5,
        speed: 0.28 + Math.random() * 0.22,
        phase: (i / count) * Math.PI * 2 + Math.random() * 0.6,
        scale: 0.16 + Math.random() * 0.13,
        wobbleFreq: 7 + Math.random() * 4,
      })),
    []
  )

  useFrame((state) => {
    if (!meshRef.current) return
    const t = state.clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const f = fishData[i]
      const angle = t * f.speed + f.phase
      const x = Math.cos(angle) * f.radiusX
      const z = Math.sin(angle) * f.radiusZ - 5
      const y = -20 + f.yOffset + Math.sin(t * 1.4 + f.phase) * 0.65

      // Tangent direction for smooth forward orientation
      const dx = -Math.sin(angle) * f.radiusX
      const dz = Math.cos(angle) * f.radiusZ
      const yaw = Math.atan2(dx, dz)

      dummy.position.set(x, y, z)
      dummy.rotation.set(0, yaw + Math.sin(t * f.wobbleFreq + f.phase) * 0.12, 0)
      dummy.scale.set(f.scale * 0.55, f.scale * 0.72, f.scale * 1.75)
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh
      ref={meshRef}
      args={[null, null, count]}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(CREATURES.fishSchool)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setCursor(true)
      }}
      onPointerOut={() => setCursor(false)}
    >
      <coneGeometry args={[0.6, 2.2, 6]} />
      <meshStandardMaterial
        color={selected ? '#ffffff' : '#9eefff'}
        emissive={selected ? '#38bdf8' : '#0e7490'}
        emissiveIntensity={selected ? 0.9 : 0.35}
        metalness={0.78}
        roughness={0.22}
      />
    </instancedMesh>
  )
}

// 2. Articulated Procedural Sea Turtle
function SeaTurtle({ onSelect, selected }) {
  const groupRef = useRef()
  const frontLeftRef = useRef()
  const frontRightRef = useRef()
  const backLeftRef = useRef()
  const backRightRef = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (groupRef.current) {
      // Slow sweeping figure-8 glide across Sunlight Zone
      groupRef.current.position.x = Math.sin(t * 0.22) * 5.8 - 1.2
      groupRef.current.position.y = -21.5 + Math.cos(t * 0.44) * 1.4
      groupRef.current.position.z = Math.cos(t * 0.22) * 2.4 - 2.6
      groupRef.current.rotation.y = Math.cos(t * 0.22) * 0.55 + Math.PI * 0.48
      groupRef.current.rotation.z = Math.sin(t * 0.44) * 0.08
      groupRef.current.rotation.x = Math.cos(t * 0.44) * 0.06
    }
    const flap = Math.sin(t * 1.9) * 0.48
    if (frontLeftRef.current) {
      frontLeftRef.current.rotation.z = flap + 0.1
      frontLeftRef.current.rotation.y = Math.cos(t * 1.9) * 0.15
    }
    if (frontRightRef.current) {
      frontRightRef.current.rotation.z = -flap - 0.1
      frontRightRef.current.rotation.y = -Math.cos(t * 1.9) * 0.15
    }
    const kick = Math.sin(t * 1.9 - 1.2) * 0.22
    if (backLeftRef.current) backLeftRef.current.rotation.z = kick
    if (backRightRef.current) backRightRef.current.rotation.z = -kick
  })

  return (
    <group
      ref={groupRef}
      scale={1.35}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(CREATURES.turtle)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setCursor(true)
      }}
      onPointerOut={() => setCursor(false)}
    >
      {/* Domed Carapace Shell */}
      <mesh scale={[1.0, 0.44, 1.35]} position={[0, 0.12, 0]}>
        <sphereGeometry args={[1.0, 18, 14]} />
        <meshStandardMaterial
          color="#1e6b5e"
          emissive={selected ? '#4de1ff' : '#083344'}
          emissiveIntensity={selected ? 0.55 : 0.18}
          roughness={0.45}
          metalness={0.1}
        />
      </mesh>
      {/* Shell ridge scutes */}
      <mesh scale={[0.78, 0.3, 1.05]} position={[0, 0.34, 0]}>
        <dodecahedronGeometry args={[1.0, 0]} />
        <meshStandardMaterial color="#2f8f79" roughness={0.5} flatShading />
      </mesh>
      {/* Pale Plastron belly */}
      <mesh scale={[0.88, 0.18, 1.18]} position={[0, -0.06, 0]}>
        <sphereGeometry args={[1.0, 14, 10]} />
        <meshStandardMaterial color="#b9d6c2" roughness={0.7} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 0.08, 1.48]} scale={[0.36, 0.28, 0.48]}>
        <sphereGeometry args={[1.0, 14, 12]} />
        <meshStandardMaterial color="#3c9480" roughness={0.55} />
      </mesh>
      {/* Eyes */}
      <mesh position={[0.24, 0.18, 1.66]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color="#05131c" roughness={0.1} />
      </mesh>
      <mesh position={[-0.24, 0.18, 1.66]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color="#05131c" roughness={0.1} />
      </mesh>

      {/* Front Flippers */}
      <group ref={frontLeftRef} position={[0.72, 0.02, 0.58]}>
        <mesh position={[0.75, 0, -0.2]} rotation={[0.1, -0.45, 0]} scale={[1.05, 0.09, 0.38]}>
          <sphereGeometry args={[1.0, 12, 10]} />
          <meshStandardMaterial color="#2d8370" roughness={0.55} />
        </mesh>
      </group>
      <group ref={frontRightRef} position={[-0.72, 0.02, 0.58]}>
        <mesh position={[-0.75, 0, -0.2]} rotation={[0.1, 0.45, 0]} scale={[1.05, 0.09, 0.38]}>
          <sphereGeometry args={[1.0, 12, 10]} />
          <meshStandardMaterial color="#2d8370" roughness={0.55} />
        </mesh>
      </group>

      {/* Rear Flippers */}
      <group ref={backLeftRef} position={[0.55, -0.02, -1.05]}>
        <mesh position={[0.28, 0, -0.35]} rotation={[0, 0.55, 0]} scale={[0.35, 0.07, 0.5]}>
          <sphereGeometry args={[1.0, 10, 8]} />
          <meshStandardMaterial color="#256d5d" roughness={0.6} />
        </mesh>
      </group>
      <group ref={backRightRef} position={[-0.55, -0.02, -1.05]}>
        <mesh position={[-0.28, 0, -0.35]} rotation={[0, -0.55, 0]} scale={[0.35, 0.07, 0.5]}>
          <sphereGeometry args={[1.0, 10, 8]} />
          <meshStandardMaterial color="#256d5d" roughness={0.6} />
        </mesh>
      </group>
    </group>
  )
}

// 3. Undulating Oceanic Manta Ray (Real-time traveling sine wave wings!)
function MantaRay({ onSelect, selected }) {
  const groupRef = useRef()

  const { geometry, basePositions } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(7.2, 3.6, 30, 14)
    geo.rotateX(-Math.PI / 2)
    const pos = geo.attributes.position
    // Sculpt diamond manta silhouette
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      const ax = Math.abs(x) / 3.6
      const zTaper = Math.max(0.08, 1.0 - Math.pow(ax, 1.15) * 0.88)
      const sweep = Math.pow(ax, 1.6) * 0.9
      const newZ = z * zTaper + sweep
      // Subtle body dome along center spine
      const dome = Math.exp(-(x * x) * 0.55) * 0.28
      pos.setZ(i, newZ)
      pos.setY(i, dome)
    }
    geo.computeVertexNormals()
    return {
      geometry: geo,
      basePositions: Float32Array.from(pos.array),
    }
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (geometry) {
      const pos = geometry.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const bx = basePositions[i * 3]
        const by = basePositions[i * 3 + 1]
        const bz = basePositions[i * 3 + 2]
        const wingFactor = Math.pow(Math.abs(bx) / 3.6, 1.3)
        const wave = Math.sin(t * 2.1 - Math.abs(bx) * 1.15 + bz * 0.35) * wingFactor * 0.95
        pos.setY(i, by + wave)
      }
      pos.needsUpdate = true
      geometry.computeVertexNormals()
    }
    if (groupRef.current) {
      groupRef.current.position.x = Math.cos(t * 0.16) * 6.5 + 1.5
      groupRef.current.position.y = -31.5 + Math.sin(t * 0.32) * 1.8
      groupRef.current.position.z = Math.sin(t * 0.16) * 2.8 - 5.2
      groupRef.current.rotation.y = -Math.sin(t * 0.16) * 0.5 - Math.PI * 0.5
      groupRef.current.rotation.z = Math.cos(t * 0.32) * 0.12
    }
  })

  return (
    <group
      ref={groupRef}
      scale={1.08}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(CREATURES.manta)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setCursor(true)
      }}
      onPointerOut={() => setCursor(false)}
    >
      <mesh geometry={geometry}>
        <meshStandardMaterial
          color="#173352"
          emissive={selected ? '#4de1ff' : '#0b2545'}
          emissiveIntensity={selected ? 0.65 : 0.25}
          roughness={0.35}
          metalness={0.28}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Cephalic horns */}
      <mesh position={[0.45, -0.04, -1.9]} rotation={[Math.PI / 2, 0, -0.15]}>
        <coneGeometry args={[0.14, 0.78, 8]} />
        <meshStandardMaterial color="#1b3f66" roughness={0.4} />
      </mesh>
      <mesh position={[-0.45, -0.04, -1.9]} rotation={[Math.PI / 2, 0, 0.15]}>
        <coneGeometry args={[0.14, 0.78, 8]} />
        <meshStandardMaterial color="#1b3f66" roughness={0.4} />
      </mesh>
      {/* Long whip tail */}
      <mesh position={[0, 0.0, 2.85]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.09, 3.2, 8]} />
        <meshStandardMaterial color="#132c47" roughness={0.45} />
      </mesh>
    </group>
  )
}

export default function SunlightCreatures({ onSelectCreature, selectedId }) {
  return (
    <group>
      <FishSchool onSelect={onSelectCreature} selected={selectedId === 'fishSchool'} />
      <SeaTurtle onSelect={onSelectCreature} selected={selectedId === 'turtle'} />
      <MantaRay onSelect={onSelectCreature} selected={selectedId === 'manta'} />
    </group>
  )
}
