import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useCookies } from 'react-cookie'
import { electionAPI } from '../services/api'

const Dashboard = () => {
  const [cookies] = useCookies(['user'])
  const [ongoingElections, setOngoingElections] = useState([])
  const [upcomingElections, setUpcomingElections] = useState([])
  const [completedElections, setCompletedElections] = useState([])
  const [stats, setStats] = useState({
    totalElections: 0,
    ongoingCount: 0,
    upcomingCount: 0,
    completedCount: 0
  })
  const [loading, setLoading] = useState(true)

  const user = cookies.user

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [allResp, ongoingResp, upcomingResp, completedResp] = await Promise.all([
          electionAPI.getAll(),
          electionAPI.getOngoing(),
          electionAPI.getUpcoming(),
          electionAPI.getCompleted()
        ])

        const allElections = allResp.data
        setOngoingElections(ongoingResp.data)
        setUpcomingElections(upcomingResp.data)
        setCompletedElections(completedResp.data)

        setStats({
          totalElections: allElections.length,
          ongoingCount: ongoingResp.data.length,
          upcomingCount: upcomingResp.data.length,
          completedCount: completedResp.data.length
        })
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const getStatusBadge = (status) => {
    const statusConfig = {
      'ONGOING': { class: 'success', text: 'Live', icon: 'bi-play-circle' },
      'UPCOMING': { class: 'info', text: 'Upcoming', icon: 'bi-clock' },
      'COMPLETED': { class: 'secondary', text: 'Completed', icon: 'bi-check-circle' }
    }
    const config = statusConfig[status] || { class: 'secondary', text: status, icon: 'bi-question-circle' }
    
    return (
      <span className={`badge bg-${config.class} d-flex align-items-center`}>
        <i className={`${config.icon} me-1`}></i>
        {config.text}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2 text-muted">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mt-4">
      {/* Welcome Section */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card bg-gradient-primary text-white">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-md-8">
                  <h2 className="card-title mb-2">
                    Welcome back, {user?.firstName} {user?.lastName}! 👋
                  </h2>
                  <p className="card-text opacity-75 mb-0">
                    {user?.role === 'ADMIN' 
                      ? 'Manage elections and monitor voting activities.' 
                      : 'Participate in ongoing elections and make your voice heard.'}
                  </p>
                </div>
                <div className="col-md-4 text-md-end">
                  <span className="badge bg-light text-dark fs-6 p-2">
                    <i className="bi bi-person-badge me-1"></i>
                    {user?.role}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="row mb-4">
        <div className="col-md-3 col-6 mb-3">
          <div className="card card-statistic bg-primary text-white h-100">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-grow-1">
                  <h4 className="mb-0">{stats.totalElections}</h4>
                  <p className="mb-0 opacity-75">Total Elections</p>
                </div>
                <div className="flex-shrink-0">
                  <i className="bi bi-megaphone fs-1 opacity-50"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-6 mb-3">
          <div className="card card-statistic bg-success text-white h-100">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-grow-1">
                  <h4 className="mb-0">{stats.ongoingCount}</h4>
                  <p className="mb-0 opacity-75">Live Now</p>
                </div>
                <div className="flex-shrink-0">
                  <i className="bi bi-play-circle fs-1 opacity-50"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-6 mb-3">
          <div className="card card-statistic bg-info text-white h-100">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-grow-1">
                  <h4 className="mb-0">{stats.upcomingCount}</h4>
                  <p className="mb-0 opacity-75">Upcoming</p>
                </div>
                <div className="flex-shrink-0">
                  <i className="bi bi-clock fs-1 opacity-50"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-6 mb-3">
          <div className="card card-statistic bg-secondary text-white h-100">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-grow-1">
                  <h4 className="mb-0">{stats.completedCount}</h4>
                  <p className="mb-0 opacity-75">Completed</p>
                </div>
                <div className="flex-shrink-0">
                  <i className="bi bi-check-circle fs-1 opacity-50"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions for Admin */}
      {user?.role === 'ADMIN' && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="card">
              <div className="card-header bg-light">
                <h5 className="card-title mb-0">
                  <i className="bi bi-lightning me-2"></i>
                  Quick Actions
                </h5>
              </div>
              <div className="card-body">
                <div className="d-flex flex-wrap gap-2">
                  <Link to="/admin/elections/create" className="btn btn-primary">
                    <i className="bi bi-plus-circle me-1"></i>
                    Create New Election
                  </Link>
                  <Link to="/admin/elections" className="btn btn-outline-primary">
                    <i className="bi bi-gear me-1"></i>
                    Manage Elections
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ongoing Elections */}
      <div className="row">
        <div className="col-lg-6 mb-4">
          <div className="card h-100">
            <div className="card-header bg-success text-white d-flex justify-content-between align-items-center">
              <h5 className="card-title mb-0">
                <i className="bi bi-play-circle me-2"></i>
                Live Elections
              </h5>
              <span className="badge bg-light text-dark">{ongoingElections.length}</span>
            </div>
            <div className="card-body">
              {ongoingElections.length === 0 ? (
                <div className="text-center text-muted py-4">
                  <i className="bi bi-megaphone fs-1 opacity-50"></i>
                  <p className="mt-2 mb-0">No ongoing elections at the moment</p>
                </div>
              ) : (
                ongoingElections.slice(0, 3).map(election => (
                  <div key={election.id} className="card election-card mb-3 border-start border-success border-3">
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <h6 className="card-title mb-0">{election.title}</h6>
                        {getStatusBadge(election.status)}
                      </div>
                      <p className="card-text text-muted small mb-2">{election.description}</p>
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">
                          Ends: {new Date(election.endTime).toLocaleString()}
                        </small>
                        <Link 
                          to={`/elections/${election.id}`} 
                          className="btn btn-success btn-sm"
                        >
                          <i className="bi bi-arrow-right me-1"></i>
                          Vote Now
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
              {ongoingElections.length > 3 && (
                <div className="text-center mt-3">
                  <Link to="/elections" className="btn btn-outline-success btn-sm">
                    View All Live Elections
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Upcoming Elections */}
        <div className="col-lg-6 mb-4">
          <div className="card h-100">
            <div className="card-header bg-info text-white d-flex justify-content-between align-items-center">
              <h5 className="card-title mb-0">
                <i className="bi bi-clock me-2"></i>
                Upcoming Elections
              </h5>
              <span className="badge bg-light text-dark">{upcomingElections.length}</span>
            </div>
            <div className="card-body">
              {upcomingElections.length === 0 ? (
                <div className="text-center text-muted py-4">
                  <i className="bi bi-calendar fs-1 opacity-50"></i>
                  <p className="mt-2 mb-0">No upcoming elections scheduled</p>
                </div>
              ) : (
                upcomingElections.slice(0, 3).map(election => (
                  <div key={election.id} className="card election-card mb-3 border-start border-info border-3">
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <h6 className="card-title mb-0">{election.title}</h6>
                        {getStatusBadge(election.status)}
                      </div>
                      <p className="card-text text-muted small mb-2">{election.description}</p>
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">
                          Starts: {new Date(election.startTime).toLocaleString()}
                        </small>
                        <Link 
                          to={`/elections/${election.id}`} 
                          className="btn btn-outline-info btn-sm"
                        >
                          <i className="bi bi-eye me-1"></i>
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
              {upcomingElections.length > 3 && (
                <div className="text-center mt-3">
                  <Link to="/elections?filter=upcoming" className="btn btn-outline-info btn-sm">
                    View All Upcoming
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard