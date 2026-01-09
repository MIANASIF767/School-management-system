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
  User,
  Users,
  Home,
  BookOpen,
  Heart,
  AlertCircle,
  Save,
  X,
  Printer
} from 'lucide-react'
import { useData } from '../App'
import { useTheme } from '../contexts/ThemeContext'

const Students = () => {
  const { students, addStudent, updateStudent, deleteStudent, addNotification } = useData()
  const { theme } = useTheme()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedClass, setSelectedClass] = useState('All Classes')
  const [selectedStatus, setSelectedStatus] = useState('All Status')
  const [currentPage, setCurrentPage] = useState(1)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [currentStudent, setCurrentStudent] = useState(null)
  const [newStudent, setNewStudent] = useState({
    firstName: '',
    lastName: '',
    class: '',
    rollNo: '',
    email: '',
    phone: '',
    dob: '',
    gender: 'Male',
    address: '',
    guardianName: '',
    guardianPhone: '',
    guardianEmail: '',
    bloodGroup: 'O+',
    allergies: 'None',
    emergencyContact: '',
    status: 'Active'
  })

  const itemsPerPage = 8
  const classes = ['All Classes', ...new Set(students.map(s => s.class))]
  const statuses = ['All Status', 'Active', 'Inactive', 'Pending']

  const getStatusColor = (status) => {
    switch(status) {
      case 'Active': return theme === 'light'
        ? 'bg-green-100 text-green-800 border border-green-200'
        : 'bg-green-900/30 text-green-300 border border-green-800/30'
      case 'Inactive': return theme === 'light'
        ? 'bg-red-100 text-red-800 border border-red-200'
        : 'bg-red-900/30 text-red-300 border border-red-800/30'
      case 'Pending': return theme === 'light'
        ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
        : 'bg-yellow-900/30 text-yellow-300 border border-yellow-800/30'
      default: return theme === 'light'
        ? 'bg-gray-100 text-gray-800 border border-gray-200'
        : 'bg-gray-800 text-gray-300 border border-gray-700'
    }
  }

  // Filter students
  const filteredStudents = students.filter(student => {
    const matchesSearch = searchTerm === '' || 
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.class.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.rollNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesClass = selectedClass === 'All Classes' || student.class === selectedClass
    const matchesStatus = selectedStatus === 'All Status' || student.status === selectedStatus
    
    return matchesSearch && matchesClass && matchesStatus
  })

  // Pagination
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedStudents = filteredStudents.slice(startIndex, startIndex + itemsPerPage)

  const handleSearch = (e) => {
    setSearchTerm(e.target.value)
    setCurrentPage(1)
  }

  const handleExport = () => {
    const csvContent = [
      ['ID', 'Name', 'Class', 'Roll No', 'Email', 'Phone', 'Status', 'Enrollment Date'],
      ...students.map(s => [s.id, s.name, s.class, s.rollNo, s.email, s.phone, s.status, s.enrollment])
    ].map(row => row.join(',')).join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `students-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    
    addNotification('Students data exported successfully', 'success')
  }

  const handlePrint = () => {
    window.print()
    addNotification('Printing student list', 'info')
  }

  const handleAddStudent = () => {
    // Validation
    if (!newStudent.firstName || !newStudent.lastName || !newStudent.class || !newStudent.rollNo) {
      alert('Please fill in all required fields (Name, Class, Roll No)')
      return
    }

    const studentData = {
      ...newStudent,
      id: `STU-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: `${newStudent.firstName} ${newStudent.lastName}`,
      email: newStudent.email || `${newStudent.firstName.toLowerCase()}.${newStudent.lastName.toLowerCase()}@school.edu`,
      phone: newStudent.phone || '+1 234 567 8900',
      enrollment: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      attendance: {
        percentage: Math.floor(Math.random() * 30) + 70 // Random attendance between 70-100%
      },
      grades: {
        Math: Math.floor(Math.random() * 30) + 70,
        Science: Math.floor(Math.random() * 30) + 70,
        English: Math.floor(Math.random() * 30) + 70,
        History: Math.floor(Math.random() * 30) + 70,
        Geography: Math.floor(Math.random() * 30) + 70
      }
    }

    addStudent(studentData)
    setShowAddModal(false)
    setNewStudent({
      firstName: '',
      lastName: '',
      class: '',
      rollNo: '',
      email: '',
      phone: '',
      dob: '',
      gender: 'Male',
      address: '',
      guardianName: '',
      guardianPhone: '',
      guardianEmail: '',
      bloodGroup: 'O+',
      allergies: 'None',
      emergencyContact: '',
      status: 'Active'
    })
    
    addNotification(`Student ${studentData.name} added successfully`, 'success')
  }

  const handleEditStudent = () => {
    if (currentStudent) {
      updateStudent(currentStudent.id, {
        ...currentStudent,
        name: `${currentStudent.firstName || currentStudent.name.split(' ')[0]} ${currentStudent.lastName || currentStudent.name.split(' ').slice(1).join(' ') || ''}`
      })
      setShowEditModal(false)
      addNotification(`Student ${currentStudent.name} updated successfully`, 'success')
    }
  }

  const handleDeleteStudent = (student) => {
    if (confirm(`Are you sure you want to delete ${student.name}? This action cannot be undone.`)) {
      deleteStudent(student.id)
      addNotification(`Student ${student.name} deleted successfully`, 'error')
    }
  }

  const handleViewStudent = (student) => {
    setCurrentStudent(student)
    setShowViewModal(true)
  }

  const handleGenerateReport = (student) => {
    alert(`Generating detailed report for ${student.name}...`)
    addNotification(`Report generated for ${student.name}`, 'success')
  }

  // Reset form when modal closes
  useEffect(() => {
    if (!showAddModal) {
      setNewStudent({
        firstName: '',
        lastName: '',
        class: '',
        rollNo: '',
        email: '',
        phone: '',
        dob: '',
        gender: 'Male',
        address: '',
        guardianName: '',
        guardianPhone: '',
        guardianEmail: '',
        bloodGroup: 'O+',
        allergies: 'None',
        emergencyContact: '',
        status: 'Active'
      })
    }
  }, [showAddModal])

  const bloodGroups = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-']
  const genders = ['Male', 'Female', 'Other']

  return (
    <div className="max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-8 pt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
              Student Management
            </h2>
            <p className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
              Manage all student records and information
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button 
              onClick={handlePrint}
              className={`px-4 py-2.5 border rounded-lg transition-colors text-sm font-medium flex items-center ${
                theme === 'light'
                  ? 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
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
                  ? 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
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
              <UserPlus size={16} className="mr-2" />
              Add Student
            </button>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className={`rounded-xl shadow-sm border p-6 mb-6 ${
        theme === 'light'
          ? 'bg-white border-gray-200'
          : 'bg-gray-900 border-gray-700'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="relative flex-1">
            <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
              theme === 'light' ? 'text-gray-400' : 'text-gray-500'
            }`} size={20} />
            <input
              type="search"
              placeholder="Search students by name, class, roll number, or email..."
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
              theme === 'light' ? 'text-gray-700' : 'text-gray-400'
            }`}>
              Class
            </label>
            <div className="relative">
              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value)
                  setCurrentPage(1)
                }}
                className={`w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:border-transparent ${
                  theme === 'light'
                    ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                    : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                }`}
              >
                {classes.map(cls => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </select>
              <ChevronDown className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${
                theme === 'light' ? 'text-gray-400' : 'text-gray-500'
              }`} size={16} />
            </div>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${
              theme === 'light' ? 'text-gray-700' : 'text-gray-400'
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
              theme === 'light' ? 'text-gray-700' : 'text-gray-400'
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
                onChange={(e) => {
                  const value = e.target.value
                  // Add sorting logic here
                  console.log('Sort by:', value)
                }}
              >
                <option value="name-asc">Name A-Z</option>
                <option value="name-desc">Name Z-A</option>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="class">Class</option>
              </select>
              <ChevronDown className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${
                theme === 'light' ? 'text-gray-400' : 'text-gray-500'
              }`} size={16} />
            </div>
          </div>
        </div>
      </div>

      {/* Students Table */}
      <div className={`rounded-xl shadow-sm border overflow-hidden mb-6 ${
        theme === 'light'
          ? 'bg-white border-gray-200'
          : 'bg-gray-900 border-gray-700'
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={theme === 'light' ? 'bg-gray-50' : 'bg-gray-800'}>
                <th className={`py-4 px-6 text-left text-xs font-semibold uppercase tracking-wider ${
                  theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                }`}>
                  Student Info
                </th>
                <th className={`py-4 px-6 text-left text-xs font-semibold uppercase tracking-wider ${
                  theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                }`}>
                  Academic Details
                </th>
                <th className={`py-4 px-6 text-left text-xs font-semibold uppercase tracking-wider ${
                  theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                }`}>
                  Contact
                </th>
                <th className={`py-4 px-6 text-left text-xs font-semibold uppercase tracking-wider ${
                  theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                }`}>
                  Guardian
                </th>
                <th className={`py-4 px-6 text-left text-xs font-semibold uppercase tracking-wider ${
                  theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                }`}>
                  Status
                </th>
                <th className={`py-4 px-6 text-left text-xs font-semibold uppercase tracking-wider ${
                  theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                }`}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className={`divide-y ${
              theme === 'light' ? 'divide-gray-200' : 'divide-gray-700'
            }`}>
              {paginatedStudents.length > 0 ? (
                paginatedStudents.map((student) => (
                  <tr key={student.id} className={`transition-colors ${
                    theme === 'light' ? 'hover:bg-gray-50' : 'hover:bg-gray-800/50'
                  }`}>
                    <td className="py-4 px-6">
                      <div className="flex items-center">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-medium text-lg ${
                          theme === 'light'
                            ? 'bg-gradient-to-br from-blue-100 to-blue-200 text-blue-600'
                            : 'bg-gradient-to-br from-blue-900/30 to-blue-800/30 text-blue-400'
                        }`}>
                          {student.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className="ml-4">
                          <div className={`text-sm font-medium ${
                            theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                          }`}>
                            {student.name}
                          </div>
                          <div className={`text-sm ${
                            theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                          }`}>
                            ID: {student.id.slice(-6)}
                          </div>
                          <div className={`text-xs flex items-center mt-1 ${
                            theme === 'light' ? 'text-gray-400' : 'text-gray-500'
                          }`}>
                            <Calendar size={12} className="mr-1" />
                            DOB: {student.dob || 'N/A'}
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
                        <div className={`text-sm mt-1 ${
                          theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                        }`}>
                          Roll: {student.rollNo}
                        </div>
                        <div className={`text-xs mt-1 ${
                          theme === 'light' ? 'text-gray-500' : 'text-gray-500'
                        }`}>
                          Enrolled: {student.enrollment}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-1">
                        <div className={`flex items-center text-sm ${
                          theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                        }`}>
                          <Mail size={14} className="mr-2" />
                          {student.email}
                        </div>
                        <div className={`flex items-center text-sm ${
                          theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                        }`}>
                          <Phone size={14} className="mr-2" />
                          {student.phone}
                        </div>
                        {student.emergencyContact && (
                          <div className="flex items-center text-xs text-red-600">
                            <AlertCircle size={12} className="mr-1" />
                            Emergency: {student.emergencyContact}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-1">
                        <div className={`text-sm ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                          {student.guardianName || 'N/A'}
                        </div>
                        <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                          {student.guardianPhone || 'N/A'}
                        </div>
                        <div className={`text-xs ${theme === 'light' ? 'text-gray-500' : 'text-gray-500'}`}>
                          {student.guardianEmail || 'N/A'}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          getStatusColor(student.status)
                        }`}>
                          {student.status}
                        </span>
                        <div className={`text-xs ${theme === 'light' ? 'text-gray-500' : 'text-gray-500'}`}>
                          <Heart size={12} className="inline mr-1" />
                          {student.bloodGroup || 'O+'} • {student.gender || 'Male'}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => handleViewStudent(student)}
                          className={`p-2 rounded-lg transition-colors ${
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
                            setCurrentStudent({
                              ...student,
                              firstName: student.name.split(' ')[0],
                              lastName: student.name.split(' ').slice(1).join(' ') || '',
                              guardianName: student.guardianName || '',
                              guardianPhone: student.guardianPhone || '',
                              guardianEmail: student.guardianEmail || '',
                              bloodGroup: student.bloodGroup || 'O+',
                              allergies: student.allergies || 'None',
                              emergencyContact: student.emergencyContact || '',
                              address: student.address || ''
                            })
                            setShowEditModal(true)
                          }}
                          className={`p-2 rounded-lg transition-colors ${
                            theme === 'light'
                              ? 'text-green-600 hover:bg-green-50'
                              : 'text-green-400 hover:bg-green-900/30'
                          }`}
                          title="Edit"
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          onClick={() => handleGenerateReport(student)}
                          className={`p-2 rounded-lg transition-colors ${
                            theme === 'light'
                              ? 'text-purple-600 hover:bg-purple-50'
                              : 'text-purple-400 hover:bg-purple-900/30'
                          }`}
                          title="Generate Report"
                        >
                          <BookOpen size={16} />
                        </button>
                        <button 
                          onClick={() => handleDeleteStudent(student)}
                          className={`p-2 rounded-lg transition-colors ${
                            theme === 'light'
                              ? 'text-red-600 hover:bg-red-50'
                              : 'text-red-400 hover:bg-red-900/30'
                          }`}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className={`py-12 text-center ${
                    theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                  }`}>
                    <User size={48} className={`mx-auto mb-4 ${
                      theme === 'light' ? 'text-gray-300' : 'text-gray-600'
                    }`} />
                    <p className={`text-lg font-medium ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      No students found
                    </p>
                    <p className="text-sm">Try adjusting your search or filters</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {filteredStudents.length > 0 && (
          <div className={`px-6 py-4 border-t ${
            theme === 'light'
              ? 'border-gray-200 bg-gray-50'
              : 'border-gray-700 bg-gray-800'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className={`text-sm ${
                theme === 'light' ? 'text-gray-600' : 'text-gray-400'
              }`}>
                Showing <span className={`font-medium ${
                  theme === 'light' ? 'text-gray-900' : 'text-gray-300'
                }`}>{startIndex + 1}-{Math.min(startIndex + itemsPerPage, filteredStudents.length)}</span> of{' '}
                <span className={`font-medium ${
                  theme === 'light' ? 'text-gray-900' : 'text-gray-300'
                }`}>{filteredStudents.length}</span> students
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
                      ? 'border-gray-300 text-gray-700 hover:bg-gray-50'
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
                          ? 'border-gray-300 text-gray-700 hover:bg-gray-50'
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
                      ? 'border-gray-300 text-gray-700 hover:bg-gray-50'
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
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className={`rounded-xl border p-4 ${
          theme === 'light'
            ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200'
            : 'bg-gradient-to-br from-blue-900/20 to-blue-800/20 border-blue-800/30'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`}>
                Total Students
              </p>
              <p className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                {students.length}
              </p>
            </div>
            <Users className={theme === 'light' ? 'text-blue-600' : 'text-blue-400'} size={24} />
          </div>
        </div>
        <div className={`rounded-xl border p-4 ${
          theme === 'light'
            ? 'bg-gradient-to-br from-green-50 to-green-100 border-green-200'
            : 'bg-gradient-to-br from-green-900/20 to-green-800/20 border-green-800/30'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${theme === 'light' ? 'text-green-600' : 'text-green-400'}`}>
                Active Students
              </p>
              <p className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                {students.filter(s => s.status === 'Active').length}
              </p>
            </div>
            <div className={`w-6 h-6 rounded-full ${
              theme === 'light' ? 'bg-green-500' : 'bg-green-400'
            }`}></div>
          </div>
        </div>
        <div className={`rounded-xl border p-4 ${
          theme === 'light'
            ? 'bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200'
            : 'bg-gradient-to-br from-amber-900/20 to-amber-800/20 border-amber-800/30'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${theme === 'light' ? 'text-amber-600' : 'text-amber-400'}`}>
                Average Attendance
              </p>
              <p className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                {students.length > 0 
                  ? Math.round(students.reduce((sum, s) => sum + (s.attendance?.percentage || 0), 0) / students.length) + '%'
                  : '0%'
                }
              </p>
            </div>
            <Calendar className={theme === 'light' ? 'text-amber-600' : 'text-amber-400'} size={24} />
          </div>
        </div>
        <div className={`rounded-xl border p-4 ${
          theme === 'light'
            ? 'bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200'
            : 'bg-gradient-to-br from-purple-900/20 to-purple-800/20 border-purple-800/30'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${theme === 'light' ? 'text-purple-600' : 'text-purple-400'}`}>
                New This Month
              </p>
              <p className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                {students.filter(s => {
                  if (!s.enrollment) return false
                  const enrollmentDate = new Date(s.enrollment)
                  const now = new Date()
                  return enrollmentDate.getMonth() === now.getMonth() && 
                         enrollmentDate.getFullYear() === now.getFullYear()
                }).length}
              </p>
            </div>
            <Plus className={theme === 'light' ? 'text-purple-600' : 'text-purple-400'} size={24} />
          </div>
        </div>
      </div>

      {/* Add Student Modal */}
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
                    Add New Student
                  </h3>
                  <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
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
                  {/* Personal Information */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Personal Information
                    </h4>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={`block text-sm font-medium mb-1 ${
                          theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                        }`}>
                          First Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={newStudent.firstName}
                          onChange={(e) => setNewStudent({...newStudent, firstName: e.target.value})}
                          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                            theme === 'light'
                              ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                              : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                          }`}
                          placeholder="John"
                          required
                        />
                      </div>
                      <div>
                        <label className={`block text-sm font-medium mb-1 ${
                          theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                        }`}>
                          Last Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={newStudent.lastName}
                          onChange={(e) => setNewStudent({...newStudent, lastName: e.target.value})}
                          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                            theme === 'light'
                              ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                              : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                          }`}
                          placeholder="Doe"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Date of Birth
                      </label>
                      <input
                        type="date"
                        value={newStudent.dob}
                        onChange={(e) => setNewStudent({...newStudent, dob: e.target.value})}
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
                        Gender
                      </label>
                      <div className="flex space-x-4">
                        {genders.map(gender => (
                          <label key={gender} className="flex items-center">
                            <input
                              type="radio"
                              name="gender"
                              value={gender}
                              checked={newStudent.gender === gender}
                              onChange={(e) => setNewStudent({...newStudent, gender: e.target.value})}
                              className="mr-2"
                            />
                            <span className={`text-sm ${theme === 'light' ? 'text-gray-900' : 'text-gray-300'}`}>
                              {gender}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Blood Group
                      </label>
                      <select
                        value={newStudent.bloodGroup}
                        onChange={(e) => setNewStudent({...newStudent, bloodGroup: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        {bloodGroups.map(group => (
                          <option key={group} value={group}>{group}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Allergies
                      </label>
                      <input
                        type="text"
                        value={newStudent.allergies}
                        onChange={(e) => setNewStudent({...newStudent, allergies: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="List any allergies"
                      />
                    </div>
                  </div>

                  {/* Academic & Contact Information */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Academic & Contact Information
                    </h4>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={`block text-sm font-medium mb-1 ${
                          theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                        }`}>
                          Class <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={newStudent.class}
                          onChange={(e) => setNewStudent({...newStudent, class: e.target.value})}
                          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                            theme === 'light'
                              ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                              : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                          }`}
                          placeholder="10-A"
                          required
                        />
                      </div>
                      <div>
                        <label className={`block text-sm font-medium mb-1 ${
                          theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                        }`}>
                          Roll Number <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={newStudent.rollNo}
                          onChange={(e) => setNewStudent({...newStudent, rollNo: e.target.value})}
                          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                            theme === 'light'
                              ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                              : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                          }`}
                          placeholder="2024001"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={newStudent.email}
                        onChange={(e) => setNewStudent({...newStudent, email: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="student@school.edu"
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={newStudent.phone}
                        onChange={(e) => setNewStudent({...newStudent, phone: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="+1 234 567 8900"
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Emergency Contact
                      </label>
                      <input
                        type="tel"
                        value={newStudent.emergencyContact}
                        onChange={(e) => setNewStudent({...newStudent, emergencyContact: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="+1 234 567 8000"
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Address
                      </label>
                      <textarea
                        value={newStudent.address}
                        onChange={(e) => setNewStudent({...newStudent, address: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        rows="2"
                        placeholder="Full address"
                      />
                    </div>
                  </div>

                  {/* Guardian Information */}
                  <div className="md:col-span-2 space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Guardian Information
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className={`block text-sm font-medium mb-1 ${
                          theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                        }`}>
                          Guardian Name
                        </label>
                        <input
                          type="text"
                          value={newStudent.guardianName}
                          onChange={(e) => setNewStudent({...newStudent, guardianName: e.target.value})}
                          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                            theme === 'light'
                              ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                              : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                          }`}
                          placeholder="Parent/Guardian name"
                        />
                      </div>
                      <div>
                        <label className={`block text-sm font-medium mb-1 ${
                          theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                        }`}>
                          Guardian Phone
                        </label>
                        <input
                          type="tel"
                          value={newStudent.guardianPhone}
                          onChange={(e) => setNewStudent({...newStudent, guardianPhone: e.target.value})}
                          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                            theme === 'light'
                              ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                              : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                          }`}
                          placeholder="+1 234 567 8999"
                        />
                      </div>
                      <div>
                        <label className={`block text-sm font-medium mb-1 ${
                          theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                        }`}>
                          Guardian Email
                        </label>
                        <input
                          type="email"
                          value={newStudent.guardianEmail}
                          onChange={(e) => setNewStudent({...newStudent, guardianEmail: e.target.value})}
                          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                            theme === 'light'
                              ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                              : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                          }`}
                          placeholder="guardian@email.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Status
                      </label>
                      <select
                        value={newStudent.status}
                        onChange={(e) => setNewStudent({...newStudent, status: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Pending">Pending</option>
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
                      ? 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      : 'border-gray-700 text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddStudent}
                  className={`px-4 py-2 text-white rounded-lg transition-all flex items-center ${
                    theme === 'light'
                      ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700'
                      : 'bg-gradient-to-r from-indigo-700 to-blue-700 hover:from-indigo-800 hover:to-blue-800'
                  }`}
                >
                  <Save size={16} className="mr-2" />
                  Add Student
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {showEditModal && currentStudent && (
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
                    Edit Student
                  </h3>
                  <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    Update student information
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
                  {/* Personal Information */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Personal Information
                    </h4>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={`block text-sm font-medium mb-1 ${
                          theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                        }`}>
                          First Name
                        </label>
                        <input
                          type="text"
                          value={currentStudent.firstName || currentStudent.name.split(' ')[0]}
                          onChange={(e) => setCurrentStudent({...currentStudent, firstName: e.target.value})}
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
                          Last Name
                        </label>
                        <input
                          type="text"
                          value={currentStudent.lastName || currentStudent.name.split(' ').slice(1).join(' ') || ''}
                          onChange={(e) => setCurrentStudent({...currentStudent, lastName: e.target.value})}
                          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                            theme === 'light'
                              ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                              : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                          }`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Date of Birth
                      </label>
                      <input
                        type="date"
                        value={currentStudent.dob}
                        onChange={(e) => setCurrentStudent({...currentStudent, dob: e.target.value})}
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
                        Gender
                      </label>
                      <div className="flex space-x-4">
                        {genders.map(gender => (
                          <label key={gender} className="flex items-center">
                            <input
                              type="radio"
                              name="gender"
                              value={gender}
                              checked={(currentStudent.gender || 'Male') === gender}
                              onChange={(e) => setCurrentStudent({...currentStudent, gender: e.target.value})}
                              className="mr-2"
                            />
                            <span className={`text-sm ${theme === 'light' ? 'text-gray-900' : 'text-gray-300'}`}>
                              {gender}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Blood Group
                      </label>
                      <select
                        value={currentStudent.bloodGroup || 'O+'}
                        onChange={(e) => setCurrentStudent({...currentStudent, bloodGroup: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        {bloodGroups.map(group => (
                          <option key={group} value={group}>{group}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Academic & Contact Information */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Academic & Contact
                    </h4>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={`block text-sm font-medium mb-1 ${
                          theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                        }`}>
                          Class
                        </label>
                        <input
                          type="text"
                          value={currentStudent.class}
                          onChange={(e) => setCurrentStudent({...currentStudent, class: e.target.value})}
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
                          Roll Number
                        </label>
                        <input
                          type="text"
                          value={currentStudent.rollNo}
                          onChange={(e) => setCurrentStudent({...currentStudent, rollNo: e.target.value})}
                          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                            theme === 'light'
                              ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                              : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                          }`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={currentStudent.email}
                        onChange={(e) => setCurrentStudent({...currentStudent, email: e.target.value})}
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
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={currentStudent.phone}
                        onChange={(e) => setCurrentStudent({...currentStudent, phone: e.target.value})}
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
                        value={currentStudent.status}
                        onChange={(e) => setCurrentStudent({...currentStudent, status: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Pending">Pending</option>
                      </select>
                    </div>
                  </div>

                  {/* Guardian Information */}
                  <div className="md:col-span-2 space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Guardian Information
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className={`block text-sm font-medium mb-1 ${
                          theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                        }`}>
                          Guardian Name
                        </label>
                        <input
                          type="text"
                          value={currentStudent.guardianName || ''}
                          onChange={(e) => setCurrentStudent({...currentStudent, guardianName: e.target.value})}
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
                          Guardian Phone
                        </label>
                        <input
                          type="tel"
                          value={currentStudent.guardianPhone || ''}
                          onChange={(e) => setCurrentStudent({...currentStudent, guardianPhone: e.target.value})}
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
                          Guardian Email
                        </label>
                        <input
                          type="email"
                          value={currentStudent.guardianEmail || ''}
                          onChange={(e) => setCurrentStudent({...currentStudent, guardianEmail: e.target.value})}
                          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                            theme === 'light'
                              ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                              : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                          }`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Address
                      </label>
                      <textarea
                        value={currentStudent.address || ''}
                        onChange={(e) => setCurrentStudent({...currentStudent, address: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        rows="2"
                      />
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
                      ? 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      : 'border-gray-700 text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={handleEditStudent}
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

      {/* View Student Modal */}
      {showViewModal && currentStudent && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50">
          <div className="flex items-center justify-center min-h-screen px-4 py-8">
            <div className={`rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto ${
              theme === 'light' ? 'bg-white' : 'bg-gray-900'
            }`}>
              <div className={`sticky top-0 border-b px-6 py-4 flex items-center justify-between z-10 ${
                theme === 'light' ? 'bg-white border-gray-200' : 'bg-gray-900 border-gray-700'
              }`}>
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-medium text-xl ${
                    theme === 'light'
                      ? 'bg-gradient-to-br from-blue-100 to-blue-200 text-blue-600'
                      : 'bg-gradient-to-br from-blue-900/30 to-blue-800/30 text-blue-400'
                  }`}>
                    {currentStudent.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className={`text-xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                      {currentStudent.name}
                    </h3>
                    <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                      ID: {currentStudent.id.slice(-8)} • {currentStudent.class}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setShowViewModal(false)
                      setCurrentStudent({
                        ...currentStudent,
                        firstName: currentStudent.name.split(' ')[0],
                        lastName: currentStudent.name.split(' ').slice(1).join(' ') || '',
                        guardianName: currentStudent.guardianName || '',
                        guardianPhone: currentStudent.guardianPhone || '',
                        guardianEmail: currentStudent.guardianEmail || '',
                        bloodGroup: currentStudent.bloodGroup || 'O+',
                        allergies: currentStudent.allergies || 'None',
                        emergencyContact: currentStudent.emergencyContact || '',
                        address: currentStudent.address || ''
                      })
                      setShowEditModal(true)
                    }}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                      theme === 'light'
                        ? 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                        : 'bg-blue-900/20 text-blue-300 hover:bg-blue-800/30'
                    }`}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setShowViewModal(false)}
                    className={`p-2 rounded-lg transition-colors ${
                      theme === 'light' ? 'hover:bg-gray-100' : 'hover:bg-gray-800'
                    }`}
                  >
                    <X size={20} className={theme === 'light' ? 'text-gray-900' : 'text-gray-300'} />
                  </button>
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Student Profile */}
                  <div className="space-y-6">
                    <div>
                      <h4 className={`text-lg font-semibold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                        Student Profile
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Full Name
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentStudent.name}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Date of Birth
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentStudent.dob || 'N/A'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Gender
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentStudent.gender || 'N/A'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Blood Group
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentStudent.bloodGroup || 'N/A'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Allergies
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentStudent.allergies || 'None'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className={`text-lg font-semibold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                        Academic Information
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Class
                          </span>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            theme === 'light'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-blue-900/30 text-blue-300'
                          }`}>
                            {currentStudent.class}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Roll Number
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentStudent.rollNo}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Enrollment Date
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentStudent.enrollment || 'N/A'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Status
                          </span>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            getStatusColor(currentStudent.status)
                          }`}>
                            {currentStudent.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Contact & Guardian Information */}
                  <div className="space-y-6">
                    <div>
                      <h4 className={`text-lg font-semibold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                        Contact Information
                      </h4>
                      <div className="space-y-3">
                        <div className={`flex items-center text-sm ${
                          theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                        }`}>
                          <Mail size={16} className={`mr-2 ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'}`} />
                          <span className={`font-medium mr-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            Email:
                          </span>
                          <span>{currentStudent.email}</span>
                        </div>
                        <div className={`flex items-center text-sm ${
                          theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                        }`}>
                          <Phone size={16} className={`mr-2 ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'}`} />
                          <span className={`font-medium mr-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            Phone:
                          </span>
                          <span>{currentStudent.phone}</span>
                        </div>
                        <div className={`flex items-center text-sm ${
                          theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                        }`}>
                          <Home size={16} className={`mr-2 ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'}`} />
                          <span className={`font-medium mr-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            Address:
                          </span>
                          <span>{currentStudent.address || 'N/A'}</span>
                        </div>
                        {currentStudent.emergencyContact && (
                          <div className="flex items-center text-sm text-red-600">
                            <AlertCircle size={16} className="mr-2" />
                            <span className="font-medium mr-2">Emergency:</span>
                            <span>{currentStudent.emergencyContact}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h4 className={`text-lg font-semibold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                        Guardian Information
                      </h4>
                      <div className="space-y-3">
                        <div className="text-sm">
                          <span className={`font-medium mr-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            Name:
                          </span>
                          <span className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
                            {currentStudent.guardianName || 'N/A'}
                          </span>
                        </div>
                        <div className="text-sm">
                          <span className={`font-medium mr-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            Phone:
                          </span>
                          <span className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
                            {currentStudent.guardianPhone || 'N/A'}
                          </span>
                        </div>
                        <div className="text-sm">
                          <span className={`font-medium mr-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            Email:
                          </span>
                          <span className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
                            {currentStudent.guardianEmail || 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Academic Performance */}
                    <div>
                      <h4 className={`text-lg font-semibold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                        Academic Performance
                      </h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Attendance
                          </span>
                          <span className={`text-sm font-medium ${
                            theme === 'light' ? 'text-green-600' : 'text-green-400'
                          }`}>
                            {currentStudent.attendance?.percentage || 0}%
                          </span>
                        </div>
                        <div className={`w-full rounded-full h-2 ${
                          theme === 'light' ? 'bg-gray-200' : 'bg-gray-700'
                        }`}>
                          <div 
                            className={`h-2 rounded-full ${
                              theme === 'light' ? 'bg-green-500' : 'bg-green-400'
                            }`} 
                            style={{ width: `${currentStudent.attendance?.percentage || 0}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Grades */}
                {currentStudent.grades && (
                  <div className="mt-6">
                    <h4 className={`text-lg font-semibold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                      Grades
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                      {Object.entries(currentStudent.grades).map(([subject, grade]) => (
                        <div key={subject} className={`p-3 rounded-lg ${
                          theme === 'light' ? 'bg-gray-50' : 'bg-gray-800/50'
                        }`}>
                          <div className={`text-sm capitalize ${
                            theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                          }`}>
                            {subject}
                          </div>
                          <div className={`text-lg font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {grade}%
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className={`sticky bottom-0 border-t px-6 py-4 flex justify-end space-x-3 ${
                theme === 'light' ? 'bg-white border-gray-200' : 'bg-gray-900 border-gray-700'
              }`}>
                <button
                  onClick={() => handleGenerateReport(currentStudent)}
                  className={`px-4 py-2 border rounded-lg transition-colors ${
                    theme === 'light'
                      ? 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      : 'border-gray-700 text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  Generate Report
                </button>
                <button
                  onClick={() => setShowViewModal(false)}
                  className={`px-4 py-2 text-white rounded-lg transition-all ${
                    theme === 'light'
                      ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700'
                      : 'bg-gradient-to-r from-indigo-700 to-blue-700 hover:from-indigo-800 hover:to-blue-800'
                  }`}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Students