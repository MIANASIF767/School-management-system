import React, { createContext, useState, useContext, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  // Initialize theme from localStorage or system preference
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) return savedTheme;
    
    // Check system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  const [fontSize, setFontSize] = useState(() => {
    const savedFontSize = localStorage.getItem('fontSize');
    return savedFontSize || 'medium';
  });

  const [colorTheme, setColorTheme] = useState(() => {
    const savedColorTheme = localStorage.getItem('colorTheme');
    return savedColorTheme || 'blue';
  });

  const [navbarColor, setNavbarColor] = useState(() => {
    const savedNavbarColor = localStorage.getItem('navbarColor');
    return savedNavbarColor || 'default';
  });

  const [sidebarColor, setSidebarColor] = useState(() => {
    const savedSidebarColor = localStorage.getItem('sidebarColor');
    return savedSidebarColor || 'default';
  });

  // Enhanced color themes with better contrast for readability
  const colorThemes = {
    blue: {
      id: 'blue',
      name: 'Blue',
      primary: '#2563eb',
      secondary: '#1e40af',
      light: '#dbeafe',
      dark: '#1e40af',
      textLight: '#ffffff',
      textDark: '#111827'
    },
    indigo: {
      id: 'indigo',
      name: 'Indigo',
      primary: '#4f46e5',
      secondary: '#3730a3',
      light: '#e0e7ff',
      dark: '#3730a3',
      textLight: '#ffffff',
      textDark: '#111827'
    },
    emerald: {
      id: 'emerald',
      name: 'Emerald',
      primary: '#059669',
      secondary: '#047857',
      light: '#d1fae5',
      dark: '#065f46',
      textLight: '#ffffff',
      textDark: '#111827'
    },
    rose: {
      id: 'rose',
      name: 'Rose',
      primary: '#e11d48',
      secondary: '#be123c',
      light: '#ffe4e6',
      dark: '#9f1239',
      textLight: '#ffffff',
      textDark: '#111827'
    },
    purple: {
      id: 'purple',
      name: 'Purple',
      primary: '#7c3aed',
      secondary: '#6d28d9',
      light: '#f3e8ff',
      dark: '#5b21b6',
      textLight: '#ffffff',
      textDark: '#111827'
    },
    amber: {
      id: 'amber',
      name: 'Amber',
      primary: '#d97706',
      secondary: '#b45309',
      light: '#fef3c7',
      dark: '#92400e',
      textLight: '#111827',
      textDark: '#111827'
    },
    slate: {
      id: 'slate',
      name: 'Slate',
      primary: '#475569',
      secondary: '#334155',
      light: '#f1f5f9',
      dark: '#1e293b',
      textLight: '#ffffff',
      textDark: '#111827'
    }
  };

  // Enhanced status colors for better visibility
  const statusColors = {
    success: {
      light: {
        bg: '#dcfce7',
        text: '#166534',
        border: '#86efac',
        icon: '#16a34a'
      },
      dark: {
        bg: '#14532d',
        text: '#bbf7d0',
        border: '#15803d',
        icon: '#4ade80'
      }
    },
    warning: {
      light: {
        bg: '#fef3c7',
        text: '#92400e',
        border: '#fbbf24',
        icon: '#d97706'
      },
      dark: {
        bg: '#713f12',
        text: '#fde68a',
        border: '#d97706',
        icon: '#f59e0b'
      }
    },
    error: {
      light: {
        bg: '#fee2e2',
        text: '#991b1b',
        border: '#fca5a5',
        icon: '#dc2626'
      },
      dark: {
        bg: '#7f1d1d',
        text: '#fecaca',
        border: '#ef4444',
        icon: '#f87171'
      }
    },
    info: {
      light: {
        bg: '#dbeafe',
        text: '#1e40af',
        border: '#93c5fd',
        icon: '#2563eb'
      },
      dark: {
        bg: '#1e3a8a',
        text: '#dbeafe',
        border: '#3b82f6',
        icon: '#60a5fa'
      }
    }
  };

  // Navbar color options with better contrast - FIXED to work with Tailwind
  const navbarColors = {
    default: {
      id: 'default',
      name: 'Default',
      light: 'bg-white text-gray-900 border-b border-gray-200',
      dark: 'bg-gray-900 text-gray-100 border-b border-gray-800'
    },
    primary: {
      id: 'primary',
      name: 'Primary',
      light: 'bg-blue-600 text-white shadow-sm',
      dark: 'bg-blue-900 text-white shadow-sm'
    },
    dark: {
      id: 'dark',
      name: 'Dark',
      light: 'bg-gray-900 text-white shadow-sm',
      dark: 'bg-gray-950 text-white shadow-sm'
    },
    light: {
      id: 'light',
      name: 'Light',
      light: 'bg-white text-gray-900 shadow-sm border-b border-gray-200',
      dark: 'bg-white text-gray-900 shadow-sm border-b border-gray-300'
    },
    gradient: {
      id: 'gradient',
      name: 'Gradient',
      light: 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md',
      dark: 'bg-gradient-to-r from-blue-800 to-blue-900 text-white shadow-md'
    }
  };

  // Sidebar color options with better contrast - FIXED to work with Tailwind
  const sidebarColors = {
    default: {
      id: 'default',
      name: 'Default',
      light: 'bg-gray-50 text-gray-900 border-r border-gray-200',
      dark: 'bg-gray-900 text-gray-100 border-r border-gray-800'
    },
    primary: {
      id: 'primary',
      name: 'Primary',
      light: 'bg-blue-50 text-gray-900 border-r border-blue-100',
      dark: 'bg-blue-900/20 text-gray-100 border-r border-blue-800/30'
    },
    dark: {
      id: 'dark',
      name: 'Dark',
      light: 'bg-gray-900 text-gray-100 shadow-inner',
      dark: 'bg-gray-950 text-gray-100 shadow-inner'
    },
    light: {
      id: 'light',
      name: 'Light',
      light: 'bg-white text-gray-900 border-r border-gray-200 shadow-sm',
      dark: 'bg-white text-gray-900 border-r border-gray-300 shadow-sm'
    },
    gradient: {
      id: 'gradient',
      name: 'Gradient',
      light: 'bg-gradient-to-b from-blue-50 to-white text-gray-900 border-r border-gray-200',
      dark: 'bg-gradient-to-b from-blue-900/20 to-gray-900 text-gray-100 border-r border-gray-800'
    }
  };

  // Font size options
  const fontSizes = [
    { id: 'small', name: 'Small', class: 'text-sm' },
    { id: 'medium', name: 'Medium', class: 'text-base' },
    { id: 'large', name: 'Large', class: 'text-lg' },
    { id: 'xlarge', name: 'Extra Large', class: 'text-xl' }
  ];

  // Get status color based on theme
  const getStatusColor = (statusType) => {
    return statusColors[statusType][theme];
  };

  // Get current color theme object
  const getCurrentColorTheme = () => colorThemes[colorTheme];

  // Get current navbar style
  const getNavbarStyle = () => {
    const colorOption = navbarColors[navbarColor];
    return theme === 'light' ? colorOption.light : colorOption.dark;
  };

  // Get current sidebar style
  const getSidebarStyle = () => {
    const colorOption = sidebarColors[sidebarColor];
    return theme === 'light' ? colorOption.light : colorOption.dark;
  };

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = (e) => {
      // Only auto-switch if user hasn't manually set a preference
      if (!localStorage.getItem('theme')) {
        setTheme(e.matches ? 'dark' : 'light');
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Apply theme changes to document
  useEffect(() => {
    // Apply theme class to html element
    document.documentElement.className = theme;
    
    // Apply font size class
    document.documentElement.classList.remove(
      'text-sm',
      'text-base',
      'text-lg',
      'text-xl'
    );
    
    const fontSizeClass = fontSizes.find(fs => fs.id === fontSize)?.class || 'text-base';
    document.documentElement.classList.add(fontSizeClass);
    
    // Apply CSS variables for color theme
    const currentColors = colorThemes[colorTheme];
    const root = document.documentElement;
    
    // Primary color palette
    root.style.setProperty('--primary-color', currentColors.primary);
    root.style.setProperty('--secondary-color', currentColors.secondary);
    root.style.setProperty('--primary-light', currentColors.light);
    root.style.setProperty('--primary-dark', currentColors.dark);
    
    // Enhanced theme-specific colors for better contrast
    if (theme === 'light') {
      // Light theme colors
      root.style.setProperty('--bg-primary', '#ffffff');
      root.style.setProperty('--bg-secondary', '#f8fafc');
      root.style.setProperty('--bg-tertiary', '#f1f5f9');
      root.style.setProperty('--text-primary', '#111827');
      root.style.setProperty('--text-secondary', '#374151');
      root.style.setProperty('--text-tertiary', '#6b7280');
      root.style.setProperty('--border-primary', '#e5e7eb');
      root.style.setProperty('--border-secondary', '#d1d5db');
      root.style.setProperty('--shadow-color', 'rgba(0, 0, 0, 0.08)');
    } else {
      // Dark theme colors
      root.style.setProperty('--bg-primary', '#111827');
      root.style.setProperty('--bg-secondary', '#1f2937');
      root.style.setProperty('--bg-tertiary', '#374151');
      root.style.setProperty('--text-primary', '#f9fafb');
      root.style.setProperty('--text-secondary', '#e5e7eb');
      root.style.setProperty('--text-tertiary', '#9ca3af');
      root.style.setProperty('--border-primary', '#374151');
      root.style.setProperty('--border-secondary', '#4b5563');
      root.style.setProperty('--shadow-color', 'rgba(0, 0, 0, 0.3)');
    }
    
    // Save to localStorage
    localStorage.setItem('theme', theme);
    localStorage.setItem('fontSize', fontSize);
    localStorage.setItem('colorTheme', colorTheme);
    localStorage.setItem('navbarColor', navbarColor);
    localStorage.setItem('sidebarColor', sidebarColor);
  }, [theme, fontSize, colorTheme, navbarColor, sidebarColor]);

  // Toggle between light and dark themes
  const toggleTheme = () => {
    setTheme(prev => {
      const newTheme = prev === 'light' ? 'dark' : 'light';
      // User explicitly set theme, so we store it
      localStorage.setItem('theme', newTheme);
      return newTheme;
    });
  };

  // Set specific theme
  const setThemeMode = (mode) => {
    if (mode === 'light' || mode === 'dark') {
      setTheme(mode);
      localStorage.setItem('theme', mode);
    }
  };

  // Change font size
  const changeFontSize = (size) => {
    if (['small', 'medium', 'large', 'xlarge'].includes(size)) {
      setFontSize(size);
    }
  };

  // Change color theme
  const changeColorTheme = (themeName) => {
    if (colorThemes[themeName]) {
      setColorTheme(themeName);
    }
  };

  // Change navbar color
  const changeNavbarColor = (color) => {
    if (navbarColors[color]) {
      setNavbarColor(color);
    }
  };

  // Change sidebar color
  const changeSidebarColor = (color) => {
    if (sidebarColors[color]) {
      setSidebarColor(color);
    }
  };

  // Reset all theme settings to default
  const resetThemeSettings = () => {
    setTheme('light');
    setFontSize('medium');
    setColorTheme('blue');
    setNavbarColor('default');
    setSidebarColor('default');
    
    localStorage.removeItem('theme');
    localStorage.removeItem('fontSize');
    localStorage.removeItem('colorTheme');
    localStorage.removeItem('navbarColor');
    localStorage.removeItem('sidebarColor');
  };

  // Get all available theme options
  const getThemeOptions = () => ({
    themes: [
      { id: 'light', name: 'Light Mode', description: 'High contrast light theme' },
      { id: 'dark', name: 'Dark Mode', description: 'Comfortable dark theme' }
    ],
    colorThemes: Object.values(colorThemes),
    navbarColors: Object.values(navbarColors),
    sidebarColors: Object.values(sidebarColors),
    fontSizes
  });

  const value = {
    // State
    theme,
    fontSize,
    colorTheme,
    navbarColor,
    sidebarColor,
    
    // Data objects - FIXED: Pass the objects directly
    colorThemes: Object.values(colorThemes),
    navbarColors: navbarColors, // Pass the object for dynamic access
    sidebarColors: sidebarColors, // Pass the object for dynamic access
    fontSizes,
    themeOptions: getThemeOptions().themes,
    
    // Current values
    currentColorTheme: getCurrentColorTheme(),
    navbarStyle: getNavbarStyle(),
    sidebarStyle: getSidebarStyle(),
    getStatusColor,
    
    // Actions
    toggleTheme,
    setTheme: setThemeMode,
    setFontSize: changeFontSize,
    changeFontSize,
    changeColorTheme,
    changeNavbarColor,
    changeSidebarColor,
    resetThemeSettings,
    
    // Helper functions
    isDarkMode: theme === 'dark',
    isLightMode: theme === 'light'
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};