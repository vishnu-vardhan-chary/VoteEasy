import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useCookies } from 'react-cookie'
import { electionAPI, voteAPI } from '../services/api'

const ElectionDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [cookies] = useCookies(['token', 'user'])
  const [election, setElection] = useState(null)
  const [hasVoted, setHasVoted] = useState(false)
  const [selectedCandidate, setSelectedCandidate] = useState(null)
  const [loading, setLoading] = useState(true)
  const [voting, setVoting] = useState(false)
  const [message, setMessage] = useState('')
  const [exporting, setExporting] = useState(false)

  const isAuthenticated = !!cookies.token
  const user = cookies.user

  useEffect(() => {
    const fetchElectionData = async () => {
      try {
        const [electionResp, votedResp] = await Promise.all([
          electionAPI.getById(id),
          isAuthenticated ? voteAPI.hasVoted(id) : Promise.resolve({ data: false })
        ])
        
        setElection(electionResp.data)
        setHasVoted(votedResp.data)
      } catch (error) {
        console.error('Error fetching election data:', error)
        setMessage('Error loading election details')
      } finally {
        setLoading(false)
      }
    }

    fetchElectionData()
  }, [id, isAuthenticated])

  // Add export function
  const handleExport = async (format) => {
    setExporting(true)
    try {
      const response = await electionAPI.exportResults(id, format)
      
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
      
      link.download = `election-${id}-results.${extensions[format] || 'file'}`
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

  const handleVote = async () => {
    if (!selectedCandidate) {
      setMessage('Please select a candidate to vote for')
      return
    }

    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    setVoting(true)
    setMessage('')

    try {
      console.log('Casting vote for candidate:', selectedCandidate, 'in election:', id)
      
      const voteData = {
        electionId: parseInt(id),
        candidateId: parseInt(selectedCandidate)
      }
      
      console.log('Vote data:', voteData)
      
      const response = await voteAPI.castVote(voteData)
      console.log('Vote response:', response.data)
      
      setHasVoted(true)
      setMessage('Your vote has been cast successfully!')
      
      // Refresh election data to get updated vote counts
      const electionResp = await electionAPI.getById(id)
      setElection(electionResp.data)
      
      // Clear selected candidate
      setSelectedCandidate(null)
      
    } catch (error) {
      console.error('Vote error:', error)
      setMessage(error.response?.data?.message || 'Failed to cast vote. Please try again.')
    } finally {
      setVoting(false)
    }
  }

  const getStatusConfig = (status) => {
    const configs = {
      'ONGOING': { class: 'success', text: 'Live Election', icon: 'bi-play-circle' },
      'UPCOMING': { class: 'info', text: 'Upcoming Election', icon: 'bi-clock' },
      'COMPLETED': { class: 'secondary', text: 'Completed Election', icon: 'bi-check-circle' }
    }
    return configs[status] || { class: 'secondary', text: status, icon: 'bi-question-circle' }
  }

  const getTotalVotes = () => {
    return election?.candidates?.reduce((total, candidate) => total + (candidate.voteCount || 0), 0) || 0
  }

  const getWinningCandidate = () => {
    if (!election?.candidates?.length) return null
    return election.candidates.reduce((prev, current) => 
      (prev.voteCount || 0) > (current.voteCount || 0) ? prev : current
    )
  }

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2 text-muted">Loading election details...</p>
        </div>
      </div>
    )
  }

  if (!election) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">
          <i className="bi bi-exclamation-triangle me-2"></i>
          Election not found or you don't have permission to view it.
        </div>
      </div>
    )
  }

  const statusConfig = getStatusConfig(election.status)
  const totalVotes = getTotalVotes()
  const winningCandidate = getWinningCandidate()

  return (
    <div className="container mt-4">
      {/* Election Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center">
                <div className="flex-grow-1">
                  <div className="d-flex align-items-center mb-2">
                    <span className={`badge bg-${statusConfig.class} me-2`}>
                      <i className={`${statusConfig.icon} me-1`}></i>
                      {statusConfig.text}
                    </span>
                    {election.status === 'COMPLETED' && winningCandidate && (
                      <span className="badge bg-warning">
                        <i className="bi bi-trophy me-1"></i>
                        Winner: {winningCandidate.name}
                      </span>
                    )}
                  </div>
                  <h1 className="h2 mb-2">{election.title}</h1>
                  <p className="text-muted mb-0">{election.description}</p>
                </div>
                {election.status === 'COMPLETED' && (
                  <div className="mt-3 mt-md-0 text-md-end">
                    <div className="text-primary fw-bold fs-4">{totalVotes}</div>
                    <small className="text-muted">Total Votes Cast</small>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        {/* Main Content - Candidates */}
        <div className="col-lg-8">
          <div className="card">
            <div className="card-header bg-light">
              <h5 className="card-title mb-0">
                <i className="bi bi-people me-2"></i>
                {election.status === 'COMPLETED' ? 'Election Results' : 'Candidates'}
              </h5>
            </div>
            <div className="card-body">
              {message && (
                <div className={`alert ${message.includes('successfully') ? 'alert-success' : 'alert-danger'} d-flex align-items-center`}>
                  <i className={`bi ${message.includes('successfully') ? 'bi-check-circle' : 'bi-exclamation-triangle'} me-2`}></i>
                  {message}
                </div>
              )}

              {election.candidates?.map(candidate => {
                const votePercentage = totalVotes > 0 ? ((candidate.voteCount || 0) / totalVotes * 100).toFixed(1) : 0
                const isWinner = election.status === 'COMPLETED' && winningCandidate?.id === candidate.id
                
                return (
                  <div 
                    key={candidate.id} 
                    className={`card candidate-card mb-3 ${selectedCandidate === candidate.id ? 'selected' : ''} ${
                      isWinner ? 'border-warning border-2' : ''
                    }`}
                    onClick={() => election.status === 'ONGOING' && !hasVoted && setSelectedCandidate(candidate.id)}
                  >
                    <div className="card-body">
                      <div className="row align-items-center">
                        <div className="col-md-8">
                          <div className="d-flex align-items-start mb-2">
                            <div className="flex-grow-1">
                              <h6 className="card-title mb-1 d-flex align-items-center">
                                {candidate.name}
                                {isWinner && (
                                  <span className="badge bg-warning ms-2">
                                    <i className="bi bi-trophy me-1"></i>
                                    Winner
                                  </span>
                                )}
                              </h6>
                              <p className="card-text text-muted small mb-2">{candidate.description}</p>
                            </div>
                            {election.status === 'ONGOING' && isAuthenticated && !hasVoted && (
                              <div className="flex-shrink-0 ms-3">
                                <input
                                  type="radio"
                                  name="candidate"
                                  value={candidate.id}
                                  checked={selectedCandidate === candidate.id}
                                  onChange={(e) => setSelectedCandidate(parseInt(e.target.value))}
                                  className="form-check-input"
                                  style={{width: '1.2em', height: '1.2em'}}
                                />
                              </div>
                            )}
                          </div>

                          {/* Vote Progress Bar for Completed Elections */}
                          {election.status === 'COMPLETED' && (
                            <div className="mt-2">
                              <div className="d-flex justify-content-between align-items-center mb-1">
                                <small className="text-muted">
                                  {candidate.voteCount || 0} votes
                                </small>
                                <small className="text-muted fw-bold">
                                  {votePercentage}%
                                </small>
                              </div>
                              <div className="vote-progress">
                                <div 
                                  className="vote-progress-bar" 
                                  style={{width: `${votePercentage}%`}}
                                ></div>
                              </div>
                            </div>
                          )}
                        </div>
                        
                        {/* Vote Count Display */}
                        <div className="col-md-4 text-md-end">
                          {election.status === 'COMPLETED' ? (
                            <div className="text-center">
                              <div className="text-primary fw-bold fs-4">{candidate.voteCount || 0}</div>
                              <small className="text-muted">Votes</small>
                            </div>
                          ) : (
                            <div className="text-center">
                              <div className="text-muted fw-bold fs-6">Candidate</div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}

              {/* Voting Controls */}
              {election.status === 'ONGOING' && isAuthenticated && (
                <div className="mt-4">
                  {hasVoted ? (
                    <div className="alert alert-info d-flex align-items-center">
                      <i className="bi bi-check-circle me-2"></i>
                      You have already voted in this election. Thank you for participating!
                    </div>
                  ) : (
                    <div className="d-flex flex-column flex-sm-row gap-2">
                      <button
                        onClick={handleVote}
                        disabled={!selectedCandidate || voting}
                        className="btn btn-success btn-lg flex-grow-1"
                      >
                        {voting ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                            Casting Vote...
                          </>
                        ) : (
                          <>
                            <i className="bi bi-check-circle me-2"></i>
                            Cast Your Vote
                          </>
                        )}
                      </button>
                      {selectedCandidate && (
                        <button
                          onClick={() => setSelectedCandidate(null)}
                          className="btn btn-outline-secondary"
                        >
                          <i className="bi bi-x-circle me-1"></i>
                          Clear Selection
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {election.status === 'ONGOING' && !isAuthenticated && (
                <div className="alert alert-warning d-flex align-items-center">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  Please <a href="/login" className="alert-link">login</a> to vote in this election.
                </div>
              )}

              {election.status === 'UPCOMING' && (
                <div className="alert alert-info d-flex align-items-center">
                  <i className="bi bi-clock me-2"></i>
                  Voting will begin on {new Date(election.startTime).toLocaleString()}
                </div>
              )}

              {election.status === 'COMPLETED' && (
                <div className="alert alert-secondary d-flex align-items-center">
                  <i className="bi bi-check-circle me-2"></i>
                  This election has ended. Thank you to everyone who participated!
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar - Election Info */}
        <div className="col-lg-4">
          <div className="card">
            <div className="card-header bg-light">
              <h6 className="card-title mb-0">
                <i className="bi bi-info-circle me-2"></i>
                Election Information
              </h6>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <strong>Election Timeline</strong>
                <div className="mt-2">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <small className="text-muted">Start Time:</small>
                    <small className="fw-semibold">{new Date(election.startTime).toLocaleString()}</small>
                  </div>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <small className="text-muted">End Time:</small>
                    <small className="fw-semibold">{new Date(election.endTime).toLocaleString()}</small>
                  </div>
                  <div className="d-flex justify-content-between align-items-center">
                    <small className="text-muted">Duration:</small>
                    <small className="fw-semibold">
                      {Math.ceil((new Date(election.endTime) - new Date(election.startTime)) / (1000 * 60 * 60 * 24))} days
                    </small>
                  </div>
                </div>
              </div>

              <hr />

              <div className="mb-3">
                <strong>Statistics</strong>
                <div className="mt-2">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <small className="text-muted">Total Candidates:</small>
                    <small className="fw-semibold">{election.candidates?.length || 0}</small>
                  </div>
                  {election.status === 'COMPLETED' && (
                    <div className="d-flex justify-content-between align-items-center">
                      <small className="text-muted">Total Votes:</small>
                      <small className="fw-semibold">{totalVotes}</small>
                    </div>
                  )}
                </div>
              </div>

              <hr />

              <div>
                <strong>Election ID</strong>
                <div className="mt-1">
                  <code className="text-muted">#{election.id}</code>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card mt-3">
            <div className="card-body">
              <h6 className="card-title">Quick Actions</h6>
              <div className="d-grid gap-2">
                <button 
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => navigate('/elections')}
                >
                  <i className="bi bi-arrow-left me-1"></i>
                  Back to Elections
                </button>
                
                {/* Export Results for Completed Elections */}
                {election.status === 'COMPLETED' && (
                  <div className="dropdown">
                    <button 
                      className="btn btn-outline-success btn-sm dropdown-toggle w-100"
                      type="button"
                      data-bs-toggle="dropdown"
                      disabled={exporting}
                    >
                      {exporting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                          Exporting...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-download me-1"></i>
                          Export Results
                        </>
                      )}
                    </button>
                    <ul className="dropdown-menu">
                      <li>
                        <button 
                          className="dropdown-item"
                          onClick={() => handleExport('PDF')}
                          disabled={exporting}
                        >
                          <i className="bi bi-file-pdf text-danger me-2"></i>
                          Export as PDF
                        </button>
                      </li>
                      <li>
                        <button 
                          className="dropdown-item"
                          onClick={() => handleExport('EXCEL')}
                          disabled={exporting}
                        >
                          <i className="bi bi-file-spreadsheet text-success me-2"></i>
                          Export as Excel
                        </button>
                      </li>
                      <li>
                        <button 
                          className="dropdown-item"
                          onClick={() => handleExport('CSV')}
                          disabled={exporting}
                        >
                          <i className="bi bi-file-text text-primary me-2"></i>
                          Export as CSV
                        </button>
                      </li>
                    </ul>
                  </div>
                )}
                
                {user?.role === 'ADMIN' && (
                  <button 
                    className="btn btn-outline-warning btn-sm"
                    onClick={() => navigate(`/admin/elections/edit/${election.id}`)}
                  >
                    <i className="bi bi-pencil me-1"></i>
                    Edit Election
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ElectionDetail