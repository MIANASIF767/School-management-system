import { useState, useEffect, createContext, useContext } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from './contexts/ThemeContext'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Students from './pages/Students'
import Teachers from './pages/Teachers'
import Classes from './pages/Classes'
import Attendance from './pages/Attendance'
import Exams from './pages/Exams'
import Fees from './pages/Fees'
import Settings from './pages/Settings'
import Profile from './pages/Profile'
import Login from './components/Login'
import Signup from './components/Signup'
import { useTheme } from './contexts/ThemeContext'

// Create context for data sharing
const DataContext = createContext()
const AuthContext = createContext()

export const useData = () => useContext(DataContext)
export const useAuth = () => useContext(AuthContext)

// Helper function to generate unique ID
const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2)

// Initial mock data
const initialStudents = [
  { 
    id: generateId(), 
    name: 'Alex Johnson', 
    firstName: 'Alex',
    lastName: 'Johnson',
    class: '10-A', 
    rollNo: '2024001', 
    status: 'Active', 
    email: 'alex@school.edu', 
    phone: '+1 234 567 8900', 
    dob: '2008-05-15',
    gender: 'Male',
    address: '123 Main St, New York, NY',
    guardianName: 'John Johnson',
    guardianPhone: '+1 234 567 8999',
    guardianEmail: 'john@email.com',
    enrollment: '2024-01-15',
    attendance: { present: 45, total: 50, percentage: 90 },
    grades: { math: 85, science: 92, english: 88, history: 78, computer: 95 },
    bloodGroup: 'O+',
    allergies: 'None',
    emergencyContact: '+1 234 567 8000'
  },
  { 
    id: generateId(), 
    name: 'Sarah Williams', 
    firstName: 'Sarah',
    lastName: 'Williams',
    class: '11-B', 
    rollNo: '2024002', 
    status: 'Active', 
    email: 'sarah@school.edu', 
    phone: '+1 234 567 8901', 
    dob: '2007-08-22',
    gender: 'Female',
    address: '456 Oak Ave, Boston, MA',
    guardianName: 'Robert Williams',
    guardianPhone: '+1 234 567 8998',
    guardianEmail: 'robert@email.com',
    enrollment: '2024-01-10',
    attendance: { present: 48, total: 50, percentage: 96 },
    grades: { math: 92, science: 95, english: 90, history: 88, computer: 94 },
    bloodGroup: 'A+',
    allergies: 'Peanuts',
    emergencyContact: '+1 234 567 8001'
  },
]

const initialTeachers = [
  { 
    id: generateId(), 
    name: 'Dr. Sarah Johnson', 
    firstName: 'Sarah',
    lastName: 'Johnson',
    subject: 'Mathematics', 
    experience: '10 years', 
    email: 'sarah@school.edu', 
    phone: '+1 234 567 8910', 
    dob: '1985-03-14',
    gender: 'Female',
    address: '789 Pine Rd, Chicago, IL',
    cnic: '12345-6789012-3',
    qualification: 'PhD in Mathematics',
    joining: '2018-06-15', 
    salary: 75000,
    rating: 4.8,
    classes: ['10-A', '11-B'],
    emergencyContact: '+1 234 567 8909',
    bankAccount: '1234567890',
    iban: 'US12345678901234567890'
  },
  { 
    id: generateId(), 
    name: 'Prof. Michael Chen', 
    firstName: 'Michael',
    lastName: 'Chen',
    subject: 'Physics', 
    experience: '8 years', 
    email: 'michael@school.edu', 
    phone: '+1 234 567 8911', 
    dob: '1988-11-30',
    gender: 'Male',
    address: '321 Elm St, San Francisco, CA',
    cnic: '23456-7890123-4',
    qualification: 'MSc in Physics',
    joining: '2019-03-22', 
    salary: 72000,
    rating: 4.9,
    classes: ['11-B', '12-A'],
    emergencyContact: '+1 234 567 8912',
    bankAccount: '0987654321',
    iban: 'US09876543210987654321'
  },
]

const initialClasses = [
  { 
    id: generateId(), 
    name: '10-A', 
    grade: '10', 
    teacher: 'Dr. Sarah Johnson', 
    teacherId: null,
    students: 45, 
    capacity: 50, 
    status: 'Active', 
    subject: 'Mathematics', 
    schedule: 'Mon-Fri, 8:00 AM - 3:00 PM',
    room: 'Room 101',
    floor: '1st Floor',
    section: 'A',
    year: '2024',
    timetable: [
      { day: 'Monday', subjects: ['Math', 'Science', 'English'] },
      { day: 'Tuesday', subjects: ['Physics', 'Chemistry', 'History'] }
    ]
  },
]

const initialAttendance = [
  { id: generateId(), studentId: initialStudents[0].id, studentName: 'Alex Johnson', date: '2024-03-15', status: 'present', time: '8:05 AM', class: '10-A' },
  { id: generateId(), studentId: initialStudents[1].id, studentName: 'Sarah Williams', date: '2024-03-15', status: 'present', time: '8:00 AM', class: '11-B' },
]

const initialExams = [
  { 
    id: generateId(), 
    name: 'Mid-Term Examination', 
    subject: 'Mathematics', 
    class: '10-A', 
    date: '2024-03-15',
    time: '10:00 AM - 1:00 PM',
    type: 'Written',
    status: 'Completed',
    totalStudents: 45,
    venue: 'Room 101',
    supervisor: 'Dr. Sarah Johnson',
    syllabus: 'Chapters 1-5',
    maxMarks: 100,
    passingMarks: 40
  },
]

const initialFees = [
  { 
    id: generateId(), 
    studentId: initialStudents[0].id,
    student: 'Alex Johnson', 
    class: '10-A', 
    rollNo: '2024001', 
    amount: 500,
    paid: 500,
    due: 0,
    status: 'Paid',
    date: '2024-03-15',
    paymentMethod: 'Credit Card',
    invoiceNo: 'INV-2024-001',
    month: 'March',
    year: '2024',
    transactionId: 'TXN001',
    lateFee: 0,
    discount: 0
  },
]

// Layout Component
const Layout = ({ children, sidebarOpen, setSidebarOpen }) => {
  const { isAuthenticated } = useAuth()
  const { theme } = useTheme()
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  
  return (
    <div className={`min-h-screen transition-colors duration-200 ${
      theme === 'light' ? 'bg-gray-50' : 'bg-gray-900'
    }`}>
      <Navbar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      
      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div
          className={`fixed inset-0 z-30 lg:hidden ${
            theme === 'light' ? 'bg-gray-900 bg-opacity-50' : 'bg-black bg-opacity-70'
          }`}
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Main Content */}
      <main className="lg:ml-64 pt-16 px-4 pb-8 min-h-screen">
        <div className={`max-w-7xl mx-auto rounded-xl p-6 ${
          theme === 'light' ? 'bg-white' : 'bg-gray-800'
        }`}>
          {children}
        </div>
      </main>
    </div>
  )
}

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [students, setStudents] = useState(initialStudents)
  const [teachers, setTeachers] = useState(initialTeachers)
  const [classes, setClasses] = useState(initialClasses)
  const [attendance, setAttendance] = useState(initialAttendance)
  const [exams, setExams] = useState(initialExams)
  const [fees, setFees] = useState(initialFees)
  const [notifications, setNotifications] = useState([])
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    // Check localStorage for saved auth state
    const savedAuth = localStorage.getItem('isAuthenticated')
    return savedAuth === 'true'
  })
  const [user, setUser] = useState(() => {
    // Check localStorage for saved user
    const savedUser = localStorage.getItem('user')
    return savedUser ? JSON.parse(savedUser) : null
  })

  // Login function
  const handleLogin = (email, password) => {
    // Get registered users from localStorage
    const savedUsers = localStorage.getItem('registeredUsers')
    const registeredUsers = savedUsers ? JSON.parse(savedUsers) : []
    
    // Demo credentials
    const demoCredentials = {
      'admin@school.edu': { password: 'admin123', name: 'Admin User', role: 'admin' },
      'teacher@school.edu': { password: 'teacher123', name: 'Demo Teacher', role: 'teacher' },
      'student@school.edu': { password: 'student123', name: 'Demo Student', role: 'student' }
    }

    // Check demo credentials first
    if (demoCredentials[email] && demoCredentials[email].password === password) {
      const userData = {
        email,
        name: demoCredentials[email].name,
        role: demoCredentials[email].role
      }
      
      setIsAuthenticated(true)
      setUser(userData)
      localStorage.setItem('isAuthenticated', 'true')
      localStorage.setItem('user', JSON.stringify(userData))
      
      return { success: true, user: userData }
    }
    
    // Check registered users
    const foundUser = registeredUsers.find(user => 
      user.email === email && user.password === password
    )

    if (foundUser) {
      const userData = {
        email,
        name: foundUser.name,
        role: foundUser.role
      }
      
      setIsAuthenticated(true)
      setUser(userData)
      localStorage.setItem('isAuthenticated', 'true')
      localStorage.setItem('user', JSON.stringify(userData))
      
      return { success: true, user: userData }
    }
    
    return { success: false, message: 'Invalid email or password' }
  }

  // Signup function
  const handleSignup = (userData) => {
    // Get existing registered users from localStorage
    const savedUsers = localStorage.getItem('registeredUsers')
    const registeredUsers = savedUsers ? JSON.parse(savedUsers) : []
    
    // Check if user already exists
    if (registeredUsers.find(u => u.email === userData.email)) {
      return { success: false, message: 'Email already registered' }
    }
    
    const newUser = {
      email: userData.email,
      password: userData.password,
      name: userData.name || `${userData.firstName} ${userData.lastName}`,
      role: userData.role || 'pending'
    }
    
    // Save new user to registered users
    const updatedUsers = [...registeredUsers, newUser]
    localStorage.setItem('registeredUsers', JSON.stringify(updatedUsers))
    
    // Auto-login after signup
    const userDataForSession = {
      email: newUser.email,
      name: newUser.name,
      role: newUser.role
    }
    
    setIsAuthenticated(true)
    setUser(userDataForSession)
    
    // Save to localStorage
    localStorage.setItem('isAuthenticated', 'true')
    localStorage.setItem('user', JSON.stringify(userDataForSession))
    
    // Add notification about admin approval
    addNotification(`Welcome ${newUser.name}! Your account is pending admin approval.`, 'info')
    
    return { success: true, user: newUser }
  }

  // Logout function
  const handleLogout = () => {
    setIsAuthenticated(false)
    setUser(null)
    localStorage.removeItem('isAuthenticated')
    localStorage.removeItem('user')
  }

  // Data manipulation functions
  const addStudent = (studentData) => {
    const newStudent = { 
      ...studentData, 
      id: generateId(),
      name: `${studentData.firstName} ${studentData.lastName}`,
      enrollment: new Date().toISOString().split('T')[0],
      attendance: { present: 0, total: 0, percentage: 0 },
      grades: { math: 0, science: 0, english: 0, history: 0, computer: 0 }
    }
    setStudents([...students, newStudent])
    
    // Add notification
    addNotification(`New student added: ${newStudent.name}`, 'success')
    return newStudent
  }

  const updateStudent = (id, updates) => {
    setStudents(students.map(s => s.id === id ? { ...s, ...updates, name: `${updates.firstName || s.firstName} ${updates.lastName || s.lastName}` } : s))
    addNotification(`Student updated: ${updates.firstName} ${updates.lastName}`, 'info')
  }

  const deleteStudent = (id) => {
    const student = students.find(s => s.id === id)
    setStudents(students.filter(s => s.id !== id))
    addNotification(`Student deleted: ${student?.name}`, 'warning')
  }

  const addTeacher = (teacherData) => {
    const newTeacher = { 
      ...teacherData, 
      id: generateId(),
      name: `${teacherData.firstName} ${teacherData.lastName}`,
      joining: new Date().toISOString().split('T')[0],
      rating: 4.5,
      classes: []
    }
    setTeachers([...teachers, newTeacher])
    addNotification(`New teacher added: ${newTeacher.name}`, 'success')
    return newTeacher
  }

  const updateTeacher = (id, updates) => {
    setTeachers(teachers.map(t => t.id === id ? { ...t, ...updates, name: `${updates.firstName || t.firstName} ${updates.lastName || t.lastName}` } : t))
    addNotification(`Teacher updated: ${updates.firstName} ${updates.lastName}`, 'info')
  }

  const deleteTeacher = (id) => {
    const teacher = teachers.find(t => t.id === id)
    setTeachers(teachers.filter(t => t.id !== id))
    addNotification(`Teacher deleted: ${teacher?.name}`, 'warning')
  }

  const addClass = (classData) => {
    const newClass = { 
      ...classData, 
      id: generateId(),
      students: 0,
      status: 'Active'
    }
    setClasses([...classes, newClass])
    addNotification(`New class added: ${newClass.name}`, 'success')
    return newClass
  }

  const updateClass = (id, updates) => {
    setClasses(classes.map(c => c.id === id ? { ...c, ...updates } : c))
    addNotification(`Class updated: ${updates.name}`, 'info')
  }

  const deleteClass = (id) => {
    const classToDelete = classes.find(c => c.id === id)
    setClasses(classes.filter(c => c.id !== id))
    addNotification(`Class deleted: ${classToDelete?.name}`, 'warning')
  }

  const updateAttendance = (studentId, date, status, className) => {
    const existing = attendance.find(a => a.studentId === studentId && a.date === date)
    const student = students.find(s => s.id === studentId)
    
    if (existing) {
      setAttendance(attendance.map(a => 
        a.id === existing.id ? { 
          ...a, 
          status, 
          time: status === 'absent' ? null : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
        } : a
      ))
    } else {
      const newAttendance = {
        id: generateId(),
        studentId,
        studentName: student?.name || 'Unknown',
        date,
        status,
        time: status === 'absent' ? null : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        class: className
      }
      setAttendance([...attendance, newAttendance])
    }
    
    addNotification(`Attendance marked: ${student?.name} - ${status}`, 'info')
  }

  const addExam = (examData) => {
    const newExam = { 
      ...examData, 
      id: generateId(),
      status: 'Upcoming'
    }
    setExams([...exams, newExam])
    addNotification(`New exam scheduled: ${newExam.name}`, 'success')
    return newExam
  }

  const updateExam = (id, updates) => {
    setExams(exams.map(e => e.id === id ? { ...e, ...updates } : e))
    addNotification(`Exam updated: ${updates.name}`, 'info')
  }

  const deleteExam = (id) => {
    const exam = exams.find(e => e.id === id)
    setExams(exams.filter(e => e.id !== id))
    addNotification(`Exam deleted: ${exam?.name}`, 'warning')
  }

  const addFeePayment = (feeData) => {
    const newFee = { 
      ...feeData, 
      id: generateId(),
      status: feeData.paid === feeData.amount ? 'Paid' : feeData.paid > 0 ? 'Partial' : 'Pending',
      due: feeData.amount - feeData.paid
    }
    setFees([...fees, newFee])
    addNotification(`Fee payment recorded: ${newFee.student} - $${newFee.paid}`, 'success')
    return newFee
  }

  const updateFeeStatus = (id, status, paid) => {
    const fee = fees.find(f => f.id === id)
    setFees(fees.map(f => f.id === id ? { 
      ...f, 
      status, 
      paid, 
      due: f.amount - paid 
    } : f))
    addNotification(`Fee status updated: ${fee?.student} - ${status}`, 'info')
  }

  const addNotification = (message, type = 'info') => {
    const newNotification = {
      id: generateId(),
      message,
      type,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toLocaleDateString(),
      read: false
    }
    setNotifications(prev => [newNotification, ...prev].slice(0, 10)) // Keep only last 10 notifications
  }

  const markNotificationAsRead = (id) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n))
  }

  const clearAllNotifications = () => {
    setNotifications([])
  }

  const dataContextValue = {
    // Data
    students,
    teachers,
    classes,
    attendance,
    exams,
    fees,
    notifications,
    
    // Student functions
    addStudent,
    updateStudent,
    deleteStudent,
    
    // Teacher functions
    addTeacher,
    updateTeacher,
    deleteTeacher,
    
    // Class functions
    addClass,
    updateClass,
    deleteClass,
    
    // Attendance functions
    updateAttendance,
    
    // Exam functions
    addExam,
    updateExam,
    deleteExam,
    
    // Fee functions
    addFeePayment,
    updateFeeStatus,
    
    // Notification functions
    addNotification,
    markNotificationAsRead,
    clearAllNotifications
  }

  const authContextValue = {
    isAuthenticated,
    user,
    login: handleLogin,
    signup: handleSignup,
    logout: handleLogout
  }

  return (
    <ThemeProvider>
      <AuthContext.Provider value={authContextValue}>
        <DataContext.Provider value={dataContextValue}>
          <Router>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={
                isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
              } />
              <Route path="/signup" element={
                isAuthenticated ? <Navigate to="/dashboard" replace /> : <Signup />
              } />

              {/* Protected Routes */}
              <Route path="/" element={
                <Layout sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}>
                  <Dashboard />
                </Layout>
              } />
              <Route path="/dashboard" element={
                <Layout sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}>
                  <Dashboard />
                </Layout>
              } />
              <Route path="/students" element={
                <Layout sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}>
                  <Students />
                </Layout>
              } />
              <Route path="/teachers" element={
                <Layout sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}>
                  <Teachers />
                </Layout>
              } />
              <Route path="/classes" element={
                <Layout sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}>
                  <Classes />
                </Layout>
              } />
              <Route path="/attendance" element={
                <Layout sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}>
                  <Attendance />
                </Layout>
              } />
              <Route path="/exams" element={
                <Layout sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}>
                  <Exams />
                </Layout>
              } />
              <Route path="/fees" element={
                <Layout sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}>
                  <Fees />
                </Layout>
              } />
              <Route path="/profile" element={
                <Layout sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}>
                  <Profile />
                </Layout>
              } />
              <Route path="/settings" element={
                <Layout sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}>
                  <Settings />
                </Layout>
              } />

              {/* Redirect authenticated users to dashboard, others to login */}
              <Route path="*" element={
                isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
              } />
            </Routes>
          </Router>
        </DataContext.Provider>
      </AuthContext.Provider>
    </ThemeProvider>
  )
}

export default App