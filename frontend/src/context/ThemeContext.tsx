import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Platform } from 'react-native';

// Storage abstraction for web/native
const storage = {
  getItem: async (key: string): Promise<string | null> => {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        return localStorage.getItem(key);
      }
      return null;
    }
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    return AsyncStorage.getItem(key);
  },
  setItem: async (key: string, value: string): Promise<void> => {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        localStorage.setItem(key, value);
      }
      return;
    }
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    return AsyncStorage.setItem(key, value);
  },
};

interface Colors {
  // Primary palette
  primary: string;
  primaryGradient: string[];
  primaryLight: string;
  primaryDark: string;
  
  // Backgrounds
  background: string;
  backgroundSecondary: string;
  card: string;
  cardElevated: string;
  
  // Text
  text: string;
  textSecondary: string;
  textTertiary: string;
  
  // Borders & Dividers
  border: string;
  divider: string;
  
  // Status colors
  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  error: string;
  errorLight: string;
  
  // Special
  overlay: string;
  shimmer: string;
  
  // Accent colors
  accent1: string;
  accent2: string;
  accent3: string;
}

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
  colors: Colors;
}

// Modern Light Theme - iOS 18 / Material You inspired
const lightColors: Colors = {
  // Primary - Vibrant Blue
  primary: '#0A84FF',
  primaryGradient: ['#0A84FF', '#5E5CE6'],
  primaryLight: '#E8F4FF',
  primaryDark: '#0066CC',
  
  // Backgrounds - Clean whites with subtle warmth
  background: '#F2F2F7',
  backgroundSecondary: '#FFFFFF',
  card: '#FFFFFF',
  cardElevated: '#FFFFFF',
  
  // Text - High contrast
  text: '#000000',
  textSecondary: '#3C3C43',
  textTertiary: '#8E8E93',
  
  // Borders
  border: '#E5E5EA',
  divider: '#C6C6C8',
  
  // Status
  success: '#34C759',
  successLight: '#E8F9ED',
  warning: '#FF9500',
  warningLight: '#FFF4E5',
  error: '#FF3B30',
  errorLight: '#FFEBE9',
  
  // Special
  overlay: 'rgba(0,0,0,0.4)',
  shimmer: '#F0F0F5',
  
  // Accents
  accent1: '#FF2D55',
  accent2: '#AF52DE',
  accent3: '#5AC8FA',
};

// Modern Dark Theme
const darkColors: Colors = {
  // Primary
  primary: '#0A84FF',
  primaryGradient: ['#0A84FF', '#5E5CE6'],
  primaryLight: '#1C3A5F',
  primaryDark: '#409CFF',
  
  // Backgrounds
  background: '#000000',
  backgroundSecondary: '#1C1C1E',
  card: '#1C1C1E',
  cardElevated: '#2C2C2E',
  
  // Text
  text: '#FFFFFF',
  textSecondary: '#EBEBF5',
  textTertiary: '#8E8E93',
  
  // Borders
  border: '#38383A',
  divider: '#48484A',
  
  // Status
  success: '#30D158',
  successLight: '#1A3D2A',
  warning: '#FF9F0A',
  warningLight: '#3D3019',
  error: '#FF453A',
  errorLight: '#3D1F1D',
  
  // Special
  overlay: 'rgba(0,0,0,0.6)',
  shimmer: '#2C2C2E',
  
  // Accents
  accent1: '#FF375F',
  accent2: '#BF5AF2',
  accent3: '#64D2FF',
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    loadThemePreference();
  }, []);

  const loadThemePreference = async () => {
    try {
      const savedTheme = await storage.getItem('theme');
      if (savedTheme !== null) {
        setIsDark(savedTheme === 'dark');
      } else {
        setIsDark(false);
      }
    } catch (error) {
      console.log('Error loading theme preference:', error);
    }
  };

  const toggleTheme = useCallback(async () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    try {
      await storage.setItem('theme', newIsDark ? 'dark' : 'light');
    } catch (error) {
      console.log('Error saving theme preference:', error);
    }
  }, [isDark]);

  const colors = isDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
