"use client";
import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import ClientOnly from './ClientOnly';

type Theme = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  effectiveTheme: 'light' | 'dark';
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mounted, setMounted] = useState(false);
  const [theme, setThemeState] = useState<Theme>('system');
  const [effectiveTheme, setEffectiveTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    if (savedTheme) {
      setThemeState(savedTheme);
    }

    const updateEffectiveTheme = (currentTheme: Theme) => {
      const resolved = currentTheme === 'system' 
        ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') 
        : currentTheme;
      
      const finalTheme = resolved as 'light' | 'dark';
      setEffectiveTheme(finalTheme);
      localStorage.setItem('__effective_theme', finalTheme);
    };

    updateEffectiveTheme(savedTheme || 'system');
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const updateEffectiveTheme = () => {
      const currentTheme = theme === 'system' 
        ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') 
        : theme;
      
      const resolvedTheme = currentTheme as 'light' | 'dark';
      setEffectiveTheme(resolvedTheme);
      document.documentElement.setAttribute('data-theme', resolvedTheme);
      localStorage.setItem('__effective_theme', resolvedTheme);
    };
    
    updateEffectiveTheme();

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = () => updateEffectiveTheme();
      
      if (mediaQuery.addEventListener) {
        mediaQuery.addEventListener('change', handler);
      } else {
        (mediaQuery as any).addListener(handler);
      }
      
      return () => {
        if (mediaQuery.removeEventListener) {
          mediaQuery.removeEventListener('change', handler);
        } else {
          (mediaQuery as any).removeListener(handler);
        }
      };
    }
  }, [theme, mounted]);

  const setTheme = (newTheme: Theme) => {
    // Disable transitions during theme change
    if (typeof document !== 'undefined') {
      document.body.classList.add('theme-transitioning');
    }
    
    setThemeState(newTheme);
    localStorage.setItem('theme', newTheme);
    
    // Re-enable transitions after change
    setTimeout(() => {
      if (typeof document !== 'undefined') {
        document.body.classList.remove('theme-transitioning');
      }
    }, 0);
  };

  const contextValue = useMemo(() => ({
    theme,
    setTheme,
    effectiveTheme: effectiveTheme,
  }), [theme, effectiveTheme]);

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};
