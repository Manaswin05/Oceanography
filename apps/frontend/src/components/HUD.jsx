import React from 'react'
import { Volume2, VolumeX, X } from 'lucide-react'
import { OCEAN_ZONES } from '../data/oceanData'

export default function HUD({
  telemetry,
  progress,
  activeZoneId,
  audioEnabled,
  onToggleAudio,
  onJumpToZone,
  selectedCreature,
  onCloseCreature,
}) {
  return (
    <>
      {/* Top Bar: Wordmark, Ambience Toggle & Live Telemetry */}
      <header className="hud-top">
        <div className="brand-cluster">
          <span className="brand-mark">ABYSSAL</span>
          <button
            type="button"
            className={`audio-btn ${audioEnabled ? 'active' : ''}`}
            onClick={onToggleAudio}
            aria-label={audioEnabled ? 'Mute ocean ambience' : 'Enable ocean ambience'}
            title={audioEnabled ? 'Mute deep-sea ambience' : 'Play deep-sea ambience'}
          >
            {audioEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
        </div>

        <div className="telemetry-strip">
          <div className="metric">
            <span className="metric-label">Depth</span>
            <span className="metric-value">{telemetry.depth.toLocaleString()} m</span>
          </div>
          <div className="metric">
            <span className="metric-label">Pressure</span>
            <span className="metric-value">{telemetry.pressure} atm</span>
          </div>
          <div className="metric">
            <span className="metric-label">Temp</span>
            <span className="metric-value">{telemetry.temp}°C</span>
          </div>
          <div className="metric">
            <span className="metric-label">Light</span>
            <span className="metric-value">{telemetry.light}%</span>
          </div>
        </div>
      </header>

      {/* Left Clickable Bathymetric Depth Ruler */}
      <nav className="depth-ruler" aria-label="Ocean depth zones">
        <div className="ruler-track" />
        <div className="ruler-fill" style={{ height: `${Math.min(100, progress * 100)}%` }} />
        {OCEAN_ZONES.map((zone) => {
          const isActive = zone.id === activeZoneId
          return (
            <button
              key={zone.id}
              type="button"
              className={`ruler-stop ${isActive ? 'active' : ''}`}
              style={{ '--stop-color': zone.accent }}
              onClick={() => onJumpToZone(zone)}
              title={`${zone.label} (${zone.depthRange})`}
            >
              <span className="ruler-pip" />
              <span className="ruler-label">{zone.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Interactive Creature Field Card */}
      {selectedCreature && (
        <aside className="creature-card" role="dialog" aria-label={selectedCreature.name}>
          <div className="card-header">
            <div>
              <div className="card-zone" style={{ color: selectedCreature.accent }}>
                {selectedCreature.zone} · {selectedCreature.depthRange}
              </div>
              <h3 className="card-title">{selectedCreature.name}</h3>
              <div className="card-sci">{selectedCreature.scientificName}</div>
            </div>
            <button
              type="button"
              className="card-close"
              onClick={onCloseCreature}
              aria-label="Close creature card"
            >
              <X size={15} />
            </button>
          </div>

          <div className="card-stats">
            <div>
              <div className="card-stat-label">Depth</div>
              <div className="card-stat-val">{selectedCreature.depthRange}</div>
            </div>
            <div>
              <div className="card-stat-label">Size</div>
              <div className="card-stat-val">{selectedCreature.size}</div>
            </div>
            <div>
              <div className="card-stat-label">Diet</div>
              <div className="card-stat-val">{selectedCreature.diet}</div>
            </div>
          </div>

          <p className="card-fact">{selectedCreature.fact}</p>
          <p className="card-adapt" style={{ borderLeftColor: selectedCreature.accent }}>
            {selectedCreature.adaptation}
          </p>
        </aside>
      )}
    </>
  )
}
