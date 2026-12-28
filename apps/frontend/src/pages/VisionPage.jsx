import React, { useEffect, useState } from 'react'
import { Camera, Upload, Loader2 } from 'lucide-react'
import { apiClient } from '../api/client'

export default function VisionPage() {
  const [samples, setSamples] = useState([])
  const [analysisType, setAnalysisType] = useState('taxonomy')
  const [previewUrl, setPreviewUrl] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    apiClient
      .listSampleImages()
      .then((data) => setSamples(data?.samples || []))
      .catch(() => {})
  }, [])

  const runAnalysis = async (file, type = analysisType) => {
    if (!file) return
    setError('')
    setLoading(true)
    try {
      const data = await apiClient.analyzeImage(file, type)
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setResult(null)
  }

  const handleSampleClick = async (sample) => {
    setError('')
    setPreviewUrl(sample.url)
    setResult(null)
    try {
      const res = await fetch(sample.url)
      const blob = await res.blob()
      const file = new File([blob], sample.filename, { type: 'image/png' })
      setSelectedFile(file)
      await runAnalysis(file, analysisType)
    } catch {
      setError('Could not load sample image from backend.')
    }
  }

  return (
    <div className="tool-page">
      <div className="tool-container">
        <header className="tool-header">
          <div className="zone-eyebrow" style={{ color: '#a78bfa' }}>
            <Camera size={13} />
            Computer Vision · PyTorch CNN
          </div>
          <h1 className="tool-title">Specimen & Otolith Vision</h1>
          <p className="tool-subtitle">
            Upload a marine specimen photo or pick a sample image for species, otolith, or habitat analysis.
          </p>
        </header>

        <div className="tool-grid">
          <div className="glass-panel">
            <div className="preset-row">
              {['taxonomy', 'otolith', 'habitat'].map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`creature-chip ${analysisType === t ? 'chip-active' : ''}`}
                  onClick={() => setAnalysisType(t)}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>

            <label className="upload-zone">
              <input type="file" accept="image/*" hidden onChange={handleFileChange} />
              {previewUrl ? (
                <img src={previewUrl} alt="Specimen preview" className="preview-img" />
              ) : (
                <>
                  <Upload size={26} />
                  <span>Drop or click to upload a fish specimen image</span>
                </>
              )}
            </label>

            <button
              type="button"
              className="primary-btn"
              disabled={!selectedFile || loading}
              onClick={() => runAnalysis(selectedFile)}
            >
              {loading ? <Loader2 size={16} className="spin" /> : <Camera size={16} />}
              <span>{loading ? 'Analyzing...' : 'Analyze Specimen'}</span>
            </button>

            {error && <div className="error-banner">{error}</div>}

            {samples.length > 0 && (
              <div className="sample-gallery">
                <div className="field-label">Quick Sample Gallery</div>
                <div className="sample-grid">
                  {samples.map((s) => (
                    <button
                      key={s.filename}
                      type="button"
                      className="sample-tile"
                      onClick={() => handleSampleClick(s)}
                    >
                      <img src={s.url} alt={s.name} />
                      <span>{s.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="glass-panel">
            <h2 className="panel-heading">Analysis Result</h2>
            {!result ? (
              <p className="panel-empty">
                Upload an image or click any sample specimen to run the 9-class marine CNN classifier.
              </p>
            ) : (
              <div className="vision-result">
                <div className="result-badge">
                  {(result.confidence * 100).toFixed(1)}% confidence
                </div>
                <h3 className="result-species">{result.common_name}</h3>
                <div className="zone-sci">{result.scientific_name} · {result.family}</div>
                <p className="card-fact">{result.characteristics}</p>

                <div className="card-stats">
                  <div>
                    <div className="card-stat-label">Size</div>
                    <div className="card-stat-val">{result.size}</div>
                  </div>
                  <div>
                    <div className="card-stat-label">Status</div>
                    <div className="card-stat-val">{result.conservation_status}</div>
                  </div>
                  <div>
                    <div className="card-stat-label">Mode</div>
                    <div className="card-stat-val">{result.analysis_type}</div>
                  </div>
                </div>

                {result.otolith_analysis && (
                  <div className="sub-analysis">
                    <div className="card-stat-label">Otolith Interpretation</div>
                    <p className="card-fact">{result.otolith_analysis.sagitta_pattern}</p>
                    <p className="card-fact">{result.otolith_analysis.estimated_specimen_age}</p>
                  </div>
                )}

                {result.habitat_analysis && (
                  <div className="sub-analysis">
                    <div className="card-stat-label">Habitat Suitability</div>
                    <p className="card-fact">{result.habitat_analysis.ecosystem_indicator}</p>
                    <p className="card-fact">{result.habitat_analysis.depth_range}</p>
                  </div>
                )}

                <div className="rank-list" style={{ marginTop: 14 }}>
                  <div className="card-stat-label">Top Candidates</div>
                  {result.top_candidates?.map((c) => (
                    <div key={c.species} className="rank-item">
                      <div className="rank-top">
                        <span className="rank-value">{c.species}</span>
                        <span className="rank-pct">{(c.probability * 100).toFixed(1)}%</span>
                      </div>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${c.probability * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
