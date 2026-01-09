import { useState, useEffect } from 'react'
import { 
  Search, 
  Filter, 
  Plus, 
  Download,
  Eye,
  Edit,
  Trash2,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  Mail,
  Phone,
  Calendar,
  ChevronDown,
  Users,
  BookOpen,
  Clock,
  Building,
  MapPin,
  Save,
  X,
  Printer,
  GraduationCap,
  CalendarDays,
  User,
  Bell
} from 'lucide-react'
import { useData } from '../App'
import { useTheme } from '../contexts/ThemeContext'
import { useNavigate } from 'react-router-dom'

const Classes = () => {
  const { classes: classList, students, teachers, addClass, updateClass, deleteClass, addNotification } = useData()
  const { theme } = useTheme()
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedGrade, setSelectedGrade] = useState('All Grades')
  const [selectedStatus, setSelectedStatus] = useState('All Status')
  const [currentPage, setCurrentPage] = useState(1)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showAssignTeacherModal, setShowAssignTeacherModal] = useState(false)
  const [currentClass, setCurrentClass] = useState(null)
  const [newClass, setNewClass] = useState({
    name: '',
    grade: '',
    section: '',
    teacher: '',
    capacity: 50,
    room: '',
    floor: '',
    subject: '',
    schedule: '',
    status: 'Active'
  })

  const itemsPerPage = 6
  const grades = ['All Grades', ...new Set(classList.map(c => c.grade))]
  const statuses = ['All Status', 'Active', 'Inactive']

  // Filter classes
  const filteredClasses = classList.filter(cls => {
    const matchesSearch = searchTerm === '' || 
      cls.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cls.teacher.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cls.subject.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesGrade = selectedGrade === 'All Grades' || cls.grade === selectedGrade
    const matchesStatus = selectedStatus === 'All Status' || cls.status === selectedStatus
    
    return matchesSearch && matchesGrade && matchesStatus
  })

  // Pagination
  const totalPages = Math.ceil(filteredClasses.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedClasses = filteredClasses.slice(startIndex, startIndex + itemsPerPage)

  const handleSearch = (e) => {
    setSearchTerm(e.target.value)
    setCurrentPage(1)
  }

  const handleExport = () => {
    const csvContent = [
      ['ID', 'Class Name', 'Grade', 'Teacher', 'Students', 'Capacity', 'Subject', 'Room', 'Status'],
      ...classList.map(c => [c.id, c.name, c.grade, c.teacher, c.students, c.capacity, c.subject, c.room, c.status])
    ].map(row => row.join(',')).join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `classes-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    
    addNotification('Classes data exported successfully', 'success')
  }

  const handlePrint = () => {
    window.print()
    addNotification('Printing class list', 'info')
  }

  const handleAddClass = () => {
    // Validation
    if (!newClass.name || !newClass.grade || !newClass.teacher) {
      alert('Please fill in all required fields (Class Name, Grade, Teacher)')
      return
    }

    const classData = {
      ...newClass,
      students: 0,
      timetable: [],
      capacity: parseInt(newClass.capacity) || 50
    }

    addClass(classData)
    setShowAddModal(false)
    setNewClass({
      name: '',
      grade: '',
      section: '',
      teacher: '',
      capacity: 50,
      room: '',
      floor: '',
      subject: '',
      schedule: '',
      status: 'Active'
    })
  }

  const handleEditClass = () => {
    if (currentClass) {
      updateClass(currentClass.id, currentClass)
      setShowEditModal(false)
    }
  }

  const handleDeleteClass = (cls) => {
    if (confirm(`Are you sure you want to delete ${cls.name}? This will remove all associated data.`)) {
      deleteClass(cls.id)
    }
  }

  const handleViewClass = (cls) => {
    setCurrentClass(cls)
    setShowViewModal(true)
  }

  const handleAssignTeacher = (cls) => {
    setCurrentClass(cls)
    setShowAssignTeacherModal(true)
  }

  const handleAssignTeacherSubmit = () => {
    if (currentClass) {
      updateClass(currentClass.id, currentClass)
      setShowAssignTeacherModal(false)
      addNotification(`Teacher assigned to ${currentClass.name}`, 'success')
    }
  }

  // Reset form when modal closes
  useEffect(() => {
    if (!showAddModal) {
      setNewClass({
        name: '',
        grade: '',
        section: '',
        teacher: '',
        capacity: 50,
        room: '',
        floor: '',
        subject: '',
        schedule: '',
        status: 'Active'
      })
    }
  }, [showAddModal])

  const gradesList = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']
  const sections = ['A', 'B', 'C', 'D', 'E', 'F']
  const subjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Computer Science', 
    'History', 'Geography', 'Economics', 'Business Studies', 'Art', 'Music', 'Physical Education']
  const floors = ['Ground Floor', '1st Floor', '2nd Floor', '3rd Floor', '4th Floor']
  const schedules = ['8:00 AM - 3:00 PM', '8:30 AM - 3:30 PM', '9:00 AM - 4:00 PM', '9:30 AM - 4:30 PM']

  // Get class students
  const getClassStudents = (className) => {
    return students.filter(s => s.class === className)
  }

  // Get available teachers
  const availableTeachers = teachers.filter(t => t.status === 'Active')

  // Helper function for status colors
  const getStatusColor = (status) => {
    switch(status) {
      case 'Active': return theme === 'light'
        ? 'bg-green-100 text-green-800 border border-green-200'
        : 'bg-green-900/30 text-green-300 border border-green-800/30'
      case 'Inactive': return theme === 'light'
        ? 'bg-red-100 text-red-800 border border-red-200'
        : 'bg-red-900/30 text-red-300 border border-red-800/30'
      default: return theme === 'light'
        ? 'bg-gray-100 text-gray-800 border border-gray-200'
        : 'bg-gray-800 text-gray-300 border border-gray-700'
    }
  }

  // Helper function for grade badge colors
  const getGradeColor = (grade) => {
    const gradeNum = parseInt(grade)
    if (gradeNum <= 5) return theme === 'light'
      ? 'bg-blue-100 text-blue-800 border border-blue-200'
      : 'bg-blue-900/30 text-blue-300 border border-blue-800/30'
    if (gradeNum <= 8) return theme === 'light'
      ? 'bg-purple-100 text-purple-800 border border-purple-200'
      : 'bg-purple-900/30 text-purple-300 border border-purple-800/30'
    return theme === 'light'
      ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
      : 'bg-indigo-900/30 text-indigo-300 border border-indigo-800/30'
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-8 pt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
              Class Management
            </h2>
            <p className={theme === 'light' ? 'text-gray-700' : 'text-gray-400'}>
              Manage all classes, sections, and student allocation
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button 
              onClick={handlePrint}
              className={`px-4 py-2.5 border rounded-lg transition-colors text-sm font-medium flex items-center ${
                theme === 'light'
                  ? 'bg-white border-gray-300 text-gray-900 hover:bg-gray-50'
                  : 'bg-gray-900 border-gray-700 text-gray-300 hover:bg-gray-800/50'
              }`}
            >
              <Printer size={16} className="mr-2" />
              Print
            </button>
            <button 
              onClick={handleExport}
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
              onClick={() => setShowAddModal(true)}
              className={`px-4 py-2.5 text-white rounded-lg transition-all text-sm font-medium shadow-sm flex items-center ${
                theme === 'light'
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700'
                  : 'bg-gradient-to-r from-indigo-700 to-blue-700 hover:from-indigo-800 hover:to-blue-800'
              }`}
            >
              <Plus size={16} className="mr-2" />
              Add Class
            </button>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className={`rounded-xl shadow-sm border p-6 mb-6 ${
        theme === 'light' 
          ? 'bg-white border-gray-300' 
          : 'bg-gray-900 border-gray-700'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="relative flex-1">
            <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
              theme === 'light' ? 'text-gray-400' : 'text-gray-500'
            }`} size={20} />
            <input
              type="search"
              placeholder="Search classes by name, teacher, or subject..."
              value={searchTerm}
              onChange={handleSearch}
              className={`w-full pl-10 pr-4 py-2.5 rounded-lg border-0 focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:bg-white dark:focus:bg-gray-700 transition-all text-sm ${
                theme === 'light'
                  ? 'bg-gray-100 text-gray-900'
                  : 'bg-gray-800 text-gray-100'
              }`}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={`block text-sm font-medium mb-2 ${
              theme === 'light' ? 'text-gray-700' : 'text-gray-300'
            }`}>
              Grade
            </label>
            <div className="relative">
              <select
                value={selectedGrade}
                onChange={(e) => {
                  setSelectedGrade(e.target.value)
                  setCurrentPage(1)
                }}
                className={`w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:border-transparent ${
                  theme === 'light'
                    ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                    : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                }`}
              >
                {grades.map(grade => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>
              <ChevronDown className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${
                theme === 'light' ? 'text-gray-400' : 'text-gray-500'
              }`} size={16} />
            </div>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${
              theme === 'light' ? 'text-gray-700' : 'text-gray-300'
            }`}>
              Status
            </label>
            <div className="relative">
              <select
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value)
                  setCurrentPage(1)
                }}
                className={`w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:border-transparent ${
                  theme === 'light'
                    ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                    : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                }`}
              >
                {statuses.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
              <ChevronDown className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${
                theme === 'light' ? 'text-gray-400' : 'text-gray-500'
              }`} size={16} />
            </div>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${
              theme === 'light' ? 'text-gray-700' : 'text-gray-300'
            }`}>
              Sort By
            </label>
            <div className="relative">
              <select
                className={`w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:border-transparent ${
                  theme === 'light'
                    ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                    : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                }`}
                onChange={(e) => setCurrentPage(1)}
              >
                <option>Class Name A-Z</option>
                <option>Class Name Z-A</option>
                <option>Most Students</option>
                <option>Least Students</option>
                <option>Grade Level</option>
              </select>
              <ChevronDown className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${
                theme === 'light' ? 'text-gray-400' : 'text-gray-500'
              }`} size={16} />
            </div>
          </div>
        </div>
      </div>

      {/* Classes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {paginatedClasses.length > 0 ? (
          paginatedClasses.map((cls) => {
            const classStudents = getClassStudents(cls.name)
            const attendanceRate = classStudents.length > 0 
              ? Math.round(classStudents.reduce((sum, s) => sum + (s.attendance?.percentage || 0), 0) / classStudents.length)
              : 0
            
            return (
              <div key={cls.id} className={`rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition-shadow ${
                theme === 'light'
                  ? 'bg-white border-gray-300'
                  : 'bg-gray-900 border-gray-700'
              }`}>
                <div className="p-6">
                  {/* Class Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className={`text-xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                        {cls.name}
                      </h3>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          getGradeColor(cls.grade)
                        }`}>
                          Grade {cls.grade}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          getStatusColor(cls.status)
                        }`}>
                          {cls.status}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button 
                        onClick={() => handleViewClass(cls)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          theme === 'light'
                            ? 'text-blue-600 hover:bg-blue-50'
                            : 'text-blue-400 hover:bg-blue-900/30'
                        }`}
                        title="View Details"
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        onClick={() => {
                          setCurrentClass(cls)
                          setShowEditModal(true)
                        }}
                        className={`p-1.5 rounded-lg transition-colors ${
                          theme === 'light'
                            ? 'text-green-600 hover:bg-green-50'
                            : 'text-green-400 hover:bg-green-900/30'
                        }`}
                        title="Edit"
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => handleDeleteClass(cls)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          theme === 'light'
                            ? 'text-red-600 hover:bg-red-50'
                            : 'text-red-400 hover:bg-red-900/30'
                        }`}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Class Info */}
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
                        theme === 'light'
                          ? 'bg-gradient-to-br from-purple-100 to-purple-200'
                          : 'bg-gradient-to-br from-purple-900/30 to-purple-800/30'
                      }`}>
                        <GraduationCap className={theme === 'light' ? 'text-purple-600' : 'text-purple-400'} size={20} />
                      </div>
                      <div>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Class Teacher</p>
                        <p className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>{cls.teacher}</p>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
                        theme === 'light'
                          ? 'bg-gradient-to-br from-emerald-100 to-emerald-200'
                          : 'bg-gradient-to-br from-emerald-900/30 to-emerald-800/30'
                      }`}>
                        <BookOpen className={theme === 'light' ? 'text-emerald-600' : 'text-emerald-400'} size={20} />
                      </div>
                      <div>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Main Subject</p>
                        <p className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>{cls.subject}</p>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
                        theme === 'light'
                          ? 'bg-gradient-to-br from-amber-100 to-amber-200'
                          : 'bg-gradient-to-br from-amber-900/30 to-amber-800/30'
                      }`}>
                        <Building className={theme === 'light' ? 'text-amber-600' : 'text-amber-400'} size={20} />
                      </div>
                      <div>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Room & Floor</p>
                        <p className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>{cls.room} • {cls.floor}</p>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
                        theme === 'light'
                          ? 'bg-gradient-to-br from-blue-100 to-blue-200'
                          : 'bg-gradient-to-br from-blue-900/30 to-blue-800/30'
                      }`}>
                        <CalendarDays className={theme === 'light' ? 'text-blue-600' : 'text-blue-400'} size={20} />
                      </div>
                      <div>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Schedule</p>
                        <p className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>{cls.schedule}</p>
                      </div>
                    </div>
                  </div>

                  {/* Students & Capacity */}
                  <div className={`mt-6 pt-6 border-t ${
                    theme === 'light' ? 'border-gray-200' : 'border-gray-700'
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Students</p>
                        <p className={`text-lg font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                          {classStudents.length} / {cls.capacity}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Capacity</p>
                        <p className={`text-lg font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                          {Math.round((classStudents.length / cls.capacity) * 100)}%
                        </p>
                      </div>
                    </div>
                    <div className={`w-full rounded-full h-2 ${
                      theme === 'light' ? 'bg-gray-200' : 'bg-gray-700'
                    }`}>
                      <div 
                        className={`h-2 rounded-full ${
                          theme === 'light'
                            ? 'bg-gradient-to-r from-blue-500 to-purple-500'
                            : 'bg-gradient-to-r from-blue-400 to-purple-400'
                        }`}
                        style={{ width: `${(classStudents.length / cls.capacity) * 100}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Attendance & Performance */}
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <p className={`text-xs ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Attendance</p>
                      <p className={`text-lg font-bold ${
                        theme === 'light' ? 'text-green-600' : 'text-green-400'
                      }`}>{attendanceRate}%</p>
                    </div>
                    <div className="text-center">
                      <p className={`text-xs ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Avg. Grade</p>
                      <p className={`text-lg font-bold ${
                        theme === 'light' ? 'text-blue-600' : 'text-blue-400'
                      }`}>
                        {classStudents.length > 0 
                          ? Math.round(classStudents.reduce((sum, s) => 
                            sum + (Object.values(s.grades || {}).reduce((gSum, g) => gSum + g, 0) / Object.keys(s.grades || {}).length || 0), 0) / classStudents.length)
                          : 0}%
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-6 grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => handleAssignTeacher(cls)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-center border transition-colors ${
                        theme === 'light'
                          ? 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-100'
                          : 'bg-blue-900/20 hover:bg-blue-800/30 text-blue-300 border-blue-800/30'
                      }`}
                    >
                      <UserPlus size={16} className="mr-1" />
                      Assign Teacher
                    </button>
                    <button 
                      onClick={() => {
                        navigate('/students', { state: { filterClass: cls.name } })
                      }}
                      className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-center border transition-colors ${
                        theme === 'light'
                          ? 'bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-100'
                          : 'bg-purple-900/20 hover:bg-purple-800/30 text-purple-300 border-purple-800/30'
                      }`}
                    >
                      <Users size={16} className="mr-1" />
                      View Students
                    </button>
                  </div>
                </div>
              </div>
            )
          })
        ) : (
          <div className={`md:col-span-3 rounded-xl shadow-sm border p-12 text-center ${
            theme === 'light'
              ? 'bg-white border-gray-300'
              : 'bg-gray-900 border-gray-700'
          }`}>
            <GraduationCap size={48} className={`mx-auto mb-4 ${
              theme === 'light' ? 'text-gray-300' : 'text-gray-600'
            }`} />
            <p className={`text-lg font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
              No classes found
            </p>
            <p className={`mb-6 ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
              Try adjusting your search or add a new class
            </p>
            <button 
              onClick={() => setShowAddModal(true)}
              className={`px-4 py-2 text-white rounded-lg transition-all ${
                theme === 'light'
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700'
                  : 'bg-gradient-to-r from-indigo-700 to-blue-700 hover:from-indigo-800 hover:to-blue-800'
              }`}
            >
              <Plus size={16} className="inline mr-2" />
              Add Your First Class
            </button>
          </div>
        )}
      </div>

      {/* Pagination */}
      {filteredClasses.length > 0 && (
        <div className={`rounded-xl shadow-sm border p-6 ${
          theme === 'light'
            ? 'bg-white border-gray-300'
            : 'bg-gray-900 border-gray-700'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className={`text-sm ${
              theme === 'light' ? 'text-gray-700' : 'text-gray-400'
            }`}>
              Showing <span className={`font-medium ${
                theme === 'light' ? 'text-gray-900' : 'text-gray-300'
              }`}>{startIndex + 1}-{Math.min(startIndex + itemsPerPage, filteredClasses.length)}</span> of{' '}
              <span className={`font-medium ${
                theme === 'light' ? 'text-gray-900' : 'text-gray-300'
              }`}>{filteredClasses.length}</span> classes
            </div>
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className={`px-3 py-1.5 text-sm border rounded-lg transition-colors flex items-center ${
                  currentPage === 1 
                    ? theme === 'light'
                      ? 'border-gray-200 text-gray-400 cursor-not-allowed' 
                      : 'border-gray-600 text-gray-500 cursor-not-allowed'
                    : theme === 'light'
                    ? 'border-gray-300 text-gray-900 hover:bg-gray-50'
                    : 'border-gray-600 text-gray-300 hover:bg-gray-700'
                }`}
              >
                <ChevronLeft size={16} className="mr-1" />
                Previous
              </button>
              
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum
                if (totalPages <= 5) {
                  pageNum = i + 1
                } else if (currentPage <= 3) {
                  pageNum = i + 1
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i
                } else {
                  pageNum = currentPage - 2 + i
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-1.5 text-sm border rounded-lg ${
                      currentPage === pageNum
                        ? theme === 'light'
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-indigo-700 text-white border-indigo-700'
                        : theme === 'light'
                        ? 'border-gray-300 text-gray-900 hover:bg-gray-50'
                        : 'border-gray-600 text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    {pageNum}
                  </button>
                )
              })}
              
              <button 
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className={`px-3 py-1.5 text-sm border rounded-lg transition-colors flex items-center ${
                  currentPage === totalPages
                    ? theme === 'light'
                      ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                      : 'border-gray-600 text-gray-500 cursor-not-allowed'
                    : theme === 'light'
                    ? 'border-gray-300 text-gray-900 hover:bg-gray-50'
                    : 'border-gray-600 text-gray-300 hover:bg-gray-700'
                }`}
              >
                Next
                <ChevronRight size={16} className="ml-1" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Class Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50">
          <div className="flex items-center justify-center min-h-screen px-4 py-8">
            <div className={`rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto ${
              theme === 'light' ? 'bg-white' : 'bg-gray-900'
            }`}>
              {/* Modal Header */}
              <div className={`sticky top-0 border-b px-6 py-4 flex items-center justify-between z-10 ${
                theme === 'light' ? 'bg-white border-gray-200' : 'bg-gray-900 border-gray-700'
              }`}>
                <div>
                  <h3 className={`text-xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                    Add New Class
                  </h3>
                  <p className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                    Fill in all required details
                  </p>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className={`p-2 rounded-lg transition-colors ${
                    theme === 'light' ? 'hover:bg-gray-100' : 'hover:bg-gray-800'
                  }`}
                >
                  <X size={20} className={theme === 'light' ? 'text-gray-900' : 'text-gray-300'} />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Class Information */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Class Information
                    </h4>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={`block text-sm font-medium mb-1 ${
                          theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                        }`}>
                          Grade <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={newClass.grade}
                          onChange={(e) => setNewClass({...newClass, grade: e.target.value, name: `${e.target.value}-${newClass.section || 'A'}`})}
                          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                            theme === 'light'
                              ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                              : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                          }`}
                          required
                        >
                          <option value="">Select Grade</option>
                          {gradesList.map(grade => (
                            <option key={grade} value={grade}>{grade}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className={`block text-sm font-medium mb-1 ${
                          theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                        }`}>
                          Section <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={newClass.section}
                          onChange={(e) => setNewClass({...newClass, section: e.target.value, name: `${newClass.grade || ''}-${e.target.value}`})}
                          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                            theme === 'light'
                              ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                              : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                          }`}
                          required
                        >
                          <option value="">Select Section</option>
                          {sections.map(section => (
                            <option key={section} value={section}>{section}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Class Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={newClass.name}
                        onChange={(e) => setNewClass({...newClass, name: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="e.g., 10-A"
                        required
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Main Subject <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={newClass.subject}
                        onChange={(e) => setNewClass({...newClass, subject: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        required
                      >
                        <option value="">Select Subject</option>
                        {subjects.map(subject => (
                          <option key={subject} value={subject}>{subject}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Class Teacher <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={newClass.teacher}
                        onChange={(e) => setNewClass({...newClass, teacher: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        required
                      >
                        <option value="">Select Teacher</option>
                        {availableTeachers.map(teacher => (
                          <option key={teacher.id} value={teacher.name}>{teacher.name} - {teacher.subject}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Location & Schedule */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Location & Schedule
                    </h4>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Room Number
                      </label>
                      <input
                        type="text"
                        value={newClass.room}
                        onChange={(e) => setNewClass({...newClass, room: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="e.g., Room 101"
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Floor
                      </label>
                      <select
                        value={newClass.floor}
                        onChange={(e) => setNewClass({...newClass, floor: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        <option value="">Select Floor</option>
                        {floors.map(floor => (
                          <option key={floor} value={floor}>{floor}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Schedule <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={newClass.schedule}
                        onChange={(e) => setNewClass({...newClass, schedule: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        required
                      >
                        <option value="">Select Schedule</option>
                        {schedules.map(schedule => (
                          <option key={schedule} value={schedule}>{schedule}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Class Capacity <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        value={newClass.capacity}
                        onChange={(e) => setNewClass({...newClass, capacity: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="50"
                        min="10"
                        max="100"
                        required
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Status
                      </label>
                      <select
                        value={newClass.status}
                        onChange={(e) => setNewClass({...newClass, status: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Additional Information */}
                <div className="mt-6 space-y-4">
                  <h4 className={`text-lg font-semibold border-b pb-2 ${
                    theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                  }`}>
                    Additional Information
                  </h4>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${
                      theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                    }`}>
                      Class Description
                    </label>
                    <textarea
                      className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                        theme === 'light'
                          ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                          : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                      }`}
                      rows="3"
                      placeholder="Brief description about the class..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Academic Year
                      </label>
                      <select className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                        theme === 'light'
                          ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                          : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                      }`}>
                        <option>2023-2024</option>
                        <option>2024-2025</option>
                        <option>2025-2026</option>
                      </select>
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Semester/Term
                      </label>
                      <select className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                        theme === 'light'
                          ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                          : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                      }`}>
                        <option>First Semester</option>
                        <option>Second Semester</option>
                        <option>Third Semester</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className={`sticky bottom-0 border-t px-6 py-4 flex justify-end space-x-3 ${
                theme === 'light' ? 'bg-white border-gray-200' : 'bg-gray-900 border-gray-700'
              }`}>
                <button
                  onClick={() => setShowAddModal(false)}
                  className={`px-4 py-2 border rounded-lg transition-colors ${
                    theme === 'light'
                      ? 'border-gray-300 text-gray-900 hover:bg-gray-50'
                      : 'border-gray-700 text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddClass}
                  className={`px-4 py-2 text-white rounded-lg transition-all flex items-center ${
                    theme === 'light'
                      ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700'
                      : 'bg-gradient-to-r from-indigo-700 to-blue-700 hover:from-indigo-800 hover:to-blue-800'
                  }`}
                >
                  <Save size={16} className="mr-2" />
                  Add Class
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Class Modal */}
      {showEditModal && currentClass && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50">
          <div className="flex items-center justify-center min-h-screen px-4 py-8">
            <div className={`rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto ${
              theme === 'light' ? 'bg-white' : 'bg-gray-900'
            }`}>
              <div className={`sticky top-0 border-b px-6 py-4 flex items-center justify-between z-10 ${
                theme === 'light' ? 'bg-white border-gray-200' : 'bg-gray-900 border-gray-700'
              }`}>
                <div>
                  <h3 className={`text-xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                    Edit Class
                  </h3>
                  <p className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                    Update class information
                  </p>
                </div>
                <button
                  onClick={() => setShowEditModal(false)}
                  className={`p-2 rounded-lg transition-colors ${
                    theme === 'light' ? 'hover:bg-gray-100' : 'hover:bg-gray-800'
                  }`}
                >
                  <X size={20} className={theme === 'light' ? 'text-gray-900' : 'text-gray-300'} />
                </button>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Class Information */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Class Information
                    </h4>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Class Name
                      </label>
                      <input
                        type="text"
                        value={currentClass.name}
                        onChange={(e) => setCurrentClass({...currentClass, name: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Grade
                      </label>
                      <input
                        type="text"
                        value={currentClass.grade}
                        onChange={(e) => setCurrentClass({...currentClass, grade: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Subject
                      </label>
                      <select
                        value={currentClass.subject}
                        onChange={(e) => setCurrentClass({...currentClass, subject: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        <option value="">Select Subject</option>
                        {subjects.map(subject => (
                          <option key={subject} value={subject}>{subject}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Location & Schedule */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Location & Schedule
                    </h4>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Room Number
                      </label>
                      <input
                        type="text"
                        value={currentClass.room}
                        onChange={(e) => setCurrentClass({...currentClass, room: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Schedule
                      </label>
                      <input
                        type="text"
                        value={currentClass.schedule}
                        onChange={(e) => setCurrentClass({...currentClass, schedule: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Capacity
                      </label>
                      <input
                        type="number"
                        value={currentClass.capacity}
                        onChange={(e) => setCurrentClass({...currentClass, capacity: parseInt(e.target.value)})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Status
                      </label>
                      <select
                        value={currentClass.status}
                        onChange={(e) => setCurrentClass({...currentClass, status: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className={`sticky bottom-0 border-t px-6 py-4 flex justify-end space-x-3 ${
                theme === 'light' ? 'bg-white border-gray-200' : 'bg-gray-900 border-gray-700'
              }`}>
                <button
                  onClick={() => setShowEditModal(false)}
                  className={`px-4 py-2 border rounded-lg transition-colors ${
                    theme === 'light'
                      ? 'border-gray-300 text-gray-900 hover:bg-gray-50'
                      : 'border-gray-700 text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={handleEditClass}
                  className={`px-4 py-2 text-white rounded-lg transition-all flex items-center ${
                    theme === 'light'
                      ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700'
                      : 'bg-gradient-to-r from-indigo-700 to-blue-700 hover:from-indigo-800 hover:to-blue-800'
                  }`}
                >
                  <Save size={16} className="mr-2" />
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Classes