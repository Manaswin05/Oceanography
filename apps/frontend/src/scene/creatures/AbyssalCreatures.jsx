import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CREATURES } from '../../data/oceanData'

function setCursor(active) {
  document.body.style.cursor = active ? 'pointer' : 'auto'
}

// 1. Dumbo Octopus (Abyssal Zone)
function DumboOctopus({ onSelect, selected }) {
  const groupRef = useRef()
  const earLRef = useRef()
  const earRRef = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (groupRef.current) {
      groupRef.current.position.x = -3.4 + Math.sin(t * 0.3) * 1.4
      groupRef.current.position.y = -114 + Math.sin(t * 0.85) * 0.9
      groupRef.current.position.z = -3.2
      groupRef.current.rotation.y = Math.sin(t * 0.3) * 0.4 + 0.3
      groupRef.current.rotation.z = Math.cos(t * 0.6) * 0.08
    }
    const flap = Math.sin(t * 3.1) * 0.48
    if (earLRef.current) earLRef.current.rotation.z = flap + 0.25
    if (earRRef.current) earRRef.current.rotation.z = -flap - 0.25
  })

  return (
    <group
      ref={groupRef}
      scale={1.35}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(CREATURES.dumboOctopus)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setCursor(true)
      }}
      onPointerOut={() => setCursor(false)}
    >
      {/* Pearlescent soft bell head */}
      <mesh position={[0, 0.35, 0]} scale={[0.92, 1.0, 0.92]}>
        <sphereGeometry args={[0.9, 20, 16]} />
        <meshPhysicalMaterial
          color="#f9d8e6"
          emissive={selected ? '#f472b6' : '#831843'}
          emissiveIntensity={selected ? 0.8 : 0.25}
          transparent
          opacity={0.86}
          roughness={0.28}
        />
      </mesh>
      {/* Skirt webbing */}
      <mesh position={[0, -0.35, 0]} scale={[1.18, 0.55, 1.18]}>
        <coneGeometry args={[1.0, 1.1, 16, 1, true]} />
        <meshPhysicalMaterial
          color="#fbcfe8"
          emissive="#be185d"
          emissiveIntensity={0.22}
          transparent
          opacity={0.68}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Cute flapping ear fins */}
      <group ref={earLRef} position={[0.76, 0.55, 0]}>
        <mesh position={[0.42, 0, 0]} scale={[0.58, 0.28, 0.14]}>
          <sphereGeometry args={[0.9, 12, 10]} />
          <meshStandardMaterial color="#f9a8d4" emissive="#ec4899" emissiveIntensity={0.35} />
        </mesh>
      </group>
      <group ref={earRRef} position={[-0.76, 0.55, 0]}>
        <mesh position={[-0.42, 0, 0]} scale={[0.58, 0.28, 0.14]}>
          <sphereGeometry args={[0.9, 12, 10]} />
          <meshStandardMaterial color="#f9a8d4" emissive="#ec4899" emissiveIntensity={0.35} />
        </mesh>
      </group>
      {/* Eyes */}
      <mesh position={[0.38, 0.08, 0.72]}>
        <sphereGeometry args={[0.11, 10, 10]} />
        <meshStandardMaterial color="#1f1024" roughness={0.1} />
      </mesh>
      <mesh position={[-0.38, 0.08, 0.72]}>
        <sphereGeometry args={[0.11, 10, 10]} />
        <meshStandardMaterial color="#1f1024" roughness={0.1} />
      </mesh>
      <pointLight position={[0, 0.4, 1.2]} color="#f472b6" intensity={6} distance={10} decay={2} />
    </group>
  )
}

// 2. Iridescent Comb Jelly (Ctenophore) with 8 pulsing rainbow comb rows
function CombJelly({ onSelect, selected }) {
  const groupRef = useRef()
  const rowRefs = useRef([])
  const colors = useMemo(
    () => ['#38bdf8', '#22d3ee', '#34d399', '#a3e635', '#facc15', '#fb923c', '#f472b6', '#a78bfa'],
    []
  )

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (groupRef.current) {
      groupRef.current.position.x = 3.2 + Math.cos(t * 0.35) * 1.1
      groupRef.current.position.y = -119 + Math.sin(t * 0.7) * 0.9
      groupRef.current.position.z = -3.0
      groupRef.current.rotation.y = t * 0.28
      groupRef.current.rotation.x = Math.sin(t * 0.5) * 0.25
    }
    rowRefs.current.forEach((mat, i) => {
      if (!mat) return
      const hue = (t * 0.35 + i / 8) % 1
      mat.color.setHSL(hue, 0.95, 0.65)
    })
  })

  return (
    <group
      ref={groupRef}
      scale={1.3}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(CREATURES.combJelly)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setCursor(true)
      }}
      onPointerOut={() => setCursor(false)}
    >
      {/* Translucent glass orb body */}
      <mesh scale={[0.92, 1.32, 0.92]}>
        <sphereGeometry args={[1.0, 24, 20]} />
        <meshPhysicalMaterial
          color="#a5f3fc"
          transparent
          opacity={selected ? 0.38 : 0.2}
          roughness={0.08}
          metalness={0.1}
          depthWrite={false}
        />
      </mesh>
      {/* 8 rainbow meridian comb rows */}
      {colors.map((c, i) => (
        <mesh key={i} rotation={[0, (i / 8) * Math.PI * 2, 0]} scale={[0.94, 1.33, 0.94]}>
          <torusGeometry args={[1.0, 0.032, 8, 28, Math.PI]} />
          <meshBasicMaterial
            ref={(el) => (rowRefs.current[i] = el)}
            color={c}
            transparent
            opacity={0.95}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
      <pointLight position={[0, 0, 0.5]} color="#34d399" intensity={7} distance={10} decay={2} />
    </group>
  )
}

// 3. Mariana Hadal Snailfish (Challenger Deep — 8,000m+)
function HadalSnailfish({ onSelect, selected }) {
  const groupRef = useRef()
  const tailRef = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (groupRef.current) {
      groupRef.current.position.x = Math.sin(t * 0.26) * 3.8
      groupRef.current.position.y = -146 + Math.cos(t * 0.55) * 0.9
      groupRef.current.position.z = -3.4 + Math.cos(t * 0.26) * 1.1
      groupRef.current.rotation.y = Math.cos(t * 0.26) * 0.55 + Math.PI * 0.5
    }
    if (tailRef.current) {
      tailRef.current.rotation.y = Math.sin(t * 4.2) * 0.35
    }
  })

  return (
    <group
      ref={groupRef}
      scale={1.4}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(CREATURES.snailfish)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setCursor(true)
      }}
      onPointerOut={() => setCursor(false)}
    >
      {/* Translucent pearlescent tadpole body */}
      <mesh scale={[0.55, 0.58, 1.05]}>
        <sphereGeometry args={[0.9, 18, 14]} />
        <meshPhysicalMaterial
          color="#ffe4e6"
          emissive={selected ? '#f472b6' : '#fb7185'}
          emissiveIntensity={selected ? 0.85 : 0.32}
          transparent
          opacity={0.68}
          roughness={0.22}
        />
      </mesh>
      {/* Delicate dark dot eyes */}
      <mesh position={[0.28, 0.16, 0.72]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color="#18181b" />
      </mesh>
      <mesh position={[-0.28, 0.16, 0.72]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color="#18181b" />
      </mesh>
      {/* Flowing translucent ribbon tail */}
      <group ref={tailRef} position={[0, 0, -0.78]}>
        <mesh position={[0, 0, -1.1]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.28, 1.0, 0.55]}>
          <coneGeometry args={[0.62, 2.2, 8]} />
          <meshPhysicalMaterial
            color="#fecdd3"
            emissive="#f472b6"
            emissiveIntensity={0.25}
            transparent
            opacity={0.5}
          />
        </mesh>
      </group>
      <pointLight position={[0, 0.2, 0.8]} color="#fda4af" intensity={6} distance={11} decay={2} />
    </group>
  )
}

export default function AbyssalCreatures({ onSelectCreature, selectedId }) {
  return (
    <group>
      <DumboOctopus onSelect={onSelectCreature} selected={selectedId === 'dumboOctopus'} />
      <CombJelly onSelect={onSelectCreature} selected={selectedId === 'combJelly'} />
      <HadalSnailfish onSelect={onSelectCreature} selected={selectedId === 'snailfish'} />
    </group>
  )
}
