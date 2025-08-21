import React, { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { motion } from 'framer-motion'
import { 
  Users, 
  DollarSign, 
  Clock, 
  TrendingUp, 
  Calendar,
  FileText,
  AlertCircle,
  CheckCircle
} from 'lucide-react'
import { format } from 'date-fns'

interface DashboardStats {
  totalEmployees: number
  totalSalaryExpense: number
  pendingPayments: number
  activeLeaves: number
}

const Dashboard: React.FC = () => {
  const { profile } = useAuth()
  const [stats, setStats] = useState<DashboardStats>({
    totalEmployees: 0,
    totalSalaryExpense: 0,
    pendingPayments: 0,
    activeLeaves: 0
  })
  const [recentPayrolls, setRecentPayrolls] = useState<any[]>([])
  const [recentLeaves, setRecentLeaves] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const isHRManager = profile?.role === 'hr_manager' || profile?.role === 'admin'

  useEffect(() => {
    fetchDashboardData()
  }, [profile])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)

      if (isHRManager) {
        // Fetch HR Manager dashboard data
        const [employeesRes, payrollRes, leavesRes] = await Promise.all([
          supabase.from('employees').select('*').eq('employment_status', 'active'),
          supabase.from('payroll_records').select('*, employees(full_name, employee_id)').order('created_at', { ascending: false }).limit(5),
          supabase.from('leave_requests').select('*, employees(full_name, employee_id)').order('created_at', { ascending: false }).limit(5)
        ])

        if (employeesRes.error) throw employeesRes.error
        if (payrollRes.error) throw payrollRes.error
        if (leavesRes.error) throw leavesRes.error

        // Calculate stats
        const currentMonth = new Date().getMonth()
        const currentYear = new Date().getFullYear()
        
        const monthlyPayrolls = payrollRes.data?.filter(p => {
          const payDate = new Date(p.pay_period_start)
          return payDate.getMonth() === currentMonth && payDate.getFullYear() === currentYear
        }) || []

        const totalSalaryExpense = monthlyPayrolls.reduce((sum, p) => sum + p.net_salary, 0)
        const pendingPayments = payrollRes.data?.filter(p => p.status === 'draft').length || 0
        const activeLeaves = leavesRes.data?.filter(l => l.status === 'pending').length || 0

        setStats({
          totalEmployees: employeesRes.data?.length || 0,
          totalSalaryExpense,
          pendingPayments,
          activeLeaves
        })

        setRecentPayrolls(payrollRes.data || [])
        setRecentLeaves(leavesRes.data || [])
      } else {
        // Fetch Employee dashboard data
        const { data: employee } = await supabase
          .from('employees')
          .select('*')
          .eq('user_id', profile?.id)
          .single()

        if (employee) {
          const [payrollRes, leavesRes] = await Promise.all([
            supabase.from('payroll_records').select('*').eq('employee_id', employee.id).order('created_at', { ascending: false }).limit(5),
            supabase.from('leave_requests').select('*').eq('employee_id', employee.id).order('created_at', { ascending: false }).limit(5)
          ])

          setRecentPayrolls(payrollRes.data || [])
          setRecentLeaves(leavesRes.data || [])
        }
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = isHRManager ? [
    {
      title: 'Total Employees',
      value: stats.totalEmployees.toString(),
      icon: Users,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700'
    },
    {
      title: 'This Month Salary',
      value: `₹${stats.totalSalaryExpense.toLocaleString()}`,
      icon: DollarSign,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700'
    },
    {
      title: 'Pending Payments',
      value: stats.pendingPayments.toString(),
      icon: Clock,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-700'
    },
    {
      title: 'Active Leaves',
      value: stats.activeLeaves.toString(),
      icon: Calendar,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700'
    }
  ] : [
    {
      title: 'My Salary Slips',
      value: recentPayrolls.length.toString(),
      icon: FileText,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700'
    },
    {
      title: 'Leave Requests',
      value: recentLeaves.length.toString(),
      icon: Calendar,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700'
    },
    {
      title: 'Pending Approvals',
      value: recentLeaves.filter(l => l.status === 'pending').length.toString(),
      icon: Clock,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-700'
    },
    {
      title: 'This Month',
      value: format(new Date(), 'MMM yyyy'),
      icon: TrendingUp,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700'
    }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {profile?.full_name}!
          </h1>
          <p className="text-gray-600 mt-1">
            {isHRManager ? 'Manage your team\'s payroll and attendance' : 'View your salary and leave information'}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Today</p>
          <p className="text-lg font-semibold text-gray-900">
            {format(new Date(), 'MMM dd, yyyy')}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`${stat.bgColor} rounded-xl p-6 border border-gray-100`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className={`text-2xl font-bold ${stat.textColor} mt-1`}>
                    {stat.value}
                  </p>
                </div>
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Payrolls */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              {isHRManager ? 'Recent Payrolls' : 'My Salary History'}
            </h2>
            <FileText className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {recentPayrolls.length === 0 ? (
              <p className="text-gray-500 text-sm">No payroll records found</p>
            ) : (
              recentPayrolls.map((payroll) => (
                <div key={payroll.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="font-medium text-gray-900">
                      {isHRManager ? payroll.employees?.full_name : 'Salary'}
                    </p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(payroll.pay_period_start), 'MMM yyyy')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">₹{payroll.net_salary.toLocaleString()}</p>
                    <div className="flex items-center">
                      {payroll.status === 'paid' ? (
                        <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                      ) : (
                        <Clock className="h-4 w-4 text-orange-500 mr-1" />
                      )}
                      <span className={`text-xs capitalize ${
                        payroll.status === 'paid' ? 'text-green-600' : 'text-orange-600'
                      }`}>
                        {payroll.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>

        {/* Recent Leave Requests */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              {isHRManager ? 'Recent Leave Requests' : 'My Leave Requests'}
            </h2>
            <Calendar className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {recentLeaves.length === 0 ? (
              <p className="text-gray-500 text-sm">No leave requests found</p>
            ) : (
              recentLeaves.map((leave) => (
                <div key={leave.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="font-medium text-gray-900">
                      {isHRManager ? leave.employees?.full_name : leave.leave_type}
                    </p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(leave.start_date), 'MMM dd')} - {format(new Date(leave.end_date), 'MMM dd')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-900">{leave.total_days} days</p>
                    <div className="flex items-center">
                      {leave.status === 'approved' ? (
                        <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                      ) : leave.status === 'rejected' ? (
                        <AlertCircle className="h-4 w-4 text-red-500 mr-1" />
                      ) : (
                        <Clock className="h-4 w-4 text-orange-500 mr-1" />
                      )}
                      <span className={`text-xs capitalize ${
                        leave.status === 'approved' ? 'text-green-600' : 
                        leave.status === 'rejected' ? 'text-red-600' : 'text-orange-600'
                      }`}>
                        {leave.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default Dashboard
