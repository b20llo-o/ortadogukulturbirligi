import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Toaster } from 'sonner'
import PublicLayout from './components/PublicLayout'
import Home from './pages/Home'
import About from './pages/About'
import PostsList from './pages/PostsList'
import PostDetail from './pages/PostDetail'
import FormPage from './pages/FormPage'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'
import { FullLoader } from './components/ui'
import { useLang } from './lib/i18n'

const AdminApp = lazy(() => import('./admin/AdminApp'))

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}

export default function App() {
  const location = useLocation()
  const { dir } = useLang()
  const isAdmin = location.pathname.startsWith('/admin')
  return (
    <>
      <ScrollTop />
      <Toaster position="top-center" richColors dir={dir as 'rtl' | 'ltr'} toastOptions={{ style: { fontFamily: 'inherit' } }} />
      {isAdmin ? (
        <Suspense fallback={<FullLoader />}>
          <Routes>
            <Route path="/admin/*" element={<AdminApp />} />
          </Routes>
        </Suspense>
      ) : (
        <PublicLayout>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/news" element={<PostsList type="news" />} />
              <Route path="/news/:slug" element={<PostDetail type="news" />} />
              <Route path="/events" element={<PostsList type="event" />} />
              <Route path="/events/:slug" element={<PostDetail type="event" />} />
              <Route path="/activities" element={<PostsList type="activity" />} />
              <Route path="/activities/:slug" element={<PostDetail type="activity" />} />
              <Route path="/f/:slug" element={<FormPage />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AnimatePresence>
        </PublicLayout>
      )}
    </>
  )
}
