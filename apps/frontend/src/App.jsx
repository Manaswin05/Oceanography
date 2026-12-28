import React, { Suspense, lazy, useEffect, useState } from 'react'
import AppNav from './components/AppNav'
import { apiClient } from './api/client'

// Code-split each page so heavy Three.js bundles only load when viewing the 3D Ocean route
const OceanDescentPage = lazy(() => import('./pages/OceanDescentPage'))
const TaxonomyPage = lazy(() => import('./pages/TaxonomyPage'))
const VisionPage = lazy(() => import('./pages/VisionPage'))
const OceanClimatePage = lazy(() => import('./pages/OceanClimatePage'))

const ROUTES = {
  descent: OceanDescentPage,
  taxonomy: TaxonomyPage,
  vision: VisionPage,
  ocean: OceanClimatePage,
}

function getInitialRoute() {
  const hash = window.location.hash.replace('#/', '').replace('#', '')
  return ROUTES[hash] ? hash : 'descent'
}

export default function App() {
  const [route, setRoute] = useState(getInitialRoute)
  const [apiOnline, setApiOnline] = useState(false)

  useEffect(() => {
    let active = true
    const checkHealth = () => {
      apiClient
        .health()
        .then(() => active && setApiOnline(true))
        .catch(() => active && setApiOnline(false))
    }
    checkHealth()
    const timer = setInterval(checkHealth, 15000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  useEffect(() => {
    const onHashChange = () => setRoute(getInitialRoute())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const handleNavigate = (nextRoute) => {
    if (!ROUTES[nextRoute]) return
    window.location.hash = nextRoute === 'descent' ? '' : `#/${nextRoute}`
    setRoute(nextRoute)
    window.scrollTo(0, 0)
  }

  const ActivePage = ROUTES[route] || OceanDescentPage

  return (
    <>
      <AppNav activeRoute={route} onNavigate={handleNavigate} apiOnline={apiOnline} />
      <Suspense
        fallback={
          <div className="route-loader">
            <div className="loader-spinner" />
            <span>Loading module...</span>
          </div>
        }
      >
        <ActivePage />
      </Suspense>
    </>
  )
}
