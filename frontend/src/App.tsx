import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/templates/Layout'
import { RequireAuth } from './features/auth/components/RequireAuth'
import { BillboardPage } from './pages/BillboardPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { MovieDetailPage } from './pages/MovieDetailPage'
import { MyTicketsPage } from './pages/MyTicketsPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PaymentResultPage } from './pages/PaymentResultPage'
import { PurchasesPage } from './pages/PurchasesPage'
import { RegisterPage } from './pages/RegisterPage'
import { SeatMapPage } from './pages/SeatMapPage'
import { TicketPage } from './pages/TicketPage'
import { AuditoriumsPage } from './pages/admin/AuditoriumsPage'
import { MoviesPage } from './pages/admin/MoviesPage'
import { SeatLayoutPage } from './pages/admin/SeatLayoutPage'
import { ShowtimesPage } from './pages/admin/ShowtimesPage'
import { ValidateTicketPage } from './pages/admin/ValidateTicketPage'

function App() {
  return (
    <Routes>
      {/* Sign in and sign up are full page, without the top bar (Stitch design) */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<Layout />}>
        <Route path="/status" element={<HomePage />} />
        <Route path="/" element={<BillboardPage />} />
        <Route path="/movies/:id" element={<MovieDetailPage />} />
        <Route path="/showtimes/:id/seats" element={<SeatMapPage />} />
        <Route
          path="/checkout"
          element={
            <RequireAuth>
              <CheckoutPage />
            </RequireAuth>
          }
        />
        <Route
          path="/checkout/result"
          element={
            <RequireAuth>
              <PaymentResultPage />
            </RequireAuth>
          }
        />
        <Route
          path="/purchases"
          element={
            <RequireAuth>
              <PurchasesPage />
            </RequireAuth>
          }
        />
        <Route
          path="/tickets"
          element={
            <RequireAuth>
              <MyTicketsPage />
            </RequireAuth>
          }
        />
        <Route
          path="/tickets/:bookingId"
          element={
            <RequireAuth>
              <TicketPage />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/movies"
          element={
            <RequireAuth admin>
              <MoviesPage />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/auditoriums"
          element={
            <RequireAuth admin>
              <AuditoriumsPage />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/auditoriums/:id/seats"
          element={
            <RequireAuth admin>
              <SeatLayoutPage />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/showtimes"
          element={
            <RequireAuth admin>
              <ShowtimesPage />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/validate"
          element={
            <RequireAuth admin>
              <ValidateTicketPage />
            </RequireAuth>
          }
        />
        <Route path="/admin" element={<Navigate to="/admin/movies" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
