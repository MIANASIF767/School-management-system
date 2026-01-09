import { useState } from 'react'
import { 
  Search, 
  Filter, 
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  Download,
  Users,
  CheckSquare,
  Square,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  ChevronDown
} from 'lucide-react'
import StatsCard from '../components/StatsCard'
import { useTheme } from '../contexts/ThemeContext'

const Attendance = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedClass, setSelectedClass] = useState('All Classes')
  const [attendanceStatus, setAttendanceStatus] = useState({})
  const { theme } = useTheme()

  const classes = ['All Classes', '10-A', '11-B', '9-C', '12-A', '8-B']
  
  const students = [
    { id: 1, name: 'Alex Johnson', class: '10-A', rollNo: '2024001', status: 'present' },
    { id: 2, name: 'Sarah Williams', class: '11-B', rollNo: '2024002', status: 'absent' },
    { id: 3, name: 'Michael Chen', class: '9-C', rollNo: '2024003', status: 'present' },
    { id: 4, name: 'Emma Davis', class: '12-A', rollNo: '2024004', status: 'late' },
    { id: 5, name: 'James Miller', class: '8-B', rollNo: '2024005', status: 'present' },
    { id: 6, name: 'Olivia Wilson', class: '11-A', rollNo: '2024006', status: 'present' },
    { id: 7, name: 'Daniel Brown', class: '10-C', rollNo: '2024007', status: 'absent' },
    { id: 8, name: 'Sophia Taylor', class: '9-A', rollNo: '2024008', status: 'present' },
  ]

  const statsCards = [
    { 
      title: 'Total Present', 
      value: '1,045', 
      change: '+2%', 
      icon: <CheckCircle className={theme === 'light' ? 'text-green-600' : 'text-green-400'} size={24} />, 
      color: theme === 'light' ? 'bg-gradient-to-br from-green-50 to-green-100 border-green-200' : 'bg-gradient-to-br from-green-900/20 to-green-800/20 border-green-800/30', 
      textColor: theme === 'light' ? 'text-green-700' : 'text-green-300', 
      trend: 'up' 
    },
    { 
      title: 'Total Absent', 
      value: '68', 
      change: '-1%', 
      icon: <XCircle className={theme === 'light' ? 'text-red-600' : 'text-red-400'} size={24} />, 
      color: theme === 'light' ? 'bg-gradient-to-br from-red-50 to-red-100 border-red-200' : 'bg-gradient-to-br from-red-900/20 to-red-800/20 border-red-800/30', 
      textColor: theme === 'light' ? 'text-red-700' : 'text-red-300', 
      trend: 'down' 
    },
    { 
      title: 'Late Arrivals', 
      value: '132', 
      change: '+5', 
      icon: <Clock className={theme === 'light' ? 'text-amber-600' : 'text-amber-400'} size={24} />, 
      color: theme === 'light' ? 'bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200' : 'bg-gradient-to-br from-amber-900/20 to-amber-800/20 border-amber-800/30', 
      textColor: theme === 'light' ? 'text-amber-700' : 'text-amber-300', 
      trend: 'up' 
    },
    { 
      title: 'Total Students', 
      value: '1,245', 
      change: '+12', 
      icon: <Users className={theme === 'light' ? 'text-blue-600' : 'text-blue-400'} size={24} />, 
      color: theme === 'light' ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200' : 'bg-gradient-to-br from-blue-900/20 to-blue-800/20 border-blue-800/30', 
      textColor: theme === 'light' ? 'text-blue-700' : 'text-blue-300', 
      trend: 'up' 
    },
  ]

  const toggleAttendance = (studentId, status) => {
    setAttendanceStatus(prev => ({
      ...prev,
      [studentId]: status
    }))
  }

  const markAllPresent = () => {
    const newStatus = {}
    students.forEach(student => {
      newStatus[student.id] = 'present'
    })
    setAttendanceStatus(newStatus)
  }

  const exportAttendance = () => {
    alert('Attendance data exported successfully!')
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'present': return theme === 'light'
        ? 'bg-green-100 text-green-800 border border-green-200'
        : 'bg-green-900/30 text-green-300 border border-green-800/30'
      case 'absent': return theme === 'light'
        ? 'bg-red-100 text-red-800 border border-red-200'
        : 'bg-red-900/30 text-red-300 border border-red-800/30'
      case 'late': return theme === 'light'
        ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
        : 'bg-yellow-900/30 text-yellow-300 border border-yellow-800/30'
      default: return theme === 'light'
        ? 'bg-gray-100 text-gray-800 border border-gray-200'
        : 'bg-gray-800 text-gray-300 border border-gray-700'
    }
  }

  const getStatusIcon = (status) => {
    switch(status) {
      case 'present': return <CheckCircle size={16} className={theme === 'light' ? 'text-green-600' : 'text-green-400'} />
      case 'absent': return <XCircle size={16} className={theme === 'light' ? 'text-red-600' : 'text-red-400'} />
      case 'late': return <Clock size={16} className={theme === 'light' ? 'text-yellow-600' : 'text-yellow-400'} />
      default: return <Square size={16} className={theme === 'light' ? 'text-gray-400' : 'text-gray-500'} />
    }
  }

  const filteredStudents = selectedClass === 'All Classes' 
    ? students 
    : students.filter(student => student.class === selectedClass)

  return (
    <div className="max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-8 pt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
              Attendance Management
            </h2>
            <p className={theme === 'light' ? 'text-gray-700' : 'text-gray-400'}>
              Track and manage student attendance
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button 
              onClick={exportAttendance}
              className={`px-4 py-2.5 border rounded-lg transition-colors text-sm font-medium flex items-center ${
                theme === 'light'
                  ? 'bg-white border-gray-300 text-gray-900 hover:bg-gray-50'
                  : 'bg-gray-900 border-gray-700 text-gray-300 hover:bg-gray-800/50'
              }`}
            >
              <Download size={16} className="mr-2" />
              Export
            </button>
            <button 
              onClick={markAllPresent}
              className={`px-4 py-2.5 text-white rounded-lg transition-all text-sm font-medium shadow-sm flex items-center ${
                theme === 'light'
                  ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'
                  : 'bg-gradient-to-r from-green-700 to-emerald-700 hover:from-green-800 hover:to-emerald-800'
              }`}
            >
              <CheckSquare size={16} className="mr-2" />
              Mark All Present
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

      {/* Filters Section */}
      <div className={`rounded-xl shadow-sm border p-6 mb-6 ${
        theme === 'light'
          ? 'bg-white border-gray-300'
          : 'bg-gray-900 border-gray-700'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Date Selector */}
            <div className="flex items-center space-x-3">
              <Calendar className={theme === 'light' ? 'text-gray-500' : 'text-gray-400'} size={20} />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className={`px-3 py-2 border rounded-lg focus:ring-2 focus:border-transparent ${
                  theme === 'light'
                    ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                    : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                }`}
              />
            </div>

            {/* Class Filter */}
            <div className="flex items-center space-x-3">
              <span className={theme === 'light' ? 'text-gray-700' : 'text-gray-400'}>Class:</span>
              <div className="relative">
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className={`appearance-none px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:border-transparent ${
                    theme === 'light'
                      ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                      : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                  }`}
                >
                  {classes.map(cls => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
                <div className={`pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 ${
                  theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                }`}>
                  <ChevronDown size={16} />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button className={`px-4 py-2.5 border rounded-lg transition-colors text-sm font-medium flex items-center ${
              theme === 'light'
                ? 'bg-white border-gray-300 text-gray-900 hover:bg-gray-50'
                : 'bg-gray-900 border-gray-700 text-gray-300 hover:bg-gray-800/50'
            }`}>
              <Filter size={16} className="mr-2" />
              Filter
            </button>
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                theme === 'light' ? 'text-gray-400' : 'text-gray-500'
              }`} size={20} />
              <input
                type="search"
                placeholder="Search students..."
                className={`pl-10 pr-4 py-2.5 rounded-lg border-0 focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:bg-white dark:focus:bg-gray-700 transition-all text-sm ${
                  theme === 'light'
                    ? 'bg-gray-100 text-gray-900'
                    : 'bg-gray-800 text-gray-100'
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Attendance Table */}
      <div className={`rounded-xl shadow-sm border overflow-hidden ${
        theme === 'light'
          ? 'bg-white border-gray-300'
          : 'bg-gray-900 border-gray-700'
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={theme === 'light' ? 'bg-gray-50' : 'bg-gray-800'}>
                <th className={`py-4 px-6 text-left text-xs font-semibold uppercase tracking-wider ${
                  theme === 'light' ? 'text-gray-700' : 'text-gray-400'
                }`}>
                  Student
                </th>
                <th className={`py-4 px-6 text-left text-xs font-semibold uppercase tracking-wider ${
                  theme === 'light' ? 'text-gray-700' : 'text-gray-400'
                }`}>
                  Class & Roll No
                </th>
                <th className={`py-4 px-6 text-left text-xs font-semibold uppercase tracking-wider ${
                  theme === 'light' ? 'text-gray-700' : 'text-gray-400'
                }`}>
                  Status
                </th>
                <th className={`py-4 px-6 text-left text-xs font-semibold uppercase tracking-wider ${
                  theme === 'light' ? 'text-gray-700' : 'text-gray-400'
                }`}>
                  Attendance
                </th>
                <th className={`py-4 px-6 text-left text-xs font-semibold uppercase tracking-wider ${
                  theme === 'light' ? 'text-gray-700' : 'text-gray-400'
                }`}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className={`divide-y ${
              theme === 'light' ? 'divide-gray-200' : 'divide-gray-700'
            }`}>
              {filteredStudents.map((student) => {
                const currentStatus = attendanceStatus[student.id] || student.status
                return (
                  <tr key={student.id} className={`transition-colors ${
                    theme === 'light' ? 'bg-white hover:bg-gray-50' : 'bg-gray-900 hover:bg-gray-800/50'
                  }`}>
                    <td className="py-4 px-6">
                      <div className="flex items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-medium ${
                          theme === 'light'
                            ? 'bg-gradient-to-br from-blue-100 to-blue-200 text-blue-600'
                            : 'bg-gradient-to-br from-blue-900/30 to-blue-800/30 text-blue-400'
                        }`}>
                          {student.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className="ml-4">
                          <div className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {student.name}
                          </div>
                          <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            ID: {student.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                          theme === 'light'
                            ? 'bg-blue-50 text-blue-700 border-blue-100'
                            : 'bg-blue-900/30 text-blue-300 border-blue-800/30'
                        }`}>
                          {student.class}
                        </span>
                        <div className={`text-sm mt-1 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                          Roll: {student.rollNo}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center w-fit ${getStatusColor(currentStatus)}`}>
                        {getStatusIcon(currentStatus)}
                        <span className="ml-1 capitalize">{currentStatus}</span>
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => toggleAttendance(student.id, 'present')}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center ${
                            currentStatus === 'present'
                              ? getStatusColor('present')
                              : theme === 'light'
                              ? 'bg-gray-100 text-gray-700 hover:bg-green-50'
                              : 'bg-gray-800 text-gray-300 hover:bg-green-900/20'
                          }`}
                        >
                          <CheckCircle size={16} className="mr-1" />
                          Present
                        </button>
                        <button
                          onClick={() => toggleAttendance(student.id, 'absent')}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center ${
                            currentStatus === 'absent'
                              ? getStatusColor('absent')
                              : theme === 'light'
                              ? 'bg-gray-100 text-gray-700 hover:bg-red-50'
                              : 'bg-gray-800 text-gray-300 hover:bg-red-900/20'
                          }`}
                        >
                          <XCircle size={16} className="mr-1" />
                          Absent
                        </button>
                        <button
                          onClick={() => toggleAttendance(student.id, 'late')}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center ${
                            currentStatus === 'late'
                              ? getStatusColor('late')
                              : theme === 'light'
                              ? 'bg-gray-100 text-gray-700 hover:bg-yellow-50'
                              : 'bg-gray-800 text-gray-300 hover:bg-yellow-900/20'
                          }`}
                        >
                          <Clock size={16} className="mr-1" />
                          Late
                        </button>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2">
                        <button 
                          className={`p-1.5 rounded-lg transition-colors ${
                            theme === 'light'
                              ? 'text-blue-600 hover:bg-blue-50'
                              : 'text-blue-400 hover:bg-blue-900/30'
                          }`}
                          onClick={() => alert(`View attendance history for ${student.name}`)}
                          title="View History"
                        >
                          <Eye size={16} />
                        </button>
                        <button 
                          className={`p-1.5 rounded-lg transition-colors ${
                            theme === 'light'
                              ? 'text-gray-600 hover:bg-gray-50'
                              : 'text-gray-400 hover:bg-gray-800/50'
                          }`}
                          onClick={() => alert(`More options for ${student.name}`)}
                          title="More Options"
                        >
                          <MoreHorizontal size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        
        {/* Table Footer */}
        <div className={`px-6 py-4 border-t ${
          theme === 'light'
            ? 'border-gray-200 bg-gray-50'
            : 'border-gray-700 bg-gray-800'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className={`text-sm ${
              theme === 'light' ? 'text-gray-700' : 'text-gray-400'
            }`}>
              Showing <span className={`font-medium ${
                theme === 'light' ? 'text-gray-900' : 'text-gray-300'
              }`}>{filteredStudents.length}</span> students
              {selectedClass !== 'All Classes' && ` from ${selectedClass}`}
            </div>
            <div className="flex items-center space-x-2">
              <button className={`px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 text-gray-900 dark:text-gray-300 flex items-center ${
                theme === 'light'
                  ? 'border-gray-300 text-gray-900 hover:bg-gray-50'
                  : 'border-gray-600 text-gray-300 hover:bg-gray-700'
              }`}>
                <ChevronLeft size={16} className="mr-1" />
                Previous
              </button>
              <button className={`px-3 py-1.5 text-sm text-white rounded-lg ${
                theme === 'light'
                  ? 'bg-indigo-600 hover:bg-indigo-700'
                  : 'bg-indigo-700 hover:bg-indigo-800'
              }`}>
                1
              </button>
              <button className={`px-3 py-1.5 text-sm border rounded-lg ${
                theme === 'light'
                  ? 'border-gray-300 text-gray-900 hover:bg-gray-50'
                  : 'border-gray-600 text-gray-300 hover:bg-gray-700'
              }`}>
                2
              </button>
              <button className={`px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 text-gray-900 dark:text-gray-300 flex items-center ${
                theme === 'light'
                  ? 'border-gray-300 text-gray-900 hover:bg-gray-50'
                  : 'border-gray-600 text-gray-300 hover:bg-gray-700'
              }`}>
                Next
                <ChevronRight size={16} className="ml-1" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Attendance Summary */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={`rounded-xl shadow-sm border p-6 ${
          theme === 'light'
            ? 'bg-white border-gray-300'
            : 'bg-gray-900 border-gray-700'
        }`}>
          <h3 className={`text-lg font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'} mb-4`}>
            Today's Summary
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className={theme === 'light' ? 'text-gray-700' : 'text-gray-400'}>Total Present</span>
              <span className={`font-semibold ${theme === 'light' ? 'text-green-600' : 'text-green-400'}`}>87%</span>
            </div>
            <div className={`w-full rounded-full h-2 ${
              theme === 'light' ? 'bg-gray-200' : 'bg-gray-700'
            }`}>
              <div className={`h-2 rounded-full ${
                theme === 'light' ? 'bg-green-500' : 'bg-green-400'
              }`} style={{ width: '87%' }}></div>
            </div>
            
            <div className="flex justify-between items-center">
              <span className={theme === 'light' ? 'text-gray-700' : 'text-gray-400'}>Late Arrivals</span>
              <span className={`font-semibold ${theme === 'light' ? 'text-yellow-600' : 'text-yellow-400'}`}>8%</span>
            </div>
            <div className={`w-full rounded-full h-2 ${
              theme === 'light' ? 'bg-gray-200' : 'bg-gray-700'
            }`}>
              <div className={`h-2 rounded-full ${
                theme === 'light' ? 'bg-yellow-500' : 'bg-yellow-400'
              }`} style={{ width: '8%' }}></div>
            </div>
            
            <div className="flex justify-between items-center">
              <span className={theme === 'light' ? 'text-gray-700' : 'text-gray-400'}>Absent</span>
              <span className={`font-semibold ${theme === 'light' ? 'text-red-600' : 'text-red-400'}`}>5%</span>
            </div>
            <div className={`w-full rounded-full h-2 ${
              theme === 'light' ? 'bg-gray-200' : 'bg-gray-700'
            }`}>
              <div className={`h-2 rounded-full ${
                theme === 'light' ? 'bg-red-500' : 'bg-red-400'
              }`} style={{ width: '5%' }}></div>
            </div>
          </div>
        </div>

        <div className={`rounded-xl shadow-sm border p-6 ${
          theme === 'light'
            ? 'bg-white border-gray-300'
            : 'bg-gray-900 border-gray-700'
        }`}>
          <h3 className={`text-lg font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'} mb-4`}>
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => alert('Generating daily report...')}
              className={`p-4 rounded-lg border transition-colors flex flex-col items-center justify-center ${
                theme === 'light'
                  ? 'bg-blue-50 hover:bg-blue-100 border-blue-200'
                  : 'bg-blue-900/20 hover:bg-blue-800/30 border-blue-800/30'
              }`}
            >
              <FileText className={theme === 'light' ? 'text-blue-600' : 'text-blue-400'} size={24} />
              <span className={`text-sm font-medium mt-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                Daily Report
              </span>
            </button>
            <button 
              onClick={() => alert('Sending notifications...')}
              className={`p-4 rounded-lg border transition-colors flex flex-col items-center justify-center ${
                theme === 'light'
                  ? 'bg-purple-50 hover:bg-purple-100 border-purple-200'
                  : 'bg-purple-900/20 hover:bg-purple-800/30 border-purple-800/30'
              }`}
            >
              <Clock className={theme === 'light' ? 'text-purple-600' : 'text-purple-400'} size={24} />
              <span className={`text-sm font-medium mt-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                Send Reminders
              </span>
            </button>
            <button 
              onClick={() => alert('Viewing monthly report...')}
              className={`p-4 rounded-lg border transition-colors flex flex-col items-center justify-center ${
                theme === 'light'
                  ? 'bg-green-50 hover:bg-green-100 border-green-200'
                  : 'bg-green-900/20 hover:bg-green-800/30 border-green-800/30'
              }`}
            >
              <Calendar className={theme === 'light' ? 'text-green-600' : 'text-green-400'} size={24} />
              <span className={`text-sm font-medium mt-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                Monthly Report
              </span>
            </button>
            <button 
              onClick={() => alert('Setting up alerts...')}
              className={`p-4 rounded-lg border transition-colors flex flex-col items-center justify-center ${
                theme === 'light'
                  ? 'bg-amber-50 hover:bg-amber-100 border-amber-200'
                  : 'bg-amber-900/20 hover:bg-amber-800/30 border-amber-800/30'
              }`}
            >
              <CheckSquare className={theme === 'light' ? 'text-amber-600' : 'text-amber-400'} size={24} />
              <span className={`text-sm font-medium mt-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                Setup Alerts
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Attendance