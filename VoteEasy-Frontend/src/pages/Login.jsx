import React from 'react'
import { Formik, Form, Field, ErrorMessage } from 'formik'
import { useNavigate, Link } from 'react-router-dom'
import { useCookies } from 'react-cookie'
import { authAPI } from '../services/api'

const Login = () => {
  const [, setCookie] = useCookies(['token', 'user'])
  const navigate = useNavigate()

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card shadow-lg border-0">
            <div className="card-body p-5">
              <div className="text-center mb-4">
                <i className="bi bi-check-circle-fill text-primary fs-1"></i>
                <h2 className="card-title mt-3 mb-2">Welcome Back</h2>
                <p className="text-muted">Sign in to your VoteEasy account</p>
              </div>
              
              <Formik
                initialValues={{ username: '', password: '' }}
                validate={values => {
                  const errors = {}
                  if (!values.username) errors.username = 'Username is required'
                  if (!values.password) errors.password = 'Password is required'
                  return errors
                }}
                onSubmit={async (values, { setSubmitting, setStatus }) => {
                  try {
                    const response = await authAPI.login(values)
                    
                    // Your API returns: { user: {...}, token: "..." }
                    const { user, token } = response.data
                    
                    // Set cookies
                    setCookie('token', token, { path: '/', maxAge: 86400 }) // 1 day
                    setCookie('user', user, { path: '/', maxAge: 86400 })
                    
                    navigate('/dashboard')
                  } catch (error) {
                    setStatus(error.response?.data?.message || 'Login failed. Please check your credentials.')
                  }
                  setSubmitting(false)
                }}
              >
                {({ isSubmitting, status }) => (
                  <Form>
                    {status && (
                      <div className="alert alert-danger d-flex align-items-center" role="alert">
                        <i className="bi bi-exclamation-triangle-fill me-2"></i>
                        {status}
                      </div>
                    )}
                    
                    <div className="mb-3">
                      <label htmlFor="username" className="form-label">Username</label>
                      <div className="input-group">
                        <span className="input-group-text">
                          <i className="bi bi-person"></i>
                        </span>
                        <Field 
                          type="text" 
                          name="username" 
                          className="form-control" 
                          placeholder="Enter your username"
                        />
                      </div>
                      <ErrorMessage name="username" component="div" className="text-danger small mt-1" />
                    </div>

                    <div className="mb-4">
                      <label htmlFor="password" className="form-label">Password</label>
                      <div className="input-group">
                        <span className="input-group-text">
                          <i className="bi bi-lock"></i>
                        </span>
                        <Field 
                          type="password" 
                          name="password" 
                          className="form-control" 
                          placeholder="Enter your password"
                        />
                      </div>
                      <ErrorMessage name="password" component="div" className="text-danger small mt-1" />
                    </div>

                    <button 
                      type="submit" 
                      className="btn btn-primary w-100 py-2 fw-semibold" 
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Signing in...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-box-arrow-in-right me-2"></i>
                          Sign In
                        </>
                      )}
                    </button>
                  </Form>
                )}
              </Formik>

              <div className="text-center mt-4">
                <p className="text-muted mb-0">
                  Don't have an account?{' '}
                  <Link to="/register" className="text-primary text-decoration-none fw-semibold">
                    Create one here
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

export default Login