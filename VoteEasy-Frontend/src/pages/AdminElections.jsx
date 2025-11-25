import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { electionAPI } from '../services/api'

const AdminElections = () => {
  const [elections, setElections] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [message, setMessage] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    fetchElections()
  }, [])

  const fetchElections = async () => {
    try {
      const response = await electionAPI.getAll()
      setElections(response.data)
    } catch (error) {
      console.error('Error fetching elections:', error)
      setMessage('Failed to load elections')
    } finally {
      setLoading(false)
    }
  }

  // Add export function
  const handleExport = async (electionId, format) => {
    setExporting(true)
    try {
      const response = await electionAPI.exportResults(electionId, format)
      
      // Create blob and download
      const blob = new Blob([response.data])
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      
      // Set filename based on format
      const extensions = {
        'PDF': 'pdf',
        'EXCEL': 'xlsx',
        'CSV': 'csv'
      }
      
      link.download = `election-${electionId}-results.${extensions[format] || 'file'}`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      
      setMessage(`Results exported successfully as ${format}`)
    } catch (error) {
      console.error('Export error:', error)
      setMessage('Failed to export results')
    } finally {
      setExporting(false)
    }
  }

  const handleDelete = async (electionId) => {
    setDeleting(true)
    try {
      await electionAPI.delete(electionId)
      setMessage('Election deleted successfully')
      setDeleteConfirm(null)
      // Refresh the elections list
      fetchElections()
    } catch (error) {
      console.error('Error deleting election:', error)
      setMessage(error.response?.data?.message || 'Failed to delete election')
    } finally {
      setDeleting(false)
    }
  }

  const canDeleteElection = (election) => {
    // Only allow deletion of upcoming elections or elections with no votes
    if (election.status === 'UPCOMING') return true
    
    if (election.status === 'ONGOING' || election.status === 'COMPLETED') {
      const totalVotes = getTotalVotes(election.candidates)
      return totalVotes === 0
    }
    
    return false
  }

  const getDeleteTooltip = (election) => {
    if (election.status === 'ONGOING') return 'Cannot delete ongoing election'
    if (election.status === 'COMPLETED') {
      const totalVotes = getTotalVotes(election.candidates)
      if (totalVotes > 0) return 'Cannot delete election with votes'
    }
    return 'Delete election'
  }

  const filteredElections = elections.filter(election => {
    const matchesSearch = election.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         election.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || election.status === statusFilter.toUpperCase()
    return matchesSearch && matchesStatus
  })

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

  const getTotalVotes = (candidates) => {
    return candidates.reduce((total, candidate) => total + (candidate.voteCount || 0), 0)
  }

  const getElectionStats = () => {
    const total = elections.length
    const ongoing = elections.filter(e => e.status === 'ONGOING').length
    const upcoming = elections.filter(e => e.status === 'UPCOMING').length
    const completed = elections.filter(e => e.status === 'COMPLETED').length
    
    return { total, ongoing, upcoming, completed }
  }

  const stats = getElectionStats()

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
              <h1 className="h2 mb-2">Manage Elections</h1>
              <p className="text-muted mb-0">Create and manage all elections in the system</p>
            </div>
            <Link to="/admin/elections/create" className="btn btn-primary mt-2 mt-md-0">
              <i className="bi bi-plus-circle me-2"></i>
              Create New Election
            </Link>
          </div>
        </div>
      </div>

      {/* Message Alert */}
      {message && (
        <div className={`alert ${message.includes('successfully') ? 'alert-success' : 'alert-danger'} alert-dismissible fade show`}>
          <i className={`bi ${message.includes('successfully') ? 'bi-check-circle' : 'bi-exclamation-triangle'} me-2`}></i>
          {message}
          <button type="button" className="btn-close" onClick={() => setMessage('')}></button>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="row mb-4">
        <div className="col-md-3 col-6 mb-3">
          <div className="card card-statistic bg-primary text-white h-100">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-grow-1">
                  <h4 className="mb-0">{stats.total}</h4>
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
                  <h4 className="mb-0">{stats.ongoing}</h4>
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
                  <h4 className="mb-0">{stats.upcoming}</h4>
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
                  <h4 className="mb-0">{stats.completed}</h4>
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

      {/* Filters and Search */}
      <div className="row mb-4">
        <div className="col-md-8">
          <div className="d-flex flex-wrap gap-2 mb-3 mb-md-0">
            <button
              className={`btn ${statusFilter === 'all' ? 'btn-primary' : 'btn-outline-primary'} btn-sm`}
              onClick={() => setStatusFilter('all')}
            >
              All Elections
            </button>
            <button
              className={`btn ${statusFilter === 'ongoing' ? 'btn-success' : 'btn-outline-success'} btn-sm`}
              onClick={() => setStatusFilter('ongoing')}
            >
              Live Now
            </button>
            <button
              className={`btn ${statusFilter === 'upcoming' ? 'btn-info' : 'btn-outline-info'} btn-sm`}
              onClick={() => setStatusFilter('upcoming')}
            >
              Upcoming
            </button>
            <button
              className={`btn ${statusFilter === 'completed' ? 'btn-secondary' : 'btn-outline-secondary'} btn-sm`}
              onClick={() => setStatusFilter('completed')}
            >
              Completed
            </button>
          </div>
        </div>
        <div className="col-md-4">
          <div className="input-group">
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
      </div>

      {/* Elections Table */}
      <div className="card">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Start Time</th>
                  <th>End Time</th>
                  <th>Candidates</th>
                  <th>Total Votes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredElections.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-4">
                      <i className="bi bi-megaphone fs-1 text-muted opacity-50"></i>
                      <p className="mt-2 text-muted mb-0">No elections found</p>
                      {searchTerm && (
                        <p className="text-muted">Try adjusting your search terms</p>
                      )}
                    </td>
                  </tr>
                ) : (
                  filteredElections.map(election => (
                    <tr key={election.id}>
                      <td>
                        <div>
                          <div className="fw-semibold">{election.title}</div>
                          <small className="text-muted text-truncate d-block" style={{maxWidth: '200px'}}>
                            {election.description}
                          </small>
                        </div>
                      </td>
                      <td>{getStatusBadge(election.status)}</td>
                      <td>
                        <small>
                          {new Date(election.startTime).toLocaleDateString()}
                          <br />
                          <span className="text-muted">{new Date(election.startTime).toLocaleTimeString()}</span>
                        </small>
                      </td>
                      <td>
                        <small>
                          {new Date(election.endTime).toLocaleDateString()}
                          <br />
                          <span className="text-muted">{new Date(election.endTime).toLocaleTimeString()}</span>
                        </small>
                      </td>
                      <td>
                        <span className="badge bg-light text-dark">
                          {election.candidates?.length || 0}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${getTotalVotes(election.candidates) > 0 ? 'bg-success' : 'bg-light text-dark'}`}>
                          {getTotalVotes(election.candidates)}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <Link 
                            to={`/admin/elections/edit/${election.id}`}
                            className="btn btn-outline-primary btn-sm"
                            title="Edit Election"
                          >
                            <i className="bi bi-pencil"></i>
                          </Link>
                          <Link 
                            to={`/elections/${election.id}`}
                            className="btn btn-outline-info btn-sm"
                            title="View Election"
                          >
                            <i className="bi bi-eye"></i>
                          </Link>
                          
                          {/* Export Dropdown - Only for completed elections */}
                          {election.status === 'COMPLETED' && (
                            <div className="dropdown">
                              <button 
                                className="btn btn-outline-success btn-sm dropdown-toggle"
                                type="button"
                                data-bs-toggle="dropdown"
                                title="Export Results"
                                disabled={exporting}
                              >
                                <i className="bi bi-download"></i>
                              </button>
                              <ul className="dropdown-menu">
                                <li>
                                  <button 
                                    className="dropdown-item"
                                    onClick={() => handleExport(election.id, 'PDF')}
                                    disabled={exporting}
                                  >
                                    <i className="bi bi-file-pdf text-danger me-2"></i>
                                    Export as PDF
                                  </button>
                                </li>
                                <li>
                                  <button 
                                    className="dropdown-item"
                                    onClick={() => handleExport(election.id, 'EXCEL')}
                                    disabled={exporting}
                                  >
                                    <i className="bi bi-file-spreadsheet text-success me-2"></i>
                                    Export as Excel
                                  </button>
                                </li>
                                <li>
                                  <button 
                                    className="dropdown-item"
                                    onClick={() => handleExport(election.id, 'CSV')}
                                    disabled={exporting}
                                  >
                                    <i className="bi bi-file-text text-primary me-2"></i>
                                    Export as CSV
                                  </button>
                                </li>
                              </ul>
                            </div>
                          )}
                          
                          <button
                            className={`btn btn-outline-danger btn-sm ${!canDeleteElection(election) ? 'disabled' : ''}`}
                            title={getDeleteTooltip(election)}
                            onClick={() => canDeleteElection(election) && setDeleteConfirm(election.id)}
                            disabled={!canDeleteElection(election)}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Delete Confirmation Modal */}
          {deleteConfirm && (
            <div className="modal fade show" style={{display: 'block', backgroundColor: 'rgba(0,0,0,0.5)'}}>
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">Confirm Delete</h5>
                    <button 
                      type="button" 
                      className="btn-close" 
                      onClick={() => setDeleteConfirm(null)}
                      disabled={deleting}
                    ></button>
                  </div>
                  <div className="modal-body">
                    <p>Are you sure you want to delete this election? This action cannot be undone.</p>
                    <div className="alert alert-warning">
                      <i className="bi bi-exclamation-triangle me-2"></i>
                      <strong>Warning:</strong> Deleting an election will remove all associated data including candidates.
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button 
                      type="button" 
                      className="btn btn-secondary" 
                      onClick={() => setDeleteConfirm(null)}
                      disabled={deleting}
                    >
                      Cancel
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-danger" 
                      onClick={() => handleDelete(deleteConfirm)}
                      disabled={deleting}
                    >
                      {deleting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                          Deleting...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-trash me-1"></i>
                          Delete Election
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Empty State with CTA */}
          {elections.length === 0 && (
            <div className="text-center py-5">
              <i className="bi bi-megaphone fs-1 text-muted opacity-50 mb-3"></i>
              <h4 className="text-muted">No elections created yet</h4>
              <p className="text-muted mb-4">Create your first election to get started with VoteEasy</p>
              <Link to="/admin/elections/create" className="btn btn-primary btn-lg">
                <i className="bi bi-plus-circle me-2"></i>
                Create Your First Election
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AdminElections