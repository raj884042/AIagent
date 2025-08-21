import React, { useState } from 'react'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import AuthPage from './components/auth/AuthPage'
import Layout from './components/Layout'
import Dashboard from './components/Dashboard'

const AppContent: React.FC = () => {
  const { user, loading } = useAuth()
  const [currentPage, setCurrentPage] = useState('dashboard')

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <AuthPage />
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />
      case 'employees':
        return <div className="text-center py-12"><p className="text-gray-500">Employee Management - Coming Soon</p></div>
      case 'payroll':
        return <div className="text-center py-12"><p className="text-gray-500">Payroll Management - Coming Soon</p></div>
      case 'salary':
        return <div className="text-center py-12"><p className="text-gray-500">Salary History - Coming Soon</p></div>
      case 'leaves':
        return <div className="text-center py-12"><p className="text-gray-500">Leave Management - Coming Soon</p></div>
      case 'settings':
        return <div className="text-center py-12"><p className="text-gray-500">Settings - Coming Soon</p></div>
      default:
        return <Dashboard />
    }
  }

  return (
    <Layout currentPage={currentPage} onPageChange={setCurrentPage}>
      {renderPage()}
    </Layout>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
