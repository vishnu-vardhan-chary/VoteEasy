import React from 'react'
import { Formik, Form, Field, FieldArray, ErrorMessage } from 'formik'
import { useNavigate } from 'react-router-dom'
import { electionAPI } from '../services/api'

const CreateElection = () => {
  const navigate = useNavigate()

  return (
    <div className="container mt-4">
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h2 mb-2">Create New Election</h1>
              <p className="text-muted mb-0">Set up a new election with candidates and voting period</p>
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

      <Formik
        initialValues={{
          title: '',
          description: '',
          startTime: '',
          endTime: '',
          candidates: [{ name: '', description: '' }]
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
            const now = new Date()
            
            if (end <= start) {
              errors.endTime = 'End time must be after start time'
            }
            if (start < now) {
              errors.startTime = 'Start time cannot be in the past'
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
            // Formik already gives us the values in the correct format
            // datetime-local input provides 24-hour format automatically
            const submissionData = {
              title: values.title,
              description: values.description,
              startTime: values.startTime + ':00', // Add seconds for backend
              endTime: values.endTime + ':00',     // Add seconds for backend
              candidates: values.candidates
            }
            
            const response = await electionAPI.create(submissionData)
            navigate('/admin/elections?message=Election created successfully')
            
          } catch (error) {
            setStatus(error.response?.data?.message || 'Failed to create election. Please try again.')
          } finally {
            setSubmitting(false)
          }
        }}
      >
        {({ values, isSubmitting, status, setFieldValue }) => (
          <Form>
            {status && (
              <div className="alert alert-danger">
                <i className="bi bi-exclamation-triangle me-2"></i>
                {status}
              </div>
            )}

            <div className="row">
              <div className="col-lg-8">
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
                      <Field 
                        type="text" 
                        name="title" 
                        className="form-control" 
                        placeholder="Enter election title"
                      />
                      <ErrorMessage name="title" component="div" className="text-danger small mt-1" />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="description" className="form-label">
                        Description <span className="text-danger">*</span>
                      </label>
                      <Field 
                        as="textarea" 
                        name="description" 
                        className="form-control" 
                        rows="4"
                        placeholder="Describe the purpose and scope of this election..."
                      />
                      <ErrorMessage name="description" component="div" className="text-danger small mt-1" />
                    </div>

                    <div className="row">
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label htmlFor="startTime" className="form-label">
                            Start Date & Time <span className="text-danger">*</span>
                          </label>
                          <Field 
                            type="datetime-local" 
                            name="startTime" 
                            className="form-control"
                          />
                          <ErrorMessage name="startTime" component="div" className="text-danger small mt-1" />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label htmlFor="endTime" className="form-label">
                            End Date & Time <span className="text-danger">*</span>
                          </label>
                          <Field 
                            type="datetime-local" 
                            name="endTime" 
                            className="form-control"
                          />
                          <ErrorMessage name="endTime" component="div" className="text-danger small mt-1" />
                        </div>
                      </div>
                    </div>

                    {/* Time Preview */}
                    {values.startTime && values.endTime && (
                      <div className="alert alert-info">
                        <div className="row">
                          <div className="col-md-6">
                            <strong>Start:</strong><br/>
                            <small>{new Date(values.startTime).toLocaleString('en-US', { 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric',
                              hour: '2-digit', 
                              minute: '2-digit',
                              hour12: false 
                            })}</small>
                          </div>
                          <div className="col-md-6">
                            <strong>End:</strong><br/>
                            <small>{new Date(values.endTime).toLocaleString('en-US', { 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric',
                              hour: '2-digit', 
                              minute: '2-digit',
                              hour12: false 
                            })}</small>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Duration Preview */}
                    {values.startTime && values.endTime && (
                      <div className="alert alert-success">
                        <strong>Duration:</strong>{' '}
                        {Math.ceil((new Date(values.endTime) - new Date(values.startTime)) / (1000 * 60 * 60 * 24))} days
                      </div>
                    )}
                  </div>
                </div>

                {/* Candidates Section */}
                <div className="card">
                  <div className="card-header bg-success text-white d-flex justify-content-between align-items-center">
                    <h5 className="card-title mb-0">
                      <i className="bi bi-people me-2"></i>
                      Candidates
                    </h5>
                    <span className="badge bg-light text-dark">{values.candidates.length}</span>
                  </div>
                  <div className="card-body">
                    <FieldArray name="candidates">
                      {({ push, remove }) => (
                        <div>
                          {values.candidates.map((candidate, index) => (
                            <div key={index} className="card mb-3 border-success">
                              <div className="card-body">
                                <div className="d-flex justify-content-between align-items-start mb-3">
                                  <h6 className="card-title mb-0">Candidate #{index + 1}</h6>
                                  {values.candidates.length > 1 && (
                                    <button
                                      type="button"
                                      className="btn btn-outline-danger btn-sm"
                                      onClick={() => remove(index)}
                                    >
                                      <i className="bi bi-trash"></i>
                                    </button>
                                  )}
                                </div>
                                <div className="row">
                                  <div className="col-md-6">
                                    <div className="mb-3">
                                      <label className="form-label">Name</label>
                                      <Field 
                                        type="text"
                                        name={`candidates.${index}.name`}
                                        className="form-control"
                                      />
                                      <ErrorMessage name={`candidates.${index}.name`} component="div" className="text-danger small" />
                                    </div>
                                  </div>
                                  <div className="col-md-6">
                                    <div className="mb-3">
                                      <label className="form-label">Description</label>
                                      <Field 
                                        as="textarea"
                                        name={`candidates.${index}.description`}
                                        className="form-control"
                                        rows="2"
                                      />
                                      <ErrorMessage name={`candidates.${index}.description`} component="div" className="text-danger small" />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                          <button
                            type="button"
                            className="btn btn-outline-success"
                            onClick={() => push({ name: '', description: '' })}
                          >
                            <i className="bi bi-plus-circle me-1"></i>
                            Add Candidate
                          </button>
                        </div>
                      )}
                    </FieldArray>
                  </div>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="card sticky-top" style={{top: '100px'}}>
                  <div className="card-header bg-light">
                    <h6 className="card-title mb-0">Election Summary</h6>
                  </div>
                  <div className="card-body">
                    <div className="mb-3">
                      <strong>Details:</strong>
                      <div className="mt-2 small">
                        {values.title && <div><strong>Title:</strong> {values.title}</div>}
                        {values.startTime && values.endTime && (
                          <div><strong>Duration:</strong> {Math.ceil((new Date(values.endTime) - new Date(values.startTime)) / (1000 * 60 * 60 * 24))} days</div>
                        )}
                        <div><strong>Candidates:</strong> {values.candidates.length}</div>
                      </div>
                    </div>

                    <div className="d-grid gap-2">
                      <button 
                        type="submit" 
                        className="btn btn-primary"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Creating...
                          </>
                        ) : (
                          'Create Election'
                        )}
                      </button>
                      <button 
                        type="button" 
                        className="btn btn-outline-secondary"
                        onClick={() => navigate('/admin/elections')}
                      >
                        Cancel
                      </button>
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

export default CreateElection