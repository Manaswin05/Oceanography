import React from 'react'
import { Compass, Dna, Camera, Thermometer } from 'lucide-react'

const NAV_ITEMS = [
  { id: 'descent', label: '3D Ocean', icon: Compass },
  { id: 'taxonomy', label: 'Taxonomy', icon: Dna },
  { id: 'vision', label: 'Vision AI', icon: Camera },
  { id: 'ocean', label: 'Climate ML', icon: Thermometer },
]

export default function AppNav({ activeRoute, onNavigate, apiOnline }) {
  return (
    <nav className="app-nav" aria-label="Primary navigation">
      <div className="app-nav-pill">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`app-nav-btn ${activeRoute === id ? 'active' : ''}`}
            onClick={() => onNavigate(id)}
          >
            <Icon size={14} />
            <span>{label}</span>
          </button>
        ))}
        <span
          className={`api-dot ${apiOnline ? 'online' : 'offline'}`}
          title={apiOnline ? 'FastAPI backend connected' : 'Backend offline (run npm run dev)'}
        />
      </div>
    </nav>
  )
}
