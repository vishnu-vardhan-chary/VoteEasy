import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useCookies } from 'react-cookie'

const Navbar = () => {
  const [cookies, setCookie, removeCookie] = useCookies(['token', 'user'])
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const user = cookies.user
  const isAuthenticated = !!cookies.token && !!user

  const handleLogout = () => {
    removeCookie('token')
    removeCookie('user')
    navigate('/login')
    setIsMenuOpen(false)
  }

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  const closeMenu = () => {
    setIsMenuOpen(false)
  }

  const isActiveRoute = (path) => {
    return location.pathname === path ? 'active' : ''
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-bold d-flex align-items-center" to="/" onClick={closeMenu}>
          <i className="bi bi-check-circle-fill me-2"></i>
          VoteEasy
        </Link>

        <button 
          className="navbar-toggler" 
          type="button" 
          onClick={toggleMenu}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className={`collapse navbar-collapse ${isMenuOpen ? 'show' : ''}`}>
          <div className="navbar-nav me-auto">
            {isAuthenticated && (
              <>
                <Link 
                  className={`nav-link ${isActiveRoute('/dashboard')}`} 
                  to="/dashboard"
                  onClick={closeMenu}
                >
                  <i className="bi bi-speedometer2 me-1"></i>
                  Dashboard
                </Link>
                <Link 
                  className={`nav-link ${isActiveRoute('/elections')}`} 
                  to="/elections"
                  onClick={closeMenu}
                >
                  <i className="bi bi-megaphone me-1"></i>
                  Elections
                </Link>
                {user?.role === 'ADMIN' && (
                  <Link 
                    className={`nav-link ${isActiveRoute('/admin/elections')}`} 
                    to="/admin/elections"
                    onClick={closeMenu}
                  >
                    <i className="bi bi-gear me-1"></i>
                    Manage Elections
                  </Link>
                )}
              </>
            )}
          </div>

          <div className="navbar-nav ms-auto">
            {isAuthenticated ? (
              <div className="nav-item dropdown">
                <a 
                  className="nav-link dropdown-toggle d-flex align-items-center" 
                  href="#" 
                  id="navbarDropdown" 
                  role="button" 
                  data-bs-toggle="dropdown" 
                  aria-expanded="false"
                >
                  <i className="bi bi-person-circle me-2"></i>
                  {user?.firstName} {user?.lastName}
                  {user?.role === 'ADMIN' && (
                    <span className="badge bg-warning ms-2">ADMIN</span>
                  )}
                </a>
                <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="navbarDropdown">
                  <li>
                    <Link className="dropdown-item" to="/profile" onClick={closeMenu}>
                      <i className="bi bi-person me-2"></i>
                      My Profile
                    </Link>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button className="dropdown-item text-danger" onClick={handleLogout}>
                      <i className="bi bi-box-arrow-right me-2"></i>
                      Logout
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="d-flex flex-column flex-lg-row">
                <Link 
                  className={`nav-link ${isActiveRoute('/login')} me-lg-2`} 
                  to="/login"
                  onClick={closeMenu}
                >
                  <i className="bi bi-box-arrow-in-right me-1"></i>
                  Login
                </Link>
                <Link 
                  className={`nav-link ${isActiveRoute('/register')}`} 
                  to="/register"
                  onClick={closeMenu}
                >
                  <i className="bi bi-person-plus me-1"></i>
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar