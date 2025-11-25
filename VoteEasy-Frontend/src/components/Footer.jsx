import React from 'react'
import { Link } from 'react-router-dom'

const Footer = () => {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-light border-top">
      <div className="container">
        <div className="row py-4 align-items-center">
          <div className="col-lg-6 col-md-6 mb-3 mb-md-0">
            <div className="d-flex align-items-center">
              <i className="bi bi-check-circle-fill text-primary me-2"></i>
              <span className="fw-bold">VoteEasy</span>
              <span className="text-muted ms-2 small">• Secure Online Voting</span>
            </div>
          </div>
          
          <div className="col-lg-6 col-md-6">
            <div className="d-flex flex-column flex-md-row justify-content-md-end align-items-center gap-3">
              <div className="d-flex gap-3">
                <Link to="/elections" className="text-muted text-decoration-none small hover-text-primary">
                  Elections
                </Link>
                <Link to="/dashboard" className="text-muted text-decoration-none small hover-text-primary">
                  Dashboard
                </Link>
                <a href="#" className="text-muted text-decoration-none small hover-text-primary">
                  Privacy
                </a>
                <a href="#" className="text-muted text-decoration-none small hover-text-primary">
                  Terms
                </a>
              </div>
              <div className="text-muted small">
                &copy; {currentYear} VoteEasy
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer