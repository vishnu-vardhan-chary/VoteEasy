import axios from 'axios'

const API_BASE_URL = 'http://localhost:8085/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = getCookie('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`, config.data)
    return config
  },
  (error) => {
    console.error('API Request Error:', error)
    return Promise.reject(error)
  }
)

// Add response interceptor for debugging
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`, response.data)
    return response
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

// Helper function to get cookie
function getCookie(name) {
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop().split(';').shift()
  return null
}

// Auth endpoints
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
}

// Election endpoints
export const electionAPI = {
  getAll: () => api.get('/elections'),
  getOngoing: () => api.get('/elections/ongoing'),
  getUpcoming: () => api.get('/elections/upcoming'),
  getCompleted: () => api.get('/elections/completed'),
  getById: (id) => api.get(`/elections/${id}`),
  create: (electionData) => api.post('/elections', electionData),
  update: (id, electionData) => api.put(`/elections/${id}`, electionData),
  delete: (id) => api.delete(`/elections/${id}`),
  exportResults: (electionId, format) => api.get(`/elections/${electionId}/export?format=${format}`, {
    responseType: 'blob' // Important for file downloads
  }),
}

// services/api.js - Update voteAPI section
export const voteAPI = {
  hasVoted: (electionId) => api.get(`/votes/has-voted/${electionId}`),
  castVote: (voteData) => api.post('/votes', voteData),
}

// services/api.js - Update userAPI section
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (profileData) => api.put('/users/profile', profileData),
  changePassword: (passwordData) => api.post('/users/change-password', passwordData),
  getVotingHistory: () => api.get('/users/votes'),
  uploadProfilePicture: (formData) => api.post('/users/profile-picture', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  deleteProfilePicture: () => api.delete('/users/profile-picture'),
}

export default api