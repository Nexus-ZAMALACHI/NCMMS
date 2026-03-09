
import React, { createContext, useState, useContext, ReactNode, useLayoutEffect } from 'react';
import { Theme } from '../types';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>('light');

  useLayoutEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme | null;
    const initialTheme = savedTheme || 'light';
    setThemeState(initialTheme);
  }, []);

  useLayoutEffect(() => {
    const root = window.document.documentElement;
    const allThemes: Theme[] = ['light', 'dark', 'emerald', 'midnight', 'corporate', 'sunset', 'forest', 'ocean', 'rose', 'coffee'];
    
    root.classList.remove(...allThemes);
    
    // The main theme logic
    root.classList.add(theme);

    // Special case for the old dark mode toggle compatibility
    if (theme === 'dark' || theme === 'midnight' || theme === 'forest' || theme === 'coffee') {
        root.classList.add('dark');
    } else {
        root.classList.remove('dark');
    }

    localStorage.setItem('theme', theme);
  }, [theme]);


  const setTheme = (newTheme: Theme) => {
      setThemeState(newTheme);
  };
  
  const toggleTheme = () => {
    // FIX: Changed setTheme to setThemeState to allow for functional updates.
    setThemeState(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
