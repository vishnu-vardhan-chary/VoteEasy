import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { electionAPI } from '../services/api'

const Elections = () => {
  const [elections, setElections] = useState([])
  const [filteredElections, setFilteredElections] = useState([])
  const [filter, setFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState('startTime')

  useEffect(() => {
    const fetchElections = async () => {
      try {
        let response
        switch (filter) {
          case 'ongoing':
            response = await electionAPI.getOngoing()
            break
          case 'upcoming':
            response = await electionAPI.getUpcoming()
            break
          case 'completed':
            response = await electionAPI.getCompleted()
            break
          default:
            response = await electionAPI.getAll()
        }
        setElections(response.data)
        setFilteredElections(response.data)
      } catch (error) {
        console.error('Error fetching elections:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchElections()
  }, [filter])

  useEffect(() => {
    let filtered = elections
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(election =>
        election.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        election.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Apply sorting
    filtered = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title)
        case 'startTime':
          return new Date(a.startTime) - new Date(b.startTime)
        case 'endTime':
          return new Date(a.endTime) - new Date(b.endTime)
        default:
          return 0
      }
    })

    setFilteredElections(filtered)
  }, [elections, searchTerm, sortBy])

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

  const getCandidatePreview = (candidates) => {
    if (!candidates || candidates.length === 0) return 'No candidates'
    
    const topCandidates = candidates.slice(0, 2).map(c => c.name).join(', ')
    const remaining = candidates.length - 2
    
    return remaining > 0 ? `${topCandidates} +${remaining} more` : topCandidates
  }

  const getTotalVotes = (candidates) => {
    return candidates.reduce((total, candidate) => total + (candidate.voteCount || 0), 0)
  }

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2 text-muted">Loading elections...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mt-4">
      {/* Header Section */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-3">
            <div>
              <h1 className="h2 mb-2">All Elections</h1>
              <p className="text-muted mb-0">Browse and participate in available elections</p>
            </div>
            <div className="mt-2 mt-md-0">
              <span className="badge bg-light text-dark fs-6">
                {filteredElections.length} election{filteredElections.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="row mb-4">
        <div className="col-md-8">
          <div className="d-flex flex-wrap gap-2 mb-3 mb-md-0">
            <button
              className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-outline-primary'} btn-sm`}
              onClick={() => setFilter('all')}
            >
              All Elections
            </button>
            <button
              className={`btn ${filter === 'ongoing' ? 'btn-success' : 'btn-outline-success'} btn-sm`}
              onClick={() => setFilter('ongoing')}
            >
              <i className="bi bi-play-circle me-1"></i>
              Live Now
            </button>
            <button
              className={`btn ${filter === 'upcoming' ? 'btn-info' : 'btn-outline-info'} btn-sm`}
              onClick={() => setFilter('upcoming')}
            >
              <i className="bi bi-clock me-1"></i>
              Upcoming
            </button>
            <button
              className={`btn ${filter === 'completed' ? 'btn-secondary' : 'btn-outline-secondary'} btn-sm`}
              onClick={() => setFilter('completed')}
            >
              <i className="bi bi-check-circle me-1"></i>
              Completed
            </button>
          </div>
        </div>
        <div className="col-md-4">
          <div className="d-flex gap-2">
            <div className="flex-grow-1">
              <div className="input-group input-group-sm">
                <span className="input-group-text">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search elections..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <select 
              className="form-select form-select-sm" 
              style={{width: 'auto'}}
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="startTime">Sort by Date</option>
              <option value="title">Sort by Title</option>
            </select>
          </div>
        </div>
      </div>

      {/* Elections Grid */}
      <div className="row">
        {filteredElections.length === 0 ? (
          <div className="col-12">
            <div className="card text-center py-5">
              <div className="card-body">
                <i className="bi bi-megaphone fs-1 text-muted opacity-50"></i>
                <h4 className="mt-3 text-muted">No elections found</h4>
                <p className="text-muted mb-0">
                  {searchTerm ? 'Try adjusting your search terms' : `No ${filter !== 'all' ? filter : ''} elections available`}
                </p>
              </div>
            </div>
          </div>
        ) : (
          filteredElections.map(election => (
            <div key={election.id} className="col-lg-6 col-xl-4 mb-4">
              <div className="card h-100 election-card">
                <div className="card-header bg-transparent border-bottom-0 pb-0">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="card-title mb-0 text-truncate">{election.title}</h5>
                    {getStatusBadge(election.status)}
                  </div>
                  <p className="card-text text-muted small mb-3 line-clamp-2">
                    {election.description}
                  </p>
                </div>
                
                <div className="card-body pt-0">
                  {/* Election Timeline */}
                  <div className="mb-3">
                    <div className="d-flex justify-content-between small text-muted mb-1">
                      <span>
                        <i className="bi bi-play-circle me-1"></i>
                        Starts
                      </span>
                      <span>{new Date(election.startTime).toLocaleDateString()}</span>
                    </div>
                    <div className="d-flex justify-content-between small text-muted">
                      <span>
                        <i className="bi bi-flag me-1"></i>
                        Ends
                      </span>
                      <span>{new Date(election.endTime).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Candidates Preview */}
                  <div className="mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <small className="text-muted">
                        <i className="bi bi-people me-1"></i>
                        Candidates
                      </small>
                      <small className="text-muted">
                        {election.candidates?.length || 0} candidates
                      </small>
                    </div>
                    <div className="small text-truncate text-muted">
                      {getCandidatePreview(election.candidates)}
                    </div>
                  </div>

                  {/* Vote Count for Completed Elections */}
                  {election.status === 'COMPLETED' && (
                    <div className="mb-3">
                      <small className="text-muted">
                        <i className="bi bi-graph-up me-1"></i>
                        Total Votes: {getTotalVotes(election.candidates)}
                      </small>
                    </div>
                  )}

                  {/* Action Button */}
                  <div className="d-grid">
                    <Link 
                      to={`/elections/${election.id}`} 
                      className={`btn btn-sm ${
                        election.status === 'ONGOING' ? 'btn-success' :
                        election.status === 'UPCOMING' ? 'btn-outline-info' : 'btn-outline-secondary'
                      }`}
                    >
                      {election.status === 'ONGOING' ? (
                        <>
                          <i className="bi bi-check-circle me-1"></i>
                          Vote Now
                        </>
                      ) : election.status === 'UPCOMING' ? (
                        <>
                          <i className="bi bi-eye me-1"></i>
                          View Details
                        </>
                      ) : (
                        <>
                          <i className="bi bi-bar-chart me-1"></i>
                          View Results
                        </>
                      )}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Elections