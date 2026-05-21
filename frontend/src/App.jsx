import { BrowserRouter, Routes, Route } from 'react-router-dom'
import CreateSecret from './pages/CreateSecret'
import ViewSecret from './pages/ViewSecret'
import NotFound from './pages/NotFound'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CreateSecret />} />
        <Route path="/secret/:id" element={<ViewSecret />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
