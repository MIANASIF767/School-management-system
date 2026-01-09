import { TrendingUp, TrendingDown } from 'lucide-react'
import { useTheme } from '../contexts/ThemeContext'

const StatsCard = ({ title, value, change, icon, color, textColor, trend = 'up', onClick }) => {
  const { theme } = useTheme()

  return (
    <div 
      className={`${color} rounded-xl p-6 shadow-sm border hover:shadow-md transition-all duration-300 group cursor-pointer ${
        onClick ? 'hover:scale-[1.02]' : ''
      } ${
        theme === 'light' 
          ? 'border-gray-200 hover:shadow-lg' 
          : 'border-gray-800 hover:shadow-xl'
      }`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl transition-transform group-hover:scale-110 ${
          theme === 'light' ? 'bg-white/30' : 'bg-black/20'
        }`}>
          {icon}
        </div>
        <div className={`flex items-center text-sm font-medium ${
          trend === 'up' 
            ? theme === 'light' ? 'text-green-600' : 'text-green-400'
            : theme === 'light' ? 'text-red-600' : 'text-red-400'
        }`}>
          {trend === 'up' ? <TrendingUp size={16} className="mr-1" /> : <TrendingDown size={16} className="mr-1" />}
          {change}
        </div>
      </div>
      <h3 className={`text-2xl font-bold mb-1 ${
        theme === 'light' ? 'text-gray-900' : 'text-gray-100'
      }`}>
        {value}
      </h3>
      <p className={`text-sm ${
        theme === 'light' ? 'text-gray-600' : 'text-gray-400'
      }`}>
        {title}
      </p>
    </div>
  )
}

export default StatsCard