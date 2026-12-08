import './Premium.css'
import AdminApp from './admin/AdminApp'
import AdminRegister from './admin/AdminRegister'
import CustomerAuth from './auth/CustomerAuth'
import BookingConfirmation from './auth/BookingConfirmation'
import CustomerAccount from './auth/CustomerAccount'

import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Rooms from './components/Rooms'
import Packages from './components/Packages'
import Dining from './components/Dining'
import Booking from './components/Booking'
import Amenities from './components/Amenities'
import Gallery from './components/Gallery'
import FAQ from './components/FAQ'
import Contact from './components/Contact'
import Footer from './components/Footer'

function PublicSite() {
  return (
    <div className="app">
      <Navbar />
      <Hero />
      <About />
      <Rooms />
      <Packages />
      <Dining />
      <Booking />
      <Amenities />
      <Gallery />
      <FAQ />
      <Contact />
      <Footer />
    </div>
  )
}

function App() {
  if (window.location.pathname === '/admin/register') return <AdminRegister />
  if (window.location.pathname === '/login') return <CustomerAuth mode="login" />
  if (window.location.pathname === '/register') return <CustomerAuth mode="register" />
  if (window.location.pathname === '/booking/confirm') return <BookingConfirmation />
  if (window.location.pathname === '/account') return <CustomerAccount />
  const isAdminRoute = window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/')
  return isAdminRoute ? <AdminApp /> : <PublicSite />
}

export default App