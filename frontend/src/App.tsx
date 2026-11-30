import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { CreateGamePage } from './pages/CreateGamePage'
import { GamePage } from './pages/GamePage'
import { HomePage } from './pages/HomePage'
import { ScreenPage } from './pages/ScreenPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<HomePage />} />
          <Route path="nouvelle" element={<CreateGamePage />} />
        </Route>
        <Route path="parties/:id" element={<GamePage />} />
        <Route path="ecran" element={<ScreenPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

function Shell() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col">
      <main className="flex-1 px-5 pt-10 pb-8">
        <Outlet />
      </main>
    </div>
  )
}
