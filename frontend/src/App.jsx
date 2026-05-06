import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import { Toaster } from 'react-hot-toast';

import { ThemeProvider, useTheme } from './context/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';

function AppContent() {
  const { isTransitioning, setIsTransitioning } = useTheme();

  useEffect(() => {
    // Initial cinematic entrance
    setIsTransitioning(true);
    const timer = setTimeout(() => {
      setIsTransitioning(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, [setIsTransitioning]);

  return (
    <div className="min-h-screen bg-[#030712] text-white selection:bg-violet-500/30">
      <Toaster 
        position="top-right" 
        toastOptions={{
          className: 'glass !bg-gray-900 !text-white !border-white/10 !rounded-2xl !p-4',
          duration: 4000,
        }}
      />
      
      {/* Advanced Cinematic Movie Transition Overlay */}
      <AnimatePresence mode="wait">
        {isTransitioning && (
          <motion.div 
            initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            animate={{ 
              opacity: [0, 1, 1],
              backdropFilter: ['blur(0px)', 'blur(40px)', 'blur(20px)'],
              backgroundColor: ['rgba(255,255,255,0.8)', 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0.4)']
            }}
            exit={{ 
              opacity: 0,
              backdropFilter: 'blur(0px)',
              transition: { duration: 0.6, ease: "easeOut" }
            }}
            transition={{ 
              duration: 1.2, 
              times: [0, 0.3, 1],
              ease: "easeInOut" 
            }}
            className="fixed inset-0 z-[9999] pointer-events-none flex items-center justify-center"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.1 }}
              exit={{ scale: 1.1, opacity: 0 }}
              className="text-white font-black text-8xl tracking-tighter uppercase italic select-none"
            >
              Universal
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Navbar />
      <main className="pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center">
        <div className="w-full">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <ThemeProvider>
          <AppContent />
        </ThemeProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
