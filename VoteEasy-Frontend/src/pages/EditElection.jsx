import React, { useState, useEffect } from 'react'
import { Formik, Form, Field, FieldArray, ErrorMessage } from 'formik'
import { useNavigate, useParams } from 'react-router-dom'
import { electionAPI } from '../services/api'

const EditElection = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [election, setElection] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchElection = async () => {
      try {
        const response = await electionAPI.getById(id)
        setElection(response.data)
      } catch (error) {
        console.error('Error fetching election:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchElection()
  }, [id])

  const formatDateForInput = (dateString) => {
    const date = new Date(dateString)
    return date.toISOString().slice(0, 16)
  }

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2 text-muted">Loading election...</p>
        </div>
      </div>
    )
  }

  if (!election) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">
          <i className="bi bi-exclamation-triangle me-2"></i>
          Election not found or you don't have permission to edit it.
        </div>
      </div>
    )
  }

  // Check if election can be edited (only upcoming elections should be editable)
  const canEdit = election.status === 'UPCOMING'
  const now = new Date()
  const startTime = new Date(election.startTime)
  const isElectionStarted = now > startTime

  return (
    <div className="container mt-4">
      {/* Header Section */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h2 mb-2">Edit Election</h1>
              <p className="text-muted mb-0">Update election details and candidates</p>
            </div>
            <button 
              className="btn btn-outline-secondary"
              onClick={() => navigate('/admin/elections')}
            >
              <i className="bi bi-arrow-left me-1"></i>
              Back to Elections
            </button>
          </div>
        </div>
      </div>

      {!canEdit && (
        <div className="alert alert-warning">
          <i className="bi bi-exclamation-triangle me-2"></i>
          <strong>Note:</strong> This election {isElectionStarted ? 'has already started' : 'is completed'} and cannot be edited. 
          You can only edit upcoming elections.
        </div>
      )}

      <Formik
        initialValues={{
          title: election.title,
          description: election.description,
          startTime: formatDateForInput(election.startTime),
          endTime: formatDateForInput(election.endTime),
          candidates: election.candidates || []
        }}
        validate={values => {
          const errors = {}
          
          if (!values.title) errors.title = 'Election title is required'
          if (!values.description) errors.description = 'Description is required'
          if (!values.startTime) errors.startTime = 'Start time is required'
          if (!values.endTime) errors.endTime = 'End time is required'
          
          if (values.startTime && values.endTime) {
            const start = new Date(values.startTime)
            const end = new Date(values.endTime)
            
            if (end <= start) {
              errors.endTime = 'End time must be after start time'
            }
          }

          if (!values.candidates || values.candidates.length === 0) {
            errors.candidates = 'At least one candidate is required'
          } else {
            values.candidates.forEach((candidate, index) => {
              if (!candidate.name) {
                errors.candidates = errors.candidates || []
                errors.candidates[index] = { name: 'Candidate name is required' }
              }
              if (!candidate.description) {
                errors.candidates = errors.candidates || []
                errors.candidates[index] = { 
                  ...errors.candidates[index],
                  description: 'Candidate description is required'
                }
              }
            })
          }

          return errors
        }}
        onSubmit={async (values, { setSubmitting, setStatus }) => {
          try {
            // Format dates for backend
            const submissionData = {
              ...values,
              startTime: new Date(values.startTime).toISOString(),
              endTime: new Date(values.endTime).toISOString()
            }
            
            await electionAPI.update(id, submissionData)
            navigate('/admin/elections?message=Election updated successfully')
          } catch (error) {
            setStatus(error.response?.data?.message || 'Failed to update election. Please try again.')
          }
          setSubmitting(false)
        }}
      >
        {({ values, isSubmitting, status, setFieldValue }) => (
          <Form>
            {status && (
              <div className="alert alert-danger d-flex align-items-center">
                <i className="bi bi-exclamation-triangle me-2"></i>
                {status}
              </div>
            )}

            <div className="row">
              <div className="col-lg-8">
                {/* Election Details Card */}
                <div className="card mb-4">
                  <div className="card-header bg-primary text-white">
                    <h5 className="card-title mb-0">
                      <i className="bi bi-info-circle me-2"></i>
                      Election Details
                    </h5>
                  </div>
                  <div className="card-body">
                    <div className="mb-3">
                      <label htmlFor="title" className="form-label">
                        Election Title <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text">
                          <i className="bi bi-megaphone"></i>
                        </span>
                        <Field 
                          type="text" 
                          name="title" 
                          className="form-control" 
                          placeholder="Enter election title"
                          disabled={!canEdit}
                        />
                      </div>
                      <ErrorMessage name="title" component="div" className="text-danger small mt-1" />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="description" className="form-label">
                        Description <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text">
                          <i className="bi bi-text-paragraph"></i>
                        </span>
                        <Field 
                          as="textarea" 
                          name="description" 
                          className="form-control" 
                          rows="4"
                          placeholder="Describe the purpose and scope of this election..."
                          disabled={!canEdit}
                        />
                      </div>
                      <ErrorMessage name="description" component="div" className="text-danger small mt-1" />
                    </div>

                    <div className="row">
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label htmlFor="startTime" className="form-label">
                            Start Time <span className="text-danger">*</span>
                          </label>
                          <div className="input-group">
                            <span className="input-group-text">
                              <i className="bi bi-play-circle"></i>
                            </span>
                            <Field 
                              type="datetime-local" 
                              name="startTime" 
                              className="form-control" 
                              disabled={!canEdit}
                            />
                          </div>
                          <ErrorMessage name="startTime" component="div" className="text-danger small mt-1" />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label htmlFor="endTime" className="form-label">
                            End Time <span className="text-danger">*</span>
                          </label>
                          <div className="input-group">
                            <span className="input-group-text">
                              <i className="bi bi-flag"></i>
                            </span>
                            <Field 
                              type="datetime-local" 
                              name="endTime" 
                              className="form-control" 
                              disabled={!canEdit}
                            />
                          </div>
                          <ErrorMessage name="endTime" component="div" className="text-danger small mt-1" />
                        </div>
                      </div>
                    </div>

                    {/* Election Duration Preview */}
                    {values.startTime && values.endTime && (
                      <div className="alert alert-info">
                        <div className="d-flex align-items-center">
                          <i className="bi bi-clock me-2"></i>
                          <div>
                            <strong>Election Duration:</strong>{' '}
                            {Math.ceil((new Date(values.endTime) - new Date(values.startTime)) / (1000 * 60 * 60 * 24))} days
                            <br />
                            <small className="text-muted">
                              From {new Date(values.startTime).toLocaleString()} to {new Date(values.endTime).toLocaleString()}
                            </small>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Candidates Card */}
                <div className="card">
                  <div className="card-header bg-success text-white d-flex justify-content-between align-items-center">
                    <h5 className="card-title mb-0">
                      <i className="bi bi-people me-2"></i>
                      Candidates
                    </h5>
                    <span className="badge bg-light text-dark">{values.candidates.length} candidate(s)</span>
                  </div>
                  <div className="card-body">
                    <FieldArray name="candidates">
                      {({ push, remove }) => (
                        <div>
                          {values.candidates.map((candidate, index) => (
                            <div key={index} className="card mb-3 border-success">
                              <div className="card-body">
                                <div className="d-flex justify-content-between align-items-start mb-3">
                                  <h6 className="card-title mb-0 text-success">
                                    <i className="bi bi-person me-1"></i>
                                    Candidate #{index + 1}
                                    {candidate.voteCount > 0 && (
                                      <span className="badge bg-warning ms-2">
                                        {candidate.voteCount} votes
                                      </span>
                                    )}
                                  </h6>
                                  {canEdit && (
                                    <button
                                      type="button"
                                      className="btn btn-outline-danger btn-sm"
                                      onClick={() => remove(index)}
                                      disabled={candidate.voteCount > 0}
                                    >
                                      <i className="bi bi-trash"></i>
                                    </button>
                                  )}
                                </div>

                                {candidate.voteCount > 0 && (
                                  <div className="alert alert-warning small">
                                    <i className="bi bi-info-circle me-1"></i>
                                    This candidate has received votes and cannot be removed.
                                  </div>
                                )}

                                <div className="row">
                                  <div className="col-md-6">
                                    <div className="mb-3">
                                      <label className="form-label">
                                        Candidate Name <span className="text-danger">*</span>
                                      </label>
                                      <Field 
                                        type="text"
                                        name={`candidates.${index}.name`}
                                        className="form-control"
                                        placeholder="Enter candidate name"
                                        disabled={!canEdit || candidate.voteCount > 0}
                                      />
                                      <ErrorMessage 
                                        name={`candidates.${index}.name`} 
                                        component="div" 
                                        className="text-danger small mt-1" 
                                      />
                                    </div>
                                  </div>
                                  <div className="col-md-6">
                                    <div className="mb-3">
                                      <label className="form-label">
                                        Description <span className="text-danger">*</span>
                                      </label>
                                      <Field 
                                        as="textarea"
                                        name={`candidates.${index}.description`}
                                        className="form-control"
                                        rows="2"
                                        placeholder="Brief description about the candidate"
                                        disabled={!canEdit || candidate.voteCount > 0}
                                      />
                                      <ErrorMessage 
                                        name={`candidates.${index}.description`} 
                                        component="div" 
                                        className="text-danger small mt-1" 
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}

                          {canEdit && (
                            <>
                              <button
                                type="button"
                                className="btn btn-outline-success"
                                onClick={() => push({ name: '', description: '' })}
                              >
                                <i className="bi bi-plus-circle me-1"></i>
                                Add Another Candidate
                              </button>

                              {values.candidates.length === 0 && (
                                <div className="alert alert-warning">
                                  <i className="bi bi-exclamation-triangle me-2"></i>
                                  At least one candidate is required.
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </FieldArray>
                  </div>
                </div>
              </div>

              {/* Sidebar - Summary & Actions */}
              <div className="col-lg-4">
                <div className="card sticky-top" style={{top: '100px'}}>
                  <div className="card-header bg-light">
                    <h6 className="card-title mb-0">
                      <i className="bi bi-check-circle me-2"></i>
                      Election Summary
                    </h6>
                  </div>
                  <div className="card-body">
                    {/* Election Status */}
                    <div className="mb-3">
                      <strong>Current Status:</strong>
                      <div className="mt-1">
                        <span className={`badge bg-${
                          election.status === 'ONGOING' ? 'success' :
                          election.status === 'UPCOMING' ? 'info' : 'secondary'
                        }`}>
                          {election.status}
                        </span>
                      </div>
                    </div>

                    {/* Election Preview */}
                    <div className="mb-3">
                      <strong>Election Details:</strong>
                      <div className="mt-2 small">
                        <div className="mb-2">
                          <div className="fw-semibold">Title:</div>
                          <div className="text-muted">{values.title}</div>
                        </div>
                        
                        {values.startTime && values.endTime && (
                          <div className="mb-2">
                            <div className="fw-semibold">Duration:</div>
                            <div className="text-muted">
                              {Math.ceil((new Date(values.endTime) - new Date(values.startTime)) / (1000 * 60 * 60 * 24))} days
                            </div>
                          </div>
                        )}
                        
                        <div className="mb-2">
                          <div className="fw-semibold">Candidates:</div>
                          <div className="text-muted">{values.candidates.length} total</div>
                        </div>

                        <div className="mb-2">
                          <div className="fw-semibold">Total Votes:</div>
                          <div className="text-muted">
                            {values.candidates.reduce((total, candidate) => total + (candidate.voteCount || 0), 0)}
                          </div>
                        </div>
                      </div>
                    </div>

                    <hr />

                    {/* Submission Actions */}
                    <div className="d-grid gap-2">
                      {canEdit ? (
                        <>
                          <button 
                            type="submit" 
                            className="btn btn-primary"
                            disabled={isSubmitting}
                          >
                            {isSubmitting ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                Updating Election...
                              </>
                            ) : (
                              <>
                                <i className="bi bi-check-circle me-2"></i>
                                Update Election
                              </>
                            )}
                          </button>
                          <button 
                            type="button" 
                            className="btn btn-outline-secondary"
                            onClick={() => navigate('/admin/elections')}
                          >
                            <i className="bi bi-x-circle me-2"></i>
                            Cancel
                          </button>
                        </>
                      ) : (
                        <div className="text-center">
                          <i className="bi bi-lock fs-1 text-muted mb-2"></i>
                          <p className="text-muted small mb-0">
                            This election cannot be edited because it {isElectionStarted ? 'has already started' : 'is completed'}.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  )
}

export default EditElection