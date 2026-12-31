import React, { useState } from 'react'
import { Thermometer, Loader2, Activity } from 'lucide-react'
import { apiClient } from '../api/client'

const STATIONS = [
  {
    label: 'Great Barrier Reef',
    Location: 'Great Barrier Reef, Queensland',
    Latitude: -18.2871,
    Longitude: 147.6992,
    SST: 27.4,
    pH_Level: 8.12,
    Bleaching_Severity: 'Low',
    Marine_Heatwave: false,
    Salinity: 34.8,
    Dissolved_Oxygen: 6.8,
    Depth: 25,
  },
  {
    label: 'Mediterranean Heatwave',
    Location: 'Strait of Sicily',
    Latitude: 37.1,
    Longitude: 13.4,
    SST: 31.8,
    pH_Level: 7.95,
    Bleaching_Severity: 'Severe',
    Marine_Heatwave: true,
    Salinity: 38.5,
    Dissolved_Oxygen: 5.2,
    Depth: 15,
  },
  {
    label: 'Barents Sea Arctic',
    Location: 'Barents Sea',
    Latitude: 74.5,
    Longitude: 32.0,
    SST: 3.2,
    pH_Level: 8.18,
    Bleaching_Severity: 'None',
    Marine_Heatwave: false,
    Salinity: 33.1,
    Dissolved_Oxygen: 9.4,
    Depth: 120,
  },
]

export default function OceanClimatePage() {
  const [form, setForm] = useState({
    ...STATIONS[0],
    Year: 2026,
    Month: 7,
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const update = (key, val) => setForm((prev) => ({ ...prev, [key]: val }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = {
        Location: form.Location,
        Latitude: Number(form.Latitude),
        Longitude: Number(form.Longitude),
        SST: Number(form.SST),
        pH_Level: Number(form.pH_Level),
        Year: Number(form.Year),
        Month: Number(form.Month),
        Bleaching_Severity: form.Bleaching_Severity,
        Marine_Heatwave: Boolean(form.Marine_Heatwave),
        Salinity: Number(form.Salinity),
        Dissolved_Oxygen: Number(form.Dissolved_Oxygen),
        Depth: Number(form.Depth),
      }
      const data = await apiClient.predictOcean(payload)
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="tool-page">
      <div className="tool-container">
        <header className="tool-header">
          <div className="zone-eyebrow" style={{ color: '#38bdf8' }}>
            <Thermometer size={13} />
            Ocean Climate · RF + GB Ensemble
          </div>
          <h1 className="tool-title">Ecosystem Health Predictor</h1>
          <p className="tool-subtitle">
            Forecast observed marine species, biodiversity index, and ecosystem stress from oceanographic telemetry.
          </p>
        </header>

        <div className="tool-grid">
          <form className="glass-panel" onSubmit={handleSubmit}>
            <div className="preset-row">
              {STATIONS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  className="creature-chip"
                  onClick={() => setForm((prev) => ({ ...prev, ...s }))}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <label className="field-label">
              Survey Location
              <input
                className="field-input"
                value={form.Location}
                onChange={(e) => update('Location', e.target.value)}
              />
            </label>

            <div className="field-row">
              <label className="field-label">
                SST (°C)
                <input
                  className="field-input"
                  type="number"
                  step="0.1"
                  value={form.SST}
                  onChange={(e) => update('SST', e.target.value)}
                />
              </label>
              <label className="field-label">
                pH Level
                <input
                  className="field-input"
                  type="number"
                  step="0.01"
                  value={form.pH_Level}
                  onChange={(e) => update('pH_Level', e.target.value)}
                />
              </label>
            </div>

            <div className="field-row">
              <label className="field-label">
                Latitude
                <input
                  className="field-input"
                  type="number"
                  step="0.01"
                  value={form.Latitude}
                  onChange={(e) => update('Latitude', e.target.value)}
                />
              </label>
              <label className="field-label">
                Longitude
                <input
                  className="field-input"
                  type="number"
                  step="0.01"
                  value={form.Longitude}
                  onChange={(e) => update('Longitude', e.target.value)}
                />
              </label>
            </div>

            <div className="field-row">
              <label className="field-label">
                Bleaching Severity
                <select
                  className="field-input"
                  value={form.Bleaching_Severity}
                  onChange={(e) => update('Bleaching_Severity', e.target.value)}
                >
                  {['None', 'Low', 'Moderate', 'High', 'Severe'].map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field-label">
                Depth (m)
                <input
                  className="field-input"
                  type="number"
                  value={form.Depth}
                  onChange={(e) => update('Depth', e.target.value)}
                />
              </label>
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={form.Marine_Heatwave}
                onChange={(e) => update('Marine_Heatwave', e.target.checked)}
              />
              <span>Active Marine Heatwave Event</span>
            </label>

            <button className="primary-btn" type="submit" disabled={loading}>
              {loading ? <Loader2 size={16} className="spin" /> : <Activity size={16} />}
              <span>{loading ? 'Forecasting...' : 'Predict Ecosystem Health'}</span>
            </button>

            {error && <div className="error-banner">{error}</div>}
          </form>

          <div className="glass-panel">
            <h2 className="panel-heading">Forecast Output</h2>
            {!result ? (
              <p className="panel-empty">
                Select a monitoring station preset or adjust ocean parameters to forecast ecosystem stress.
              </p>
            ) : (
              <div className="ocean-result">
                <div className="kpi-grid">
                  <div className="kpi-box">
                    <span className="card-stat-label">Species Observed</span>
                    <span className="kpi-value">{result.predicted_species_observed}</span>
                  </div>
                  <div className="kpi-box">
                    <span className="card-stat-label">Biodiversity Index</span>
                    <span className="kpi-value">{result.biodiversity_index}</span>
                  </div>
                  <div className="kpi-box">
                    <span className="card-stat-label">Ecosystem Stress</span>
                    <span className="kpi-value stress">{result.ecosystem_stress}</span>
                  </div>
                </div>

                <div className="sub-analysis">
                  <div className="card-stat-label">Environmental Status</div>
                  <p className="card-fact">Thermal: {result.environmental_status?.thermal_condition}</p>
                  <p className="card-fact">Acidity: {result.environmental_status?.ocean_acidity}</p>
                </div>

                <div className="sub-analysis">
                  <div className="card-stat-label">Impact Breakdown</div>
                  <p className="card-fact">
                    Temperature impact: {result.impact_factors?.temperature_impact}
                  </p>
                  <p className="card-fact">
                    Acidification impact: {result.impact_factors?.acidification_impact}
                  </p>
                  <p className="card-fact">
                    Bleaching penalty: {result.impact_factors?.bleaching_penalty}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
