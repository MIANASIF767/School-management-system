import { useState, useCallback, useEffect } from 'react'
import { 
  Save,
  Bell,
  Shield,
  Globe,
  Database,
  CreditCard,
  FileText,
  Users,
  GraduationCap,
  Calendar,
  Moon,
  Sun,
  Download,
  Upload,
  Trash2,
  CheckCircle,
  XCircle,
  Edit2,
  RefreshCw,
  Palette
} from 'lucide-react'
import { useTheme } from '../contexts/ThemeContext'

const Settings = () => {
  const [activeTab, setActiveTab] = useState('general')
  const [isSaving, setIsSaving] = useState(false)
  
  // Get theme from global context
  const { theme, fontSize, setTheme, setFontSize, colorTheme, changeColorTheme, navbarColor, sidebarColor, changeNavbarColor, changeSidebarColor } = useTheme()
  
  // Initialize settings from localStorage
  const [settings, setSettings] = useState(() => {
    const savedSettings = localStorage.getItem('schoolSettings')
    
    if (savedSettings) {
      return JSON.parse(savedSettings)
    }
    
    // Default settings
    return {
      schoolInfo: {
        name: 'Greenwood International School',
        address: '123 Education Street, Academic City',
        phone: '+1 (555) 123-4567',
        email: 'info@greenwood.edu',
        website: 'www.greenwood.edu',
        principal: 'Dr. Robert Johnson',
        established: '1995'
      },
      security: {
        twoFactor: true,
        sessionTimeout: 30,
        passwordExpiry: 90,
        ipRestriction: false
      },
      notifications: {
        emailNotifications: true,
        smsNotifications: false,
        pushNotifications: true,
        feeReminders: true,
        attendanceAlerts: true,
        examUpdates: true,
        notificationEmail: 'admin@school.edu'
      },
      appearance: {
        theme: theme,
        fontSize: fontSize,
        colorTheme: colorTheme,
        navbarColor: navbarColor,
        sidebarColor: sidebarColor,
        density: 'comfortable',
        showStatsCards: true,
        showRecentActivities: true,
        showQuickStats: true,
        showPerformanceMetrics: true
      },
      academic: {
        academicYear: '2023-2024',
        gradingSystem: 'Percentage',
        attendanceThreshold: 75,
        enableOnlinePayments: true,
        autoGenerateInvoices: true
      },
      backup: {
        frequency: 'Daily',
        time: '02:00',
        lastExport: new Date().toLocaleDateString() + ', 2:30 AM',
        exportSize: '245 MB'
      }
    }
  })

  // Update local settings when theme or fontSize changes
  useEffect(() => {
    setSettings(prev => ({
      ...prev,
      appearance: {
        ...prev.appearance,
        theme,
        fontSize,
        colorTheme,
        navbarColor,
        sidebarColor
      }
    }))
  }, [theme, fontSize, colorTheme, navbarColor, sidebarColor])

  const tabs = [
    { id: 'general', label: 'General', icon: <Globe size={18} /> },
    { id: 'appearance', label: 'Appearance', icon: <Palette size={18} /> },
    { id: 'security', label: 'Security', icon: <Shield size={18} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={18} /> },
    { id: 'backup', label: 'Backup', icon: <Database size={18} /> },
  ]

  // Optimized update functions
  const updateSetting = useCallback((category, key, value) => {
    setSettings(prev => {
      const newSettings = {
        ...prev,
        [category]: {
          ...prev[category],
          [key]: value
        }
      }
      
      if (category === 'appearance') {
        if (key === 'theme') {
          setTheme(value)
        }
        if (key === 'fontSize') {
          setFontSize(value)
        }
        if (key === 'colorTheme') {
          changeColorTheme(value)
        }
        if (key === 'navbarColor') {
          changeNavbarColor(value)
        }
        if (key === 'sidebarColor') {
          changeSidebarColor(value)
        }
      }
      
      return newSettings
    })
  }, [setTheme, setFontSize, changeColorTheme, changeNavbarColor, changeSidebarColor])

  const toggleSetting = useCallback((category, key) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: !prev[category][key]
      }
    }))
  }, [])

  const handleSaveSettings = useCallback(async () => {
    setIsSaving(true)
    try {
      localStorage.setItem('schoolSettings', JSON.stringify(settings))
      await new Promise(resolve => setTimeout(resolve, 1000))
      alert('✅ Settings saved successfully!')
    } catch (error) {
      alert('❌ Failed to save settings. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }, [settings])

  const handleExportData = useCallback(async () => {
    try {
      const dataStr = JSON.stringify(settings, null, 2)
      const dataBlob = new Blob([dataStr], { type: 'application/json' })
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = `school-settings-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      updateSetting('backup', 'lastExport', new Date().toLocaleDateString() + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
      alert('✅ Data exported successfully!')
    } catch (error) {
      alert('❌ Failed to export data. Please try again.')
    }
  }, [settings, updateSetting])

  const handleImportData = useCallback(() => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    
    input.onchange = async (e) => {
      const file = e.target.files[0]
      if (!file) return
      
      try {
        const text = await file.text()
        const importedSettings = JSON.parse(text)
        
        if (confirm('Importing will overwrite current settings. Continue?')) {
          setSettings(importedSettings)
          if (importedSettings.appearance?.theme) {
            setTheme(importedSettings.appearance.theme)
          }
          if (importedSettings.appearance?.fontSize) {
            setFontSize(importedSettings.appearance.fontSize)
          }
          if (importedSettings.appearance?.colorTheme) {
            changeColorTheme(importedSettings.appearance.colorTheme)
          }
          if (importedSettings.appearance?.navbarColor) {
            changeNavbarColor(importedSettings.appearance.navbarColor)
          }
          if (importedSettings.appearance?.sidebarColor) {
            changeSidebarColor(importedSettings.appearance.sidebarColor)
          }
          alert('✅ Settings imported successfully!')
        }
      } catch (error) {
        alert('❌ Invalid settings file. Please select a valid JSON file.')
      }
    }
    
    input.click()
  }, [setTheme, setFontSize, changeColorTheme, changeNavbarColor, changeSidebarColor])

  const handleResetSettings = useCallback(() => {
    if (confirm('Are you sure you want to reset all settings to default?')) {
      localStorage.removeItem('schoolSettings')
      setTheme('light')
      setFontSize('medium')
      changeColorTheme('blue')
      changeNavbarColor('default')
      changeSidebarColor('default')
      window.location.reload()
    }
  }, [setTheme, setFontSize, changeColorTheme, changeNavbarColor, changeSidebarColor])

  // Theme selector component
  const ThemeSelector = () => (
    <div className="mb-6">
      <h4 className={`text-md font-bold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
        Theme Selection
      </h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={() => updateSetting('appearance', 'theme', 'light')}
          className={`p-4 border-2 rounded-lg flex flex-col items-center justify-center transition-all ${
            theme === 'light' 
              ? theme === 'light'
                ? 'border-blue-500 bg-white text-black shadow-md' 
                : 'border-blue-500 bg-gray-900 text-white shadow-md'
              : theme === 'light'
              ? 'border-gray-200 bg-gray-50 text-gray-900 hover:border-gray-300'
              : 'border-gray-700 bg-gray-800 text-gray-300 hover:border-gray-600'
          }`}
        >
          <Sun className="mb-2 text-yellow-600" size={24} />
          <span className="text-sm font-bold">Light Mode</span>
          <span className={`text-xs mt-1 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
            White background with black text
          </span>
          {theme === 'light' && (
            <CheckCircle className={`mt-2 ${theme === 'light' ? 'text-green-600' : 'text-green-400'}`} size={20} />
          )}
        </button>
        
        <button
          onClick={() => updateSetting('appearance', 'theme', 'dark')}
          className={`p-4 border-2 rounded-lg flex flex-col items-center justify-center transition-all ${
            theme === 'dark' 
              ? theme === 'light'
                ? 'border-blue-500 bg-white text-black shadow-md' 
                : 'border-blue-500 bg-gray-900 text-white shadow-md'
              : theme === 'light'
              ? 'border-gray-200 bg-gray-50 text-gray-900 hover:border-gray-300'
              : 'border-gray-700 bg-gray-800 text-gray-300 hover:border-gray-600'
          }`}
        >
          <Moon className="mb-2 text-blue-400" size={24} />
          <span className="text-sm font-bold">Dark Mode</span>
          <span className={`text-xs mt-1 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
            Dark background with white text
          </span>
          {theme === 'dark' && (
            <CheckCircle className={`mt-2 ${theme === 'light' ? 'text-green-600' : 'text-green-400'}`} size={20} />
          )}
        </button>
      </div>
      
      <div className={`mt-4 p-4 rounded-lg border ${
        theme === 'light'
          ? 'bg-gray-100 border-gray-200'
          : 'bg-gray-800 border-gray-700'
      }`}>
        <p className={`text-sm font-bold mb-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
          Preview:
        </p>
        <div className={`flex items-center space-x-4 p-3 rounded-lg ${
          theme === 'light' ? 'bg-white' : 'bg-gray-900'
        }`}>
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
            theme === 'light' ? 'bg-blue-100 text-blue-800' : 'bg-gray-800 text-gray-300'
          }`}>
            <div className="font-bold">Aa</div>
          </div>
          <div className="flex-1">
            <div className={`h-6 rounded mb-1 ${
              theme === 'light' ? 'bg-blue-50' : 'bg-gray-800'
            }`}>
              <div className={`h-full rounded ${
                theme === 'light' ? 'bg-blue-200 w-3/4' : 'bg-gray-700 w-3/4'
              }`}></div>
            </div>
            <div className={`h-4 rounded ${theme === 'light' ? 'bg-gray-100' : 'bg-gray-800'}`}></div>
          </div>
        </div>
        <p className={`text-sm mt-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
          Current: <span className={`font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
            {theme === 'light' ? 'Light Mode' : 'Dark Mode'}
          </span>
        </p>
      </div>
    </div>
  )

  // Font size selector component
  const FontSizeSelector = () => (
    <div className="mb-6">
      <h4 className={`text-md font-bold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
        Font Size
      </h4>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {[
          { id: 'small', label: 'Small', preview: 'Aa', size: 'text-sm' },
          { id: 'medium', label: 'Medium', preview: 'Aa', size: 'text-base' },
          { id: 'large', label: 'Large', preview: 'Aa', size: 'text-lg' },
          { id: 'xlarge', label: 'Extra Large', preview: 'Aa', size: 'text-xl' }
        ].map(({ id, label, preview, size }) => (
          <button
            key={id}
            onClick={() => updateSetting('appearance', 'fontSize', id)}
            className={`p-4 rounded-lg flex flex-col items-center justify-center transition-all border ${
              fontSize === id
                ? theme === 'light'
                  ? 'bg-blue-100 text-blue-800 border-blue-300 shadow-sm'
                  : 'bg-blue-900/30 text-blue-300 border-blue-700 shadow-sm'
                : theme === 'light'
                ? 'bg-gray-50 text-gray-900 border-gray-200 hover:bg-gray-100'
                : 'bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700'
            }`}
          >
            <span className={`font-black mb-2 ${size} ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
              {preview}
            </span>
            <span className="text-sm font-bold">{label}</span>
          </button>
        ))}
      </div>
      
      <div className={`mt-4 p-4 rounded-lg border ${
        theme === 'light'
          ? 'bg-gray-100 border-gray-200'
          : 'bg-gray-800 border-gray-700'
      }`}>
        <p className={`text-sm font-bold mb-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
          Text Preview:
        </p>
        <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-white text-gray-900' : 'bg-gray-900 text-gray-100'} ${
          fontSize === 'small' ? 'text-sm' :
          fontSize === 'medium' ? 'text-base' :
          fontSize === 'large' ? 'text-lg' : 'text-xl'
        }`}>
          <p className="font-medium">This is how your text will look with <strong>{fontSize}</strong> font size.</p>
          <p className="mt-1">Perfect for reading and navigating through the application.</p>
        </div>
      </div>
    </div>
  )

  // Color Theme selector component
  const ColorThemeSelector = () => {
    const colorThemes = [
      { id: 'blue', name: 'Blue', primary: '#3b82f6', light: '#dbeafe', dark: '#1e40af' },
      { id: 'indigo', name: 'Indigo', primary: '#4f46e5', light: '#e0e7ff', dark: '#3730a3' },
      { id: 'emerald', name: 'Emerald', primary: '#10b981', light: '#d1fae5', dark: '#065f46' },
      { id: 'rose', name: 'Rose', primary: '#f43f5e', light: '#ffe4e6', dark: '#9f1239' },
      { id: 'purple', name: 'Purple', primary: '#8b5cf6', light: '#f3e8ff', dark: '#6d28d9' },
      { id: 'amber', name: 'Amber', primary: '#f59e0b', light: '#fef3c7', dark: '#92400e' },
      { id: 'slate', name: 'Slate', primary: '#64748b', light: '#f1f5f9', dark: '#334155' }
    ]
    
    return (
      <div className="mb-6">
        <h4 className={`text-md font-bold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
          Color Theme
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {colorThemes.map((themeData) => (
            <button
              key={themeData.id}
              onClick={() => updateSetting('appearance', 'colorTheme', themeData.id)}
              className={`p-4 rounded-lg flex flex-col items-center justify-center transition-all border ${
                colorTheme === themeData.id
                  ? theme === 'light'
                    ? 'ring-2 ring-offset-2 ring-blue-500 border-blue-300'
                    : 'ring-2 ring-offset-2 ring-blue-400 border-blue-700'
                  : theme === 'light'
                  ? 'border-gray-200 hover:border-gray-300'
                  : 'border-gray-700 hover:border-gray-600'
              }`}
            >
              <div 
                className="w-8 h-8 rounded-full mb-2 shadow-md"
                style={{ backgroundColor: themeData.primary }}
              />
              <span className={`text-xs font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                {themeData.name}
              </span>
            </button>
          ))}
        </div>
        
        <div className={`mt-4 p-4 rounded-lg border ${
          theme === 'light'
            ? 'bg-gray-100 border-gray-200'
            : 'bg-gray-800 border-gray-700'
        }`}>
          <p className={`text-sm font-bold mb-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
            Current Color Theme:
          </p>
          <div className={`flex items-center space-x-3 p-3 rounded-lg ${
            theme === 'light' ? 'bg-white' : 'bg-gray-900'
          }`}>
            <div 
              className="w-10 h-10 rounded-lg shadow flex items-center justify-center"
              style={{ 
                backgroundColor: colorThemes.find(t => t.id === colorTheme)?.primary || '#3b82f6'
              }}
            >
              <div className="text-white font-bold">A</div>
            </div>
            <div>
              <p className={`text-sm font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                {colorThemes.find(t => t.id === colorTheme)?.name || 'Blue'}
              </p>
              <p className={`text-xs ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                Affects buttons, links, and accent colors throughout the app
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Navbar Color selector
  const NavbarColorSelector = () => {
    const navbarOptions = [
      { id: 'default', name: 'Default', light: 'bg-white text-black', dark: 'bg-gray-900 text-white' },
      { id: 'primary', name: 'Primary', light: 'bg-blue-600 text-white', dark: 'bg-blue-900 text-white' },
      { id: 'dark', name: 'Dark', light: 'bg-gray-800 text-white', dark: 'bg-gray-900 text-white' },
      { id: 'light', name: 'Light', light: 'bg-white text-black', dark: 'bg-white text-black' },
      { id: 'gradient', name: 'Gradient', light: 'bg-gradient-to-r from-blue-600 to-blue-700 text-white', dark: 'bg-gradient-to-r from-blue-800 to-blue-900 text-white' }
    ]
    
    return (
      <div className="mb-6">
        <h4 className={`text-md font-bold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
          Navbar Color
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {navbarOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => updateSetting('appearance', 'navbarColor', option.id)}
              className={`p-4 rounded-lg flex flex-col items-center justify-center transition-all border ${
                navbarColor === option.id
                  ? theme === 'light'
                    ? 'ring-2 ring-offset-2 ring-blue-500'
                    : 'ring-2 ring-offset-2 ring-blue-400'
                  : theme === 'light'
                  ? 'border-gray-200 hover:border-gray-300'
                  : 'border-gray-700 hover:border-gray-600'
              } ${theme === 'light' ? option.light : option.dark}`}
            >
              <span className="text-sm font-bold">{option.name}</span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  // Sidebar Color selector
  const SidebarColorSelector = () => {
    const sidebarOptions = [
      { id: 'default', name: 'Default', light: 'bg-gray-50 text-black', dark: 'bg-gray-800 text-white' },
      { id: 'primary', name: 'Primary', light: 'bg-blue-50 text-black', dark: 'bg-blue-900/20 text-white' },
      { id: 'dark', name: 'Dark', light: 'bg-gray-900 text-white', dark: 'bg-gray-900 text-white' },
      { id: 'light', name: 'Light', light: 'bg-white text-black', dark: 'bg-white text-black' },
      { id: 'gradient', name: 'Gradient', light: 'bg-gradient-to-b from-blue-50 to-white text-black', dark: 'bg-gradient-to-b from-blue-900/30 to-gray-900 text-white' }
    ]
    
    return (
      <div className="mb-6">
        <h4 className={`text-md font-bold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
          Sidebar Color
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {sidebarOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => updateSetting('appearance', 'sidebarColor', option.id)}
              className={`p-4 rounded-lg flex flex-col items-center justify-center transition-all border ${
                sidebarColor === option.id
                  ? theme === 'light'
                    ? 'ring-2 ring-offset-2 ring-blue-500'
                    : 'ring-2 ring-offset-2 ring-blue-400'
                  : theme === 'light'
                  ? 'border-gray-200 hover:border-gray-300'
                  : 'border-gray-700 hover:border-gray-600'
              } ${theme === 'light' ? option.light : option.dark}`}
            >
              <span className="text-sm font-bold">{option.name}</span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  // Render functions for each tab
  const renderGeneralSettings = () => (
    <div className="p-6">
      <h3 className={`text-lg font-bold mb-6 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
        General Settings
      </h3>
      
      <div className="space-y-6">
        <div>
          <h4 className={`text-md font-bold mb-4 flex items-center ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
            <GraduationCap size={18} className="mr-2" />
            School Information
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(settings.schoolInfo).map(([key, value]) => (
              <div key={key}>
                <label className={`block text-sm font-bold mb-1 capitalize ${
                  theme === 'light' ? 'text-gray-900' : 'text-gray-300'
                }`}>
                  {key.replace(/([A-Z])/g, ' $1')}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => updateSetting('schoolInfo', key, e.target.value)}
                    className={`w-full px-4 py-2.5 border-2 rounded-lg focus:ring-2 focus:border-transparent ${
                      theme === 'light'
                        ? 'border-gray-300 focus:ring-blue-500 text-gray-900 bg-white'
                        : 'border-gray-700 focus:ring-blue-400 text-gray-100 bg-gray-900'
                    } font-medium`}
                  />
                  <button 
                    onClick={() => updateSetting('schoolInfo', key, '')}
                    className={`absolute right-2 top-1/2 transform -translate-y-1/2 p-1 ${
                      theme === 'light' ? 'text-gray-500 hover:text-gray-900' : 'text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    <Edit2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className={`text-md font-bold mb-4 flex items-center ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
            <Calendar size={18} className="mr-2" />
            Academic Settings
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={`block text-sm font-bold mb-1 ${
                theme === 'light' ? 'text-gray-900' : 'text-gray-300'
              }`}>
                Academic Year
              </label>
              <select 
                value={settings.academic.academicYear}
                onChange={(e) => updateSetting('academic', 'academicYear', e.target.value)}
                className={`w-full px-4 py-2.5 border-2 rounded-lg focus:ring-2 focus:border-transparent ${
                  theme === 'light'
                    ? 'border-gray-300 focus:ring-blue-500 text-gray-900 bg-white'
                    : 'border-gray-700 focus:ring-blue-400 text-gray-100 bg-gray-900'
                } font-medium`}
              >
                <option>2023-2024</option>
                <option>2024-2025</option>
                <option>2025-2026</option>
              </select>
            </div>
            <div>
              <label className={`block text-sm font-bold mb-1 ${
                theme === 'light' ? 'text-gray-900' : 'text-gray-300'
              }`}>
                Grading System
              </label>
              <select 
                value={settings.academic.gradingSystem}
                onChange={(e) => updateSetting('academic', 'gradingSystem', e.target.value)}
                className={`w-full px-4 py-2.5 border-2 rounded-lg focus:ring-2 focus:border-transparent ${
                  theme === 'light'
                    ? 'border-gray-300 focus:ring-blue-500 text-gray-900 bg-white'
                    : 'border-gray-700 focus:ring-blue-400 text-gray-100 bg-gray-900'
                } font-medium`}
              >
                <option>Percentage</option>
                <option>GPA</option>
                <option>Letter Grades</option>
              </select>
            </div>
            <div>
              <label className={`block text-sm font-bold mb-1 ${
                theme === 'light' ? 'text-gray-900' : 'text-gray-300'
              }`}>
                Attendance Threshold (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={settings.academic.attendanceThreshold}
                onChange={(e) => updateSetting('academic', 'attendanceThreshold', parseInt(e.target.value))}
                className={`w-full px-4 py-2.5 border-2 rounded-lg focus:ring-2 focus:border-transparent ${
                  theme === 'light'
                    ? 'border-gray-300 focus:ring-blue-500 text-gray-900 bg-white'
                    : 'border-gray-700 focus:ring-blue-400 text-gray-100 bg-gray-900'
                } font-medium`}
              />
            </div>
          </div>
        </div>

        <div>
          <h4 className={`text-md font-bold mb-4 flex items-center ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
            <CreditCard size={18} className="mr-2" />
            Fee Settings
          </h4>
          <div className="space-y-4">
            <div className={`flex items-center justify-between p-3 border-2 rounded-lg ${
              theme === 'light'
                ? 'border-gray-200 hover:bg-gray-50'
                : 'border-gray-700 hover:bg-gray-800/50'
            }`}>
              <div>
                <p className={`text-sm font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                  Enable Online Payments
                </p>
                <p className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                  Allow students to pay fees online
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={settings.academic.enableOnlinePayments}
                  onChange={() => toggleSetting('academic', 'enableOnlinePayments')}
                />
                <div className={`w-12 h-6 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${
                  theme === 'light'
                    ? 'bg-gray-300 peer-checked:bg-blue-600 after:border-gray-300'
                    : 'bg-gray-700 peer-checked:bg-blue-500 after:border-gray-600'
                }`}></div>
              </label>
            </div>
            <div className={`flex items-center justify-between p-3 border-2 rounded-lg ${
              theme === 'light'
                ? 'border-gray-200 hover:bg-gray-50'
                : 'border-gray-700 hover:bg-gray-800/50'
            }`}>
              <div>
                <p className={`text-sm font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                  Auto Generate Invoices
                </p>
                <p className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                  Automatically generate invoices for fees
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={settings.academic.autoGenerateInvoices}
                  onChange={() => toggleSetting('academic', 'autoGenerateInvoices')}
                />
                <div className={`w-12 h-6 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${
                  theme === 'light'
                    ? 'bg-gray-300 peer-checked:bg-blue-600 after:border-gray-300'
                    : 'bg-gray-700 peer-checked:bg-blue-500 after:border-gray-600'
                }`}></div>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  const renderAppearanceSettings = () => (
    <div className="p-6">
      <h3 className={`text-lg font-bold mb-6 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
        Appearance Settings
      </h3>
      
      <div className="space-y-8">
        <ThemeSelector />
        <FontSizeSelector />
        <ColorThemeSelector />
        <NavbarColorSelector />
        <SidebarColorSelector />

        <div>
          <h4 className={`text-md font-bold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
            Dashboard Customization
          </h4>
          <div className="space-y-3">
            {[
              { key: 'showStatsCards', label: 'Show statistics cards' },
              { key: 'showRecentActivities', label: 'Show recent activities' },
              { key: 'showQuickStats', label: 'Show quick stats' },
              { key: 'showPerformanceMetrics', label: 'Show performance metrics' }
            ].map(({ key, label }) => (
              <div key={key} className={`flex items-center justify-between p-3 border-2 rounded-lg ${
                theme === 'light'
                  ? 'border-gray-200 hover:bg-gray-50'
                  : 'border-gray-700 hover:bg-gray-800/50'
              }`}>
                <div>
                  <p className={`text-sm font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                    {label}
                  </p>
                  <p className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                    Toggle this feature on your dashboard
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={settings.appearance[key]}
                    onChange={() => toggleSetting('appearance', key)}
                  />
                  <div className={`w-12 h-6 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${
                    theme === 'light'
                      ? 'bg-gray-300 peer-checked:bg-blue-600 after:border-gray-300'
                      : 'bg-gray-700 peer-checked:bg-blue-500 after:border-gray-600'
                  }`}></div>
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-8 pt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className={`text-2xl font-black ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
              System Settings
            </h2>
            <p className={`font-medium ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
              Configure school system settings
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => {
                if (confirm('Are you sure you want to import settings from a file?')) {
                  handleImportData()
                }
              }}
              className={`px-4 py-2.5 border-2 rounded-lg transition-colors text-sm font-bold flex items-center ${
                theme === 'light'
                  ? 'bg-white border-gray-300 text-gray-900 hover:bg-gray-50'
                  : 'bg-gray-900 border-gray-700 text-gray-300 hover:bg-gray-800/50'
              }`}
            >
              <Upload size={16} className="mr-2" />
              Import
            </button>
            <button 
              onClick={handleExportData}
              className={`px-4 py-2.5 border-2 rounded-lg transition-colors text-sm font-bold flex items-center ${
                theme === 'light'
                  ? 'bg-white border-green-300 text-green-700 hover:bg-green-50'
                  : 'bg-gray-900 border-green-700 text-green-400 hover:bg-green-900/20'
              }`}
            >
              <Download size={16} className="mr-2" />
              Export
            </button>
            <button 
              onClick={handleResetSettings}
              className={`px-4 py-2.5 border-2 rounded-lg transition-colors text-sm font-bold flex items-center ${
                theme === 'light'
                  ? 'bg-white border-red-300 text-red-700 hover:bg-red-50'
                  : 'bg-gray-900 border-red-700 text-red-400 hover:bg-red-900/20'
              }`}
            >
              <RefreshCw size={16} className="mr-2" />
              Reset
            </button>
            <button 
              onClick={handleSaveSettings}
              disabled={isSaving}
              className={`px-4 py-2.5 text-white rounded-lg transition-all text-sm font-bold shadow-md flex items-center disabled:opacity-50 disabled:cursor-not-allowed ${
                theme === 'light'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800'
                  : 'bg-gradient-to-r from-blue-700 to-blue-800 hover:from-blue-800 hover:to-blue-900'
              }`}
            >
              {isSaving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} className="mr-2" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Tabs */}
        <div className="lg:w-64">
          <div className={`rounded-xl shadow-sm border-2 p-4 ${
            theme === 'light'
              ? 'bg-white border-gray-200'
              : 'bg-gray-900 border-gray-800'
          }`}>
            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all border ${
                    activeTab === tab.id
                      ? theme === 'light'
                        ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-800 border-blue-200'
                        : 'bg-gradient-to-r from-blue-900/20 to-blue-800/20 text-blue-300 border-blue-800'
                      : theme === 'light'
                      ? 'text-gray-900 hover:bg-gray-50 hover:text-gray-900 border-gray-200'
                      : 'text-gray-300 hover:bg-gray-800/50 hover:text-gray-100 border-gray-700'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${
                    activeTab === tab.id 
                      ? theme === 'light'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-blue-800 text-blue-300'
                      : theme === 'light'
                      ? 'bg-gray-100 text-gray-700'
                      : 'bg-gray-800 text-gray-400'
                  }`}>
                    {tab.icon}
                  </div>
                  <span className="font-bold text-sm">{tab.label}</span>
                </button>
              ))}
            </nav>

            {/* System Status */}
            <div className={`mt-8 p-4 rounded-lg border-2 ${
              theme === 'light'
                ? 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200'
                : 'bg-gradient-to-br from-gray-800 to-gray-900 border-gray-800'
            }`}>
              <h4 className={`font-bold mb-3 text-sm ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                System Status
              </h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                    Current Theme
                  </span>
                  <span className={`text-sm font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                    {theme}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                    Color Theme
                  </span>
                  <span className={`text-sm font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                    {colorTheme}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                    Font Size
                  </span>
                  <span className={`text-sm font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                    {fontSize}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                    Last Backup
                  </span>
                  <span className={`text-sm font-bold ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                    {settings.backup.lastExport}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className={`rounded-xl shadow-sm border-2 overflow-hidden ${
            theme === 'light'
              ? 'bg-white border-gray-200'
              : 'bg-gray-900 border-gray-800'
          }`}>
            {activeTab === 'general' && renderGeneralSettings()}
            {activeTab === 'appearance' && renderAppearanceSettings()}
            {(activeTab === 'security' || activeTab === 'notifications' || activeTab === 'backup') && (
              <div className="p-6">
                <div className="text-center py-12">
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                    theme === 'light'
                      ? 'bg-blue-100'
                      : 'bg-blue-900/30'
                  }`}>
                    {activeTab === 'security' && (
                      <Shield size={32} className={theme === 'light' ? 'text-blue-700' : 'text-blue-400'} />
                    )}
                    {activeTab === 'notifications' && (
                      <Bell size={32} className={theme === 'light' ? 'text-blue-700' : 'text-blue-400'} />
                    )}
                    {activeTab === 'backup' && (
                      <Database size={32} className={theme === 'light' ? 'text-blue-700' : 'text-blue-400'} />
                    )}
                  </div>
                  <h3 className={`text-xl font-bold mb-2 ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                    {activeTab === 'security' && 'Security Settings'}
                    {activeTab === 'notifications' && 'Notification Settings'}
                    {activeTab === 'backup' && 'Backup Settings'}
                  </h3>
                  <p className={theme === 'light' ? 'text-gray-700' : 'text-gray-400'}>
                    This section will be available in the next update.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings