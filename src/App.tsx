import { HashRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { StoreProvider } from './lib/store'
import Home from './pages/Home'
import Projects from './pages/Projects'
import ProjectDetail from './pages/ProjectDetail'
import MapPage from './pages/MapPage'
import Trees from './pages/Trees'
import TreeProfile from './pages/TreeProfile'
import Assistant from './pages/Assistant'
import Dashboard from './pages/Dashboard'
import NotFound from './pages/NotFound'

// HashRouter so deep links (like the QR tree links) work on any static host
// without server rewrite rules.
export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="projects" element={<Projects />} />
            <Route path="projects/:id" element={<ProjectDetail />} />
            <Route path="map" element={<MapPage />} />
            <Route path="trees" element={<Trees />} />
            <Route path="trees/:id" element={<TreeProfile />} />
            <Route path="assistant" element={<Assistant />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HashRouter>
    </StoreProvider>
  )
}
