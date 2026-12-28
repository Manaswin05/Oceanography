import React from 'react'

export default class CanvasErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Unable to initialize 3D WebGL scene.',
    }
  }

  componentDidCatch(error) {
    // Surface exact error in DevTools console for quick debugging
    console.error('[ABYSSAL 3D Error]', error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'radial-gradient(circle at top, #0a3c58, #020817)',
            color: '#e0f2fe',
            padding: 24,
            textAlign: 'center',
            fontFamily: 'Inter, system-ui, sans-serif',
            zIndex: 5,
          }}
        >
          <h2 style={{ fontSize: 24, marginBottom: 8 }}>3D Viewport Error</h2>
          <p style={{ opacity: 0.75, maxWidth: 480, marginBottom: 18 }}>
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 20px',
              borderRadius: 999,
              border: '1px solid rgba(124,232,255,0.45)',
              background: 'rgba(124,232,255,0.14)',
              color: '#e0f2fe',
              cursor: 'pointer',
            }}
          >
            Reload Scene
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
