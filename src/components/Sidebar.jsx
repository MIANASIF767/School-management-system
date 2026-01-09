import { useState, useEffect } from 'react'
import {
  Home,
  Users,
  UserCog,
  GraduationCap,
  CalendarCheck,
  FileText,
  CreditCard,
  Settings,
  ChevronRight,
  LogOut,
  TrendingUp,
  Calendar
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useData } from '../App'
import { useTheme } from '../contexts/ThemeContext'

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const navigate = useNavigate()
  const { students, teachers, classes, fees, attendance } = useData()
  const [todaysDate, setTodaysDate] = useState('')
  const { theme, sidebarColor, sidebarColors, currentColorTheme } = useTheme()

  useEffect(() => {
    const today = new Date()
    setTodaysDate(today.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }))
  }, [])

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <Home size={20} />, path: '/' },
    { id: 'students', label: 'Students', icon: <Users size={20} />, path: '/students' },
    { id: 'teachers', label: 'Teachers', icon: <UserCog size={20} />, path: '/teachers' },
    { id: 'classes', label: 'Classes', icon: <GraduationCap size={20} />, path: '/classes' },
    { id: 'attendance', label: 'Attendance', icon: <CalendarCheck size={20} />, path: '/attendance' },
    { id: 'exams', label: 'Exams', icon: <FileText size={20} />, path: '/exams' },
    { id: 'fees', label: 'Fees', icon: <CreditCard size={20} />, path: '/fees' },
    { id: 'settings', label: 'Settings', icon: <Settings size={20} />, path: '/settings' },
  ]

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      alert('Logged out successfully!')
      navigate('/')
    }
  }

  // Calculate today's attendance
  const today = new Date().toISOString().split('T')[0]
  const todaysAttendance = attendance.filter(a => a.date === today)
  const presentCount = todaysAttendance.filter(a => a.status === 'present').length
  const attendanceRate = students.length > 0 ? Math.round((presentCount / students.length) * 100) : 0

  // Get current sidebar classes
  const getSidebarClasses = () => {
    const sidebarOption = sidebarColors[sidebarColor]
    return theme === 'light' ? sidebarOption.light : sidebarOption.dark
  }

  return (
    <aside className={`fixed left-0 top-0 z-40 h-screen pt-16 transition-all duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'} lg:w-64 w-64 ${getSidebarClasses()}`}>
      <div className="h-full px-3 pb-4 overflow-y-auto flex flex-col">
        {/* Today's Date */}
        <div className={`mt-4 mb-4 px-3 py-2 rounded-lg border ${
          theme === 'light'
            ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100'
            : 'bg-gradient-to-r from-blue-900/20 to-indigo-900/20 border-blue-900/30'
        }`}>
          <div className="flex items-center">
            <Calendar className={`${theme === 'light' ? 'text-blue-600' : 'text-blue-400'} mr-2`} size={16} />
            <div>
              <p className={`text-xs font-medium ${theme === 'light' ? 'text-blue-700' : 'text-blue-300'}`}>
                Today
              </p>
              <p className={`text-xs ${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`}>
                {todaysDate}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1">
          <div className="mb-4">
            <h3 className={`px-3 text-xs font-semibold uppercase tracking-wider mb-2 ${
              theme === 'light' ? 'text-gray-500' : 'text-gray-400'
            }`}>
              Navigation
            </h3>
            <div className="space-y-1">
              {menuItems.map((item) => (
                <NavLink
                  key={item.id}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all ${
                      isActive
                        ? theme === 'light'
                          ? 'bg-gradient-to-r from-indigo-50 to-blue-50 text-indigo-700 border border-indigo-100 shadow-sm'
                          : 'bg-gradient-to-r from-indigo-900/20 to-blue-900/20 text-indigo-300 border border-indigo-900/30 shadow-sm'
                        : theme === 'light'
                        ? 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                        : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
                    }`
                  }
                  onClick={() => setSidebarOpen(false)}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`p-1.5 rounded-lg ${
                      theme === 'light'
                        ? 'bg-gray-100 text-gray-600'
                        : 'bg-gray-700 text-gray-400'
                    } ${
                      menuItems.find(m => m.path === item.path)?.id === item.id 
                        ? theme === 'light'
                          ? 'bg-indigo-100 text-indigo-600'
                          : 'bg-indigo-900/30 text-indigo-400'
                        : ''
                    }`}>
                      {item.icon}
                    </div>
                    <span className="font-medium text-sm">{item.label}</span>
                  </div>
                  <ChevronRight size={16} className={`${theme === 'light' ? 'text-gray-400' : 'text-gray-500'}`} />
                </NavLink>
              ))}
            </div>
          </div>
        </nav>

        {/* Quick Stats */}
        <div className={`mt-4 p-4 rounded-xl border ${
          theme === 'light'
            ? 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200'
            : 'bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-gray-700'
        }`}>
          <h3 className={`font-semibold mb-3 text-sm flex items-center ${
            theme === 'light' ? 'text-gray-900' : 'text-white'
          }`}>
            <TrendingUp className="mr-2" size={16} />
            Quick Stats
          </h3>
          <div className="space-y-2.5">
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-2 ${
                  theme === 'light' ? 'bg-blue-100' : 'bg-blue-900/30'
                }`}>
                  <CalendarCheck className={theme === 'light' ? 'text-blue-600' : 'text-blue-400'} size={14} />
                </div>
                <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                  Attendance Today
                </span>
              </div>
              <span className={`font-semibold ${theme === 'light' ? 'text-blue-700' : 'text-blue-400'}`}>
                {attendanceRate}%
              </span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-2 ${
                  theme === 'light' ? 'bg-emerald-100' : 'bg-emerald-900/30'
                }`}>
                  <FileText className={theme === 'light' ? 'text-emerald-600' : 'text-emerald-400'} size={14} />
                </div>
                <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                  Total Students
                </span>
              </div>
              <span className={`font-semibold ${theme === 'light' ? 'text-emerald-700' : 'text-emerald-400'}`}>
                {students.length}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-2 ${
                  theme === 'light' ? 'bg-purple-100' : 'bg-purple-900/30'
                }`}>
                  <UserCog className={theme === 'light' ? 'text-purple-600' : 'text-purple-400'} size={14} />
                </div>
                <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                  Total Teachers
                </span>
              </div>
              <span className={`font-semibold ${theme === 'light' ? 'text-purple-700' : 'text-purple-400'}`}>
                {teachers.length}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-2 ${
                  theme === 'light' ? 'bg-amber-100' : 'bg-amber-900/30'
                }`}>
                  <CreditCard className={theme === 'light' ? 'text-amber-600' : 'text-amber-400'} size={14} />
                </div>
                <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                  Fee Collection
                </span>
              </div>
              <span className={`font-semibold ${theme === 'light' ? 'text-amber-700' : 'text-amber-400'}`}>
                ${fees.reduce((sum, fee) => sum + fee.paid, 0).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className={`mt-4 w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg border transition-all ${
            theme === 'light'
              ? 'bg-gradient-to-r from-red-50 to-red-100 text-red-700 border-red-200 hover:from-red-100 hover:to-red-200'
              : 'bg-gradient-to-r from-red-900/20 to-red-800/20 text-red-400 border-red-800/30 hover:from-red-800/30 hover:to-red-700/30'
          }`}
        >
          <LogOut size={16} />
          <span className="font-medium text-sm">Logout</span>
        </button>
      </div>
    </aside>
  )
}

export default Sidebar