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
  CreditCard,
  Mail,
  Phone,
  Calendar,
  ChevronDown,
  User,
  Home,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  Users,
  Receipt,
  Printer,
  Bell,
  BarChart,
  PieChart,
  FileText,
  Save,
  X,
  Wallet
} from 'lucide-react'
import { useData } from '../App'
import { useTheme } from '../contexts/ThemeContext'

const Fees = () => {
  const { students, fees, addFeePayment, updateFeeStatus, addNotification } = useData()
  const { theme, currentColorTheme } = useTheme()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedClass, setSelectedClass] = useState('All Classes')
  const [selectedStatus, setSelectedStatus] = useState('All Status')
  const [selectedMonth, setSelectedMonth] = useState('All Months')
  const [currentPage, setCurrentPage] = useState(1)
  const [showAddPaymentModal, setShowAddPaymentModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showReceiptModal, setShowReceiptModal] = useState(false)
  const [currentStudent, setCurrentStudent] = useState(null)
  const [currentFee, setCurrentFee] = useState(null)
  const [newPayment, setNewPayment] = useState({
    studentId: '',
    amount: '',
    paid: '',
    paymentMethod: 'Cash',
    month: new Date().toLocaleString('default', { month: 'long' }),
    year: new Date().getFullYear().toString(),
    transactionId: '',
    discount: '0',
    lateFee: '0'
  })

  const itemsPerPage = 8
  const classes = ['All Classes', ...new Set(students.map(s => s.class))]
  const statuses = ['All Status', 'Paid', 'Pending', 'Partial', 'Overdue']
  const months = ['All Months', 'January', 'February', 'March', 'April', 'May', 'June', 
    'July', 'August', 'September', 'October', 'November', 'December']
  const years = Array.from({ length: 5 }, (_, i) => (new Date().getFullYear() - i).toString())
  const paymentMethods = ['Cash', 'Credit Card', 'Debit Card', 'Bank Transfer', 'Check', 'Online', 'Mobile Payment']

  const statusColors = {
    Paid: theme === 'light' ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-green-900/30 text-green-300 border border-green-800/30',
    Pending: theme === 'light' ? 'bg-red-100 text-red-800 border border-red-200' : 'bg-red-900/30 text-red-300 border border-red-800/30',
    Partial: theme === 'light' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' : 'bg-yellow-900/30 text-yellow-300 border border-yellow-800/30',
    Overdue: theme === 'light' ? 'bg-red-100 text-red-800 border border-red-200' : 'bg-red-900/30 text-red-300 border border-red-800/30',
  }

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Paid': return <CheckCircle size={16} className={theme === 'light' ? 'text-green-600' : 'text-green-400'} />
      case 'Pending': return <XCircle size={16} className={theme === 'light' ? 'text-red-600' : 'text-red-400'} />
      case 'Partial': return <Clock size={16} className={theme === 'light' ? 'text-yellow-600' : 'text-yellow-400'} />
      default: return <Clock size={16} className={theme === 'light' ? 'text-gray-400' : 'text-gray-500'} />
    }
  }

  // Calculate statistics
  const totalCollected = fees.reduce((sum, fee) => sum + fee.paid, 0)
  const totalPending = fees.reduce((sum, fee) => sum + fee.due, 0)
  const totalAmount = fees.reduce((sum, fee) => sum + fee.amount, 0)
  const collectionRate = totalAmount > 0 ? Math.round((totalCollected / totalAmount) * 100) : 0
  const overdueFees = fees.filter(f => f.status === 'Overdue').length
  const paidFees = fees.filter(f => f.status === 'Paid').length

  // Combine student and fee data
  const studentFees = students.map(student => {
    const studentFees = fees.filter(fee => fee.studentId === student.id)
    const totalPaid = studentFees.reduce((sum, fee) => sum + fee.paid, 0)
    const totalDue = studentFees.reduce((sum, fee) => sum + fee.due, 0)
    const totalAmount = studentFees.reduce((sum, fee) => sum + fee.amount, 0)
    
    let status = 'Pending'
    if (totalDue === 0 && totalPaid > 0) status = 'Paid'
    else if (totalPaid > 0 && totalDue > 0) status = 'Partial'
    else if (totalPaid === 0 && totalDue > 0) status = 'Pending'
    
    // Check for overdue (if due for more than 30 days)
    const latestFee = studentFees[studentFees.length - 1]
    const isOverdue = latestFee && latestFee.due > 0 && 
      new Date() > new Date(new Date(latestFee.date).setDate(new Date(latestFee.date).getDate() + 30))
    
    if (isOverdue && status !== 'Paid') status = 'Overdue'
    
    return {
      ...student,
      totalPaid,
      totalDue,
      totalAmount,
      status,
      fees: studentFees,
      lastPayment: studentFees.length > 0 ? studentFees[studentFees.length - 1] : null
    }
  })

  // Filter student fees
  const filteredStudentFees = studentFees.filter(studentFee => {
    const matchesSearch = searchTerm === '' || 
      studentFee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      studentFee.class.toLowerCase().includes(searchTerm.toLowerCase()) ||
      studentFee.rollNo.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesClass = selectedClass === 'All Classes' || studentFee.class === selectedClass
    const matchesStatus = selectedStatus === 'All Status' || studentFee.status === selectedStatus
    const matchesMonth = selectedMonth === 'All Months' || 
      studentFee.fees.some(f => f.month === selectedMonth)
    
    return matchesSearch && matchesClass && matchesStatus && matchesMonth
  })

  // Pagination
  const totalPages = Math.ceil(filteredStudentFees.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedStudentFees = filteredStudentFees.slice(startIndex, startIndex + itemsPerPage)

  const handleSearch = (e) => {
    setSearchTerm(e.target.value)
    setCurrentPage(1)
  }

  const handleExport = () => {
    const csvContent = [
      ['Student ID', 'Name', 'Class', 'Roll No', 'Total Amount', 'Paid', 'Due', 'Status', 'Last Payment'],
      ...filteredStudentFees.map(sf => [
        sf.id, 
        sf.name, 
        sf.class, 
        sf.rollNo, 
        sf.totalAmount, 
        sf.totalPaid, 
        sf.totalDue, 
        sf.status,
        sf.lastPayment?.date || 'N/A'
      ])
    ].map(row => row.join(',')).join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `fee-report-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    
    addNotification('Fee report exported successfully', 'success')
  }

  const handlePrint = () => {
    window.print()
    addNotification('Printing fee report', 'info')
  }

  const handleAddPayment = () => {
    if (!newPayment.studentId || !newPayment.amount || !newPayment.paid) {
      alert('Please fill in all required fields (Student, Amount, Paid)')
      return
    }

    const paidAmount = parseFloat(newPayment.paid)
    const totalAmount = parseFloat(newPayment.amount)
    const discount = parseFloat(newPayment.discount) || 0
    const lateFee = parseFloat(newPayment.lateFee) || 0

    if (paidAmount > (totalAmount - discount + lateFee)) {
      alert('Paid amount cannot be greater than total amount after adjustments')
      return
    }

    const student = students.find(s => s.id === newPayment.studentId)
    if (!student) {
      alert('Student not found')
      return
    }

    const feeData = {
      studentId: newPayment.studentId,
      student: student.name,
      class: student.class,
      rollNo: student.rollNo,
      amount: totalAmount,
      paid: paidAmount,
      due: totalAmount - paidAmount - discount + lateFee,
      status: paidAmount === totalAmount ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Pending',
      date: new Date().toISOString().split('T')[0],
      paymentMethod: newPayment.paymentMethod,
      invoiceNo: `INV-${Date.now().toString().slice(-6)}`,
      month: newPayment.month,
      year: newPayment.year,
      transactionId: newPayment.transactionId || `TXN${Date.now().toString().slice(-8)}`,
      discount: discount,
      lateFee: lateFee
    }

    addFeePayment(feeData)
    setShowAddPaymentModal(false)
    setNewPayment({
      studentId: '',
      amount: '',
      paid: '',
      paymentMethod: 'Cash',
      month: new Date().toLocaleString('default', { month: 'long' }),
      year: new Date().getFullYear().toString(),
      transactionId: '',
      discount: '0',
      lateFee: '0'
    })
  }

  const handleMarkAsPaid = (studentFee) => {
    if (studentFee.totalDue === 0) {
      alert('No due amount to mark as paid')
      return
    }

    const payment = {
      studentId: studentFee.id,
      amount: studentFee.totalAmount,
      paid: studentFee.totalAmount,
      due: 0,
      status: 'Paid',
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'Cash',
      month: new Date().toLocaleString('default', { month: 'long' }),
      year: new Date().getFullYear().toString(),
      invoiceNo: `INV-${Date.now().toString().slice(-6)}`,
      transactionId: `TXN${Date.now().toString().slice(-8)}`,
      discount: 0,
      lateFee: 0
    }

    addFeePayment(payment)
    addNotification(`Marked ${studentFee.name}'s fees as paid`, 'success')
  }

  const handleSendReminder = (studentFee) => {
    if (studentFee.totalDue === 0) {
      alert('No due amount to send reminder')
      return
    }

    alert(`Reminder sent to ${studentFee.name} for pending fee of $${studentFee.totalDue}`)
    addNotification(`Reminder sent to ${studentFee.name}`, 'info')
  }

  const handleGenerateReceipt = (fee) => {
    setCurrentFee(fee)
    setShowReceiptModal(true)
  }

  const handleViewStudentDetails = (studentFee) => {
    setCurrentStudent(studentFee)
    setShowViewModal(true)
  }

  // Reset form when modal closes
  useEffect(() => {
    if (!showAddPaymentModal) {
      setNewPayment({
        studentId: '',
        amount: '',
        paid: '',
        paymentMethod: 'Cash',
        month: new Date().toLocaleString('default', { month: 'long' }),
        year: new Date().getFullYear().toString(),
        transactionId: '',
        discount: '0',
        lateFee: '0'
      })
    }
  }, [showAddPaymentModal])

  const statsCards = [
    {
      title: 'Total Collected',
      value: `$${totalCollected.toLocaleString()}`,
      change: `${collectionRate}% Collected`,
      icon: <CreditCard className={theme === 'light' ? 'text-green-600' : 'text-green-400'} size={24} />,
      color: theme === 'light' ? 'bg-gradient-to-br from-green-50 to-green-100' : 'bg-gradient-to-br from-green-900/20 to-green-800/20',
      textColor: theme === 'light' ? 'text-green-700' : 'text-green-300',
      trend: 'up'
    },
    {
      title: 'Pending Amount',
      value: `$${totalPending.toLocaleString()}`,
      change: `${overdueFees} Overdue`,
      icon: <Clock className={theme === 'light' ? 'text-red-600' : 'text-red-400'} size={24} />,
      color: theme === 'light' ? 'bg-gradient-to-br from-red-50 to-red-100' : 'bg-gradient-to-br from-red-900/20 to-red-800/20',
      textColor: theme === 'light' ? 'text-red-700' : 'text-red-300',
      trend: 'down'
    },
    {
      title: 'Collection Rate',
      value: `${collectionRate}%`,
      change: `${paidFees} Paid`,
      icon: <TrendingUp className={theme === 'light' ? 'text-blue-600' : 'text-blue-400'} size={24} />,
      color: theme === 'light' ? 'bg-gradient-to-br from-blue-50 to-blue-100' : 'bg-gradient-to-br from-blue-900/20 to-blue-800/20',
      textColor: theme === 'light' ? 'text-blue-700' : 'text-blue-300',
      trend: 'up'
    },
    {
      title: 'Total Students',
      value: students.length.toString(),
      change: `${studentFees.filter(sf => sf.status === 'Paid').length} Fully Paid`,
      icon: <Users className={theme === 'light' ? 'text-purple-600' : 'text-purple-400'} size={24} />,
      color: theme === 'light' ? 'bg-gradient-to-br from-purple-50 to-purple-100' : 'bg-gradient-to-br from-purple-900/20 to-purple-800/20',
      textColor: theme === 'light' ? 'text-purple-700' : 'text-purple-300',
      trend: 'up'
    },
  ]

  return (
    <div className="max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-8 pt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
              Fee Management
            </h2>
            <p className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
              Manage fee collection, payments, and records
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button 
              onClick={handlePrint}
              className={`px-4 py-2.5 border rounded-lg transition-colors text-sm font-medium flex items-center ${
                theme === 'light'
                  ? 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                  : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700'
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
                  : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700'
              }`}
            >
              <Download size={16} className="mr-2" />
              Export
            </button>
            <button 
              onClick={() => setShowAddPaymentModal(true)}
              className={`px-4 py-2.5 text-white rounded-lg transition-all text-sm font-medium shadow-sm flex items-center ${
                theme === 'light'
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700'
                  : 'bg-gradient-to-r from-indigo-700 to-blue-700 hover:from-indigo-800 hover:to-blue-800'
              }`}
            >
              <Plus size={16} className="mr-2" />
              Add Payment
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statsCards.map((card, index) => (
          <div key={index} className={`${card.color} rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300 group ${
            theme === 'light' ? 'border border-gray-100' : 'border border-gray-800'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl transition-transform group-hover:scale-110 ${
                theme === 'light' ? 'bg-white/30' : 'bg-black/20'
              }`}>
                {card.icon}
              </div>
              <div className={`flex items-center text-sm font-medium ${
                card.trend === 'up' 
                  ? theme === 'light' ? 'text-green-600' : 'text-green-400'
                  : theme === 'light' ? 'text-red-600' : 'text-red-400'
              }`}>
                {card.trend === 'up' ? <TrendingUp size={16} className="mr-1" /> : <TrendingDown size={16} className="mr-1" />}
                {card.change}
              </div>
            </div>
            <h3 className={`text-2xl font-bold mb-1 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
              {card.value}
            </h3>
            <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
              {card.title}
            </p>
          </div>
        ))}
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
              placeholder="Search students by name, class, or roll number..."
              value={searchTerm}
              onChange={handleSearch}
              className={`w-full pl-10 pr-4 py-2.5 rounded-lg border-0 focus:ring-2 transition-all text-sm ${
                theme === 'light'
                  ? 'bg-gray-100 focus:ring-indigo-500 focus:bg-white'
                  : 'bg-gray-800 focus:ring-indigo-400 focus:bg-gray-700 text-white'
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
                    ? 'border-gray-300 bg-white text-gray-900 focus:ring-indigo-500'
                    : 'border-gray-700 bg-gray-800 text-gray-100 focus:ring-indigo-400'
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
                    ? 'border-gray-300 bg-white text-gray-900 focus:ring-indigo-500'
                    : 'border-gray-700 bg-gray-800 text-gray-100 focus:ring-indigo-400'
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
              Month
            </label>
            <div className="relative">
              <select
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(e.target.value)
                  setCurrentPage(1)
                }}
                className={`w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:border-transparent ${
                  theme === 'light'
                    ? 'border-gray-300 bg-white text-gray-900 focus:ring-indigo-500'
                    : 'border-gray-700 bg-gray-800 text-gray-100 focus:ring-indigo-400'
                }`}
              >
                {months.map(month => (
                  <option key={month} value={month}>{month}</option>
                ))}
              </select>
              <ChevronDown className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${
                theme === 'light' ? 'text-gray-400' : 'text-gray-500'
              }`} size={16} />
            </div>
          </div>
        </div>
      </div>

      {/* Student Fees Table */}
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
                  Class & Roll No
                </th>
                <th className={`py-4 px-6 text-left text-xs font-semibold uppercase tracking-wider ${
                  theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                }`}>
                  Fee Details
                </th>
                <th className={`py-4 px-6 text-left text-xs font-semibold uppercase tracking-wider ${
                  theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                }`}>
                  Payment Status
                </th>
                <th className={`py-4 px-6 text-left text-xs font-semibold uppercase tracking-wider ${
                  theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                }`}>
                  Last Payment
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
              {paginatedStudentFees.length > 0 ? (
                paginatedStudentFees.map((studentFee) => (
                  <tr key={studentFee.id} className={`transition-colors group ${
                    theme === 'light' ? 'hover:bg-gray-50' : 'hover:bg-gray-800/50'
                  }`}>
                    <td className="py-4 px-6">
                      <div className="flex items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-medium ${
                          theme === 'light'
                            ? 'bg-gradient-to-br from-blue-100 to-blue-200 text-blue-600'
                            : 'bg-gradient-to-br from-blue-900/30 to-blue-800/30 text-blue-400'
                        }`}>
                          {studentFee.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className="ml-4">
                          <div className={`text-sm font-medium ${
                            theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                          }`}>
                            {studentFee.name}
                          </div>
                          <div className={`text-sm ${
                            theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                          }`}>
                            ID: {studentFee.id.slice(-6)}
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
                          {studentFee.class}
                        </span>
                        <div className={`text-sm mt-1 ${
                          theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                        }`}>
                          Roll: {studentFee.rollNo}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>Total:</span>
                          <span className={`font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            ${studentFee.totalAmount}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>Paid:</span>
                          <span className={`font-medium ${theme === 'light' ? 'text-green-600' : 'text-green-400'}`}>
                            ${studentFee.totalPaid}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>Due:</span>
                          <span className={`font-medium ${theme === 'light' ? 'text-red-600' : 'text-red-400'}`}>
                            ${studentFee.totalDue}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center w-fit ${
                          statusColors[studentFee.status]
                        }`}>
                          {getStatusIcon(studentFee.status)}
                          <span className="ml-1">{studentFee.status}</span>
                        </span>
                        <div className={`w-full rounded-full h-1.5 ${
                          theme === 'light' ? 'bg-gray-200' : 'bg-gray-700'
                        }`}>
                          <div 
                            className={`h-1.5 rounded-full ${
                              theme === 'light' ? 'bg-green-500' : 'bg-green-400'
                            }`} 
                            style={{ width: `${(studentFee.totalPaid / studentFee.totalAmount) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      {studentFee.lastPayment ? (
                        <div className="space-y-1">
                          <div className={`text-sm ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            ${studentFee.lastPayment.paid}
                          </div>
                          <div className={`text-xs flex items-center ${
                            theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                          }`}>
                            <Calendar size={12} className="mr-1" />
                            {studentFee.lastPayment.date}
                          </div>
                          <div className={`text-xs ${
                            theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                          }`}>
                            {studentFee.lastPayment.paymentMethod}
                          </div>
                        </div>
                      ) : (
                        <span className={`text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                          No payments yet
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex flex-col space-y-2">
                        {studentFee.totalDue > 0 && (
                          <>
                            <button 
                              onClick={() => handleMarkAsPaid(studentFee)}
                              className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center justify-center ${
                                theme === 'light'
                                  ? 'bg-green-50 hover:bg-green-100 text-green-700'
                                  : 'bg-green-900/30 hover:bg-green-900/50 text-green-400'
                              }`}
                            >
                              <CheckCircle size={14} className="mr-1" />
                              Mark Paid
                            </button>
                            <button 
                              onClick={() => handleSendReminder(studentFee)}
                              className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center justify-center ${
                                theme === 'light'
                                  ? 'bg-blue-50 hover:bg-blue-100 text-blue-700'
                                  : 'bg-blue-900/30 hover:bg-blue-900/50 text-blue-400'
                              }`}
                            >
                              <Bell size={14} className="mr-1" />
                              Send Reminder
                            </button>
                          </>
                        )}
                        <button 
                          onClick={() => handleViewStudentDetails(studentFee)}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center justify-center ${
                            theme === 'light'
                              ? 'bg-purple-50 hover:bg-purple-100 text-purple-700'
                              : 'bg-purple-900/30 hover:bg-purple-900/50 text-purple-400'
                          }`}
                        >
                          <Eye size={14} className="mr-1" />
                          View Details
                        </button>
                        {studentFee.fees.length > 0 && (
                          <button 
                            onClick={() => handleGenerateReceipt(studentFee.fees[studentFee.fees.length - 1])}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center justify-center ${
                              theme === 'light'
                                ? 'bg-amber-50 hover:bg-amber-100 text-amber-700'
                                : 'bg-amber-900/30 hover:bg-amber-900/50 text-amber-400'
                            }`}
                          >
                            <Receipt size={14} className="mr-1" />
                            Receipt
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className={`py-12 text-center ${
                    theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                  }`}>
                    <Wallet size={48} className={`mx-auto mb-4 ${
                      theme === 'light' ? 'text-gray-300' : 'text-gray-600'
                    }`} />
                    <p className="text-lg font-medium">No fee records found</p>
                    <p className="text-sm">Try adjusting your search or filters</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {filteredStudentFees.length > 0 && (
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
                  theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                }`}>{startIndex + 1}-{Math.min(startIndex + itemsPerPage, filteredStudentFees.length)}</span> of{' '}
                <span className={`font-medium ${
                  theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                }`}>{filteredStudentFees.length}</span> students
              </div>
              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className={`px-3 py-1.5 text-sm border rounded-lg transition-colors flex items-center ${
                    currentPage === 1 
                      ? theme === 'light'
                        ? 'border-gray-200 text-gray-400 cursor-not-allowed' 
                        : 'border-gray-700 text-gray-500 cursor-not-allowed'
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
                        : 'border-gray-700 text-gray-500 cursor-not-allowed'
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

      {/* Financial Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Distribution */}
        <div className={`rounded-xl shadow-sm border p-6 ${
          theme === 'light' 
            ? 'bg-white border-gray-200' 
            : 'bg-gray-900 border-gray-700'
        }`}>
          <h3 className={`text-lg font-semibold mb-4 flex items-center ${
            theme === 'light' ? 'text-gray-900' : 'text-gray-100'
          }`}>
            <PieChart className="mr-2" size={20} />
            Payment Distribution
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                  Paid Fees
                </span>
                <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                  ${totalCollected.toLocaleString()} ({collectionRate}%)
                </span>
              </div>
              <div className={`w-full rounded-full h-2 ${
                theme === 'light' ? 'bg-gray-200' : 'bg-gray-700'
              }`}>
                <div className={`h-2 rounded-full ${
                  theme === 'light' ? 'bg-green-500' : 'bg-green-400'
                }`} style={{ width: `${collectionRate}%` }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between mb-1">
                <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                  Partial Payments
                </span>
                <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                  ${fees.filter(f => f.status === 'Partial').reduce((sum, f) => sum + f.paid, 0).toLocaleString()}
                  ({Math.round((fees.filter(f => f.status === 'Partial').reduce((sum, f) => sum + f.paid, 0) / totalAmount) * 100)}%)
                </span>
              </div>
              <div className={`w-full rounded-full h-2 ${
                theme === 'light' ? 'bg-gray-200' : 'bg-gray-700'
              }`}>
                <div className={`h-2 rounded-full ${
                  theme === 'light' ? 'bg-yellow-500' : 'bg-yellow-400'
                }`} style={{ width: `${Math.round((fees.filter(f => f.status === 'Partial').reduce((sum, f) => sum + f.paid, 0) / totalAmount) * 100)}%` }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between mb-1">
                <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                  Pending Fees
                </span>
                <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                  ${totalPending.toLocaleString()} ({Math.round((totalPending / totalAmount) * 100)}%)
                </span>
              </div>
              <div className={`w-full rounded-full h-2 ${
                theme === 'light' ? 'bg-gray-200' : 'bg-gray-700'
              }`}>
                <div className={`h-2 rounded-full ${
                  theme === 'light' ? 'bg-red-500' : 'bg-red-400'
                }`} style={{ width: `${Math.round((totalPending / totalAmount) * 100)}%` }}></div>
              </div>
            </div>
          </div>
          
          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className={`text-center p-3 rounded-lg ${
              theme === 'light' ? 'bg-green-50' : 'bg-green-900/30'
            }`}>
              <CreditCard className={`${theme === 'light' ? 'text-green-600' : 'text-green-400'} mx-auto mb-1`} size={20} />
              <p className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                {collectionRate}%
              </p>
              <p className={`text-xs ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                Collection Rate
              </p>
            </div>
            <div className={`text-center p-3 rounded-lg ${
              theme === 'light' ? 'bg-blue-50' : 'bg-blue-900/30'
            }`}>
              <BarChart className={`${theme === 'light' ? 'text-blue-600' : 'text-blue-400'} mx-auto mb-1`} size={20} />
              <p className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                ${totalAmount.toLocaleString()}
              </p>
              <p className={`text-xs ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                Total Receivable
              </p>
            </div>
            <div className={`text-center p-3 rounded-lg ${
              theme === 'light' ? 'bg-purple-50' : 'bg-purple-900/30'
            }`}>
              <PieChart className={`${theme === 'light' ? 'text-purple-600' : 'text-purple-400'} mx-auto mb-1`} size={20} />
              <p className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                {overdueFees}
              </p>
              <p className={`text-xs ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                Overdue Accounts
              </p>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className={`rounded-xl shadow-sm border p-6 ${
          theme === 'light' 
            ? 'bg-white border-gray-200' 
            : 'bg-gray-900 border-gray-700'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`text-lg font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
              Recent Transactions
            </h3>
            <button 
              onClick={() => setShowAddPaymentModal(true)}
              className={`text-sm font-medium flex items-center ${
                theme === 'light'
                  ? 'text-indigo-600 hover:text-indigo-700'
                  : 'text-indigo-400 hover:text-indigo-300'
              }`}
            >
              <Plus size={16} className="mr-1" />
              Add Payment
            </button>
          </div>
          
          <div className="space-y-4">
            {fees.slice(0, 4).map((fee) => (
              <div key={fee.id} className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                theme === 'light'
                  ? 'border-gray-100 hover:bg-gray-50'
                  : 'border-gray-700 hover:bg-gray-800/50'
              }`}>
                <div className="flex items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    fee.status === 'Paid'
                      ? theme === 'light'
                        ? 'bg-green-100 text-green-600'
                        : 'bg-green-900/30 text-green-400'
                      : fee.status === 'Partial'
                      ? theme === 'light'
                        ? 'bg-yellow-100 text-yellow-600'
                        : 'bg-yellow-900/30 text-yellow-400'
                      : theme === 'light'
                      ? 'bg-red-100 text-red-600'
                      : 'bg-red-900/30 text-red-400'
                  }`}>
                    {getStatusIcon(fee.status)}
                  </div>
                  <div className="ml-3">
                    <h4 className={`font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                      {fee.student}
                    </h4>
                    <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                      {fee.class} • {fee.date}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-medium ${
                    fee.status === 'Paid'
                      ? theme === 'light' ? 'text-green-600' : 'text-green-400'
                      : fee.status === 'Partial'
                      ? theme === 'light' ? 'text-yellow-600' : 'text-yellow-400'
                      : theme === 'light' ? 'text-red-600' : 'text-red-400'
                  }`}>
                    ${fee.paid}
                  </p>
                  <p className={`text-xs ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                    {fee.paymentMethod} • {fee.invoiceNo}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Payment Modal */}
      {showAddPaymentModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50">
          <div className="flex items-center justify-center min-h-screen px-4 py-8">
            <div className={`rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto ${
              theme === 'light' ? 'bg-white' : 'bg-gray-900'
            }`}>
              {/* Modal Header */}
              <div className={`sticky top-0 border-b px-6 py-4 flex items-center justify-between z-10 ${
                theme === 'light' ? 'bg-white border-gray-200' : 'bg-gray-900 border-gray-700'
              }`}>
                <div>
                  <h3 className={`text-xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                    Add New Payment
                  </h3>
                  <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    Record a new fee payment
                  </p>
                </div>
                <button
                  onClick={() => setShowAddPaymentModal(false)}
                  className={`p-2 rounded-lg transition-colors ${
                    theme === 'light' ? 'hover:bg-gray-100' : 'hover:bg-gray-800'
                  }`}
                >
                  <X size={20} className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'} />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6">
                <div className="space-y-6">
                  {/* Student Selection */}
                  <div>
                    <label className={`block text-sm font-medium mb-1 ${
                      theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                    }`}>
                      Select Student <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={newPayment.studentId}
                      onChange={(e) => setNewPayment({...newPayment, studentId: e.target.value})}
                      className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                        theme === 'light'
                          ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                          : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                      }`}
                      required
                    >
                      <option value="">Select a student</option>
                      {students.map(student => (
                        <option key={student.id} value={student.id}>
                          {student.name} - {student.class} (Roll: {student.rollNo})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Payment Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Total Amount ($) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        value={newPayment.amount}
                        onChange={(e) => setNewPayment({...newPayment, amount: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="500"
                        required
                      />
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Amount Paid ($) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        value={newPayment.paid}
                        onChange={(e) => setNewPayment({...newPayment, paid: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="500"
                        required
                      />
                    </div>
                  </div>

                  {/* Adjustments */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Discount ($)
                      </label>
                      <input
                        type="number"
                        value={newPayment.discount}
                        onChange={(e) => setNewPayment({...newPayment, discount: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="0"
                        min="0"
                      />
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Late Fee ($)
                      </label>
                      <input
                        type="number"
                        value={newPayment.lateFee}
                        onChange={(e) => setNewPayment({...newPayment, lateFee: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="0"
                        min="0"
                      />
                    </div>
                  </div>

                  {/* Payment Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Payment Method
                      </label>
                      <select
                        value={newPayment.paymentMethod}
                        onChange={(e) => setNewPayment({...newPayment, paymentMethod: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        {paymentMethods.map(method => (
                          <option key={method} value={method}>{method}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Transaction ID
                      </label>
                      <input
                        type="text"
                        value={newPayment.transactionId}
                        onChange={(e) => setNewPayment({...newPayment, transactionId: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                        placeholder="TXN123456"
                      />
                    </div>
                  </div>

                  {/* Month and Year */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Month
                      </label>
                      <select
                        value={newPayment.month}
                        onChange={(e) => setNewPayment({...newPayment, month: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        {months.filter(m => m !== 'All Months').map(month => (
                          <option key={month} value={month}>{month}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${
                        theme === 'light' ? 'text-gray-700' : 'text-gray-300'
                      }`}>
                        Year
                      </label>
                      <select
                        value={newPayment.year}
                        onChange={(e) => setNewPayment({...newPayment, year: e.target.value})}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                          theme === 'light'
                            ? 'border-gray-300 focus:ring-indigo-500 text-gray-900 bg-white'
                            : 'border-gray-700 focus:ring-indigo-400 text-gray-100 bg-gray-800'
                        }`}
                      >
                        {years.map(year => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className={`p-4 rounded-lg border ${
                    theme === 'light' 
                      ? 'bg-gray-50 border-gray-200' 
                      : 'bg-gray-800/50 border-gray-700'
                  }`}>
                    <h4 className={`text-sm font-medium mb-3 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Payment Summary
                    </h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>Total Amount:</span>
                        <span className={`font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                          ${newPayment.amount || 0}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>Discount:</span>
                        <span className={theme === 'light' ? 'text-green-600' : 'text-green-400'}>
                          -${newPayment.discount || 0}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>Late Fee:</span>
                        <span className={theme === 'light' ? 'text-red-600' : 'text-red-400'}>
                          +${newPayment.lateFee || 0}
                        </span>
                      </div>
                      <div className={`border-t pt-2 ${
                        theme === 'light' ? 'border-gray-200' : 'border-gray-700'
                      }`}>
                        <div className={`flex justify-between font-medium ${
                          theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                        }`}>
                          <span>Net Amount:</span>
                          <span>${(parseFloat(newPayment.amount || 0) - parseFloat(newPayment.discount || 0) + parseFloat(newPayment.lateFee || 0)).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className={`sticky bottom-0 border-t px-6 py-4 flex justify-end space-x-3 ${
                theme === 'light' ? 'bg-white border-gray-200' : 'bg-gray-900 border-gray-700'
              }`}>
                <button
                  onClick={() => setShowAddPaymentModal(false)}
                  className={`px-4 py-2 border rounded-lg transition-colors ${
                    theme === 'light'
                      ? 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      : 'border-gray-600 text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddPayment}
                  className={`px-4 py-2 text-white rounded-lg transition-all flex items-center ${
                    theme === 'light'
                      ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700'
                      : 'bg-gradient-to-r from-indigo-700 to-blue-700 hover:from-indigo-800 hover:to-blue-800'
                  }`}
                >
                  <Save size={16} className="mr-2" />
                  Record Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Student Details Modal */}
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
                      {currentStudent.class} • Roll: {currentStudent.rollNo}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setCurrentStudent(null)
                      setShowAddPaymentModal(true)
                    }}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                      theme === 'light'
                        ? 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                        : 'bg-blue-900/30 text-blue-400 hover:bg-blue-900/50'
                    }`}
                  >
                    Add Payment
                  </button>
                  <button
                    onClick={() => setShowViewModal(false)}
                    className={`p-2 rounded-lg transition-colors ${
                      theme === 'light' ? 'hover:bg-gray-100' : 'hover:bg-gray-800'
                    }`}
                  >
                    <X size={20} className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'} />
                  </button>
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Student Information */}
                  <div className="space-y-6">
                    <div>
                      <h4 className={`text-lg font-semibold mb-4 ${
                        theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                      }`}>
                        Student Information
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
                            Email
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentStudent.email}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Phone
                          </span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            {currentStudent.phone}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Guardian Information */}
                    <div>
                      <h4 className={`text-lg font-semibold mb-4 ${
                        theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                      }`}>
                        Guardian Information
                      </h4>
                      <div className="space-y-2">
                        <div className="text-sm">
                          <span className={`font-medium mr-2 ${
                            theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                          }`}>
                            Name:
                          </span>
                          <span className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
                            {currentStudent.guardianName || 'N/A'}
                          </span>
                        </div>
                        <div className="text-sm">
                          <span className={`font-medium mr-2 ${
                            theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                          }`}>
                            Phone:
                          </span>
                          <span className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
                            {currentStudent.guardianPhone || 'N/A'}
                          </span>
                        </div>
                        <div className="text-sm">
                          <span className={`font-medium mr-2 ${
                            theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                          }`}>
                            Email:
                          </span>
                          <span className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
                            {currentStudent.guardianEmail || 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Fee Summary */}
                  <div className="space-y-6">
                    <div>
                      <h4 className={`text-lg font-semibold mb-4 ${
                        theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                      }`}>
                        Fee Summary
                      </h4>
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className={`p-3 rounded-lg ${
                            theme === 'light' ? 'bg-gray-50' : 'bg-gray-800/50'
                          }`}>
                            <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                              Total Amount
                            </div>
                            <div className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                              ${currentStudent.totalAmount}
                            </div>
                          </div>
                          <div className={`p-3 rounded-lg ${
                            theme === 'light' ? 'bg-green-50' : 'bg-green-900/30'
                          }`}>
                            <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                              Total Paid
                            </div>
                            <div className={`text-2xl font-bold ${theme === 'light' ? 'text-green-600' : 'text-green-400'}`}>
                              ${currentStudent.totalPaid}
                            </div>
                          </div>
                          <div className={`p-3 rounded-lg ${
                            theme === 'light' ? 'bg-red-50' : 'bg-red-900/30'
                          }`}>
                            <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                              Total Due
                            </div>
                            <div className={`text-2xl font-bold ${theme === 'light' ? 'text-red-600' : 'text-red-400'}`}>
                              ${currentStudent.totalDue}
                            </div>
                          </div>
                          <div className={`p-3 rounded-lg ${statusColors[currentStudent.status]}`}>
                            <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                              Status
                            </div>
                            <div className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                              {currentStudent.status}
                            </div>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                              Payment Progress
                            </span>
                            <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                              {Math.round((currentStudent.totalPaid / currentStudent.totalAmount) * 100)}%
                            </span>
                          </div>
                          <div className={`w-full rounded-full h-2.5 ${
                            theme === 'light' ? 'bg-gray-200' : 'bg-gray-700'
                          }`}>
                            <div 
                              className={`h-2.5 rounded-full ${
                                theme === 'light' ? 'bg-green-500' : 'bg-green-400'
                              }`} 
                              style={{ width: `${(currentStudent.totalPaid / currentStudent.totalAmount) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div>
                      <h4 className={`text-lg font-semibold mb-4 ${
                        theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                      }`}>
                        Quick Actions
                      </h4>
                      <div className="grid grid-cols-2 gap-3">
                        {currentStudent.totalDue > 0 && (
                          <>
                            <button 
                              onClick={() => handleMarkAsPaid(currentStudent)}
                              className={`p-3 border rounded-lg transition-colors flex flex-col items-center justify-center ${
                                theme === 'light'
                                  ? 'bg-green-50 hover:bg-green-100 border-green-200'
                                  : 'bg-green-900/30 hover:bg-green-900/50 border-green-800/30'
                              }`}
                            >
                              <CheckCircle className={theme === 'light' ? 'text-green-600' : 'text-green-400'} size={20} />
                              <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                                Mark Paid
                              </span>
                            </button>
                            <button 
                              onClick={() => handleSendReminder(currentStudent)}
                              className={`p-3 border rounded-lg transition-colors flex flex-col items-center justify-center ${
                                theme === 'light'
                                  ? 'bg-blue-50 hover:bg-blue-100 border-blue-200'
                                  : 'bg-blue-900/30 hover:bg-blue-900/50 border-blue-800/30'
                              }`}
                            >
                              <Bell className={theme === 'light' ? 'text-blue-600' : 'text-blue-400'} size={20} />
                              <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                                Send Reminder
                              </span>
                            </button>
                          </>
                        )}
                        <button 
                          onClick={() => {
                            setShowViewModal(false)
                            setShowAddPaymentModal(true)
                            setNewPayment(prev => ({
                              ...prev,
                              studentId: currentStudent.id,
                              amount: currentStudent.totalAmount.toString(),
                              paid: currentStudent.totalDue.toString()
                            }))
                          }}
                          className={`p-3 border rounded-lg transition-colors flex flex-col items-center justify-center ${
                            theme === 'light'
                              ? 'bg-purple-50 hover:bg-purple-100 border-purple-200'
                              : 'bg-purple-900/30 hover:bg-purple-900/50 border-purple-800/30'
                          }`}
                        >
                          <CreditCard className={theme === 'light' ? 'text-purple-600' : 'text-purple-400'} size={20} />
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                            Add Payment
                          </span>
                        </button>
                        {currentStudent.fees.length > 0 && (
                          <button 
                            onClick={() => handleGenerateReceipt(currentStudent.fees[currentStudent.fees.length - 1])}
                            className={`p-3 border rounded-lg transition-colors flex flex-col items-center justify-center ${
                              theme === 'light'
                                ? 'bg-amber-50 hover:bg-amber-100 border-amber-200'
                                : 'bg-amber-900/30 hover:bg-amber-900/50 border-amber-800/30'
                            }`}
                          >
                            <Receipt className={theme === 'light' ? 'text-amber-600' : 'text-amber-400'} size={20} />
                            <span className={`text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                              View Receipt
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment History */}
                {currentStudent.fees && currentStudent.fees.length > 0 && (
                  <div className="mt-6">
                    <h4 className={`text-lg font-semibold mb-4 ${
                      theme === 'light' ? 'text-gray-900' : 'text-gray-100'
                    }`}>
                      Payment History
                    </h4>
                    <div className={`rounded-lg border overflow-hidden ${
                      theme === 'light' 
                        ? 'bg-gray-50 border-gray-200' 
                        : 'bg-gray-800/50 border-gray-700'
                    }`}>
                      <table className="w-full">
                        <thead>
                          <tr className={theme === 'light' ? 'bg-gray-100' : 'bg-gray-800'}>
                            <th className={`py-3 px-4 text-left text-xs font-medium uppercase ${
                              theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                            }`}>
                              Date
                            </th>
                            <th className={`py-3 px-4 text-left text-xs font-medium uppercase ${
                              theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                            }`}>
                              Invoice No
                            </th>
                            <th className={`py-3 px-4 text-left text-xs font-medium uppercase ${
                              theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                            }`}>
                              Amount
                            </th>
                            <th className={`py-3 px-4 text-left text-xs font-medium uppercase ${
                              theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                            }`}>
                              Paid
                            </th>
                            <th className={`py-3 px-4 text-left text-xs font-medium uppercase ${
                              theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                            }`}>
                              Method
                            </th>
                            <th className={`py-3 px-4 text-left text-xs font-medium uppercase ${
                              theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                            }`}>
                              Status
                            </th>
                            <th className={`py-3 px-4 text-left text-xs font-medium uppercase ${
                              theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                            }`}>
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className={`divide-y ${
                          theme === 'light' ? 'divide-gray-200' : 'divide-gray-700'
                        }`}>
                          {currentStudent.fees.map((fee) => (
                            <tr key={fee.id} className={theme === 'light' ? 'hover:bg-white' : 'hover:bg-gray-800/70'}>
                              <td className={`py-3 px-4 text-sm ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                                {fee.date}
                              </td>
                              <td className={`py-3 px-4 text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                {fee.invoiceNo}
                              </td>
                              <td className={`py-3 px-4 text-sm font-medium ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                                ${fee.amount}
                              </td>
                              <td className={`py-3 px-4 text-sm font-medium ${theme === 'light' ? 'text-green-600' : 'text-green-400'}`}>
                                ${fee.paid}
                              </td>
                              <td className={`py-3 px-4 text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                {fee.paymentMethod}
                              </td>
                              <td className="py-3 px-4">
                                <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[fee.status]}`}>
                                  {fee.status}
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <button 
                                  onClick={() => handleGenerateReceipt(fee)}
                                  className={`text-sm ${
                                    theme === 'light'
                                      ? 'text-indigo-600 hover:text-indigo-700'
                                      : 'text-indigo-400 hover:text-indigo-300'
                                  }`}
                                >
                                  View Receipt
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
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

      {/* Receipt Modal */}
      {showReceiptModal && currentFee && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50">
          <div className="flex items-center justify-center min-h-screen px-4 py-8">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto" id="receipt">
              <div className="p-6">
                {/* Receipt Header */}
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">School Management System</h2>
                  <p className="text-gray-600">123 Education Street, Academic City</p>
                  <p className="text-gray-600">Phone: +1 (555) 123-4567 | Email: info@school.edu</p>
                </div>

                {/* Receipt Title */}
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-gray-900">FEE PAYMENT RECEIPT</h3>
                  <div className="inline-block mt-2 px-4 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                    {currentFee.status}
                  </div>
                </div>

                {/* Receipt Details */}
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">Receipt No:</span>
                    <span className="font-medium">{currentFee.invoiceNo}</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">Date:</span>
                    <span className="font-medium">{currentFee.date}</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">Transaction ID:</span>
                    <span className="font-medium">{currentFee.transactionId}</span>
                  </div>
                </div>

                {/* Student Information */}
                <div className="bg-gray-50 p-4 rounded-lg mb-6">
                  <h4 className="font-semibold text-gray-900 mb-2">Student Information</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-600">Name:</span>
                      <p className="font-medium">{currentFee.student}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Class:</span>
                      <p className="font-medium">{currentFee.class}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Roll No:</span>
                      <p className="font-medium">{currentFee.rollNo}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Month:</span>
                      <p className="font-medium">{currentFee.month} {currentFee.year}</p>
                    </div>
                  </div>
                </div>

                {/* Payment Breakdown */}
                <div className="mb-6">
                  <h4 className="font-semibold text-gray-900 mb-3">Payment Details</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Amount:</span>
                      <span className="font-medium">${currentFee.amount}</span>
                    </div>
                    {currentFee.discount > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Discount:</span>
                        <span>-${currentFee.discount}</span>
                      </div>
                    )}
                    {currentFee.lateFee > 0 && (
                      <div className="flex justify-between text-red-600">
                        <span>Late Fee:</span>
                        <span>+${currentFee.lateFee}</span>
                      </div>
                    )}
                    <div className="border-t border-gray-200 pt-2">
                      <div className="flex justify-between font-bold">
                        <span>Amount Paid:</span>
                        <span className="text-green-600">${currentFee.paid}</span>
                      </div>
                    </div>
                    {currentFee.due > 0 && (
                      <div className="flex justify-between font-bold">
                        <span>Remaining Due:</span>
                        <span className="text-red-600">${currentFee.due}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Payment Method */}
                <div className="mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Payment Method:</span>
                    <span className="font-medium">{currentFee.paymentMethod}</span>
                  </div>
                </div>

                {/* Authorization */}
                <div className="text-center border-t border-gray-200 pt-6">
                  <p className="text-gray-600 mb-2">Authorized Signature</p>
                  <div className="h-0.5 w-32 bg-gray-300 mx-auto mb-2"></div>
                  <p className="text-sm text-gray-500">School Management System</p>
                  <p className="text-sm text-gray-500">This is a computer generated receipt</p>
                </div>
              </div>

              <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-center space-x-3">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-lg hover:from-indigo-700 hover:to-blue-700 transition-all flex items-center"
                >
                  <Printer size={16} className="mr-2" />
                  Print Receipt
                </button>
                <button
                  onClick={() => setShowReceiptModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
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

export default Fees