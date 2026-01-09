import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bell,
  Search,
  Menu,
  X,
  ChevronDown,
  GraduationCap,
  UserCog,
  Settings,
  Download,
  LogOut,
  Sun,
  Moon
} from 'lucide-react'
import { useData, useAuth } from '../App'
import { useTheme } from '../contexts/ThemeContext'

const Navbar = ({ sidebarOpen, setSidebarOpen }) => {
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)
  const [notificationDropdownOpen, setNotificationDropdownOpen] = useState(false)
  const { notifications, markNotificationAsRead, clearAllNotifications } = useData()
  const { logout, user } = useAuth()
  const { theme, navbarColor, navbarColors, toggleTheme, currentColorTheme } = useTheme()

  const unreadNotifications = notifications.filter(n => !n.read)

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      logout()
      setUserDropdownOpen(false)
    }
  }

  const handleNotificationClick = (notificationId) => {
    markNotificationAsRead(notificationId)
    setNotificationDropdownOpen(false)
  }

  // Get user initials for avatar
  const getUserInitials = () => {
    if (!user) return 'GU'
    const nameParts = user.name.split(' ')
    if (nameParts.length >= 2) {
      return `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase()
    }
    return user.name.substring(0, 2).toUpperCase()
  }

  // Get user role display text
  const getUserRoleText = () => {
    if (!user) return 'Guest'
    switch(user.role) {
      case 'admin': return 'Administrator'
      case 'teacher': return 'Teacher'
      case 'student': return 'Student'
      case 'parent': return 'Parent'
      default: return 'User'
    }
  }

  // Get current navbar color classes
  const getNavbarClasses = () => {
    const navbarOption = navbarColors[navbarColor]
    return theme === 'light' ? navbarOption.light : navbarOption.dark
  }

  return (
    <nav className={`fixed top-0 z-50 w-full shadow-sm transition-colors duration-200 ${getNavbarClasses()}`}>
      <div className="px-4 py-3 lg:px-6">
        <div className="flex items-center justify-between">
          {/* Left: Logo and Title */}
          <div className="flex items-center">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className={`p-2 mr-2 rounded-lg transition-colors ${
                theme === 'light'
                  ? 'text-gray-600 hover:bg-gray-100'
                  : 'text-gray-300 hover:bg-gray-700'
              }`}
              aria-label="Toggle sidebar"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div className="flex items-center space-x-3">
              <div 
                className="flex items-center justify-center w-10 h-10 rounded-xl shadow"
                style={{ 
                  background: `linear-gradient(135deg, ${currentColorTheme.primary}, ${currentColorTheme.secondary})`
                }}
              >
                <GraduationCap className="text-white" size={24} />
              </div>
              <div className="hidden md:block">
                <h1 className={`text-xl font-bold ${
                  theme === 'light' ? 'text-gray-900' : 'text-white'
                }`}>
                  School Management System
                </h1>
                <p className={`text-sm ${
                  theme === 'light' ? 'text-gray-600' : 'text-gray-300'
                }`}>
                  Complete School Administration
                </p>
              </div>
            </div>
          </div>

          {/* Center: Search */}
          <div className="hidden lg:block flex-1 max-w-xl mx-4">
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                theme === 'light' ? 'text-gray-400' : 'text-gray-500'
              }`} size={20} />
              <input
                type="search"
                placeholder="Search students, teachers, classes..."
                className={`w-full pl-10 pr-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-opacity-50 transition-all text-sm ${
                  theme === 'light'
                    ? 'bg-gray-50 text-gray-900 border-gray-300 focus:bg-white focus:ring-blue-500 focus:border-blue-500'
                    : 'bg-gray-800 text-white border-gray-700 focus:bg-gray-700 focus:ring-blue-400 focus:border-blue-400'
                }`}
              />
            </div>
          </div>

          {/* Right: Notifications and Profile */}
          <div className="flex items-center space-x-3">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition-colors ${
                theme === 'light'
                  ? 'text-gray-600 hover:bg-gray-100'
                  : 'text-gray-300 hover:bg-gray-700'
              }`}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotificationDropdownOpen(!notificationDropdownOpen)}
                className={`relative p-2 rounded-full transition-colors ${
                  theme === 'light'
                    ? 'text-gray-600 hover:bg-gray-100'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
                aria-label="Notifications"
              >
                <Bell size={20} />
                {unreadNotifications.length > 0 && (
                  <span 
                    className="absolute top-1 right-1 w-2 h-2 rounded-full"
                    style={{ backgroundColor: currentColorTheme.primary }}
                  ></span>
                )}
              </button>

              {notificationDropdownOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40"
                    onClick={() => setNotificationDropdownOpen(false)}
                  />
                  <div className={`absolute right-0 mt-2 w-80 rounded-lg shadow-xl border py-1 z-50 ${
                    theme === 'light'
                      ? 'bg-white border-gray-200'
                      : 'bg-gray-800 border-gray-700'
                  }`}>
                    <div className={`px-4 py-2 border-b flex justify-between items-center ${
                      theme === 'light' ? 'border-gray-100' : 'border-gray-700'
                    }`}>
                      <span className={`text-sm font-medium ${
                        theme === 'light' ? 'text-gray-900' : 'text-white'
                      }`}>
                        Notifications
                      </span>
                      {unreadNotifications.length > 0 && (
                        <button
                          onClick={clearAllNotifications}
                          className={`text-xs transition-colors ${
                            theme === 'light'
                              ? 'text-red-600 hover:text-red-700'
                              : 'text-red-400 hover:text-red-300'
                          }`}
                        >
                          Clear All
                        </button>
                      )}
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.length > 0 ? (
                        notifications.slice(0, 5).map((notification) => (
                          <button
                            key={notification.id}
                            onClick={() => handleNotificationClick(notification.id)}
                            className={`w-full text-left px-4 py-3 transition-colors ${
                              !notification.read 
                                ? theme === 'light'
                                  ? 'bg-blue-50 hover:bg-blue-100'
                                  : 'bg-blue-900/20 hover:bg-blue-900/30'
                                : theme === 'light'
                                  ? 'hover:bg-gray-50'
                                  : 'hover:bg-gray-700'
                            }`}
                          >
                            <div className="flex items-start">
                              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                                notification.type === 'success'
                                  ? theme === 'light'
                                    ? 'bg-green-100 text-green-600'
                                    : 'bg-green-900/30 text-green-400'
                                  : notification.type === 'warning'
                                  ? theme === 'light'
                                    ? 'bg-yellow-100 text-yellow-600'
                                    : 'bg-yellow-900/30 text-yellow-400'
                                  : theme === 'light'
                                    ? 'bg-blue-100 text-blue-600'
                                    : 'bg-blue-900/30 text-blue-400'
                              }`}>
                                {notification.type === 'success' ? '✓' : '!'}
                              </div>
                              <div className="ml-3 flex-1">
                                <p className={`text-sm ${
                                  theme === 'light' ? 'text-gray-900' : 'text-white'
                                }`}>
                                  {notification.message}
                                </p>
                                <p className={`text-xs mt-1 ${
                                  theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                                }`}>
                                  {notification.time} • {notification.date}
                                </p>
                              </div>
                              {!notification.read && (
                                <div 
                                  className="w-2 h-2 rounded-full flex-shrink-0 mt-2"
                                  style={{ backgroundColor: currentColorTheme.primary }}
                                ></div>
                              )}
                            </div>
                          </button>
                        ))
                      ) : (
                        <div className={`px-4 py-6 text-center ${
                          theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                        }`}>
                          <Bell size={24} className={`mx-auto mb-2 ${
                            theme === 'light' ? 'text-gray-300' : 'text-gray-600'
                          }`} />
                          <p className="text-sm">No notifications</p>
                        </div>
                      )}
                    </div>
                    <div className={`px-4 py-2 border-t ${
                      theme === 'light' ? 'border-gray-100' : 'border-gray-700'
                    }`}>
                      <Link 
                        to="#" 
                        className={`text-sm block text-center transition-colors ${
                          theme === 'light'
                            ? 'text-blue-600 hover:text-blue-700'
                            : 'text-blue-400 hover:text-blue-300'
                        }`}
                        style={{ color: currentColorTheme.primary }}
                      >
                        View All Notifications
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* User Profile */}
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className={`flex items-center space-x-3 p-2 rounded-lg transition-colors ${
                  theme === 'light'
                    ? 'hover:bg-gray-100'
                    : 'hover:bg-gray-700'
                }`}
                aria-label="User menu"
              >
                <div 
                  className="w-9 h-9 rounded-full flex items-center justify-center"
                  style={{
                    background: `linear-gradient(135deg, ${currentColorTheme.light}, ${currentColorTheme.primary}20)`,
                    color: theme === 'light' ? currentColorTheme.primary : currentColorTheme.textLight
                  }}
                >
                  <span className="font-semibold">{getUserInitials()}</span>
                </div>
                <div className="hidden md:block text-left">
                  <p className={`text-sm font-medium ${
                    theme === 'light' ? 'text-gray-900' : 'text-white'
                  }`}>
                    {user?.name || 'Guest'}
                  </p>
                  <p className={`text-xs ${
                    theme === 'light' ? 'text-gray-600' : 'text-gray-300'
                  }`}>
                    {getUserRoleText()}
                  </p>
                </div>
                <ChevronDown size={16} className={`transition-transform ${
                  userDropdownOpen ? 'rotate-180' : ''
                } ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`} />
              </button>

              {userDropdownOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40"
                    onClick={() => setUserDropdownOpen(false)}
                  />
                  <div className={`absolute right-0 mt-2 w-48 rounded-lg shadow-xl border py-1 z-50 ${
                    theme === 'light'
                      ? 'bg-white border-gray-200'
                      : 'bg-gray-800 border-gray-700'
                  }`}>
                    <div className={`px-4 py-2 border-b ${
                      theme === 'light' ? 'border-gray-100' : 'border-gray-700'
                    }`}>
                      <p className={`text-sm font-medium ${
                        theme === 'light' ? 'text-gray-900' : 'text-white'
                      }`}>
                        {user?.name || 'Guest'}
                      </p>
                      <p className={`text-xs ${
                        theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                      }`}>
                        {user?.email || 'No email'}
                      </p>
                      <span 
                        className="inline-block mt-1 px-2 py-0.5 text-xs font-medium rounded-full"
                        style={{
                          backgroundColor: `${currentColorTheme.primary}20`,
                          color: theme === 'light' ? currentColorTheme.dark : currentColorTheme.textLight
                        }}
                      >
                        {user?.role?.toUpperCase() || 'GUEST'}
                      </span>
                    </div>
                    
                    <Link
                      to="/profile"
                      className={`flex items-center px-4 py-2 text-sm transition-colors ${
                        theme === 'light'
                          ? 'text-gray-700 hover:bg-gray-100'
                          : 'text-gray-300 hover:bg-gray-700'
                      }`}
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <UserCog size={16} className="mr-2" />
                      Profile
                    </Link>
                    
                    <Link
                      to="/settings"
                      className={`flex items-center px-4 py-2 text-sm transition-colors ${
                        theme === 'light'
                          ? 'text-gray-700 hover:bg-gray-100'
                          : 'text-gray-300 hover:bg-gray-700'
                      }`}
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <Settings size={16} className="mr-2" />
                      Settings
                    </Link>
                    
                    {user?.role === 'admin' && (
                      <Link
                        to="#"
                        className={`flex items-center px-4 py-2 text-sm transition-colors ${
                          theme === 'light'
                            ? 'text-gray-700 hover:bg-gray-100'
                            : 'text-gray-300 hover:bg-gray-700'
                        }`}
                        onClick={() => setUserDropdownOpen(false)}
                      >
                        <Download size={16} className="mr-2" />
                        Export Data
                      </Link>
                    )}
                    
                    <hr className={`my-1 ${
                      theme === 'light' ? 'border-gray-200' : 'border-gray-700'
                    }`} />
                    
                    <button
                      onClick={handleLogout}
                      className={`flex items-center w-full px-4 py-2 text-sm transition-colors ${
                        theme === 'light'
                          ? 'text-red-600 hover:bg-gray-100'
                          : 'text-red-400 hover:bg-gray-700'
                      }`}
                    >
                      <LogOut size={16} className="mr-2" />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="mt-3 lg:hidden">
          <div className="relative">
            <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
              theme === 'light' ? 'text-gray-400' : 'text-gray-500'
            }`} size={20} />
            <input
              type="search"
              placeholder="Search students, teachers, classes..."
              className={`w-full pl-10 pr-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-opacity-50 transition-all text-sm ${
                theme === 'light'
                  ? 'bg-gray-50 text-gray-900 border-gray-300 focus:bg-white focus:ring-blue-500 focus:border-blue-500'
                  : 'bg-gray-800 text-white border-gray-700 focus:bg-gray-700 focus:ring-blue-400 focus:border-blue-400'
              }`}
            />
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar