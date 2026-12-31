// Centralized FastAPI backend client.
// Uses Vite dev proxy (/api -> http://127.0.0.1:8000) to avoid CORS friction.
const API_BASE = import.meta.env.VITE_API_URL || '/api'

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options)
  if (!res.ok) {
    let message = `Request failed (${res.status})`
    try {
      const body = await res.json()
      if (body?.detail) message = typeof body.detail === 'string' ? body.detail : JSON.stringify(body.detail)
    } catch {
      // keep default message
    }
    throw new Error(message)
  }
  return res.json()
}

export const apiClient = {
  health: () => request('/health'),

  predictTaxonomy: (payload) =>
    request('/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  predictOcean: (payload) =>
    request('/predict-ocean', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  analyzeImage: (file, analysisType = 'taxonomy') => {
    const form = new FormData()
    form.append('file', file)
    form.append('analysis_type', analysisType)
    return request('/analyze-image', {
      method: 'POST',
      body: form,
    })
  },

  listSampleImages: () => request('/sample-images'),
}
