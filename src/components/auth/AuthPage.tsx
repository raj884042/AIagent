import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import LoginForm from './LoginForm'
import SignupForm from './SignupForm'

const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-transparent to-blue-600/5"></div>
      
      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="mx-auto w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-4"
          >
            <span className="text-2xl font-bold text-white">MA</span>
          </motion.div>
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-2xl font-bold text-gray-900"
          >
            Malviya Academy
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-gray-600 mt-2"
          >
            Payroll Management System
          </motion.p>
        </div>

        <AnimatePresence mode="wait">
          {isLogin ? (
            <LoginForm key="login" onSwitchToSignup={() => setIsLogin(false)} />
          ) : (
            <SignupForm key="signup" onSwitchToLogin={() => setIsLogin(true)} />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default AuthPage
