import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CREATURES } from '../../data/oceanData'

function setCursor(active) {
  document.body.style.cursor = active ? 'pointer' : 'auto'
}

// Single pulsing bioluminescent Moon Jellyfish
function Jellyfish({ position, scale = 1, color = '#c084fc', emissive = '#a855f7', speed = 1, phase = 0, onSelect, selected }) {
  const groupRef = useRef()
  const bellRef = useRef()
  const tentaclesRef = useRef([])

  const tentacleOffsets = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2
        return [Math.cos(a) * 0.48, -0.35, Math.sin(a) * 0.48]
      }),
    []
  )

  useFrame((state) => {
    const t = state.clock.elapsedTime * speed + phase
    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.sin(t * 0.9) * 0.95
      groupRef.current.position.x = position[0] + Math.cos(t * 0.45) * 0.55
      groupRef.current.rotation.z = Math.sin(t * 0.6) * 0.14
    }
    if (bellRef.current) {
      const pulse = Math.sin(t * 2.2)
      bellRef.current.scale.set(1 + pulse * 0.12, 1 - pulse * 0.14, 1 + pulse * 0.12)
    }
    tentaclesRef.current.forEach((ten, idx) => {
      if (!ten) return
      ten.rotation.x = Math.sin(t * 2.2 - 0.6 + idx * 0.4) * 0.24
      ten.rotation.z = Math.cos(t * 1.9 + idx * 0.5) * 0.18
    })
  })

  return (
    <group
      ref={groupRef}
      position={position}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(CREATURES.moonJelly)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setCursor(true)
      }}
      onPointerOut={() => setCursor(false)}
    >
      {/* Glowing translucent bell dome */}
      <group ref={bellRef}>
        <mesh>
          <sphereGeometry args={[1.0, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshPhysicalMaterial
            color={color}
            emissive={emissive}
            emissiveIntensity={selected ? 1.4 : 0.72}
            transparent
            opacity={0.58}
            roughness={0.12}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        {/* Inner glowing gonads core */}
        <mesh position={[0, 0.22, 0]} scale={[0.45, 0.26, 0.45]}>
          <torusGeometry args={[0.7, 0.24, 10, 20]} />
          <meshBasicMaterial color={color} transparent opacity={0.85} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>

      {/* Undulating trailing tentacles */}
      {tentacleOffsets.map((off, i) => (
        <group
          key={i}
          position={off}
          ref={(el) => (tentaclesRef.current[i] = el)}
        >
          <mesh position={[0, -1.25, 0]}>
            <cylinderGeometry args={[0.045, 0.008, 2.6, 5]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.52}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// Bioluminescent Lanternfish school flickering in Twilight Zone
function LanternfishSchool({ onSelect, selected }) {
  const count = 48
  const bodyRef = useRef()
  const glowRef = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const fish = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: (Math.random() - 0.5) * 18,
        y: -52 - Math.random() * 14,
        z: (Math.random() - 0.5) * 10 - 4,
        speed: 0.45 + Math.random() * 0.4,
        dir: i % 2 === 0 ? 1 : -1,
        phase: Math.random() * Math.PI * 2,
      })),
    []
  )

  useFrame((state) => {
    const t = state.clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const f = fish[i]
      const x = ((f.x + t * f.speed * f.dir + 14) % 28) - 14
      const y = f.y + Math.sin(t * 1.4 + f.phase) * 0.45
      dummy.position.set(x, y, f.z)
      dummy.rotation.set(0, f.dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0)
      dummy.scale.set(0.14, 0.16, 0.48)
      dummy.updateMatrix()
      if (bodyRef.current) bodyRef.current.setMatrixAt(i, dummy.matrix)

      // Glowing ventral photophore bead
      dummy.position.set(x, y - 0.08, f.z + 0.08)
      const pulse = 0.06 + Math.max(0, Math.sin(t * 4.5 + f.phase)) * 0.055
      dummy.scale.setScalar(selected ? pulse * 1.8 : pulse)
      dummy.updateMatrix()
      if (glowRef.current) glowRef.current.setMatrixAt(i, dummy.matrix)
    }
    if (bodyRef.current) bodyRef.current.instanceMatrix.needsUpdate = true
    if (glowRef.current) glowRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <group
      onClick={(e) => {
        e.stopPropagation()
        onSelect(CREATURES.lanternfish)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setCursor(true)
      }}
      onPointerOut={() => setCursor(false)}
    >
      <instancedMesh ref={bodyRef} args={[null, null, count]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color="#0f2547" roughness={0.4} metalness={0.6} />
      </instancedMesh>
      <instancedMesh ref={glowRef} args={[null, null, count]}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshBasicMaterial color="#38bdf8" blending={THREE.AdditiveBlending} transparent opacity={0.95} />
      </instancedMesh>
    </group>
  )
}

export default function TwilightCreatures({ onSelectCreature, selectedId }) {
  const jellies = useMemo(
    () => [
      { pos: [-4.2, -52, -3.5], scale: 1.45, color: '#c4b5fd', emissive: '#8b5cf6', speed: 0.9, phase: 0.2 },
      { pos: [3.8, -56, -5.2], scale: 1.15, color: '#67e8f9', emissive: '#06b6d4', speed: 1.05, phase: 1.6 },
      { pos: [-1.1, -61, -2.8], scale: 0.95, color: '#f9a8d4', emissive: '#ec4899', speed: 1.15, phase: 3.0 },
      { pos: [5.9, -49, -6.5], scale: 1.3, color: '#93c5fd', emissive: '#3b82f6', speed: 0.85, phase: 4.1 },
      { pos: [-6.4, -59, -6.8], scale: 1.05, color: '#a5f3fc', emissive: '#22d3ee', speed: 0.95, phase: 2.3 },
    ],
    []
  )

  return (
    <group>
      {jellies.map((j, i) => (
        <Jellyfish
          key={i}
          position={j.pos}
          scale={j.scale}
          color={j.color}
          emissive={j.emissive}
          speed={j.speed}
          phase={j.phase}
          onSelect={onSelectCreature}
          selected={selectedId === 'moonJelly'}
        />
      ))}
      <pointLight position={[-1, -55, -2]} color="#8b5cf6" intensity={10} distance={22} decay={2} />
      <LanternfishSchool onSelect={onSelectCreature} selected={selectedId === 'lanternfish'} />
    </group>
  )
}
