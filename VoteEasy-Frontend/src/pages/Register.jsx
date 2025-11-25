import React from 'react'
import { Formik, Form, Field, ErrorMessage } from 'formik'
import { useNavigate, Link } from 'react-router-dom'
import { useCookies } from 'react-cookie'
import { authAPI } from '../services/api'

const Register = () => {
  const [, setCookie] = useCookies(['token', 'user'])
  const navigate = useNavigate()

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card shadow-lg border-0">
            <div className="card-body p-4 p-md-5">
              <div className="text-center mb-4">
                <i className="bi bi-person-plus-fill text-primary fs-1"></i>
                <h2 className="card-title mt-3 mb-2">Create Account</h2>
                <p className="text-muted">Join VoteEasy and start participating in elections</p>
              </div>
              
              <Formik
                initialValues={{
                  username: '',
                  password: '',
                  confirmPassword: '',
                  email: '',
                  firstName: '',
                  lastName: ''
                }}
                validate={values => {
                  const errors = {}
                  if (!values.username) errors.username = 'Username is required'
                  if (!values.email) errors.email = 'Email is required'
                  if (!values.firstName) errors.firstName = 'First name is required'
                  if (!values.lastName) errors.lastName = 'Last name is required'
                  if (!values.password) errors.password = 'Password is required'
                  if (values.password.length < 6) errors.password = 'Password must be at least 6 characters'
                  if (values.password !== values.confirmPassword) {
                    errors.confirmPassword = 'Passwords do not match'
                  }
                  return errors
                }}
                onSubmit={async (values, { setSubmitting, setStatus }) => {
                  try {
                    const response = await authAPI.register(values)
                    
                    // Your API returns: { message: "...", user: {...} }
                    const { user, message } = response.data
                    
                    // For register, we need to login to get token
                    if (user) {
                      const loginResponse = await authAPI.login({
                        username: values.username,
                        password: values.password
                      })
                      
                      const { user: loggedInUser, token } = loginResponse.data
                      setCookie('token', token, { path: '/', maxAge: 86400 })
                      setCookie('user', loggedInUser, { path: '/', maxAge: 86400 })
                      navigate('/dashboard')
                    }
                  } catch (error) {
                    setStatus(error.response?.data?.message || 'Registration failed. Please try again.')
                  }
                  setSubmitting(false)
                }}
              >
                {({ isSubmitting, status, values }) => (
                  <Form>
                    {status && (
                      <div className="alert alert-danger d-flex align-items-center" role="alert">
                        <i className="bi bi-exclamation-triangle-fill me-2"></i>
                        {status}
                      </div>
                    )}

                    <div className="row">
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label htmlFor="firstName" className="form-label">First Name</label>
                          <div className="input-group">
                            <span className="input-group-text">
                              <i className="bi bi-person"></i>
                            </span>
                            <Field 
                              type="text" 
                              name="firstName" 
                              className="form-control" 
                              placeholder="Enter first name"
                            />
                          </div>
                          <ErrorMessage name="firstName" component="div" className="text-danger small mt-1" />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label htmlFor="lastName" className="form-label">Last Name</label>
                          <div className="input-group">
                            <span className="input-group-text">
                              <i className="bi bi-person"></i>
                            </span>
                            <Field 
                              type="text" 
                              name="lastName" 
                              className="form-control" 
                              placeholder="Enter last name"
                            />
                          </div>
                          <ErrorMessage name="lastName" component="div" className="text-danger small mt-1" />
                        </div>
                      </div>
                    </div>

                    <div className="mb-3">
                      <label htmlFor="username" className="form-label">Username</label>
                      <div className="input-group">
                        <span className="input-group-text">
                          <i className="bi bi-at"></i>
                        </span>
                        <Field 
                          type="text" 
                          name="username" 
                          className="form-control" 
                          placeholder="Choose a username"
                        />
                      </div>
                      <ErrorMessage name="username" component="div" className="text-danger small mt-1" />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="email" className="form-label">Email Address</label>
                      <div className="input-group">
                        <span className="input-group-text">
                          <i className="bi bi-envelope"></i>
                        </span>
                        <Field 
                          type="email" 
                          name="email" 
                          className="form-control" 
                          placeholder="Enter your email"
                        />
                      </div>
                      <ErrorMessage name="email" component="div" className="text-danger small mt-1" />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="password" className="form-label">Password</label>
                      <div className="input-group">
                        <span className="input-group-text">
                          <i className="bi bi-lock"></i>
                        </span>
                        <Field 
                          type="password" 
                          name="password" 
                          className="form-control" 
                          placeholder="Create a password"
                        />
                      </div>
                      <ErrorMessage name="password" component="div" className="text-danger small mt-1" />
                      <div className="form-text">
                        Password must be at least 6 characters long
                      </div>
                    </div>

                    <div className="mb-4">
                      <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
                      <div className="input-group">
                        <span className="input-group-text">
                          <i className="bi bi-lock-fill"></i>
                        </span>
                        <Field 
                          type="password" 
                          name="confirmPassword" 
                          className="form-control" 
                          placeholder="Confirm your password"
                        />
                      </div>
                      <ErrorMessage name="confirmPassword" component="div" className="text-danger small mt-1" />
                      {values.password && values.confirmPassword && values.password === values.confirmPassword && (
                        <div className="form-text text-success">
                          <i className="bi bi-check-circle me-1"></i>
                          Passwords match
                        </div>
                      )}
                    </div>

                    <button 
                      type="submit" 
                      className="btn btn-primary w-100 py-2 fw-semibold" 
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Creating Account...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-person-plus me-2"></i>
                          Create Account
                        </>
                      )}
                    </button>
                  </Form>
                )}
              </Formik>

              <div className="text-center mt-4">
                <p className="text-muted mb-0">
                  Already have an account?{' '}
                  <Link to="/login" className="text-primary text-decoration-none fw-semibold">
                    Sign in here
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register