import React, { useEffect, useState, useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import Lenis from 'lenis'
import OceanScene from './scene/OceanScene'
import HUD from './components/HUD'
import ScrollSections from './components/ScrollSections'
import CanvasErrorBoundary from './components/CanvasErrorBoundary'
import {
  getActiveZone,
  getTelemetryAtDepth,
} from './data/oceanData'
import {
  scrollState,
  progressToDepth,
  depthToProgress,
} from './state/scrollState'
import { audioEngine } from './utils/audioEngine'

export default function App() {
  const [telemetry, setTelemetry] = useState(() => getTelemetryAtDepth(0))
  const [progress, setProgress] = useState(0)
  const [activeZoneId, setActiveZoneId] = useState('surface')
  const [selectedCreature, setSelectedCreature] = useState(null)
  const [audioEnabled, setAudioEnabled] = useState(false)

  // Initialize Lenis smooth scrolling & wire directly to shared scrollState
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.45,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
    })
    scrollState.lenis = lenis

    let lastHudUpdate = 0
    const onScroll = ({ progress: p, velocity }) => {
      const clamped = Math.max(0, Math.min(1, Number.isFinite(p) ? p : 0))
      scrollState.progress = clamped
      scrollState.velocity = velocity || 0

      // Throttle HUD React updates to ~20fps while 3D camera runs at full 60fps
      const now = performance.now()
      if (now - lastHudUpdate > 48) {
        lastHudUpdate = now
        const depth = progressToDepth(clamped)
        setProgress(clamped)
        setTelemetry(getTelemetryAtDepth(depth))
        setActiveZoneId(getActiveZone(clamped).id)
      }
    }

    lenis.on('scroll', onScroll)

    let rafId
    function raf(time) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.off('scroll', onScroll)
      lenis.destroy()
      scrollState.lenis = null
    }
  }, [])

  // Gentle mouse parallax tracking
  useEffect(() => {
    const handlePointerMove = (e) => {
      scrollState.mouseX = (e.clientX / window.innerWidth) * 2 - 1
      scrollState.mouseY = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', handlePointerMove)
  }, [])

  const handleSelectCreature = useCallback((creature) => {
    audioEngine.playPing()
    setSelectedCreature(creature)
  }, [])

  const handleToggleAudio = useCallback(() => {
    const on = audioEngine.toggle()
    setAudioEnabled(on)
  }, [])

  const handleJumpToZone = useCallback((zone) => {
    const lenis = scrollState.lenis
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const targetProgress = zone.id === 'surface' ? 0 : zone.id === 'hadal' ? 1 : depthToProgress(zone.jumpDepth)
    const targetY = targetProgress * maxScroll
    if (lenis) {
      lenis.scrollTo(targetY, { duration: 1.8 })
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
    audioEngine.playPing()
  }, [])

  return (
    <>
      {/* Fixed 3D React Three Fiber Viewport */}
      <div className="canvas-layer">
        <CanvasErrorBoundary>
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0, 11.5], fov: 50, near: 0.1, far: 260 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
            onPointerMissed={() => setSelectedCreature(null)}
          >
            <OceanScene
              onSelectCreature={handleSelectCreature}
              selectedCreatureId={selectedCreature?.id}
            />
          </Canvas>
        </CanvasErrorBoundary>
      </div>

      {/* Subtle cinematic vignette */}
      <div className="vignette" />

      {/* Lenis Smooth-Scrolled Editorial Layers */}
      <ScrollSections
        onSelectCreature={handleSelectCreature}
        onScrollTo={handleJumpToZone}
      />

      {/* Minimal Live HUD & Creature Field Card */}
      <HUD
        telemetry={telemetry}
        progress={progress}
        activeZoneId={activeZoneId}
        audioEnabled={audioEnabled}
        onToggleAudio={handleToggleAudio}
        onJumpToZone={handleJumpToZone}
        selectedCreature={selectedCreature}
        onCloseCreature={() => setSelectedCreature(null)}
      />
    </>
  )
}
