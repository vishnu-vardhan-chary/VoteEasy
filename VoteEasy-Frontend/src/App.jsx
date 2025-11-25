import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useCookies } from 'react-cookie'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Elections from './pages/Elections'
import ElectionDetail from './pages/ElectionDetail'
import Profile from './pages/Profile'
import AdminElections from './pages/AdminElections'
import CreateElection from './pages/CreateElection'
import EditElection from './pages/EditElection'
import './App.css'

function App() {
  const [cookies] = useCookies(['token', 'user'])

  const user = cookies.user
  const isAuthenticated = !!cookies.token && !!user
  const isAdmin = user?.role === 'ADMIN'

  return (
    <div className="App">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route 
            path="/login" 
            element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" />} 
          />
          <Route 
            path="/register" 
            element={!isAuthenticated ? <Register /> : <Navigate to="/dashboard" />} 
          />
          <Route 
            path="/dashboard" 
            element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/elections" 
            element={<Elections />} 
          />
          <Route 
            path="/elections/:id" 
            element={<ElectionDetail />} 
          />
          <Route 
            path="/profile" 
            element={isAuthenticated ? <Profile /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin/elections" 
            element={isAuthenticated && isAdmin ? <AdminElections /> : <Navigate to="/dashboard" />} 
          />
          <Route 
            path="/admin/elections/create" 
            element={isAuthenticated && isAdmin ? <CreateElection /> : <Navigate to="/dashboard" />} 
          />
          <Route 
            path="/admin/elections/edit/:id" 
            element={isAuthenticated && isAdmin ? <EditElection /> : <Navigate to="/dashboard" />} 
          />
          <Route 
            path="/" 
            element={<Navigate to="/dashboard" />} 
          />
        </Routes>
      </main>
      <Footer/>
    </div>
  )
}

export default App