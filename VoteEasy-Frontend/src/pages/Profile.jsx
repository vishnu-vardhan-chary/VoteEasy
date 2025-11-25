import React, { useState, useEffect } from 'react'
import { Formik, Form, Field, ErrorMessage } from 'formik'
import { useCookies } from 'react-cookie'
import { userAPI } from '../services/api'

const Profile = () => {
  const [cookies, setCookie] = useCookies(['user'])
  const [profile, setProfile] = useState(null)
  const [votingHistory, setVotingHistory] = useState([])
  const [activeTab, setActiveTab] = useState('profile')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const user = cookies.user

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const [profileResp, historyResp] = await Promise.all([
          userAPI.getProfile(),
          userAPI.getVotingHistory()
        ])
        
        console.log('Profile Response:', profileResp.data)
        console.log('History Response:', historyResp.data)
        
        setProfile(profileResp.data)
        setVotingHistory(historyResp.data)
      } catch (error) {
        console.error('Error fetching profile data:', error)
        setError('Failed to load profile data. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchProfileData()
  }, [])

  const handleProfileUpdate = (updatedProfile) => {
    setProfile(updatedProfile)
    setCookie('user', updatedProfile, { path: '/', maxAge: 86400 })
  }

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2 text-muted">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {error}
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">
          <i className="bi bi-exclamation-triangle me-2"></i>
          Error loading profile data.
        </div>
      </div>
    )
  }

  return (
    <div className="container mt-4">
      {/* Profile Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card bg-gradient-primary text-white">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-md-8">
                  <div className="d-flex align-items-center">
                    <ProfilePictureSection 
                      profile={profile} 
                      onProfileUpdate={handleProfileUpdate}
                    />
                    <div className="ms-4">
                      <h2 className="card-title mb-1">{profile.firstName} {profile.lastName}</h2>
                      <p className="card-text opacity-75 mb-0">
                        @{profile.username} • {profile.email}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="col-md-4 text-md-end">
                  <div className="mt-3 mt-md-0">
                    <span className={`badge ${profile.role === 'ADMIN' ? 'bg-warning' : 'bg-light text-dark'} fs-6 p-2`}>
                      <i className={`bi ${profile.role === 'ADMIN' ? 'bi-shield-check' : 'bi-person-check'} me-1`}></i>
                      {profile.role}
                    </span>
                    <div className="mt-2">
                      <small className="opacity-75">
                        Member since {new Date(profile.createdAt).toLocaleDateString()}
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-lg-3 mb-4">
          {/* Profile Navigation */}
          <div className="card">
            <div className="card-body">
              <nav className="nav flex-column">
                <button 
                  className={`nav-link text-start d-flex align-items-center ${activeTab === 'profile' ? 'active text-primary fw-semibold' : 'text-muted'}`}
                  onClick={() => setActiveTab('profile')}
                >
                  <i className="bi bi-person me-2"></i>
                  Profile Information
                </button>
                <button 
                  className={`nav-link text-start d-flex align-items-center ${activeTab === 'picture' ? 'active text-primary fw-semibold' : 'text-muted'}`}
                  onClick={() => setActiveTab('picture')}
                >
                  <i className="bi bi-camera me-2"></i>
                  Profile Picture
                </button>
                <button 
                  className={`nav-link text-start d-flex align-items-center ${activeTab === 'password' ? 'active text-primary fw-semibold' : 'text-muted'}`}
                  onClick={() => setActiveTab('password')}
                >
                  <i className="bi bi-shield-lock me-2"></i>
                  Change Password
                </button>
                <button 
                  className={`nav-link text-start d-flex align-items-center ${activeTab === 'history' ? 'active text-primary fw-semibold' : 'text-muted'}`}
                  onClick={() => setActiveTab('history')}
                >
                  <i className="bi bi-clock-history me-2"></i>
                  Voting History
                  {votingHistory.length > 0 && (
                    <span className="badge bg-primary ms-auto">{votingHistory.length}</span>
                  )}
                </button>
              </nav>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="card mt-3">
            <div className="card-body">
              <h6 className="card-title">Voting Stats</h6>
              <div className="text-center py-3">
                <div className="text-primary fw-bold fs-2">{votingHistory.length}</div>
                <small className="text-muted">Total Votes Cast</small>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-9">
          {activeTab === 'profile' && (
            <ProfileForm 
              profile={profile} 
              onUpdate={handleProfileUpdate}
            />
          )}

          {activeTab === 'picture' && (
            <ProfilePictureForm 
              profile={profile}
              onProfileUpdate={handleProfileUpdate}
            />
          )}

          {activeTab === 'password' && (
            <ChangePasswordForm />
          )}

          {activeTab === 'history' && (
            <VotingHistory history={votingHistory} />
          )}
        </div>
      </div>
    </div>
  )
}

// Profile Picture Section for Header
const ProfilePictureSection = ({ profile, onProfileUpdate }) => {
  const [uploading, setUploading] = useState(false)

  const hasCustomProfilePicture = () => {
    return profile?.profilePictureUrl && 
           !profile.profilePictureUrl.includes('/api/images/default-avatar.png') &&
           !profile.profilePictureUrl.includes('default-avatar')
  }

  const handleFileUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    // Validate file type and size
    const validTypes = ['image/jpeg', 'image/png', 'image/gif']
    if (!validTypes.includes(file.type)) {
      alert('Please select a valid image file (JPEG, PNG, or GIF)')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB')
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('profilePicture', file)

      const response = await userAPI.uploadProfilePicture(formData)
      onProfileUpdate(response.data)
    } catch (error) {
      console.error('Error uploading profile picture:', error)
      alert(error.response?.data?.message || 'Failed to upload profile picture')
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  const handleDeletePicture = async () => {
    if (!window.confirm('Are you sure you want to remove your profile picture?')) {
      return
    }

    try {
      const response = await userAPI.deleteProfilePicture()
      onProfileUpdate(response.data)
    } catch (error) {
      console.error('Error deleting profile picture:', error)
      alert(error.response?.data?.message || 'Failed to delete profile picture')
    }
  }

  return (
    <div className="position-relative">
      {hasCustomProfilePicture() && profile.profilePictureUrl ? (
        <div className="position-relative">
          <img 
            src={profile.profilePictureUrl} 
            alt="Profile" 
            className="rounded-circle border border-3 border-white"
            style={{
              width: '80px',
              height: '80px',
              objectFit: 'cover'
            }}
          />
        </div>
      ) : (
        <div className="bg-white bg-opacity-20 rounded-circle d-flex align-items-center justify-content-center"
          style={{ width: '80px', height: '80px' }}>
          <i className="bi bi-person-fill text-white fs-2"></i>
        </div>
      )}
      
      {!hasCustomProfilePicture() && (
      <label 
        htmlFor="profilePictureUpload"
        className="btn btn-light btn-sm position-absolute bottom-0 end-0 rounded-circle"
        style={{ width: '28px', height: '28px', padding: 0 }}
        title="Upload picture"
        >
        <i className="bi bi-camera"></i>
      </label>
)}
      
      <input
        type="file"
        id="profilePictureUpload"
        accept="image/jpeg,image/png,image/gif"
        onChange={handleFileUpload}
        style={{ display: 'none' }}
        disabled={uploading}
      />
      
      {uploading && (
        <div className="position-absolute top-50 start-50 translate-middle">
          <div className="spinner-border spinner-border-sm text-white" role="status">
            <span className="visually-hidden">Uploading...</span>
          </div>
        </div>
      )}
    </div>
  )
}

// Profile Picture Form Component
const ProfilePictureForm = ({ profile, onProfileUpdate }) => {
  const [uploading, setUploading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState(null)

  const hasCustomProfilePicture = () => {
    return profile?.profilePictureUrl && 
           !profile.profilePictureUrl.includes('/api/images/default-avatar.png') &&
           !profile.profilePictureUrl.includes('default-avatar')
  }

  const handleFileChange = (event) => {
    const file = event.target.files[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    }
  }

  const handleUpload = async (event) => {
    event.preventDefault()
    const fileInput = document.getElementById('profilePictureInput')
    const file = fileInput.files[0]
    
    if (!file) {
      alert('Please select a file to upload')
      return
    }

    const validTypes = ['image/jpeg', 'image/png', 'image/gif']
    if (!validTypes.includes(file.type)) {
      alert('Please select a valid image file (JPEG, PNG, or GIF)')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB')
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('profilePicture', file)

      const response = await userAPI.uploadProfilePicture(formData)
      onProfileUpdate(response.data)
      setPreviewUrl(null)
      fileInput.value = ''
      alert('Profile picture updated successfully!')
    } catch (error) {
      console.error('Error uploading profile picture:', error)
      alert(error.response?.data?.message || 'Failed to upload profile picture')
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to remove your profile picture?')) {
      return
    }

    try {
      const response = await userAPI.deleteProfilePicture()
      onProfileUpdate(response.data)
      alert('Profile picture removed successfully!')
    } catch (error) {
      console.error('Error deleting profile picture:', error)
      alert(error.response?.data?.message || 'Failed to delete profile picture')
    }
  }

  return (
    <div className="card">
      <div className="card-header bg-light">
        <h5 className="card-title mb-0">
          <i className="bi bi-camera me-2"></i>
          Profile Picture
        </h5>
      </div>
      <div className="card-body">
        <div className="row">
          {/* Current Picture */}
          <div className="col-md-6 mb-4">
            <h6>Current Picture</h6>
            <div className="text-center">
              {hasCustomProfilePicture() && profile.profilePictureUrl ? (
                <div>
                  <img 
                    src={profile.profilePictureUrl} 
                    alt="Current Profile" 
                    className="rounded-circle border"
                    style={{
                      width: '150px',
                      height: '150px',
                      objectFit: 'cover'
                    }}
                  />
                  <div className="mt-3">
                    <button 
                      onClick={handleDelete}
                      className="btn btn-outline-danger btn-sm"
                    >
                      <i className="bi bi-trash me-1"></i>
                      Remove Picture
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-light rounded-circle d-flex align-items-center justify-content-center mx-auto"
                  style={{ width: '150px', height: '150px' }}>
                  <i className="bi bi-person-fill text-muted fs-1"></i>
                </div>
              )}
            </div>
          </div>

          {/* Upload New Picture */}
          <div className="col-md-6">
            <h6>Upload New Picture</h6>
            <form onSubmit={handleUpload}>
              <div className="mb-3">
                <label htmlFor="profilePictureInput" className="form-label">
                  Choose Image File
                </label>
                <input
                  type="file"
                  id="profilePictureInput"
                  className="form-control"
                  accept="image/jpeg,image/png,image/gif"
                  onChange={handleFileChange}
                  disabled={uploading}
                />
                <div className="form-text">
                  Supported formats: JPEG, PNG, GIF. Max size: 5MB
                </div>
              </div>

              {previewUrl && (
                <div className="mb-3">
                  <label className="form-label">Preview</label>
                  <div>
                    <img 
                      src={previewUrl} 
                      alt="Preview" 
                      className="img-thumbnail rounded-circle"
                      style={{
                        width: '150px',
                        height: '150px',
                        objectFit: 'cover'
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="d-flex gap-2">
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={uploading || !previewUrl}
                >
                  {uploading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Uploading...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-upload me-2"></i>
                      Upload Picture
                    </>
                  )}
                </button>
                
                {previewUrl && (
                  <button 
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => {
                      setPreviewUrl(null)
                      document.getElementById('profilePictureInput').value = ''
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

// Keep all your existing components exactly the same below...
const ProfileForm = ({ profile, onUpdate }) => {
  return (
    <div className="card">
      <div className="card-header bg-light">
        <h5 className="card-title mb-0">
          <i className="bi bi-person-gear me-2"></i>
          Profile Information
        </h5>
      </div>
      <div className="card-body">
        <Formik
          initialValues={{
            email: profile.email || '',
            firstName: profile.firstName || '',
            lastName: profile.lastName || ''
          }}
          onSubmit={async (values, { setSubmitting, setStatus }) => {
            try {
              console.log('Updating profile with:', values)
              const response = await userAPI.updateProfile(values)
              console.log('Update response:', response.data)
              
              onUpdate(response.data)
              setStatus({
                type: 'success',
                message: 'Profile updated successfully!'
              })
            } catch (error) {
              console.error('Update profile error:', error)
              setStatus({
                type: 'error',
                message: error.response?.data?.message || 'Failed to update profile. Please try again.'
              })
            }
            setSubmitting(false)
          }}
        >
          {({ isSubmitting, status }) => (
            <Form>
              {status && (
                <div className={`alert alert-${status.type === 'success' ? 'success' : 'danger'} d-flex align-items-center`}>
                  <i className={`bi ${status.type === 'success' ? 'bi-check-circle' : 'bi-exclamation-triangle'} me-2`}></i>
                  {status.message}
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
                      <Field type="text" name="firstName" className="form-control" />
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
                      <Field type="text" name="lastName" className="form-control" />
                    </div>
                    <ErrorMessage name="lastName" component="div" className="text-danger small mt-1" />
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="email" className="form-label">Email Address</label>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-envelope"></i>
                  </span>
                  <Field type="email" name="email" className="form-control" />
                </div>
                <ErrorMessage name="email" component="div" className="text-danger small mt-1" />
              </div>

              <div className="mb-4">
                <label className="form-label">Username</label>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-at"></i>
                  </span>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={profile.username} 
                    disabled 
                  />
                </div>
                <small className="text-muted">Username cannot be changed</small>
              </div>

              <div className="d-flex gap-2">
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Updating...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check-circle me-2"></i>
                      Update Profile
                    </>
                  )}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  )
}

const ChangePasswordForm = () => {
  return (
    <div className="card">
      <div className="card-header bg-light">
        <h5 className="card-title mb-0">
          <i className="bi bi-shield-lock me-2"></i>
          Change Password
        </h5>
      </div>
      <div className="card-body">
        <Formik
          initialValues={{
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
          }}
          validate={values => {
            const errors = {}
            if (!values.currentPassword) errors.currentPassword = 'Current password is required'
            if (!values.newPassword) errors.newPassword = 'New password is required'
            if (values.newPassword.length < 6) errors.newPassword = 'Password must be at least 6 characters'
            if (values.newPassword !== values.confirmPassword) {
              errors.confirmPassword = 'Passwords do not match'
            }
            return errors
          }}
          onSubmit={async (values, { setSubmitting, setStatus, resetForm }) => {
            try {
              console.log('Changing password with:', values)
              const response = await userAPI.changePassword(values)
              console.log('Change password response:', response.data)
              
              setStatus({
                type: 'success',
                message: 'Password changed successfully!'
              })
              resetForm()
            } catch (error) {
              console.error('Change password error:', error)
              setStatus({
                type: 'error',
                message: error.response?.data?.message || 'Failed to change password. Please check your current password.'
              })
            }
            setSubmitting(false)
          }}
        >
          {({ isSubmitting, status, values }) => (
            <Form>
              {status && (
                <div className={`alert alert-${status.type === 'success' ? 'success' : 'danger'} d-flex align-items-center`}>
                  <i className={`bi ${status.type === 'success' ? 'bi-check-circle' : 'bi-exclamation-triangle'} me-2`}></i>
                  {status.message}
                </div>
              )}

              <div className="mb-3">
                <label htmlFor="currentPassword" className="form-label">Current Password</label>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-lock"></i>
                  </span>
                  <Field 
                    type="password" 
                    name="currentPassword" 
                    className="form-control" 
                    placeholder="Enter current password"
                  />
                </div>
                <ErrorMessage name="currentPassword" component="div" className="text-danger small mt-1" />
              </div>

              <div className="mb-3">
                <label htmlFor="newPassword" className="form-label">New Password</label>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-key"></i>
                  </span>
                  <Field 
                    type="password" 
                    name="newPassword" 
                    className="form-control" 
                    placeholder="Enter new password"
                  />
                </div>
                <ErrorMessage name="newPassword" component="div" className="text-danger small mt-1" />
                <div className="form-text">
                  Password must be at least 6 characters long
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="confirmPassword" className="form-label">Confirm New Password</label>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-key-fill"></i>
                  </span>
                  <Field 
                    type="password" 
                    name="confirmPassword" 
                    className="form-control" 
                    placeholder="Confirm new password"
                  />
                </div>
                <ErrorMessage name="confirmPassword" component="div" className="text-danger small mt-1" />
                {values.newPassword && values.confirmPassword && values.newPassword === values.confirmPassword && (
                  <div className="form-text text-success">
                    <i className="bi bi-check-circle me-1"></i>
                    Passwords match
                  </div>
                )}
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Changing Password...
                  </>
                ) : (
                  <>
                    <i className="bi bi-shield-check me-2"></i>
                    Change Password
                  </>
                )}
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  )
}

const VotingHistory = ({ history }) => {
  return (
    <div className="card">
      <div className="card-header bg-light d-flex justify-content-between align-items-center">
        <h5 className="card-title mb-0">
          <i className="bi bi-clock-history me-2"></i>
          Voting History
        </h5>
        <span className="badge bg-primary">{history.length} votes</span>
      </div>
      <div className="card-body">
        {history.length === 0 ? (
          <div className="text-center py-5">
            <i className="bi bi-balloon fs-1 text-muted opacity-50"></i>
            <h5 className="mt-3 text-muted">No voting history yet</h5>
            <p className="text-muted mb-0">Participate in elections to see your voting history here.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th>Election</th>
                  <th>Candidate Voted For</th>
                  <th>Voted At</th>
                </tr>
              </thead>
              <tbody>
                {history.map((vote, index) => (
                  <tr key={vote.id || index}>
                    <td>
                      <div>
                        <div className="fw-semibold">{vote.electionTitle}</div>
                        <small className="text-muted">ID: {vote.electionId}</small>
                      </div>
                    </td>
                    <td>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-person-check text-success me-2"></i>
                        <span className="fw-semibold">{vote.candidateName}</span>
                      </div>
                    </td>
                    <td>
                      <div className="text-muted">
                        {new Date(vote.votedAt).toLocaleDateString()}
                        <br />
                        <small>{new Date(vote.votedAt).toLocaleTimeString()}</small>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default Profile