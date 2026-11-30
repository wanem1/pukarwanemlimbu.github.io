import { lazy, Suspense, useEffect, useState } from 'react'
import Header from './components/Header'
import Hero from './components/Hero'
import WorkGallery from './components/WorkGallery'
import Studio from './components/Studio'
import Journal from './components/Journal'
import Contact from './components/Contact'
import Footer from './components/Footer'
import Loader from './components/Loader'

const ModelViewer = lazy(() => import('./components/ModelViewer'))
const Discussion = lazy(() => import('./components/Discussion'))

export default function App() {
  const [loading, setLoading] = useState(() => {
    try {
      return sessionStorage.getItem('pwl-intro') !== 'done'
    } catch {
      return true
    }
  })

  const finishLoading = () => {
    try {
      sessionStorage.setItem('pwl-intro', 'done')
    } catch {
      /* storage may be unavailable */
    }
    setLoading(false)
  }

  useEffect(() => {
    document.body.style.overflow = loading ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [loading])

  return (
    <>
      {loading && <Loader onDone={finishLoading} />}
      <div className="site-bg" aria-hidden="true" />
      <Header />
      <main>
        <Hero />
        <WorkGallery />
        <Suspense fallback={<div id="viewer" className="min-h-40" />}>
          <ModelViewer />
        </Suspense>
        <Studio />
        <Journal />
        <Suspense fallback={<div id="discussion" className="min-h-40" />}>
          <Discussion />
        </Suspense>
        <Contact />
      </main>
      <Footer />
    </>
  )
}
