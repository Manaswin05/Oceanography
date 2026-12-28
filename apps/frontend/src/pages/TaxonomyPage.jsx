import React, { useMemo, useState } from 'react'
import { Dna, Loader2, Sparkles } from 'lucide-react'
import { apiClient } from '../api/client'

const PRESETS = [
  {
    label: 'Pelagic Tuna Barcode',
    filter_id: 'sample-001-alpha',
    reads: 15000,
    sequence: 'ATGCCCGATCGATCGATCGAACGTGCTAGCTAGCATCGATCGATCGATCGAATGCCCGATCGATCGATCGAACGT',
  },
  {
    label: 'Coral Reef eDNA',
    filter_id: 'coral-reef-23',
    reads: 8500,
    sequence: 'GCTAGCATCGATCGATCGATCGATCGAATGCCCGCTAGCTAGCATCGATCGATCGAACGT',
  },
  {
    label: 'Deep-Water Trench',
    filter_id: 'deep-water-07',
    reads: 95000,
    sequence: 'ATGATGATCGATCGATCGAACGTGCTAGCTAGCATCGATCGATCGATCGAATGCCCGATCGATCGATCGAACGTGC',
  },
]

const RANKS = ['Kingdom', 'Phylum', 'Class', 'Order', 'Family', 'Genus', 'Species']

export default function TaxonomyPage() {
  const [sequence, setSequence] = useState(PRESETS[0].sequence)
  const [filterId, setFilterId] = useState(PRESETS[0].filter_id)
  const [reads, setReads] = useState(PRESETS[0].reads)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const gcStats = useMemo(() => {
    const clean = sequence.toUpperCase().replace(/[^ACGT]/g, '')
    const total = clean.length || 1
    const g = (clean.match(/G/g) || []).length
    const c = (clean.match(/C/g) || []).length
    const a = (clean.match(/A/g) || []).length
    const t = (clean.match(/T/g) || []).length
    return {
      length: clean.length,
      gc: (((g + c) / total) * 100).toFixed(1),
      a: ((a / total) * 100).toFixed(0),
      t: ((t / total) * 100).toFixed(0),
      g: ((g / total) * 100).toFixed(0),
      c: ((c / total) * 100).toFixed(0),
    }
  }, [sequence])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await apiClient.predictTaxonomy({
        sequence: sequence.trim(),
        filter_id: filterId.trim() || 'sample-001-alpha',
        reads: Number(reads) || 15000,
      })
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
          <div className="zone-eyebrow" style={{ color: '#4de1ff' }}>
            <Dna size={13} />
            Genomic Taxonomy · 4-mer Pipeline
          </div>
          <h1 className="tool-title">DNA Sequence Classifier</h1>
          <p className="tool-subtitle">
            Predict full 7-rank biological lineage from environmental DNA (eDNA) nucleotide sequences.
          </p>
        </header>

        <div className="tool-grid">
          <form className="glass-panel" onSubmit={handleSubmit}>
            <div className="preset-row">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className="creature-chip"
                  onClick={() => {
                    setSequence(p.sequence)
                    setFilterId(p.filter_id)
                    setReads(p.reads)
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <label className="field-label">
              DNA Sequence (A, C, G, T)
              <textarea
                className="field-input field-mono"
                rows={5}
                value={sequence}
                onChange={(e) => setSequence(e.target.value)}
                required
                minLength={4}
              />
            </label>

            <div className="mini-metrics">
              <span>{gcStats.length} bp</span>
              <span>GC: {gcStats.gc}%</span>
              <span>A {gcStats.a}% · T {gcStats.t}% · G {gcStats.g}% · C {gcStats.c}%</span>
            </div>

            <div className="field-row">
              <label className="field-label">
                Filter / Station ID
                <input
                  className="field-input"
                  value={filterId}
                  onChange={(e) => setFilterId(e.target.value)}
                />
              </label>
              <label className="field-label">
                Sequencing Reads
                <input
                  className="field-input"
                  type="number"
                  min={1}
                  value={reads}
                  onChange={(e) => setReads(e.target.value)}
                />
              </label>
            </div>

            <button className="primary-btn" type="submit" disabled={loading}>
              {loading ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />}
              <span>{loading ? 'Classifying...' : 'Classify Taxonomy'}</span>
            </button>

            {error && <div className="error-banner">{error}</div>}
          </form>

          <div className="glass-panel">
            <h2 className="panel-heading">Predicted Lineage</h2>
            {!result ? (
              <p className="panel-empty">
                Submit a DNA sequence to view Kingdom → Species predictions and confidence scores.
              </p>
            ) : (
              <div className="rank-list">
                {RANKS.map((rank) => {
                  const label = result.taxonomy?.[rank] || result.taxonomy?.[rank.toLowerCase()] || '—'
                  const conf = Number(
                    result.confidence?.[rank] ?? result.confidence?.[rank.toLowerCase()] ?? 0
                  )
                  return (
                    <div key={rank} className="rank-item">
                      <div className="rank-top">
                        <span className="rank-name">{rank}</span>
                        <span className="rank-value">{label}</span>
                        <span className="rank-pct">{(conf * 100).toFixed(1)}%</span>
                      </div>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${Math.min(100, conf * 100)}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
