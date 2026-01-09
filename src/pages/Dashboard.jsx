import { 
  Users, 
  UserCog, 
  GraduationCap, 
  CreditCard,
  TrendingUp,
  CalendarCheck,
  FileText,
  BookOpen,
  BarChart,
  Download,
  Filter,
  Plus,
  Eye,
  Calendar,
  Bell,
  Activity
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import StatsCard from '../components/StatsCard'
import { useData } from '../App'
import { useTheme } from '../contexts/ThemeContext'

const Dashboard = () => {
  const navigate = useNavigate()
  const { students, teachers, classes, fees, attendance, exams } = useData()
  const { theme, currentColorTheme } = useTheme()
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0])
  const [recentActivities, setRecentActivities] = useState([])
  const [upcomingExams, setUpcomingExams] = useState([])

  // Calculate statistics and setup data
  useEffect(() => {
    // Calculate upcoming exams
    if (exams && exams.length > 0) {
      const upcoming = exams.filter(e => e.status === 'Upcoming').slice(0, 3)
      setUpcomingExams(upcoming)
    }

    // Generate recent activities from system data
    const activities = [
      { id: 1, message: `Total Students: ${students.length}`, time: 'Today', type: 'info' },
      { id: 2, message: `Total Teachers: ${teachers.length}`, time: 'Today', type: 'info' },
      { id: 3, message: `${attendance.filter(a => a.date === filterDate && a.status === 'present').length} students present today`, time: 'Today', type: 'success' },
      { id: 4, message: `$${fees.reduce((sum, fee) => sum + fee.paid, 0)} collected this month`, time: 'Today', type: 'success' },
      { id: 5, message: `${exams ? exams.filter(e => e.status === 'Upcoming').length : 0} upcoming exams`, time: 'Today', type: 'info' },
    ]
    
    setRecentActivities(activities)
  }, [students, teachers, classes, fees, attendance, filterDate, exams])

  // Calculate statistics
  const totalStudents = students.length
  const totalTeachers = teachers.length
  const totalClasses = classes.length
  const totalFees = fees.reduce((sum, fee) => sum + fee.paid, 0)
  const pendingFees = fees.reduce((sum, fee) => sum + fee.due, 0)
  
  const todayAttendance = attendance.filter(a => a.date === filterDate)
  const presentCount = todayAttendance.filter(a => a.status === 'present').length
  const attendanceRate = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0

  const statsCards = [
    { 
      title: 'Total Students', 
      value: totalStudents.toString(), 
      change: `${students.filter(s => s.status === 'Active').length} Active`, 
      icon: <Users className={`${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`} size={24} />, 
      color: theme === 'light' ? 'bg-gradient-to-br from-blue-50 to-blue-100' : 'bg-gradient-to-br from-blue-900/20 to-blue-800/20', 
      textColor: theme === 'light' ? 'text-blue-700' : 'text-blue-300', 
      trend: 'up',
      onClick: () => navigate('/students')
    },
    { 
      title: 'Total Teachers', 
      value: totalTeachers.toString(), 
      change: `Avg. Rating: ${(teachers.reduce((sum, t) => sum + (t.rating || 0), 0) / teachers.length || 0).toFixed(1)}/5`, 
      icon: <UserCog className={`${theme === 'light' ? 'text-emerald-600' : 'text-emerald-400'}`} size={24} />, 
      color: theme === 'light' ? 'bg-gradient-to-br from-emerald-50 to-emerald-100' : 'bg-gradient-to-br from-emerald-900/20 to-emerald-800/20', 
      textColor: theme === 'light' ? 'text-emerald-700' : 'text-emerald-300', 
      trend: 'up',
      onClick: () => navigate('/teachers')
    },
    { 
      title: 'Total Classes', 
      value: totalClasses.toString(), 
      change: `${classes.filter(c => c.status === 'Active').length} Active`, 
      icon: <GraduationCap className={`${theme === 'light' ? 'text-purple-600' : 'text-purple-400'}`} size={24} />, 
      color: theme === 'light' ? 'bg-gradient-to-br from-purple-50 to-purple-100' : 'bg-gradient-to-br from-purple-900/20 to-purple-800/20', 
      textColor: theme === 'light' ? 'text-purple-700' : 'text-purple-300', 
      trend: 'up',
      onClick: () => navigate('/classes')
    },
    { 
      title: 'Fee Collection', 
      value: `$${totalFees}`, 
      change: `Pending: $${pendingFees}`, 
      icon: <CreditCard className={`${theme === 'light' ? 'text-amber-600' : 'text-amber-400'}`} size={24} />, 
      color: theme === 'light' ? 'bg-gradient-to-br from-amber-50 to-amber-100' : 'bg-gradient-to-br from-amber-900/20 to-amber-800/20', 
      textColor: theme === 'light' ? 'text-amber-700' : 'text-amber-300', 
      trend: 'up',
      onClick: () => navigate('/fees')
    },
  ]

  const getActivityIcon = (message) => {
    if (message.includes('student')) return <Users size={16} />
    if (message.includes('teacher')) return <UserCog size={16} />
    if (message.includes('attendance')) return <CalendarCheck size={16} />
    if (message.includes('exam')) return <FileText size={16} />
    if (message.includes('fee')) return <CreditCard size={16} />
    return <Activity size={16} />
  }

  const handleExportReport = () => {
    const reportData = {
      date: new Date().toLocaleDateString(),
      totalStudents: totalStudents,
      totalTeachers: totalTeachers,
      totalClasses: totalClasses,
      activeStudents: students.filter(s => s.status === 'Active').length,
      totalFeesCollected: totalFees,
      pendingFees: pendingFees,
      todayAttendance: `${presentCount}/${totalStudents}`,
      upcomingExams: exams ? exams.filter(e => e.status === 'Upcoming').length : 0
    }
    
    const csvContent = Object.entries(reportData)
      .map(([key, value]) => `${key},${value}`)
      .join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `dashboard-report-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    
    alert('Dashboard report exported successfully!')
  }

  const handleQuickAction = (action) => {
    switch(action) {
      case 'add-student':
        navigate('/students')
        break
      case 'add-teacher':
        navigate('/teachers')
        break
      case 'schedule-exam':
        navigate('/exams')
        break
      case 'mark-attendance':
        navigate('/attendance')
        break
      case 'collect-fee':
        navigate('/fees')
        break
      case 'add-class':
        navigate('/classes')
        break
    }
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Welcome Header */}
      <div className="mb-8 pt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
              Dashboard Overview
            </h2>
            <p className={`${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
              Welcome back! Here's what's happening with your school today.
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg border ${
              theme === 'light' 
                ? 'bg-white border-gray-300' 
                : 'bg-gray-900 border-gray-700'
            }`}>
              <Calendar className={theme === 'light' ? 'text-gray-500' : 'text-gray-400'} size={18} />
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className={`text-sm border-none focus:ring-0 p-0 bg-transparent ${
                  theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                }`}
              />
            </div>
            <button 
              onClick={handleExportReport}
              className={`px-4 py-2.5 text-white rounded-lg transition-all text-sm font-medium shadow-sm flex items-center ${
                theme === 'light'
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700'
                  : 'bg-gradient-to-r from-indigo-700 to-blue-700 hover:from-indigo-800 hover:to-blue-800'
              }`}
            >
              <Download size={16} className="mr-2" />
              Export Report
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statsCards.map((card, index) => (
          <StatsCard key={index} {...card} />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Recent Activities */}
        <div className={`lg:col-span-2 rounded-xl shadow-sm border p-6 ${
          theme === 'light' 
            ? 'bg-white border-gray-300' 
            : 'bg-gray-900 border-gray-700'
        }`}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg ${
                theme === 'light' ? 'bg-blue-100' : 'bg-blue-900/30'
              }`}>
                <Activity className={theme === 'light' ? 'text-blue-600' : 'text-blue-400'} size={20} />
              </div>
              <div>
                <h3 className={`text-lg font-semibold ${
                  theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                }`}>
                  Recent Activities
                </h3>
                <p className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                  Latest system activities and notifications
                </p>
              </div>
            </div>
            <button 
              onClick={() => navigate('/settings')}
              className={`text-sm font-medium flex items-center ${
                theme === 'light'
                  ? 'text-indigo-600 hover:text-indigo-700'
                  : 'text-indigo-400 hover:text-indigo-300'
              }`}
            >
              <Bell size={16} className="mr-1" />
              Notifications
            </button>
          </div>
          
          <div className="space-y-3">
            {recentActivities.length > 0 ? (
              recentActivities.map((activity) => (
                <div 
                  key={activity.id} 
                  className={`flex items-center justify-between p-4 rounded-lg border transition-all group ${
                    theme === 'light'
                      ? 'border-gray-200 bg-white hover:bg-gray-50'
                      : 'border-gray-700 bg-gray-800 hover:bg-gray-700/50'
                  }`}
                >
                  <div className="flex items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      activity.type === 'success'
                        ? theme === 'light'
                          ? 'bg-green-100 text-green-600'
                          : 'bg-green-900/30 text-green-400'
                        : activity.type === 'warning'
                        ? theme === 'light'
                          ? 'bg-yellow-100 text-yellow-600'
                          : 'bg-yellow-900/30 text-yellow-400'
                        : theme === 'light'
                        ? 'bg-blue-100 text-blue-600'
                        : 'bg-blue-900/30 text-blue-400'
                    }`}>
                      {getActivityIcon(activity.message)}
                    </div>
                    <div className="ml-4">
                      <h4 className={`font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                        {activity.message}
                      </h4>
                      <p className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                        {activity.time}
                      </p>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    activity.type === 'success'
                      ? theme === 'light'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-green-900/30 text-green-300'
                      : activity.type === 'warning'
                      ? theme === 'light'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-yellow-900/30 text-yellow-300'
                      : theme === 'light'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-blue-900/30 text-blue-300'
                  }`}>
                    {activity.type}
                  </div>
                </div>
              ))
            ) : (
              <div className={`text-center py-8 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                <Activity size={48} className={`mx-auto mb-4 ${theme === 'light' ? 'text-gray-300' : 'text-gray-600'}`} />
                <p>No recent activities</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions & Upcoming Exams */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className={`rounded-xl shadow-sm border p-6 ${
            theme === 'light' 
              ? 'bg-white border-gray-300' 
              : 'bg-gray-900 border-gray-700'
          }`}>
            <h3 className={`text-lg font-semibold mb-4 flex items-center ${
              theme === 'light' ? 'text-gray-900' : 'text-gray-100'
            }`}>
              <Plus className="mr-2" size={20} />
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { action: 'add-student', icon: Users, label: 'Add Student', color: 'blue' },
                { action: 'add-teacher', icon: UserCog, label: 'Add Teacher', color: 'emerald' },
                { action: 'schedule-exam', icon: FileText, label: 'Schedule Exam', color: 'purple' },
                { action: 'mark-attendance', icon: CalendarCheck, label: 'Mark Attendance', color: 'amber' },
              ].map((item) => (
                <button 
                  key={item.action}
                  onClick={() => handleQuickAction(item.action)}
                  className={`p-4 border rounded-lg transition-all flex flex-col items-center justify-center group ${
                    theme === 'light'
                      ? `bg-gradient-to-br from-${item.color}-50 to-${item.color}-100 hover:from-${item.color}-100 hover:to-${item.color}-200 border-${item.color}-200`
                      : `bg-gradient-to-br from-${item.color}-900/20 to-${item.color}-800/20 hover:from-${item.color}-800/30 hover:to-${item.color}-700/30 border-${item.color}-800/30`
                  }`}
                >
                  <item.icon className={`${theme === 'light' ? `text-${item.color}-600` : `text-${item.color}-400`} mb-2 group-hover:scale-110 transition-transform`} size={24} />
                  <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Upcoming Exams */}
          <div className={`rounded-xl shadow-sm border p-6 ${
            theme === 'light' 
              ? 'bg-white border-gray-300' 
              : 'bg-gray-900 border-gray-700'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-lg font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                Upcoming Exams
              </h3>
              <button 
                onClick={() => navigate('/exams')}
                className={`text-sm font-medium ${
                  theme === 'light'
                    ? 'text-indigo-600 hover:text-indigo-700'
                    : 'text-indigo-400 hover:text-indigo-300'
                }`}
              >
                View All
              </button>
            </div>
            
            <div className="space-y-3">
              {upcomingExams.length > 0 ? (
                upcomingExams.map((exam) => (
                  <div 
                    key={exam.id} 
                    className={`p-3 border rounded-lg transition-colors ${
                      theme === 'light'
                        ? 'border-gray-200 bg-white hover:border-blue-300'
                        : 'border-gray-700 bg-gray-800 hover:border-blue-500'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className={`font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                          {exam.name}
                        </h4>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                          {exam.subject} - {exam.class}
                        </p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        theme === 'light'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-blue-900/30 text-blue-300'
                      }`}>
                        {exam.date}
                      </span>
                    </div>
                    <div className={`mt-3 flex items-center justify-between text-sm ${
                      theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                    }`}>
                      <div className="flex items-center">
                        <Calendar size={14} className="mr-1" />
                        {exam.time}
                      </div>
                      <div className="flex items-center">
                        <Eye size={14} className="mr-1" />
                        {exam.totalStudents} students
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className={`text-center py-4 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                  <FileText size={32} className={`mx-auto mb-2 ${theme === 'light' ? 'text-gray-300' : 'text-gray-600'}`} />
                  <p>No upcoming exams</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className={`rounded-xl border p-6 ${
        theme === 'light'
          ? 'bg-gradient-to-r from-indigo-50 to-blue-50 border-indigo-200'
          : 'bg-gradient-to-r from-indigo-900/20 to-blue-900/20 border-indigo-800/30'
      }`}>
        <div className="flex items-center justify-between mb-6">
          <h3 className={`text-lg font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
            Performance Metrics
          </h3>
          <select className={`px-3 py-2 border rounded-lg focus:ring-2 text-sm ${
            theme === 'light'
              ? 'border-gray-300 bg-white text-gray-900 focus:ring-indigo-500 focus:border-transparent'
              : 'border-gray-700 bg-gray-900 text-gray-100 focus:ring-indigo-400 focus:border-transparent'
          }`}>
            <option>Last 7 Days</option>
            <option>Last 30 Days</option>
            <option>Last Quarter</option>
          </select>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className={`rounded-lg p-4 shadow-sm border ${
            theme === 'light'
              ? 'bg-white border-gray-200'
              : 'bg-gray-900 border-gray-700'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                Student Attendance
              </span>
              <span className={`text-sm font-medium ${
                theme === 'light' ? 'text-green-600' : 'text-green-400'
              }`}>
                {students.length > 0 
                  ? Math.round(students.reduce((sum, s) => sum + (s.attendance?.percentage || 0), 0) / students.length) + '%'
                  : '0%'
                }
              </span>
            </div>
            <div className={`w-full rounded-full h-2 ${
              theme === 'light' ? 'bg-gray-200' : 'bg-gray-700'
            }`}>
              <div 
                className={`h-2 rounded-full ${
                  theme === 'light' ? 'bg-green-500' : 'bg-green-400'
                }`} 
                style={{ 
                  width: `${students.length > 0 
                    ? Math.round(students.reduce((sum, s) => sum + (s.attendance?.percentage || 0), 0) / students.length) 
                    : 0}%` 
                }}
              ></div>
            </div>
          </div>
          
          <div className={`rounded-lg p-4 shadow-sm border ${
            theme === 'light'
              ? 'bg-white border-gray-200'
              : 'bg-gray-900 border-gray-700'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                Academic Performance
              </span>
              <span className={`text-sm font-medium ${
                theme === 'light' ? 'text-blue-600' : 'text-blue-400'
              }`}>
                {students.length > 0 
                  ? Math.round(students.reduce((sum, s) => 
                    sum + (Object.values(s.grades || {}).reduce((gSum, g) => gSum + g, 0) / Object.keys(s.grades || {}).length || 0), 0) / students.length) + '%'
                  : '0%'
                }
              </span>
            </div>
            <div className={`w-full rounded-full h-2 ${
              theme === 'light' ? 'bg-gray-200' : 'bg-gray-700'
            }`}>
              <div 
                className={`h-2 rounded-full ${
                  theme === 'light' ? 'bg-blue-500' : 'bg-blue-400'
                }`} 
                style={{ 
                  width: `${students.length > 0 
                    ? Math.round(students.reduce((sum, s) => 
                      sum + (Object.values(s.grades || {}).reduce((gSum, g) => gSum + g, 0) / Object.keys(s.grades || {}).length || 0), 0) / students.length) 
                    : 0}%` 
                }}
              ></div>
            </div>
          </div>
          
          <div className={`rounded-lg p-4 shadow-sm border ${
            theme === 'light'
              ? 'bg-white border-gray-200'
              : 'bg-gray-900 border-gray-700'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                Fee Collection Rate
              </span>
              <span className={`text-sm font-medium ${
                theme === 'light' ? 'text-purple-600' : 'text-purple-400'
              }`}>
                {fees.length > 0 
                  ? Math.round((fees.reduce((sum, f) => sum + f.paid, 0) / fees.reduce((sum, f) => sum + f.amount, 0)) * 100) + '%'
                  : '0%'
                }
              </span>
            </div>
            <div className={`w-full rounded-full h-2 ${
              theme === 'light' ? 'bg-gray-200' : 'bg-gray-700'
            }`}>
              <div 
                className={`h-2 rounded-full ${
                  theme === 'light' ? 'bg-purple-500' : 'bg-purple-400'
                }`} 
                style={{ 
                  width: `${fees.length > 0 
                    ? Math.round((fees.reduce((sum, f) => sum + f.paid, 0) / fees.reduce((sum, f) => sum + f.amount, 0)) * 100) 
                    : 0}%` 
                }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard