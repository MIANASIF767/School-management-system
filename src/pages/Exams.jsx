import { useState, useEffect } from 'react'
import { 
  Search, 
  Filter, 
  Plus, 
  Calendar,
  Clock,
  BookOpen,
  FileText,
  Download,
  Eye,
  Edit,
  Trash2,
  MoreHorizontal,
  CheckCircle,
  AlertCircle,
  Users,
  TrendingUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Printer,
  Bell,
  Share2,
  Save,
  X,
  CalendarDays,
  MapPin,
  ClipboardCheck,
  Award,
  BarChart
} from 'lucide-react'
import { useData } from '../App'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../contexts/ThemeContext'

const Exams = () => {
  const { exams: examList, students, classes, addExam, updateExam, deleteExam, addNotification } = useData()
  const { theme } = useTheme()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState('All Types')
  const [selectedStatus, setSelectedStatus] = useState('All Status')
  const [currentPage, setCurrentPage] = useState(1)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [currentExam, setCurrentExam] = useState(null)
  const [newExam, setNewExam] = useState({
    name: '',
    subject: '',
    class: '',
    date: '',
    time: '',
    duration: '',
    type: 'Written',
    venue: '',
    supervisor: '',
    syllabus: '',
    maxMarks: 100,
    passingMarks: 40,
    status: 'Upcoming'
  })

  const navigate = useNavigate()

  const itemsPerPage = 8
  const examTypes = ['All Types', 'Written', 'Practical', 'Oral', 'Project', 'Online']
  const examStatuses = ['All Status', 'Upcoming', 'Ongoing', 'Completed', 'Cancelled', 'Postponed']

  // Filter exams
  const filteredExams = examList.filter(exam => {
    const matchesSearch = searchTerm === '' || 
      exam.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exam.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exam.class.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesType = selectedType === 'All Types' || exam.type === selectedType
    const matchesStatus = selectedStatus === 'All Status' || exam.status === selectedStatus
    
    return matchesSearch && matchesType && matchesStatus
  })

  // Pagination
  const totalPages = Math.ceil(filteredExams.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedExams = filteredExams.slice(startIndex, startIndex + itemsPerPage)

  const handleSearch = (e) => {
    setSearchTerm(e.target.value)
    setCurrentPage(1)
  }

  const handleExport = () => {
    const csvContent = [
      ['ID', 'Exam Name', 'Subject', 'Class', 'Date', 'Time', 'Type', 'Venue', 'Supervisor', 'Status'],
      ...examList.map(e => [e.id, e.name, e.subject, e.class, e.date, e.time, e.type, e.venue, e.supervisor, e.status])
    ].map(row => row.join(',')).join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `exams-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    
    addNotification('Exams data exported successfully', 'success')
  }

  const handlePrint = () => {
    window.print()
    addNotification('Printing exam schedule', 'info')
  }

  const handleAddExam = () => {
    // Validation
    if (!newExam.name || !newExam.subject || !newExam.class || !newExam.date) {
      alert('Please fill in all required fields (Exam Name, Subject, Class, Date)')
      return
    }

    const examData = {
      ...newExam,
      id: `EXAM-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      totalStudents: students.filter(s => s.class === newExam.class).length,
      maxMarks: parseInt(newExam.maxMarks) || 100,
      passingMarks: parseInt(newExam.passingMarks) || 40
    }

    addExam(examData)
    setShowAddModal(false)
    setNewExam({
      name: '',
      subject: '',
      class: '',
      date: '',
      time: '',
      duration: '',
      type: 'Written',
      venue: '',
      supervisor: '',
      syllabus: '',
      maxMarks: 100,
      passingMarks: 40,
      status: 'Upcoming'
    })
    
    addNotification(`Exam "${examData.name}" scheduled successfully`, 'success')
  }

  const handleEditExam = () => {
    if (currentExam) {
      updateExam(currentExam.id, currentExam)
      setShowEditModal(false)
      addNotification(`Exam "${currentExam.name}" updated successfully`, 'success')
    }
  }

  const handleDeleteExam = (exam) => {
    if (confirm(`Are you sure you want to delete "${exam.name}"? This action cannot be undone.`)) {
      deleteExam(exam.id)
      addNotification(`Exam "${exam.name}" deleted successfully`, 'error')
    }
  }

  const handleViewExam = (exam) => {
    setCurrentExam(exam)
    setShowViewModal(true)
  }

  const handleSendReminders = () => {
    alert('Reminders sent to all students and teachers!')
    addNotification('Exam reminders sent successfully', 'success')
  }

  const handleGenerateHallTicket = (exam) => {
    alert(`Generating hall tickets for ${exam.name}...`)
    addNotification(`Hall tickets generated for ${exam.name}`, 'success')
  }

  // Reset form when modal closes
  useEffect(() => {
    if (!showAddModal) {
      setNewExam({
        name: '',
        subject: '',
        class: '',
        date: '',
        time: '',
        duration: '',
        type: 'Written',
        venue: '',
        supervisor: '',
        syllabus: '',
        maxMarks: 100,
        passingMarks: 40,
        status: 'Upcoming'
      })
    }
  }, [showAddModal])

  const subjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Computer Science', 
    'History', 'Geography', 'Economics', 'Business Studies', 'Art', 'Music', 'Physical Education']
  
  const classList = [...new Set(students.map(s => s.class))]
  const examTypesList = ['Written', 'Practical', 'Oral', 'Project', 'Online', 'Take-home']
  const timeSlots = ['8:00 AM - 11:00 AM', '9:00 AM - 12:00 PM', '10:00 AM - 1:00 PM', 
    '11:00 AM - 2:00 PM', '2:00 PM - 5:00 PM', '3:00 PM - 6:00 PM']
  const venues = ['Main Hall', 'Room 101', 'Room 102', 'Room 103', 'Science Lab', 'Computer Lab', 'Auditorium']
  const supervisors = ['Dr. Sarah Johnson', 'Prof. Michael Chen', 'Ms. Emma Williams', 'Mr. James Miller', 'Dr. Olivia Davis']

  const getStatusColor = (status) => {
    switch(status) {
      case 'Upcoming': return theme === 'light' 
        ? 'bg-blue-100 text-blue-800 border border-blue-200' 
        : 'bg-blue-900/30 text-blue-300 border border-blue-800/30'
      case 'Ongoing': return theme === 'light'
        ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
        : 'bg-yellow-900/30 text-yellow-300 border border-yellow-800/30'
      case 'Completed': return theme === 'light'
        ? 'bg-green-100 text-green-800 border border-green-200'
        : 'bg-green-900/30 text-green-300 border border-green-800/30'
      case 'Cancelled': return theme === 'light'
        ? 'bg-red-100 text-red-800 border border-red-200'
        : 'bg-red-900/30 text-red-300 border border-red-800/30'
      case 'Postponed': return theme === 'light'
        ? 'bg-purple-100 text-purple-800 border border-purple-200'
        : 'bg-purple-900/30 text-purple-300 border border-purple-800/30'
      default: return theme === 'light'
        ? 'bg-gray-100 text-gray-800 border border-gray-200'
        : 'bg-gray-800 text-gray-300 border border-gray-700'
    }
  }

  const getTypeColor = (type) => {
    switch(type) {
      case 'Written': return theme === 'light'
        ? 'bg-purple-100 text-purple-800 border border-purple-200'
        : 'bg-purple-900/30 text-purple-300 border border-purple-800/30'
      case 'Practical': return theme === 'light'
        ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
        : 'bg-indigo-900/30 text-indigo-300 border border-indigo-800/30'
      case 'Oral': return theme === 'light'
        ? 'bg-pink-100 text-pink-800 border border-pink-200'
        : 'bg-pink-900/30 text-pink-300 border border-pink-800/30'
      case 'Project': return theme === 'light'
        ? 'bg-teal-100 text-teal-800 border border-teal-200'
        : 'bg-teal-900/30 text-teal-300 border border-teal-800/30'
      case 'Online': return theme === 'light'
        ? 'bg-cyan-100 text-cyan-800 border border-cyan-200'
        : 'bg-cyan-900/30 text-cyan-300 border border-cyan-800/30'
      default: return theme === 'light'
        ? 'bg-gray-100 text-gray-800 border border-gray-200'
        : 'bg-gray-800 text-gray-300 border border-gray-700'
    }
  }

  // Calculate upcoming exams
  const upcomingExams = examList.filter(e => e.status === 'Upcoming')
  const ongoingExams = examList.filter(e => e.status === 'Ongoing')
  const completedExams = examList.filter(e => e.status === 'Completed')

  return (
    <div className="max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-8 pt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
              Exams Management
            </h2>
            <p className={theme === 'light' ? 'text-gray-700' : 'text-gray-400'}>
              Schedule and manage all examinations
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
              Schedule Exam
            </button>
          </div>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className={`rounded-xl border p-4 ${
          theme === 'light'
            ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200'
            : 'bg-gradient-to-br from-blue-900/20 to-blue-800/20 border-blue-800/30'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`}>Total Exams</p>
              <p className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                {examList.length}
              </p>
            </div>
            <FileText className={theme === 'light' ? 'text-blue-600' : 'text-blue-400'} size={24} />
          </div>
        </div>
        <div className={`rounded-xl border p-4 ${
          theme === 'light'
            ? 'bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200'
            : 'bg-gradient-to-br from-amber-900/20 to-amber-800/20 border-amber-800/30'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${theme === 'light' ? 'text-amber-600' : 'text-amber-400'}`}>Upcoming Exams</p>
              <p className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                {upcomingExams.length}
              </p>
            </div>
            <Calendar className={theme === 'light' ? 'text-amber-600' : 'text-amber-400'} size={24} />
          </div>
        </div>
        <div className={`rounded-xl border p-4 ${
          theme === 'light'
            ? 'bg-gradient-to-br from-green-50 to-green-100 border-green-200'
            : 'bg-gradient-to-br from-green-900/20 to-green-800/20 border-green-800/30'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${theme === 'light' ? 'text-green-600' : 'text-green-400'}`}>Ongoing Exams</p>
              <p className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                {ongoingExams.length}
              </p>
            </div>
            <Clock className={theme === 'light' ? 'text-green-600' : 'text-green-400'} size={24} />
          </div>
        </div>
        <div className={`rounded-xl border p-4 ${
          theme === 'light'
            ? 'bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200'
            : 'bg-gradient-to-br from-purple-900/20 to-purple-800/20 border-purple-800/30'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${theme === 'light' ? 'text-purple-600' : 'text-purple-400'}`}>Completed Exams</p>
              <p className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                {completedExams.length}
              </p>
            </div>
            <CheckCircle className={theme === 'light' ? 'text-purple-600' : 'text-purple-400'} size={24} />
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
              placeholder="Search exams by name, subject, class, or supervisor..."
              value={searchTerm}
              onChange={handleSearch}
              className={`w-full pl-10 pr-4 py-2.5 rounded-lg border-0 focus:ring-2 transition-all text-sm ${
                theme === 'light'
                  ? 'bg-gray-100 focus:ring-indigo-500 focus:bg-white text-gray-900'
                  : 'bg-gray-800 focus:ring-indigo-400 focus:bg-gray-700 text-gray-100'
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
              Exam Type
            </label>
            <div className="relative">
              <select
                value={selectedType}
                onChange={(e) => {
                  setSelectedType(e.target.value)
                  setCurrentPage(1)
                }}
                className={`w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:border-transparent ${
                  theme === 'light'
                    ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                    : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                }`}
              >
                {examTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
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
                {examStatuses.map(status => (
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
              Date Range
            </label>
            <input
              type="date"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:border-transparent ${
                theme === 'light'
                  ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                  : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
              }`}
              onChange={(e) => setCurrentPage(1)}
            />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className={`rounded-xl shadow-sm border p-6 mb-6 ${
        theme === 'light' 
          ? 'bg-white border-gray-300' 
          : 'bg-gray-900 border-gray-700'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button 
              onClick={() => setShowAddModal(true)}
              className={`p-4 border rounded-lg transition-all flex items-center justify-center flex-col ${
                theme === 'light'
                  ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:from-blue-100 hover:to-blue-200'
                  : 'bg-gradient-to-br from-blue-900/20 to-blue-800/20 border-blue-800/30 hover:from-blue-800/30 hover:to-blue-700/30'
              }`}
            >
              <Plus className={theme === 'light' ? 'text-blue-600' : 'text-blue-400'} size={24} />
              <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                New Exam
              </span>
            </button>
            <button 
              onClick={handlePrint}
              className={`p-4 border rounded-lg transition-all flex items-center justify-center flex-col ${
                theme === 'light'
                  ? 'bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:from-purple-100 hover:to-purple-200'
                  : 'bg-gradient-to-br from-purple-900/20 to-purple-800/20 border-purple-800/30 hover:from-purple-800/30 hover:to-purple-700/30'
              }`}
            >
              <Printer className={theme === 'light' ? 'text-purple-600' : 'text-purple-400'} size={24} />
              <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                Print Schedule
              </span>
            </button>
            <button 
              onClick={handleSendReminders}
              className={`p-4 border rounded-lg transition-all flex items-center justify-center flex-col ${
                theme === 'light'
                  ? 'bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200 hover:from-amber-100 hover:to-amber-200'
                  : 'bg-gradient-to-br from-amber-900/20 to-amber-800/20 border-amber-800/30 hover:from-amber-800/30 hover:to-amber-700/30'
              }`}
            >
              <Bell className={theme === 'light' ? 'text-amber-600' : 'text-amber-400'} size={24} />
              <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                Send Reminders
              </span>
            </button>
            <button 
              onClick={() => alert('Sharing exam schedule...')}
              className={`p-4 border rounded-lg transition-all flex items-center justify-center flex-col ${
                theme === 'light'
                  ? 'bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:from-green-100 hover:to-green-200'
                  : 'bg-gradient-to-br from-green-900/20 to-green-800/20 border-green-800/30 hover:from-green-800/30 hover:to-green-700/30'
              }`}
            >
              <Share2 className={theme === 'light' ? 'text-green-600' : 'text-green-400'} size={24} />
              <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                Share
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Exams Table */}
      <div className={`rounded-xl shadow-sm border overflow-hidden mb-6 ${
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
                  Exam Details
                </th>
                <th className={`py-4 px-6 text-left text-xs font-semibold uppercase tracking-wider ${
                  theme === 'light' ? 'text-gray-700' : 'text-gray-400'
                }`}>
                  Date & Time
                </th>
                <th className={`py-4 px-6 text-left text-xs font-semibold uppercase tracking-wider ${
                  theme === 'light' ? 'text-gray-700' : 'text-gray-400'
                }`}>
                  Class & Subject
                </th>
                <th className={`py-4 px-6 text-left text-xs font-semibold uppercase tracking-wider ${
                  theme === 'light' ? 'text-gray-700' : 'text-gray-400'
                }`}>
                  Type & Status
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
              {paginatedExams.length > 0 ? (
                paginatedExams.map((exam) => (
                  <tr key={exam.id} className={`transition-colors ${
                    theme === 'light' ? 'bg-white hover:bg-gray-50' : 'bg-gray-900 hover:bg-gray-800/50'
                  }`}>
                    <td className="py-4 px-6">
                      <div className="flex items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          theme === 'light'
                            ? 'bg-gradient-to-br from-blue-100 to-blue-200'
                            : 'bg-gradient-to-br from-blue-900/30 to-blue-800/30'
                        }`}>
                          <FileText className={theme === 'light' ? 'text-blue-600' : 'text-blue-400'} size={20} />
                        </div>
                        <div className="ml-4">
                          <div className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {exam.name}
                          </div>
                          <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            ID: {exam.id?.slice(-6) || 'N/A'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-1">
                        <div className={`flex items-center text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                          <Calendar size={14} className="mr-2" />
                          {exam.date}
                        </div>
                        <div className={`flex items-center text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                          <Clock size={14} className="mr-2" />
                          {exam.time}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium border ${
                          theme === 'light'
                            ? 'bg-blue-50 text-blue-700 border-blue-100'
                            : 'bg-blue-900/30 text-blue-300 border-blue-800/30'
                        }`}>
                          {exam.class}
                        </span>
                        <div className={`flex items-center text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                          <BookOpen size={14} className="mr-2" />
                          {exam.subject}
                        </div>
                        <div className={`flex items-center text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-500'}`}>
                          <Users size={14} className="mr-2" />
                          {exam.totalStudents || students.filter(s => s.class === exam.class).length} Students
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getTypeColor(exam.type)}`}>
                          {exam.type}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(exam.status)} flex items-center`}>
                          {exam.status === 'Completed' ? (
                            <CheckCircle size={12} className="mr-1" />
                          ) : exam.status === 'Ongoing' ? (
                            <AlertCircle size={12} className="mr-1" />
                          ) : null}
                          {exam.status}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => handleViewExam(exam)}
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
                            setCurrentExam(exam)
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
                          onClick={() => handleGenerateHallTicket(exam)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            theme === 'light'
                              ? 'text-purple-600 hover:bg-purple-50'
                              : 'text-purple-400 hover:bg-purple-900/30'
                          }`}
                          title="Generate Hall Ticket"
                        >
                          <ClipboardCheck size={16} />
                        </button>
                        <button 
                          onClick={() => handleDeleteExam(exam)}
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
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className={`py-12 text-center ${
                    theme === 'light' ? 'text-gray-700' : 'text-gray-400'
                  }`}>
                    <FileText size={48} className={`mx-auto mb-4 ${
                      theme === 'light' ? 'text-gray-300' : 'text-gray-600'
                    }`} />
                    <p className={`text-lg font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                      No exams found
                    </p>
                    <p className="text-sm">Try adjusting your search or schedule a new exam</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {filteredExams.length > 0 && (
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
                }`}>{startIndex + 1}-{Math.min(startIndex + itemsPerPage, filteredExams.length)}</span> of{' '}
                <span className={`font-medium ${
                  theme === 'light' ? 'text-gray-900' : 'text-gray-300'
                }`}>{filteredExams.length}</span> exams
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
      </div>

      {/* Upcoming Exams Preview */}
      <div className={`rounded-xl shadow-sm border p-6 ${
        theme === 'light' 
          ? 'bg-white border-gray-300' 
          : 'bg-gray-900 border-gray-700'
      }`}>
        <div className="flex items-center justify-between mb-6">
          <h3 className={`text-lg font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
            Upcoming Exams This Week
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
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {upcomingExams.slice(0, 3).map((exam) => (
            <div key={exam.id} className={`p-4 border rounded-lg transition-colors ${
              theme === 'light'
                ? 'border-gray-200 bg-white hover:border-blue-300'
                : 'border-gray-700 bg-gray-800 hover:border-blue-500'
            }`}>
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
              <div className="mt-4 flex items-center justify-between">
                <div className={`flex items-center text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-500'}`}>
                  <Clock size={14} className="mr-1" />
                  {exam.time}
                </div>
                <div className={`flex items-center text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-500'}`}>
                  <Users size={14} className="mr-1" />
                  {exam.totalStudents || students.filter(s => s.class === exam.class).length} students
                </div>
              </div>
              <button 
                onClick={() => handleViewExam(exam)}
                className={`mt-4 w-full px-3 py-2 rounded-lg text-sm font-medium border ${
                  theme === 'light'
                    ? 'bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-100'
                    : 'bg-blue-900/20 text-blue-300 border-blue-800/30 hover:bg-blue-800/30'
                }`}
              >
                View Details
              </button>
            </div>
          ))}
          {upcomingExams.length === 0 && (
            <div className="md:col-span-3 text-center py-8">
              <Calendar size={32} className={`mx-auto mb-2 ${
                theme === 'light' ? 'text-gray-300' : 'text-gray-600'
              }`} />
              <p className={`${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                No upcoming exams scheduled
              </p>
              <button 
                onClick={() => setShowAddModal(true)}
                className={`mt-2 text-sm ${
                  theme === 'light'
                    ? 'text-indigo-600 hover:text-indigo-700'
                    : 'text-indigo-400 hover:text-indigo-300'
                }`}
              >
                Schedule your first exam →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add Exam Modal */}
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
                    Schedule New Exam
                  </h3>
                  <p className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                    Fill in all exam details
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
                  {/* Exam Basic Information */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Basic Information
                    </h4>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Exam Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={newExam.name}
                        onChange={(e) => setNewExam({...newExam, name: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="e.g., Mid-Term Examination"
                        required
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Subject <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={newExam.subject}
                        onChange={(e) => setNewExam({...newExam, subject: e.target.value})}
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
                        Class <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={newExam.class}
                        onChange={(e) => setNewExam({...newExam, class: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        required
                      >
                        <option value="">Select Class</option>
                        {classList.map(cls => (
                          <option key={cls} value={cls}>{cls}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Exam Type <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={newExam.type}
                        onChange={(e) => setNewExam({...newExam, type: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        required
                      >
                        {examTypesList.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Exam Schedule & Venue */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Schedule & Venue
                    </h4>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Exam Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={newExam.date}
                        onChange={(e) => setNewExam({...newExam, date: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        required
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Time Slot <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={newExam.time}
                        onChange={(e) => setNewExam({...newExam, time: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        required
                      >
                        <option value="">Select Time</option>
                        {timeSlots.map(time => (
                          <option key={time} value={time}>{time}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Duration (Hours)
                      </label>
                      <input
                        type="number"
                        value={newExam.duration}
                        onChange={(e) => setNewExam({...newExam, duration: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="3"
                        min="1"
                        max="8"
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Venue <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={newExam.venue}
                        onChange={(e) => setNewExam({...newExam, venue: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        required
                      >
                        <option value="">Select Venue</option>
                        {venues.map(venue => (
                          <option key={venue} value={venue}>{venue}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Exam Details */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Exam Details
                    </h4>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Supervisor
                      </label>
                      <select
                        value={newExam.supervisor}
                        onChange={(e) => setNewExam({...newExam, supervisor: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        <option value="">Select Supervisor</option>
                        {supervisors.map(supervisor => (
                          <option key={supervisor} value={supervisor}>{supervisor}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Syllabus/Coverage
                      </label>
                      <textarea
                        value={newExam.syllabus}
                        onChange={(e) => setNewExam({...newExam, syllabus: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        rows="3"
                        placeholder="Topics/chapters covered in this exam"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={`block text-sm font-medium mb-1 ${
                          theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                        }`}>
                          Maximum Marks
                        </label>
                        <input
                          type="number"
                          value={newExam.maxMarks}
                          onChange={(e) => setNewExam({...newExam, maxMarks: e.target.value})}
                          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                            theme === 'light'
                              ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                              : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                          }`}
                          placeholder="100"
                          min="1"
                          max="500"
                        />
                      </div>
                      <div>
                        <label className={`block text-sm font-medium mb-1 ${
                          theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                        }`}>
                          Passing Marks
                        </label>
                        <input
                          type="number"
                          value={newExam.passingMarks}
                          onChange={(e) => setNewExam({...newExam, passingMarks: e.target.value})}
                          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                            theme === 'light'
                              ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                              : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                          }`}
                          placeholder="40"
                          min="1"
                          max={newExam.maxMarks}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Additional Information */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Additional Information
                    </h4>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Status
                      </label>
                      <select
                        value={newExam.status}
                        onChange={(e) => setNewExam({...newExam, status: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        <option value="Upcoming">Upcoming</option>
                        <option value="Ongoing">Ongoing</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                        <option value="Postponed">Postponed</option>
                      </select>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Instructions
                      </label>
                      <textarea
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        rows="4"
                        placeholder="Special instructions for students..."
                      />
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Allowed Materials
                      </label>
                      <input
                        type="text"
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="e.g., Calculator, Formula Sheet"
                      />
                    </div>
                  </div>
                </div>

                {/* Students Count Preview */}
                <div className={`mt-6 p-4 rounded-lg border ${
                  theme === 'light'
                    ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200'
                    : 'bg-gradient-to-r from-blue-900/20 to-indigo-900/20 border-blue-800/30'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-sm font-medium ${theme === 'light' ? 'text-blue-700' : 'text-blue-300'}`}>
                        Affected Students
                      </p>
                      <p className={`text-sm ${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`}>
                        This exam will affect {newExam.class ? students.filter(s => s.class === newExam.class).length : 0} students from {newExam.class || 'selected class'}
                      </p>
                    </div>
                    <Users className={theme === 'light' ? 'text-blue-600' : 'text-blue-400'} size={24} />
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
                  onClick={handleAddExam}
                  className={`px-4 py-2 text-white rounded-lg transition-all flex items-center ${
                    theme === 'light'
                      ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700'
                      : 'bg-gradient-to-r from-indigo-700 to-blue-700 hover:from-indigo-800 hover:to-blue-800'
                  }`}
                >
                  <Save size={16} className="mr-2" />
                  Schedule Exam
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Exam Modal */}
      {showEditModal && currentExam && (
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
                    Edit Exam
                  </h3>
                  <p className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                    Update exam details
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
                  {/* Exam Basic Information */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Basic Information
                    </h4>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Exam Name
                      </label>
                      <input
                        type="text"
                        value={currentExam.name}
                        onChange={(e) => setCurrentExam({...currentExam, name: e.target.value})}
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
                        value={currentExam.subject}
                        onChange={(e) => setCurrentExam({...currentExam, subject: e.target.value})}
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

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Class
                      </label>
                      <select
                        value={currentExam.class}
                        onChange={(e) => setCurrentExam({...currentExam, class: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        <option value="">Select Class</option>
                        {classList.map(cls => (
                          <option key={cls} value={cls}>{cls}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Exam Schedule & Venue */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Schedule & Venue
                    </h4>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Exam Date
                      </label>
                      <input
                        type="date"
                        value={currentExam.date}
                        onChange={(e) => setCurrentExam({...currentExam, date: e.target.value})}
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
                        Time
                      </label>
                      <input
                        type="text"
                        value={currentExam.time}
                        onChange={(e) => setCurrentExam({...currentExam, time: e.target.value})}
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
                        Venue
                      </label>
                      <input
                        type="text"
                        value={currentExam.venue}
                        onChange={(e) => setCurrentExam({...currentExam, venue: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Exam Details */}
                  <div className="space-y-4">
                    <h4 className={`text-lg font-semibold border-b pb-2 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Exam Details
                    </h4>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Exam Type
                      </label>
                      <select
                        value={currentExam.type}
                        onChange={(e) => setCurrentExam({...currentExam, type: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        {examTypesList.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Supervisor
                      </label>
                      <input
                        type="text"
                        value={currentExam.supervisor}
                        onChange={(e) => setCurrentExam({...currentExam, supervisor: e.target.value})}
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
                        value={currentExam.status}
                        onChange={(e) => setCurrentExam({...currentExam, status: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        <option value="Upcoming">Upcoming</option>
                        <option value="Ongoing">Ongoing</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                        <option value="Postponed">Postponed</option>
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
                  onClick={handleEditExam}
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

      {/* View Exam Modal */}
      {showViewModal && currentExam && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50">
          <div className="flex items-center justify-center min-h-screen px-4 py-8">
            <div className={`rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto ${
              theme === 'light' ? 'bg-white' : 'bg-gray-900'
            }`}>
              <div className={`sticky top-0 border-b px-6 py-4 flex items-center justify-between z-10 ${
                theme === 'light' ? 'bg-white border-gray-200' : 'bg-gray-900 border-gray-700'
              }`}>
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    theme === 'light'
                      ? 'bg-gradient-to-br from-blue-100 to-blue-200'
                      : 'bg-gradient-to-br from-blue-900/30 to-blue-800/30'
                  }`}>
                    <FileText className={theme === 'light' ? 'text-blue-600' : 'text-blue-400'} size={24} />
                  </div>
                  <div>
                    <h3 className={`text-xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                      {currentExam.name}
                    </h3>
                    <p className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                      {currentExam.subject} • {currentExam.class}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setShowViewModal(false)
                      setShowEditModal(true)
                    }}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${
                      theme === 'light'
                        ? 'bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-100'
                        : 'bg-blue-900/20 text-blue-300 border-blue-800/30 hover:bg-blue-800/30'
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
                  {/* Exam Details */}
                  <div className="space-y-6">
                    <div>
                      <h4 className={`text-lg font-semibold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                        Exam Details
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                            Exam Name
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentExam.name}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                            Subject
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentExam.subject}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                            Class
                          </span>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            theme === 'light'
                              ? 'bg-blue-50 text-blue-700 border border-blue-100'
                              : 'bg-blue-900/30 text-blue-300 border border-blue-800/30'
                          }`}>
                            {currentExam.class}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                            Exam Type
                          </span>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getTypeColor(currentExam.type)}`}>
                            {currentExam.type}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                            Status
                          </span>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(currentExam.status)}`}>
                            {currentExam.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className={`text-lg font-semibold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                        Schedule
                      </h4>
                      <div className="space-y-3">
                        <div className={`flex items-center text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                          <Calendar size={16} className={`mr-2 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`} />
                          <span className={`font-medium mr-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            Date:
                          </span>
                          <span>{currentExam.date}</span>
                        </div>
                        <div className={`flex items-center text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                          <Clock size={16} className={`mr-2 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`} />
                          <span className={`font-medium mr-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            Time:
                          </span>
                          <span>{currentExam.time}</span>
                        </div>
                        <div className={`flex items-center text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                          <MapPin size={16} className={`mr-2 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`} />
                          <span className={`font-medium mr-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            Venue:
                          </span>
                          <span>{currentExam.venue}</span>
                        </div>
                        <div className={`flex items-center text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                          <Users size={16} className={`mr-2 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`} />
                          <span className={`font-medium mr-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            Supervisor:
                          </span>
                          <span>{currentExam.supervisor}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Exam Statistics */}
                  <div className="space-y-6">
                    <div>
                      <h4 className={`text-lg font-semibold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                        Exam Statistics
                      </h4>
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                              Affected Students
                            </span>
                            <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                              {students.filter(s => s.class === currentExam.class).length} Students
                            </span>
                          </div>
                          <div className={`w-full rounded-full h-2 ${
                            theme === 'light' ? 'bg-gray-200' : 'bg-gray-700'
                          }`}>
                            <div className={`h-2 rounded-full ${
                              theme === 'light' ? 'bg-blue-500' : 'bg-blue-400'
                            }`} style={{ width: '100%' }}></div>
                          </div>
                        </div>

                        {currentExam.maxMarks && (
                          <div>
                            <div className="flex justify-between mb-1">
                              <span className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                                Maximum Marks
                              </span>
                              <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                                {currentExam.maxMarks}
                              </span>
                            </div>
                            <div className={`w-full rounded-full h-2 ${
                              theme === 'light' ? 'bg-gray-200' : 'bg-gray-700'
                            }`}>
                              <div 
                                className={`h-2 rounded-full ${
                                  theme === 'light' ? 'bg-green-500' : 'bg-green-400'
                                }`} 
                                style={{ width: '100%' }}
                              ></div>
                            </div>
                          </div>
                        )}

                        {currentExam.passingMarks && (
                          <div>
                            <div className="flex justify-between mb-1">
                              <span className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                                Passing Marks
                              </span>
                              <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                                {currentExam.passingMarks}
                              </span>
                            </div>
                            <div className={`w-full rounded-full h-2 ${
                              theme === 'light' ? 'bg-gray-200' : 'bg-gray-700'
                            }`}>
                              <div 
                                className={`h-2 rounded-full ${
                                  theme === 'light' ? 'bg-green-500' : 'bg-green-400'
                                }`} 
                                style={{ width: `${(currentExam.passingMarks / currentExam.maxMarks) * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Syllabus */}
                    {currentExam.syllabus && (
                      <div>
                        <h4 className={`text-lg font-semibold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                          Syllabus Coverage
                        </h4>
                        <div className={`p-3 rounded-lg border ${
                          theme === 'light' 
                            ? 'bg-gray-50 border-gray-200' 
                            : 'bg-gray-800/50 border-gray-700'
                        }`}>
                          <p className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            {currentExam.syllabus}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <button
                    onClick={() => handleGenerateHallTicket(currentExam)}
                    className={`p-4 border rounded-lg transition-all flex flex-col items-center justify-center ${
                      theme === 'light'
                        ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:from-blue-100 hover:to-blue-200'
                        : 'bg-gradient-to-br from-blue-900/20 to-blue-800/20 border-blue-800/30 hover:from-blue-800/30 hover:to-blue-700/30'
                    }`}
                  >
                    <ClipboardCheck className={theme === 'light' ? 'text-blue-600' : 'text-blue-400'} size={24} />
                    <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                      Hall Tickets
                    </span>
                  </button>
                  <button
                    onClick={handleSendReminders}
                    className={`p-4 border rounded-lg transition-all flex flex-col items-center justify-center ${
                      theme === 'light'
                        ? 'bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200 hover:from-amber-100 hover:to-amber-200'
                        : 'bg-gradient-to-br from-amber-900/20 to-amber-800/20 border-amber-800/30 hover:from-amber-800/30 hover:to-amber-700/30'
                    }`}
                  >
                    <Bell className={theme === 'light' ? 'text-amber-600' : 'text-amber-400'} size={24} />
                    <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                      Send Reminders
                    </span>
                  </button>
                  <button
                    onClick={() => alert('Downloading seating arrangement...')}
                    className={`p-4 border rounded-lg transition-all flex flex-col items-center justify-center ${
                      theme === 'light'
                        ? 'bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:from-green-100 hover:to-green-200'
                        : 'bg-gradient-to-br from-green-900/20 to-green-800/20 border-green-800/30 hover:from-green-800/30 hover:to-green-700/30'
                    }`}
                  >
                    <Download className={theme === 'light' ? 'text-green-600' : 'text-green-400'} size={24} />
                    <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                      Seating Plan
                    </span>
                  </button>
                </div>
              </div>

              <div className={`sticky bottom-0 border-t px-6 py-4 flex justify-end space-x-3 ${
                theme === 'light' ? 'bg-white border-gray-200' : 'bg-gray-900 border-gray-700'
              }`}>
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

export default Exams