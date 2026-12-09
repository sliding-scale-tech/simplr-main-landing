import { Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import ScrollManager from './components/ScrollManager'
import Interactions from './interactions/Interactions'
import { ROUTES } from './config/site'
import Home from './pages/Home'

// One page. The old /demo page was removed (Dec 9); it and any other unknown path redirect home.
export default function App() {
  return (
    <>
      <ScrollManager />
      <Interactions />
      <Navbar />
      <Routes>
        <Route path={ROUTES.home} element={<Home />} />
        <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
      </Routes>
    </>
  )
}
