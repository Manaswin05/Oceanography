import React, { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { OCEAN_ZONES } from '../data/oceanData'
import { scrollState, progressToWorldY, progressToDepth } from '../state/scrollState'
import { audioEngine } from '../utils/audioEngine'
import OceanEnvironment from './OceanEnvironment'
import SunlightCreatures from './creatures/SunlightCreatures'
import TwilightCreatures from './creatures/TwilightCreatures'
import MidnightCreatures from './creatures/MidnightCreatures'
import AbyssalCreatures from './creatures/AbyssalCreatures'

// Color stops matching the depth column progress [0..1]
const COLOR_STOPS = OCEAN_ZONES.map((z, idx) => ({
  p: idx === 0 ? 0 : idx === OCEAN_ZONES.length - 1 ? 1 : (z.progressStart + z.progressEnd) * 0.5,
  bg: new THREE.Color(z.bgColor),
  fog: new THREE.Color(z.fogColor),
  fogDensity: z.fogDensity,
  ambient: z.ambientIntensity,
}))

function sampleAtmosphere(progress, outBg, outFog) {
  const p = Math.max(0, Math.min(1, progress))
  for (let i = 0; i < COLOR_STOPS.length - 1; i++) {
    const a = COLOR_STOPS[i]
    const b = COLOR_STOPS[i + 1]
    if (p >= a.p && p <= b.p) {
      const t = (p - a.p) / Math.max(0.0001, b.p - a.p)
      outBg.copy(a.bg).lerp(b.bg, t)
      outFog.copy(a.fog).lerp(b.fog, t)
      return {
        fogDensity: a.fogDensity + (b.fogDensity - a.fogDensity) * t,
        ambient: a.ambient + (b.ambient - a.ambient) * t,
      }
    }
  }
  const last = COLOR_STOPS[COLOR_STOPS.length - 1]
  outBg.copy(last.bg)
  outFog.copy(last.fog)
  return { fogDensity: last.fogDensity, ambient: last.ambient }
}

export default function OceanScene({ onSelectCreature, selectedCreatureId }) {
  const { camera, scene } = useThree()
  const ambientRef = useRef()
  const sunLightRef = useRef()
  const fogRef = useRef()
  const bgRef = useRef()

  const tempBg = useMemo(() => new THREE.Color('#0c5c78'), [])
  const tempFog = useMemo(() => new THREE.Color('#0a526e'), [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)

    // Smoothly damp scroll progress for silky cinematic glide
    scrollState.smoothProgress += (scrollState.progress - scrollState.smoothProgress) * Math.min(1, dt * 6.0)
    const p = scrollState.smoothProgress
    scrollState.depth = progressToDepth(p)

    // Camera vertical descent + gentle mouse parallax look
    const targetY = progressToWorldY(p)
    const swayX = scrollState.mouseX * 1.4
    const swayY = scrollState.mouseY * 0.7

    camera.position.x += (swayX - camera.position.x) * Math.min(1, dt * 3.5)
    camera.position.y += (targetY + swayY - camera.position.y) * Math.min(1, dt * 5.0)
    camera.position.z = 11.5 - Math.sin(p * Math.PI) * 1.4
    camera.lookAt(swayX * 0.45, targetY - 1.1 + swayY * 0.25, -4)

    // Update ocean background, fog color/density & lighting
    const atm = sampleAtmosphere(p, tempBg, tempFog)
    if (bgRef.current) {
      bgRef.current.copy(tempBg)
    } else if (scene.background) {
      scene.background.copy(tempBg)
    }
    if (fogRef.current) {
      fogRef.current.color.copy(tempFog)
      fogRef.current.density = atm.fogDensity
    }
    if (ambientRef.current) {
      ambientRef.current.intensity = atm.ambient
    }
    if (sunLightRef.current) {
      // Sun fades out completely around 1000m (p ~ 0.44)
      sunLightRef.current.intensity = Math.max(0, 2.2 * Math.pow(1 - Math.min(1, p / 0.48), 1.8))
    }

    // Update procedural audio depth cutoff
    audioEngine.updateDepth(p)
  })

  return (
    <>
      <color ref={bgRef} attach="background" args={['#0c5c78']} />
      <fogExp2 ref={fogRef} attach="fog" args={['#0a526e', 0.016]} />

      {/* Core ambient & sun directional lighting */}
      <ambientLight ref={ambientRef} intensity={1.3} color="#8fd3ff" />
      <directionalLight
        ref={sunLightRef}
        position={[8, 22, 10]}
        intensity={2.2}
        color="#d8f8ff"
      />
      <hemisphereLight args={['#52d1f7', '#05152b', 0.65]} />

      {/* Ocean world environment */}
      <OceanEnvironment />

      {/* Depth-zone 3D marine life */}
      <SunlightCreatures
        onSelectCreature={onSelectCreature}
        selectedId={selectedCreatureId}
      />
      <TwilightCreatures
        onSelectCreature={onSelectCreature}
        selectedId={selectedCreatureId}
      />
      <MidnightCreatures
        onSelectCreature={onSelectCreature}
        selectedId={selectedCreatureId}
      />
      <AbyssalCreatures
        onSelectCreature={onSelectCreature}
        selectedId={selectedCreatureId}
      />
    </>
  )
}
