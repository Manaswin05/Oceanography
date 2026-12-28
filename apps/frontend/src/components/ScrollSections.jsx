import React from 'react'
import { ArrowUp, Sparkles } from 'lucide-react'
import { OCEAN_ZONES, CREATURES } from '../data/oceanData'

const ZONE_CREATURES = {
  sunlight: [CREATURES.turtle, CREATURES.manta, CREATURES.fishSchool],
  twilight: [CREATURES.moonJelly, CREATURES.lanternfish],
  midnight: [CREATURES.anglerfish, CREATURES.giantSquid],
  abyssal: [CREATURES.dumboOctopus, CREATURES.combJelly],
  hadal: [CREATURES.snailfish],
}

export default function ScrollSections({ onSelectCreature, onScrollTo }) {
  return (
    <main className="scroll-content">
      {OCEAN_ZONES.map((zone) => {
        const creatures = ZONE_CREATURES[zone.id] || []
        if (zone.id === 'surface') {
          return (
            <section
              key={zone.id}
              id={`zone-${zone.id}`}
              className="zone-section surface-section"
            >
              <div className="zone-copy center-copy">
                <div className="zone-eyebrow" style={{ color: zone.accent }}>
                  <span className="dot" style={{ background: zone.accent }} />
                  {zone.scientificName} · {zone.depthRange}
                </div>
                <h1 className="hero-title">Abyssal</h1>
                <p className="zone-tagline">{zone.tagline}</p>
                <p className="zone-desc">{zone.description}</p>
                <button
                  type="button"
                  className="scroll-cue"
                  onClick={() => onScrollTo(OCEAN_ZONES[1])}
                >
                  <span>Scroll to Descend</span>
                  <span className="scroll-line" />
                </button>
              </div>
            </section>
          )
        }

        if (zone.id === 'hadal') {
          return (
            <section
              key={zone.id}
              id={`zone-${zone.id}`}
              className="zone-section hadal-section"
            >
              <div className="zone-copy center-copy">
                <div className="zone-eyebrow" style={{ color: zone.accent }}>
                  <span className="dot" style={{ background: zone.accent }} />
                  {zone.depthRange}
                </div>
                <h2 className="zone-title">{zone.label}</h2>
                <div className="zone-sci">{zone.scientificName}</div>
                <p className="zone-tagline">{zone.tagline}</p>
                <p className="zone-desc">{zone.description}</p>
                <div className="creature-chips">
                  {creatures.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className="creature-chip"
                      onClick={() => onSelectCreature(c)}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="ascend-btn"
                  onClick={() => onScrollTo(OCEAN_ZONES[0])}
                >
                  <ArrowUp size={14} />
                  <span>Ascend to Surface</span>
                </button>
              </div>
            </section>
          )
        }

        return (
          <section
            key={zone.id}
            id={`zone-${zone.id}`}
            className={`zone-section align-${zone.align}`}
          >
            <div className="zone-copy">
              <div className="zone-eyebrow" style={{ color: zone.accent }}>
                <span className="dot" style={{ background: zone.accent }} />
                {zone.depthRange}
              </div>
              <h2 className="zone-title">{zone.label}</h2>
              <div className="zone-sci">{zone.scientificName}</div>
              <p className="zone-tagline">{zone.tagline}</p>
              <p className="zone-desc">{zone.description}</p>
              <div className="creature-hint">
                <Sparkles size={12} style={{ color: zone.accent }} />
                <span>Click any 3D creature or select below</span>
              </div>
              <div className="creature-chips">
                {creatures.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="creature-chip"
                    onClick={() => onSelectCreature(c)}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          </section>
        )
      })}
    </main>
  )
}
