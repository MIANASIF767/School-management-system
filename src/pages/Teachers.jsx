import { useState, useEffect } from 'react'
import { 
  Search, 
  Plus, 
  Download,
  Eye,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  UserCog,
  Mail,
  Phone,
  Calendar,
  ChevronDown,
  User,
  Home,
  BookOpen,
  Award,
  CreditCard,
  Save,
  X,
  Printer,
  AlertCircle
} from 'lucide-react'
import { useData } from '../App'
import { useTheme } from '../contexts/ThemeContext'

const Teachers = () => {
  const { teachers, addTeacher, updateTeacher, deleteTeacher, addNotification } = useData()
  const { theme, getStatusColor } = useTheme()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('All Subjects')
  const [currentPage, setCurrentPage] = useState(1)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [currentTeacher, setCurrentTeacher] = useState(null)
  const [newTeacher, setNewTeacher] = useState({
    firstName: '',
    lastName: '',
    subject: '',
    experience: '',
    email: '',
    phone: '',
    dob: '',
    gender: 'Male',
    address: '',
    cnic: '',
    qualification: '',
    salary: '',
    bankAccount: '',
    iban: '',
    emergencyContact: '',
    status: 'Active'
  })

  const itemsPerPage = 8
  const subjects = ['All Subjects', ...new Set(teachers.map(t => t.subject))]
  const statuses = ['All Status', 'Active', 'Inactive', 'On Leave']

  // Filter teachers
  const filteredTeachers = teachers.filter(teacher => {
    const matchesSearch = searchTerm === '' || 
      teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacher.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacher.email.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesSubject = selectedSubject === 'All Subjects' || teacher.subject === selectedSubject
    
    return matchesSearch && matchesSubject
  })

  // Pagination
  const totalPages = Math.ceil(filteredTeachers.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedTeachers = filteredTeachers.slice(startIndex, startIndex + itemsPerPage)

  const handleSearch = (e) => {
    setSearchTerm(e.target.value)
    setCurrentPage(1)
  }

  const handleExport = () => {
    const csvContent = [
      ['ID', 'Name', 'Subject', 'Experience', 'Email', 'Phone', 'CNIC', 'Salary', 'Status'],
      ...teachers.map(t => [t.id, t.name, t.subject, t.experience, t.email, t.phone, t.cnic, t.salary, t.status])
    ].map(row => row.join(',')).join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `teachers-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    
    addNotification('Teachers data exported successfully', 'success')
  }

  const handlePrint = () => {
    window.print()
    addNotification('Printing teacher list', 'info')
  }

  const handleAddTeacher = () => {
    // Validation
    if (!newTeacher.firstName || !newTeacher.lastName || !newTeacher.subject || !newTeacher.email) {
      alert('Please fill in all required fields (Name, Subject, Email)')
      return
    }

    if (!newTeacher.cnic || newTeacher.cnic.length < 13) {
      alert('Please enter a valid 13-digit CNIC number')
      return
    }

    const teacherData = {
      ...newTeacher,
      id: `TCH-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: `${newTeacher.firstName} ${newTeacher.lastName}`,
      phone: newTeacher.phone || '+1 234 567 8900',
      salary: parseFloat(newTeacher.salary) || 50000,
      experience: newTeacher.experience || '0 years',
      qualification: newTeacher.qualification || 'Bachelors',
      rating: 4.5,
      joining: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      classes: ['10-A', '10-B', '11-A'].slice(0, Math.floor(Math.random() * 3) + 1)
    }

    addTeacher(teacherData)
    setShowAddModal(false)
    setNewTeacher({
      firstName: '',
      lastName: '',
      subject: '',
      experience: '',
      email: '',
      phone: '',
      dob: '',
      gender: 'Male',
      address: '',
      cnic: '',
      qualification: '',
      salary: '',
      bankAccount: '',
      iban: '',
      emergencyContact: '',
      status: 'Active'
    })
    
    addNotification(`Teacher ${teacherData.name} added successfully`, 'success')
  }

  const handleEditTeacher = () => {
    if (currentTeacher) {
      updateTeacher(currentTeacher.id, {
        ...currentTeacher,
        name: `${currentTeacher.firstName || currentTeacher.name.split(' ')[0]} ${currentTeacher.lastName || currentTeacher.name.split(' ').slice(1).join(' ') || ''}`
      })
      setShowEditModal(false)
      addNotification(`Teacher ${currentTeacher.name} updated successfully`, 'success')
    }
  }

  const handleDeleteTeacher = (teacher) => {
    if (confirm(`Are you sure you want to delete ${teacher.name}? This action cannot be undone.`)) {
      deleteTeacher(teacher.id)
      addNotification(`Teacher ${teacher.name} deleted successfully`, 'error')
    }
  }

  const handleViewTeacher = (teacher) => {
    setCurrentTeacher(teacher)
    setShowViewModal(true)
  }

  const handleGeneratePayroll = (teacher) => {
    alert(`Generating payroll for ${teacher.name}...`)
    addNotification(`Payroll generated for ${teacher.name}`, 'success')
  }

  // Reset form when modal closes
  useEffect(() => {
    if (!showAddModal) {
      setNewTeacher({
        firstName: '',
        lastName: '',
        subject: '',
        experience: '',
        email: '',
        phone: '',
        dob: '',
        gender: 'Male',
        address: '',
        cnic: '',
        qualification: '',
        salary: '',
        bankAccount: '',
        iban: '',
        emergencyContact: '',
        status: 'Active'
      })
    }
  }, [showAddModal])

  const subjectsList = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Computer Science', 
    'History', 'Geography', 'Economics', 'Business Studies', 'Art', 'Music', 'Physical Education']
  
  const qualifications = ['PhD', 'Masters', 'Bachelors', 'Diploma', 'Certificate']
  const genders = ['Male', 'Female', 'Other']

  // Get status color from theme
  const getStatusColorClass = (status) => {
    switch(status) {
      case 'Active': return theme === 'light'
        ? 'bg-green-100 text-green-800 border border-green-200'
        : 'bg-green-900/30 text-green-300 border border-green-800/30'
      case 'Inactive': return theme === 'light'
        ? 'bg-red-100 text-red-800 border border-red-200'
        : 'bg-red-900/30 text-red-300 border border-red-800/30'
      case 'On Leave': return theme === 'light'
        ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
        : 'bg-yellow-900/30 text-yellow-300 border border-yellow-800/30'
      default: return theme === 'light'
        ? 'bg-gray-100 text-gray-800 border border-gray-200'
        : 'bg-gray-800 text-gray-300 border border-gray-700'
    }
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-8 pt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
              Teacher Management
            </h2>
            <p className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
              Manage all teaching staff and their information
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
              <Plus size={16} className="mr-2" />
              Add Teacher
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
              placeholder="Search teachers by name, subject, or email..."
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
              Subject
            </label>
            <div className="relative">
              <select
                value={selectedSubject}
                onChange={(e) => {
                  setSelectedSubject(e.target.value)
                  setCurrentPage(1)
                }}
                className={`w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:border-transparent ${
                  theme === 'light'
                    ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                    : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                }`}
              >
                {subjects.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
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
                className={`w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:border-transparent ${
                  theme === 'light'
                    ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                    : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                }`}
                onChange={(e) => {
                  const value = e.target.value
                  // Add status filtering logic here
                  console.log('Status filter:', value)
                }}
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
                onChange={(e) => {
                  const value = e.target.value
                  // Add sorting logic here
                  console.log('Sort by:', value)
                }}
              >
                <option value="name-asc">Name A-Z</option>
                <option value="name-desc">Name Z-A</option>
                <option value="rating">Highest Rating</option>
                <option value="experience">Most Experience</option>
                <option value="salary">Highest Salary</option>
              </select>
              <ChevronDown className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${
                theme === 'light' ? 'text-gray-400' : 'text-gray-500'
              }`} size={16} />
            </div>
          </div>
        </div>
      </div>

      {/* Teachers Table */}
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
                  Teacher Info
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
                  Employment
                </th>
                <th className={`py-4 px-6 text-left text-xs font-semibold uppercase tracking-wider ${
                  theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                }`}>
                  Rating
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
              {paginatedTeachers.length > 0 ? (
                paginatedTeachers.map((teacher) => (
                  <tr key={teacher.id} className={`transition-colors ${
                    theme === 'light' ? 'hover:bg-gray-50' : 'hover:bg-gray-800/50'
                  }`}>
                    <td className="py-4 px-6">
                      <div className="flex items-center">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-medium text-lg ${
                          theme === 'light'
                            ? 'bg-gradient-to-br from-purple-100 to-purple-200 text-purple-600'
                            : 'bg-gradient-to-br from-purple-900/30 to-purple-800/30 text-purple-400'
                        }`}>
                          {teacher.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className="ml-4">
                          <div className={`text-sm font-medium ${
                            theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                          }`}>
                            {teacher.name}
                          </div>
                          <div className={`text-sm ${
                            theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                          }`}>
                            ID: {teacher.id.slice(-6)}
                          </div>
                          <div className={`text-xs flex items-center mt-1 ${
                            theme === 'light' ? 'text-gray-400' : 'text-gray-500'
                          }`}>
                            <Calendar size={12} className="mr-1" />
                            DOB: {teacher.dob || 'N/A'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                          theme === 'light'
                            ? 'bg-purple-50 text-purple-700 border-purple-100'
                            : 'bg-purple-900/30 text-purple-300 border-purple-800/30'
                        }`}>
                          {teacher.subject}
                        </span>
                        <div className={`text-sm mt-1 ${
                          theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                        }`}>
                          {teacher.experience}
                        </div>
                        <div className={`text-xs mt-1 ${
                          theme === 'light' ? 'text-gray-500' : 'text-gray-500'
                        }`}>
                          {teacher.qualification}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-1">
                        <div className={`flex items-center text-sm ${
                          theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                        }`}>
                          <Mail size={14} className="mr-2" />
                          {teacher.email}
                        </div>
                        <div className={`flex items-center text-sm ${
                          theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                        }`}>
                          <Phone size={14} className="mr-2" />
                          {teacher.phone}
                        </div>
                        {teacher.emergencyContact && (
                          <div className="flex items-center text-xs text-red-600">
                            <AlertCircle size={12} className="mr-1" />
                            Emergency: {teacher.emergencyContact}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-2">
                        <div className={`text-sm font-medium ${
                          theme === 'light' ? 'text-green-600' : 'text-green-400'
                        }`}>
                          ${parseInt(teacher.salary).toLocaleString()}
                        </div>
                        <div className={`text-sm ${
                          theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                        }`}>
                          Joined: {teacher.joining}
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          getStatusColorClass(teacher.status)
                        }`}>
                          {teacher.status}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-2">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <svg
                              key={i}
                              className={`w-4 h-4 ${
                                i < Math.floor(teacher.rating) 
                                  ? theme === 'light' ? 'text-yellow-400 fill-yellow-400' : 'text-yellow-300 fill-yellow-300'
                                  : theme === 'light' ? 'text-gray-300' : 'text-gray-600'
                              }`}
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                          <span className={`ml-2 text-sm font-medium ${
                            theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                          }`}>
                            {teacher.rating}
                          </span>
                        </div>
                        <div className={`text-xs ${
                          theme === 'light' ? 'text-gray-500' : 'text-gray-500'
                        }`}>
                          {teacher.classes?.length || 0} Classes
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => handleViewTeacher(teacher)}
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
                            setCurrentTeacher({
                              ...teacher,
                              firstName: teacher.name.split(' ')[0],
                              lastName: teacher.name.split(' ').slice(1).join(' ') || '',
                              bankAccount: teacher.bankAccount || '',
                              iban: teacher.iban || '',
                              emergencyContact: teacher.emergencyContact || '',
                              address: teacher.address || '',
                              cnic: teacher.cnic || '',
                              qualification: teacher.qualification || ''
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
                          onClick={() => handleGeneratePayroll(teacher)}
                          className={`p-2 rounded-lg transition-colors ${
                            theme === 'light'
                              ? 'text-purple-600 hover:bg-purple-50'
                              : 'text-purple-400 hover:bg-purple-900/30'
                          }`}
                          title="Generate Payroll"
                        >
                          <CreditCard size={16} />
                        </button>
                        <button 
                          onClick={() => handleDeleteTeacher(teacher)}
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
                    <UserCog size={48} className={`mx-auto mb-4 ${
                      theme === 'light' ? 'text-gray-300' : 'text-gray-600'
                    }`} />
                    <p className={`text-lg font-medium ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      No teachers found
                    </p>
                    <p className="text-sm">Try adjusting your search or filters</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {filteredTeachers.length > 0 && (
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
                }`}>{startIndex + 1}-{Math.min(startIndex + itemsPerPage, filteredTeachers.length)}</span> of{' '}
                <span className={`font-medium ${
                  theme === 'light' ? 'text-gray-900' : 'text-gray-300'
                }`}>{filteredTeachers.length}</span> teachers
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
            ? 'bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200'
            : 'bg-gradient-to-br from-purple-900/20 to-purple-800/20 border-purple-800/30'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${theme === 'light' ? 'text-purple-600' : 'text-purple-400'}`}>
                Total Teachers
              </p>
              <p className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                {teachers.length}
              </p>
            </div>
            <UserCog className={theme === 'light' ? 'text-purple-600' : 'text-purple-400'} size={24} />
          </div>
        </div>
        <div className={`rounded-xl border p-4 ${
          theme === 'light'
            ? 'bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200'
            : 'bg-gradient-to-br from-emerald-900/20 to-emerald-800/20 border-emerald-800/30'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${theme === 'light' ? 'text-emerald-600' : 'text-emerald-400'}`}>
                Average Rating
              </p>
              <p className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                {(teachers.reduce((sum, t) => sum + t.rating, 0) / teachers.length || 0).toFixed(1)}/5
              </p>
            </div>
            <Award className={theme === 'light' ? 'text-emerald-600' : 'text-emerald-400'} size={24} />
          </div>
        </div>
        <div className={`rounded-xl border p-4 ${
          theme === 'light'
            ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200'
            : 'bg-gradient-to-br from-blue-900/20 to-blue-800/20 border-blue-800/30'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`}>
                Total Subjects
              </p>
              <p className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                {new Set(teachers.map(t => t.subject)).size}
              </p>
            </div>
            <BookOpen className={theme === 'light' ? 'text-blue-600' : 'text-blue-400'} size={24} />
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
                Monthly Salary
              </p>
              <p className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                ${teachers.reduce((sum, t) => sum + (parseInt(t.salary) || 0), 0).toLocaleString()}
              </p>
            </div>
            <CreditCard className={theme === 'light' ? 'text-amber-600' : 'text-amber-400'} size={24} />
          </div>
        </div>
      </div>

      {/* Add Teacher Modal */}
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
                    Add New Teacher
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
                          value={newTeacher.firstName}
                          onChange={(e) => setNewTeacher({...newTeacher, firstName: e.target.value})}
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
                          value={newTeacher.lastName}
                          onChange={(e) => setNewTeacher({...newTeacher, lastName: e.target.value})}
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
                        CNIC Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={newTeacher.cnic}
                        onChange={(e) => setNewTeacher({...newTeacher, cnic: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="12345-6789012-3"
                        required
                      />
                      <p className={`text-xs mt-1 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                        Format: 12345-6789012-3
                      </p>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Date of Birth
                      </label>
                      <input
                        type="date"
                        value={newTeacher.dob}
                        onChange={(e) => setNewTeacher({...newTeacher, dob: e.target.value})}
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
                              checked={newTeacher.gender === gender}
                              onChange={(e) => setNewTeacher({...newTeacher, gender: e.target.value})}
                              className="mr-2"
                            />
                            <span className={`text-sm ${theme === 'light' ? 'text-gray-900' : 'text-gray-300'}`}>
                              {gender}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Academic & Professional Information */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Academic & Professional
                    </h4>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Subject <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={newTeacher.subject}
                        onChange={(e) => setNewTeacher({...newTeacher, subject: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        required
                      >
                        <option value="">Select Subject</option>
                        {subjectsList.map(subject => (
                          <option key={subject} value={subject}>{subject}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Qualification
                      </label>
                      <select
                        value={newTeacher.qualification}
                        onChange={(e) => setNewTeacher({...newTeacher, qualification: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        <option value="">Select Qualification</option>
                        {qualifications.map(qual => (
                          <option key={qual} value={qual}>{qual}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Experience
                      </label>
                      <input
                        type="text"
                        value={newTeacher.experience}
                        onChange={(e) => setNewTeacher({...newTeacher, experience: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="e.g., 5 years"
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        value={newTeacher.email}
                        onChange={(e) => setNewTeacher({...newTeacher, email: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="teacher@school.edu"
                        required
                      />
                    </div>
                  </div>

                  {/* Contact & Employment Information */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Contact Information
                    </h4>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={newTeacher.phone}
                        onChange={(e) => setNewTeacher({...newTeacher, phone: e.target.value})}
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
                        value={newTeacher.emergencyContact}
                        onChange={(e) => setNewTeacher({...newTeacher, emergencyContact: e.target.value})}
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
                        value={newTeacher.address}
                        onChange={(e) => setNewTeacher({...newTeacher, address: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        rows="3"
                        placeholder="Full address"
                      />
                    </div>
                  </div>

                  {/* Financial Information */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Financial Information
                    </h4>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Monthly Salary ($)
                      </label>
                      <input
                        type="number"
                        value={newTeacher.salary}
                        onChange={(e) => setNewTeacher({...newTeacher, salary: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="50000"
                        min="0"
                        step="1000"
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Bank Account Number
                      </label>
                      <input
                        type="text"
                        value={newTeacher.bankAccount}
                        onChange={(e) => setNewTeacher({...newTeacher, bankAccount: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="1234567890"
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        IBAN
                      </label>
                      <input
                        type="text"
                        value={newTeacher.iban}
                        onChange={(e) => setNewTeacher({...newTeacher, iban: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="US12345678901234567890"
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Status
                      </label>
                      <select
                        value={newTeacher.status}
                        onChange={(e) => setNewTeacher({...newTeacher, status: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="On Leave">On Leave</option>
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
                  onClick={handleAddTeacher}
                  className={`px-4 py-2 text-white rounded-lg transition-all flex items-center ${
                    theme === 'light'
                      ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700'
                      : 'bg-gradient-to-r from-indigo-700 to-blue-700 hover:from-indigo-800 hover:to-blue-800'
                  }`}
                >
                  <Save size={16} className="mr-2" />
                  Add Teacher
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Teacher Modal */}
      {showEditModal && currentTeacher && (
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
                    Edit Teacher
                  </h3>
                  <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    Update teacher information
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
                          value={currentTeacher.firstName || currentTeacher.name.split(' ')[0]}
                          onChange={(e) => setCurrentTeacher({...currentTeacher, firstName: e.target.value})}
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
                          value={currentTeacher.lastName || currentTeacher.name.split(' ')[1] || ''}
                          onChange={(e) => setCurrentTeacher({...currentTeacher, lastName: e.target.value})}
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
                        CNIC Number
                      </label>
                      <input
                        type="text"
                        value={currentTeacher.cnic || ''}
                        onChange={(e) => setCurrentTeacher({...currentTeacher, cnic: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="12345-6789012-3"
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Date of Birth
                      </label>
                      <input
                        type="date"
                        value={currentTeacher.dob || ''}
                        onChange={(e) => setCurrentTeacher({...currentTeacher, dob: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Academic & Professional Information */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Academic & Professional
                    </h4>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Subject
                      </label>
                      <select
                        value={currentTeacher.subject}
                        onChange={(e) => setCurrentTeacher({...currentTeacher, subject: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        <option value="">Select Subject</option>
                        {subjectsList.map(subject => (
                          <option key={subject} value={subject}>{subject}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Qualification
                      </label>
                      <select
                        value={currentTeacher.qualification || ''}
                        onChange={(e) => setCurrentTeacher({...currentTeacher, qualification: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        <option value="">Select Qualification</option>
                        {qualifications.map(qual => (
                          <option key={qual} value={qual}>{qual}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Experience
                      </label>
                      <input
                        type="text"
                        value={currentTeacher.experience}
                        onChange={(e) => setCurrentTeacher({...currentTeacher, experience: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Contact Information
                    </h4>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Email
                      </label>
                      <input
                        type="email"
                        value={currentTeacher.email}
                        onChange={(e) => setCurrentTeacher({...currentTeacher, email: e.target.value})}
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
                        value={currentTeacher.phone}
                        onChange={(e) => setCurrentTeacher({...currentTeacher, phone: e.target.value})}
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
                        Address
                      </label>
                      <textarea
                        value={currentTeacher.address || ''}
                        onChange={(e) => setCurrentTeacher({...currentTeacher, address: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        rows="3"
                      />
                    </div>
                  </div>

                  {/* Employment Information */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Employment Information
                    </h4>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Monthly Salary ($)
                      </label>
                      <input
                        type="number"
                        value={currentTeacher.salary || ''}
                        onChange={(e) => setCurrentTeacher({...currentTeacher, salary: e.target.value})}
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
                        value={currentTeacher.status}
                        onChange={(e) => setCurrentTeacher({...currentTeacher, status: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="On Leave">On Leave</option>
                      </select>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Rating
                      </label>
                      <input
                        type="number"
                        value={currentTeacher.rating}
                        onChange={(e) => setCurrentTeacher({...currentTeacher, rating: parseFloat(e.target.value)})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        min="0"
                        max="5"
                        step="0.1"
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
                  onClick={handleEditTeacher}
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

      {/* View Teacher Modal */}
      {showViewModal && currentTeacher && (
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
                      ? 'bg-gradient-to-br from-purple-100 to-purple-200 text-purple-600'
                      : 'bg-gradient-to-br from-purple-900/30 to-purple-800/30 text-purple-400'
                  }`}>
                    {currentTeacher.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className={`text-xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                      {currentTeacher.name}
                    </h3>
                    <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                      ID: T{currentTeacher.id.slice(-8)} • {currentTeacher.subject}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setShowViewModal(false)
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
                  {/* Teacher Profile */}
                  <div className="space-y-6">
                    <div>
                      <h4 className={`text-lg font-semibold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                        Personal Information
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Full Name
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentTeacher.name}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            CNIC Number
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentTeacher.cnic || 'N/A'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Date of Birth
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentTeacher.dob || 'N/A'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Gender
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentTeacher.gender || 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className={`text-lg font-semibold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                        Professional Information
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Subject
                          </span>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            theme === 'light'
                              ? 'bg-purple-50 text-purple-700'
                              : 'bg-purple-900/30 text-purple-300'
                          }`}>
                            {currentTeacher.subject}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Qualification
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentTeacher.qualification || 'N/A'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Experience
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentTeacher.experience}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Joining Date
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentTeacher.joining}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Status
                          </span>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            getStatusColorClass(currentTeacher.status)
                          }`}>
                            {currentTeacher.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Contact & Financial Information */}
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
                          <span>{currentTeacher.email}</span>
                        </div>
                        <div className={`flex items-center text-sm ${
                          theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                        }`}>
                          <Phone size={16} className={`mr-2 ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'}`} />
                          <span className={`font-medium mr-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            Phone:
                          </span>
                          <span>{currentTeacher.phone}</span>
                        </div>
                        <div className={`flex items-center text-sm ${
                          theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                        }`}>
                          <Home size={16} className={`mr-2 ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'}`} />
                          <span className={`font-medium mr-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            Address:
                          </span>
                          <span>{currentTeacher.address || 'N/A'}</span>
                        </div>
                        {currentTeacher.emergencyContact && (
                          <div className="flex items-center text-sm text-red-600">
                            <AlertCircle size={16} className="mr-2" />
                            <span className="font-medium mr-2">Emergency:</span>
                            <span>{currentTeacher.emergencyContact}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h4 className={`text-lg font-semibold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                        Employment Information
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Monthly Salary
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-green-600' : 'text-green-400'}`}>
                            ${parseInt(currentTeacher.salary || 0).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Rating
                          </span>
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <svg
                                key={i}
                                className={`w-4 h-4 ${
                                  i < Math.floor(currentTeacher.rating) 
                                    ? theme === 'light' ? 'text-yellow-400 fill-yellow-400' : 'text-yellow-300 fill-yellow-300'
                                    : theme === 'light' ? 'text-gray-300' : 'text-gray-600'
                                }`}
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                            ))}
                            <span className={`ml-2 text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                              {currentTeacher.rating}/5
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Assigned Classes */}
                    {currentTeacher.classes && currentTeacher.classes.length > 0 && (
                      <div>
                        <h4 className={`text-lg font-semibold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                          Assigned Classes
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {currentTeacher.classes.map((className, index) => (
                            <span key={index} className={`px-3 py-1 rounded-full text-xs font-medium ${
                              theme === 'light'
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-blue-900/30 text-blue-300'
                            }`}>
                              {className}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bank Details */}
                {(currentTeacher.bankAccount || currentTeacher.iban) && (
                  <div className="mt-6">
                    <h4 className={`text-lg font-semibold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                      Bank Details
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {currentTeacher.bankAccount && (
                        <div className={`p-3 rounded-lg ${
                          theme === 'light' ? 'bg-gray-50' : 'bg-gray-800/50'
                        }`}>
                          <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Bank Account
                          </div>
                          <div className={`text-lg font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentTeacher.bankAccount}
                          </div>
                        </div>
                      )}
                      {currentTeacher.iban && (
                        <div className={`p-3 rounded-lg ${
                          theme === 'light' ? 'bg-gray-50' : 'bg-gray-800/50'
                        }`}>
                          <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            IBAN
                          </div>
                          <div className={`text-lg font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentTeacher.iban}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className={`sticky bottom-0 border-t px-6 py-4 flex justify-end space-x-3 ${
                theme === 'light' ? 'bg-white border-gray-200' : 'bg-gray-900 border-gray-700'
              }`}>
                <button
                  onClick={() => handleGeneratePayroll(currentTeacher)}
                  className={`px-4 py-2 border rounded-lg transition-colors ${
                    theme === 'light'
                      ? 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      : 'border-gray-700 text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  Generate Payroll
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

export default Teachers