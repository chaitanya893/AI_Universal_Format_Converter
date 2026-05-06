import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FileUp, LogOut, LayoutDashboard, Home, MoreHorizontal } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    toast.success("Successfully logged out");
    navigate('/login');
  };

  const NavLink = ({ to, children, icon: Icon }) => {
    const isActive = location.pathname === to;
    return (
      <Link 
        to={to} 
        className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300
          ${isActive 
            ? 'bg-violet-500/10 text-violet-400' 
            : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
      >
        <Icon size={18} />
        <span className="font-medium">{children}</span>
      </Link>
    );
  };

  return (
    <nav className="sticky top-0 z-50 w-full mb-12 backdrop-blur-md bg-black/60 border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 transition-transform group-hover:scale-110">
            <FileUp className="text-white" size={24} />
          </div>
          <span className="text-2xl font-black text-gradient tracking-tight">
            UniversalFormat
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <div className="w-px h-6 bg-white/10 mx-1" />
          <NavLink to="/" icon={Home}>Home</NavLink>
          {user ? (
            <>
              <NavLink to="/dashboard" icon={LayoutDashboard}>History</NavLink>
              {user.role === 'Admin' && <NavLink to="/admin" icon={MoreHorizontal}>Admin</NavLink>}
              
              <div className="w-px h-6 bg-white/10 mx-2" />
              
              <button 
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-red-400 hover:bg-red-500/10 transition-all duration-300"
                onClick={handleLogout}
              >
                <LogOut size={18} />
                <span className="font-medium">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link 
                to="/login" 
                className="px-6 py-2 text-gray-300 hover:text-white font-medium transition-colors"
              >
                Login
              </Link>
              <Link 
                to="/register" 
                className="px-6 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold transition-all duration-300 shadow-lg shadow-violet-900/20"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
