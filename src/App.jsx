import { useState } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './components/Home'
import Login from './components/Login'
import Registration from './components/Registration'
import Dashboard from './components/Dashboard'
import ReportLost from './components/ReportLost'
import ReportFound from './components/ReportFound'
import SearchItems from './components/SearchItems'
import MyReports from './components/MyReports'
import MyClaims from './components/MyClaims'
import AdminDashboard from './components/AdminDashboard'
import ManageReports from './components/ManageReports'
import ManageClaims from './components/ManageClaims'
import './App.css'

function App() {
  const [page, setPage] = useState('home')
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('user') || 'null') } catch { return null } })
  const [searchQuery, setSearchQuery] = useState('')
  const isAdmin = user?.role === 'admin' || user?.isAdmin === true

  // Where "Back" should go: admins back to admin, students back to dashboard
  const goHome = () => setPage(isAdmin ? 'admin' : 'dashboard')

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    setPage('home')
  }

  const handleLoginSuccess = (d) => {
    setUser(d)
    localStorage.setItem('user', JSON.stringify(d))
    // FIX: admins land on admin dashboard, students on student dashboard
    setPage(d?.role === 'admin' || d?.isAdmin === true ? 'admin' : 'dashboard')
  }

  const denied = (
    <div style={{ textAlign: 'center', padding: '50px' }}>
      <h2>⛔ Access Denied</h2>
      <p>You must be logged in as an admin to view this page.</p>
      <button onClick={() => setPage('dashboard')}>Go to Dashboard</button>
    </div>
  )

  return (
    <div>
      <Navbar onNavigate={setPage} searchQuery={searchQuery} setSearchQuery={setSearchQuery} user={user} onLogout={handleLogout} />
      {page === 'home' && <Home onNavigate={setPage} />}
      {page === 'login' && <Login onBack={() => setPage('home')} onGoRegister={() => setPage('register')} onLoginSuccess={handleLoginSuccess} />}
      {page === 'register' && <Registration onBack={() => setPage('home')} onGoLogin={() => setPage('login')} />}
      {page === 'dashboard' && <Dashboard userName={user?.name} user={user} onNavigate={setPage} onLogout={handleLogout} />}
      {(page === 'report-lost' || page === 'reportLost') && <ReportLost onBack={goHome} onNavigate={setPage} />}
      {(page === 'report-found' || page === 'reportFound') && <ReportFound onBack={goHome} onNavigate={setPage} />}
      {page === 'search' && <SearchItems onBack={goHome} onNavigate={setPage} initialSearch={searchQuery} />}
      {page === 'my-reports' && <MyReports onBack={goHome} onNavigate={setPage} />}
      {page === 'my-claims' && <MyClaims onBack={goHome} onNavigate={setPage} />}
      {page === 'admin' && (isAdmin ? <AdminDashboard onBack={() => setPage('dashboard')} onNavigate={setPage} /> : denied)}
      {page === 'manage-reports' && (isAdmin ? <ManageReports onBack={() => setPage('admin')} onNavigate={setPage} /> : denied)}
      {page === 'manage-claims' && (isAdmin ? <ManageClaims onBack={() => setPage('admin')} onNavigate={setPage} /> : denied)}
      <Footer />
    </div>
  )
}
export default App