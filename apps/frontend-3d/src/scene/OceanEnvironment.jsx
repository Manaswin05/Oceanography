import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Custom GLSL water surface viewed from beneath
const surfaceVertexShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float w1 = sin(pos.x * 0.18 + uTime * 1.1) * cos(pos.y * 0.14 + uTime * 0.85) * 0.8;
    float w2 = sin((pos.x * 0.35 - pos.y * 0.25) + uTime * 1.65) * 0.35;
    float w3 = cos(pos.x * 0.6 + pos.y * 0.55 - uTime * 2.1) * 0.16;
    pos.z += w1 + w2 + w3;
    vElevation = w1 + w2 + w3;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const surfaceFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    vec2 center = vUv - 0.5;
    float dist = length(center) * 2.0;

    // Shimmering caustic sparkle ripples
    float ripple1 = sin(vUv.x * 48.0 + uTime * 2.2 + sin(vUv.y * 24.0 - uTime * 1.4));
    float ripple2 = cos(vUv.y * 40.0 - uTime * 1.9 + cos(vUv.x * 30.0 + uTime * 1.6));
    float caustic = pow(max(0.0001, ripple1 * ripple2), 3.0);

    vec3 deepCyan = vec3(0.05, 0.42, 0.60);
    vec3 brightAqua = vec3(0.42, 0.90, 0.98);
    vec3 sunCore = vec3(0.92, 0.99, 1.0);

    vec3 col = mix(deepCyan, brightAqua, smoothstep(-1.0, 1.1, vElevation));
    // Snell's window overhead
    float windowMask = smoothstep(0.82, 0.0, dist);
    col = mix(col, sunCore, windowMask * 0.52 + caustic * 0.38);

    float alpha = smoothstep(1.15, 0.25, dist) * 0.92;
    gl_FragColor = vec4(col, alpha);
  }
`

// Soft volumetric god ray shader
const rayVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`

const rayFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uOffset;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float verticalFade = smoothstep(0.0, 0.4, vUv.y) * smoothstep(1.0, 0.55, vUv.y);
    float fresnel = pow(max(0.0001, abs(dot(vNormal, vViewDir))), 1.7);
    float shimmer = 0.72 + 0.28 * sin(uTime * 0.7 + uOffset + vUv.y * 5.0);
    float alpha = verticalFade * fresnel * shimmer * uOpacity;
    vec3 color = vec3(0.48, 0.90, 1.0);
    gl_FragColor = vec4(color, alpha);
  }
`

function WaterSurface() {
  const matRef = useRef()
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), [])

  useFrame((_, delta) => {
    if (matRef.current) matRef.current.uniforms.uTime.value += delta
  })

  return (
    <mesh position={[0, 7.2, -6]} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[95, 95, 72, 72]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={surfaceVertexShader}
        fragmentShader={surfaceFragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  )
}

function GodRays() {
  const rayConfigs = useMemo(
    () => [
      { pos: [-7, -9, -12], rotZ: -0.26, top: 1.4, bottom: 5.2, h: 36, opacity: 0.14, offset: 0.0 },
      { pos: [-1, -8, -14], rotZ: -0.18, top: 1.8, bottom: 6.4, h: 38, opacity: 0.18, offset: 1.7 },
      { pos: [5, -10, -11], rotZ: -0.24, top: 1.2, bottom: 4.8, h: 34, opacity: 0.12, offset: 3.1 },
      { pos: [11, -11, -16], rotZ: -0.3, top: 1.5, bottom: 6.0, h: 38, opacity: 0.1, offset: 4.4 },
      { pos: [-12, -12, -15], rotZ: -0.2, top: 1.3, bottom: 5.0, h: 34, opacity: 0.09, offset: 5.2 },
    ],
    []
  )
  const matRefs = useRef([])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    matRefs.current.forEach((mat) => {
      if (mat) mat.uniforms.uTime.value = t
    })
  })

  return (
    <group>
      {rayConfigs.map((cfg, i) => (
        <mesh key={i} position={cfg.pos} rotation={[0, 0, cfg.rotZ]}>
          <cylinderGeometry args={[cfg.top, cfg.bottom, cfg.h, 20, 1, true]} />
          <shaderMaterial
            ref={(el) => (matRefs.current[i] = el)}
            vertexShader={rayVertexShader}
            fragmentShader={rayFragmentShader}
            uniforms={{
              uTime: { value: 0 },
              uOpacity: { value: cfg.opacity },
              uOffset: { value: cfg.offset },
            }}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  )
}

function RisingBubbles({ count = 140 }) {
  const ref = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const bubbles = useMemo(() => {
    return Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 34,
      y: -Math.random() * 44,
      z: (Math.random() - 0.5) * 24 - 2,
      speed: 0.9 + Math.random() * 2.2,
      size: 0.04 + Math.random() * 0.14,
      phase: Math.random() * Math.PI * 2,
      wobble: 0.12 + Math.random() * 0.25,
    }))
  }, [count])

  useFrame((state, delta) => {
    if (!ref.current) return
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const b = bubbles[i]
      b.y += b.speed * dt
      if (b.y > 6.8) {
        b.y = -38
        b.x = (Math.random() - 0.5) * 34
      }
      dummy.position.set(b.x + Math.sin(t * 1.6 + b.phase) * b.wobble, b.y, b.z)
      dummy.scale.setScalar(b.size)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={ref} args={[null, null, count]}>
      <sphereGeometry args={[1, 10, 10]} />
      <meshPhysicalMaterial
        color="#d4f8ff"
        emissive="#4de1ff"
        emissiveIntensity={0.2}
        roughness={0.08}
        metalness={0.18}
        clearcoat={1}
        clearcoatRoughness={0.05}
        transparent
        opacity={0.46}
        depthWrite={false}
      />
    </instancedMesh>
  )
}

function MarineSnow({ count = 1400 }) {
  const ref = useRef()
  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const c = new THREE.Color()
    for (let i = 0; i < count; i++) {
      const y = -Math.random() * 164 + 4
      pos[i * 3] = (Math.random() - 0.5) * 48
      pos[i * 3 + 1] = y
      pos[i * 3 + 2] = (Math.random() - 0.5) * 32 - 3
      // Subtle tint shifts from pale aqua near surface to cool icy blue deep down
      const depthFactor = Math.max(0, Math.min(1, -y / 150))
      c.setHSL(0.54 + depthFactor * 0.08, 0.35, 0.82 - depthFactor * 0.25)
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }
    return { positions: pos, colors: col }
  }, [count])

  useFrame((state, delta) => {
    if (!ref.current) return
    const dt = Math.min(delta, 0.05)
    ref.current.position.y -= dt * 0.28
    if (ref.current.position.y < -12) ref.current.position.y = 0
    ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.05) * 0.05
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.14}
        vertexColors
        transparent
        opacity={0.55}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  )
}

function BioluminescentPlankton({ count = 420 }) {
  const ref = useRef()
  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const palette = [
      new THREE.Color('#38bdf8'),
      new THREE.Color('#22d3ee'),
      new THREE.Color('#a78bfa'),
      new THREE.Color('#34d399'),
      new THREE.Color('#f472b6'),
    ]
    for (let i = 0; i < count; i++) {
      // Concentrate below Twilight zone (y < -38)
      pos[i * 3] = (Math.random() - 0.5) * 34
      pos[i * 3 + 1] = -36 - Math.random() * 124
      pos[i * 3 + 2] = (Math.random() - 0.5) * 26 - 2
      const c = palette[i % palette.length]
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }
    return { positions: pos, colors: col }
  }, [count])

  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    ref.current.rotation.y = Math.sin(t * 0.08) * 0.12
    ref.current.position.y = Math.sin(t * 0.25) * 0.6
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.28}
        vertexColors
        transparent
        opacity={0.85}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  )
}

function HydrothermalVents() {
  const plumeRef = useRef()
  const vents = useMemo(
    () => [
      { pos: [-5.8, -124.2, -9.5], h: 5.4, rTop: 0.55, rBot: 1.8 },
      { pos: [-3.9, -124.6, -11.2], h: 3.8, rTop: 0.4, rBot: 1.35 },
      { pos: [6.4, -124.5, -10.5], h: 4.8, rTop: 0.5, rBot: 1.65 },
      { pos: [8.2, -125.1, -8.8], h: 3.0, rTop: 0.35, rBot: 1.2 },
    ],
    []
  )

  const plumeParticles = useMemo(() => {
    return Array.from({ length: 120 }, (_, i) => {
      const vent = vents[i % vents.length]
      return {
        vx: vent.pos[0],
        vy: vent.pos[1] + vent.h * 0.5,
        vz: vent.pos[2],
        offset: Math.random(),
        speed: 0.18 + Math.random() * 0.22,
        driftX: (Math.random() - 0.5) * 1.4,
        driftZ: (Math.random() - 0.5) * 1.4,
      }
    })
  }, [vents])

  const posArray = useMemo(() => new Float32Array(plumeParticles.length * 3), [plumeParticles])

  useFrame((state) => {
    if (!plumeRef.current) return
    const t = state.clock.elapsedTime
    for (let i = 0; i < plumeParticles.length; i++) {
      const p = plumeParticles[i]
      const life = (t * p.speed + p.offset) % 1
      posArray[i * 3] = p.vx + p.driftX * life + Math.sin(t + i) * 0.25 * life
      posArray[i * 3 + 1] = p.vy + life * 9.5
      posArray[i * 3 + 2] = p.vz + p.driftZ * life
    }
    plumeRef.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <group>
      {/* Abyssal seabed shelf */}
      <mesh position={[0, -127, -10]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 32, 24, 12]} />
        <meshStandardMaterial color="#0b0d14" roughness={0.96} metalness={0.05} />
      </mesh>

      {vents.map((v, i) => (
        <group key={i} position={v.pos}>
          <mesh>
            <cylinderGeometry args={[v.rTop, v.rBot, v.h, 9]} />
            <meshStandardMaterial color="#181b24" roughness={0.92} flatShading />
          </mesh>
          {/* Glowing thermal rim */}
          <mesh position={[0, v.h * 0.48, 0]}>
            <cylinderGeometry args={[v.rTop * 0.72, v.rTop * 0.9, 0.35, 9]} />
            <meshStandardMaterial
              color="#ff6b2b"
              emissive="#ff4d12"
              emissiveIntensity={2.2}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Warm amber glow lights from vents */}
      <pointLight position={[-5.2, -121.5, -9]} color="#ff6b2b" intensity={18} distance={18} decay={2} />
      <pointLight position={[6.8, -122.0, -9.8]} color="#ff8a4c" intensity={14} distance={16} decay={2} />

      {/* Rising mineral ember plumes */}
      <points ref={plumeRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={plumeParticles.length}
            array={posArray}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.42}
          color="#ff9955"
          transparent
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  )
}

function HadalTrenchWalls() {
  const rocks = useMemo(() => {
    const arr = []
    for (let i = 0; i < 16; i++) {
      const side = i % 2 === 0 ? -1 : 1
      const y = -134 - (i / 16) * 24
      arr.push({
        pos: [side * (8.5 + (i % 3) * 1.4), y, -6 - (i % 4) * 2.5],
        scale: [3.6 + (i % 3) * 1.2, 5.5 + (i % 2) * 2.4, 4.2 + (i % 3) * 1.5],
        rot: [i * 0.3, i * 0.5, side * 0.12],
      })
    }
    return arr
  }, [])

  return (
    <group>
      {rocks.map((r, i) => (
        <mesh key={i} position={r.pos} scale={r.scale} rotation={r.rot}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#0b0c16" roughness={0.95} flatShading />
        </mesh>
      ))}
      {/* Trench floor */}
      <mesh position={[0, -158.5, -6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 36]} />
        <meshStandardMaterial color="#080912" roughness={0.98} />
      </mesh>
      {/* Subtle pink/indigo trench bounce glow */}
      <pointLight position={[0, -148, -4]} color="#7e22ce" intensity={9} distance={24} decay={2} />
      <pointLight position={[0, -154, -7]} color="#ec4899" intensity={6} distance={18} decay={2} />
    </group>
  )
}

export default function OceanEnvironment() {
  return (
    <group>
      <WaterSurface />
      <GodRays />
      <RisingBubbles count={140} />
      <MarineSnow count={1400} />
      <BioluminescentPlankton count={440} />
      <HydrothermalVents />
      <HadalTrenchWalls />
    </group>
  )
}
