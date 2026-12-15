import { Outlet } from 'react-router-dom'
import { Footer } from '../organisms/Footer'
import { Header } from '../organisms/Header'

// Every screen except login: top bar, page and footer
export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
