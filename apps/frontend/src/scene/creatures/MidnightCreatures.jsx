import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CREATURES } from '../../data/oceanData'

function setCursor(active) {
  document.body.style.cursor = active ? 'pointer' : 'auto'
}

// 1. Abyssal Anglerfish with glowing esca lure & real dynamic pointLight
function Anglerfish({ onSelect, selected }) {
  const groupRef = useRef()
  const lureRef = useRef()
  const lightRef = useRef()
  const tailRef = useRef()

  const teeth = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        x: (i - 3) * 0.16,
        y: -0.26 + Math.abs(i - 3) * 0.04,
        z: 1.05 - Math.abs(i - 3) * 0.06,
      })),
    []
  )

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (groupRef.current) {
      groupRef.current.position.x = -2.8 + Math.sin(t * 0.35) * 2.1
      groupRef.current.position.y = -82 + Math.cos(t * 0.55) * 1.15
      groupRef.current.position.z = -2.5 + Math.sin(t * 0.25) * 1.1
      groupRef.current.rotation.y = 0.65 + Math.cos(t * 0.35) * 0.3
      groupRef.current.rotation.z = Math.sin(t * 0.55) * 0.06
    }
    if (lureRef.current) {
      lureRef.current.rotation.z = Math.sin(t * 2.4) * 0.22
      lureRef.current.rotation.x = Math.cos(t * 1.8) * 0.14
    }
    if (lightRef.current) {
      lightRef.current.intensity = 10 + Math.sin(t * 3.8) * 3.2
    }
    if (tailRef.current) {
      tailRef.current.rotation.y = Math.sin(t * 3.6) * 0.32
    }
  })

  return (
    <group
      ref={groupRef}
      scale={1.45}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(CREATURES.anglerfish)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setCursor(true)
      }}
      onPointerOut={() => setCursor(false)}
    >
      {/* Bulbous dark body */}
      <mesh scale={[0.92, 0.96, 1.18]}>
        <sphereGeometry args={[1.0, 20, 16]} />
        <meshStandardMaterial
          color="#131926"
          emissive={selected ? '#22d3ee' : '#020617'}
          emissiveIntensity={selected ? 0.5 : 0.15}
          roughness={0.55}
          metalness={0.3}
        />
      </mesh>
      {/* Lower protruding jaw */}
      <mesh position={[0, -0.36, 0.72]} rotation={[0.45, 0, 0]} scale={[0.68, 0.28, 0.55]}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial color="#0e131e" roughness={0.6} />
      </mesh>
      {/* Translucent jagged teeth */}
      {teeth.map((th, i) => (
        <mesh key={i} position={[th.x, th.y, th.z]} rotation={[-0.25, 0, 0]}>
          <coneGeometry args={[0.045, 0.34, 5]} />
          <meshStandardMaterial
            color="#d1f7ff"
            emissive="#38bdf8"
            emissiveIntensity={0.28}
            transparent
            opacity={0.85}
          />
        </mesh>
      ))}
      {/* Glowing milky eyes */}
      <mesh position={[0.58, 0.32, 0.65]}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshBasicMaterial color="#a5f3fc" />
      </mesh>
      <mesh position={[-0.58, 0.32, 0.65]}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshBasicMaterial color="#a5f3fc" />
      </mesh>
      {/* Swaying glowing esca fishing lure */}
      <group ref={lureRef} position={[0, 0.85, 0.25]}>
        {/* Stalk */}
        <mesh position={[0, 0.38, 0.55]} rotation={[0.92, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.05, 1.55, 6]} />
          <meshStandardMaterial color="#1f2d42" roughness={0.4} />
        </mesh>
        {/* Glowing bulb */}
        <mesh position={[0, 0.62, 1.25]}>
          <sphereGeometry args={[0.18, 16, 16]} />
          <meshStandardMaterial
            color="#e0ffff"
            emissive="#22d3ee"
            emissiveIntensity={3.5}
            toneMapped={false}
          />
        </mesh>
        <pointLight
          ref={lightRef}
          position={[0, 0.62, 1.4]}
          color="#22d3ee"
          intensity={11}
          distance={12}
          decay={2}
        />
      </group>
      {/* Tail fin */}
      <group ref={tailRef} position={[0, 0, -1.1]}>
        <mesh position={[0, 0, -0.55]} rotation={[0, Math.PI / 2, 0]} scale={[0.9, 0.85, 0.14]}>
          <coneGeometry args={[0.7, 1.1, 6]} />
          <meshStandardMaterial color="#1b2638" transparent opacity={0.85} roughness={0.5} />
        </mesh>
      </group>
    </group>
  )
}

// 2. Bioluminescent Deep-Sea Squid with sinuous sweeping tentacles
function DeepSquid({ onSelect, selected }) {
  const groupRef = useRef()
  const tentaclesRef = useRef([])
  const finLRef = useRef()
  const finRRef = useRef()

  const tentacleAngles = useMemo(
    () => Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2),
    []
  )

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (groupRef.current) {
      groupRef.current.position.x = 3.8 + Math.cos(t * 0.28) * 1.9
      groupRef.current.position.y = -93 + Math.sin(t * 0.5) * 1.45
      groupRef.current.position.z = -3.8 + Math.sin(t * 0.22) * 1.2
      groupRef.current.rotation.z = Math.sin(t * 0.4) * 0.16 + 0.35
      groupRef.current.rotation.y = -0.5 + Math.sin(t * 0.28) * 0.25
    }
    const flap = Math.sin(t * 2.5) * 0.38
    if (finLRef.current) finLRef.current.rotation.y = flap
    if (finRRef.current) finRRef.current.rotation.y = -flap

    tentaclesRef.current.forEach((ten, idx) => {
      if (!ten) return
      ten.rotation.x = Math.sin(t * 2.0 + idx * 0.7) * 0.28
      ten.rotation.z = Math.cos(t * 1.7 + idx * 0.5) * 0.22
    })
  })

  return (
    <group
      ref={groupRef}
      scale={1.3}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(CREATURES.giantSquid)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setCursor(true)
      }}
      onPointerOut={() => setCursor(false)}
    >
      {/* Sleek torpedo mantle */}
      <mesh position={[0, 1.2, 0]} scale={[0.72, 1.8, 0.72]}>
        <coneGeometry args={[0.9, 1.8, 16]} />
        <meshPhysicalMaterial
          color="#1e3a8a"
          emissive={selected ? '#60a5fa' : '#1d4ed8'}
          emissiveIntensity={selected ? 1.1 : 0.45}
          transparent
          opacity={0.86}
          roughness={0.22}
        />
      </mesh>
      {/* Glowing side fins */}
      <mesh ref={finLRef} position={[0.45, 2.0, 0]} scale={[0.95, 0.55, 0.08]}>
        <sphereGeometry args={[0.8, 10, 8]} />
        <meshBasicMaterial color="#60a5fa" transparent opacity={0.55} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh ref={finRRef} position={[-0.45, 2.0, 0]} scale={[0.95, 0.55, 0.08]}>
        <sphereGeometry args={[0.8, 10, 8]} />
        <meshBasicMaterial color="#60a5fa" transparent opacity={0.55} blending={THREE.AdditiveBlending} />
      </mesh>
      {/* Head + glowing huge eyes */}
      <mesh position={[0, -0.35, 0]} scale={[0.62, 0.5, 0.62]}>
        <sphereGeometry args={[0.85, 14, 12]} />
        <meshStandardMaterial color="#172554" emissive="#1e40af" emissiveIntensity={0.35} roughness={0.3} />
      </mesh>
      <mesh position={[0.44, -0.32, 0.34]}>
        <sphereGeometry args={[0.16, 10, 10]} />
        <meshBasicMaterial color="#93c5fd" />
      </mesh>
      <mesh position={[-0.44, -0.32, 0.34]}>
        <sphereGeometry args={[0.16, 10, 10]} />
        <meshBasicMaterial color="#93c5fd" />
      </mesh>
      {/* Sweeping tentacles */}
      {tentacleAngles.map((a, i) => (
        <group
          key={i}
          position={[Math.cos(a) * 0.38, -0.65, Math.sin(a) * 0.38]}
          ref={(el) => (tentaclesRef.current[i] = el)}
        >
          <mesh position={[0, -1.7, 0]}>
            <cylinderGeometry args={[0.075, 0.012, i % 3 === 0 ? 4.2 : 3.0, 6]} />
            <meshStandardMaterial
              color="#3b82f6"
              emissive="#60a5fa"
              emissiveIntensity={0.55}
              transparent
              opacity={0.78}
            />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, 0.6, 0.8]} color="#3b82f6" intensity={8} distance={14} decay={2} />
    </group>
  )
}

export default function MidnightCreatures({ onSelectCreature, selectedId }) {
  return (
    <group>
      <Anglerfish onSelect={onSelectCreature} selected={selectedId === 'anglerfish'} />
      <DeepSquid onSelect={onSelectCreature} selected={selectedId === 'giantSquid'} />
    </group>
  )
}
