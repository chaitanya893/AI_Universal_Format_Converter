import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setIsTransitioning(true);
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
    
    // Duration of the advanced cinematic movie transition
    setTimeout(() => {
      setIsTransitioning(false);
    }, 1500);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, isTransitioning, setIsTransitioning }}>
      {children}
    </ThemeContext.Provider>
  );
};
