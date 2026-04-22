import React, { useContext, useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Search, Brain, BarChart3, Settings, Menu, X } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const NAV_ITEMS = [
  { label: 'Início',     path: '/',        icon: <Home size={18} /> },
  { label: 'Catálogo',   path: '/catalog', icon: <Search size={18} /> },
  { label: 'Assistente', path: '/wizard',  icon: <Brain size={18} /> },
  { label: 'Comparar',   path: '/compare', icon: <BarChart3 size={18} /> },
];

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isAdmin } = useContext(AuthContext);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const handleAdmin = () =>
    isAuthenticated() && isAdmin() ? navigate('/admin') : navigate('/login');

  return (
    <nav className="bg-slate-800 shadow-lg border-b border-slate-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <button
            className="flex items-center gap-2 hover:opacity-80 transition"
            onClick={() => navigate('/')}
          >
            <img src="/perfil.png" alt="CEIA" className="h-12 w-auto object-contain" />
            <span className="text-xl font-bold text-white tracking-tight">AI Hardware Selector</span>
          </button>

          {/* Desktop nav */}
          <div className="hidden md:flex gap-1">
            {NAV_ITEMS.map(item => (
              <NavButton
                key={item.path}
                icon={item.icon}
                label={item.label}
                active={isActive(item.path)}
                onClick={() => navigate(item.path)}
              />
            ))}
            <NavButton
              icon={<Settings size={18} />}
              label="Admin"
              active={isActive('/admin')}
              onClick={handleAdmin}
            />
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-slate-300 hover:text-white p-2 rounded-lg hover:bg-slate-700 transition"
            onClick={() => setMobileOpen(o => !o)}
            aria-label="Menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-slate-900 border-t border-slate-700 px-4 py-3 flex flex-col gap-1 animate-fade-in">
          {NAV_ITEMS.map(item => (
            <MobileNavItem
              key={item.path}
              icon={item.icon}
              label={item.label}
              active={isActive(item.path)}
              onClick={() => navigate(item.path)}
            />
          ))}
          <MobileNavItem
            icon={<Settings size={18} />}
            label="Admin"
            active={isActive('/admin')}
            onClick={handleAdmin}
          />
        </div>
      )}
    </nav>
  );
}

const NavButton = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all text-sm ${
      active
        ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/30'
        : 'text-gray-300 hover:bg-slate-700 hover:text-white'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

const MobileNavItem = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all text-sm w-full text-left ${
      active
        ? 'bg-cyan-500 text-white'
        : 'text-gray-300 hover:bg-slate-800 hover:text-white'
    }`}
  >
    {icon}
    {label}
  </button>
);

export default Navbar;
