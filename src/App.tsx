import { lazy, Suspense } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { StoreProvider } from './lib/store'
import Home from './pages/Home'

// The landing page loads with the app; every other page (and the map library
// it pulls in) is loaded only when it is opened, which keeps the first download small.
const Projects = lazy(() => import('./pages/Projects'))
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'))
const MapPage = lazy(() => import('./pages/MapPage'))
const Trees = lazy(() => import('./pages/Trees'))
const TreeProfile = lazy(() => import('./pages/TreeProfile'))
const Assistant = lazy(() => import('./pages/Assistant'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const NotFound = lazy(() => import('./pages/NotFound'))

function PageLoading() {
  return (
    <p role="status" className="mx-auto max-w-6xl px-4 py-16 text-slate-500 sm:px-6">
      Loading…
    </p>
  )
}

const page = (el: React.ReactNode) => <Suspense fallback={<PageLoading />}>{el}</Suspense>

// HashRouter so deep links (like the QR tree links) work on any static host
// without server rewrite rules.
export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="projects" element={page(<Projects />)} />
            <Route path="projects/:id" element={page(<ProjectDetail />)} />
            <Route path="map" element={page(<MapPage />)} />
            <Route path="trees" element={page(<Trees />)} />
            <Route path="trees/:id" element={page(<TreeProfile />)} />
            <Route path="assistant" element={page(<Assistant />)} />
            <Route path="dashboard" element={page(<Dashboard />)} />
            <Route path="*" element={page(<NotFound />)} />
          </Route>
        </Routes>
      </HashRouter>
    </StoreProvider>
  )
}
