import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import { LogIn, LogOut, Menu, X, LayoutDashboard, BookOpen, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { NeonButton } from './ui/neon-button';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [settings, setSettings] = useState<any>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    
    const unsub = onSnapshot(doc(db, 'siteSettings', 'main'), (snap) => {
      if (snap.exists()) setSettings(snap.data());
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      unsub();
    };
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Courses', path: '/courses' },
    { name: 'Pricing', path: '/#pricing' },
  ];

  return (
    <nav
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-4',
        isScrolled 
          ? 'bg-background/80 backdrop-blur-md border-b border-white/10 shadow-[0_0_20px_rgba(0,242,255,0.05)]' 
          : 'bg-black/20 backdrop-blur-sm border-b border-white/5'
      )}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          {settings?.logoUrl ? (
            <img src={settings.logoUrl} alt="Logo" className="h-10 w-auto object-contain group-hover:scale-110 transition-transform" />
          ) : (
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(0,242,255,0.4)] group-hover:scale-110 transition-transform">
              <span className="text-background font-bold text-xl">{settings?.siteName?.[0] || 'L'}</span>
            </div>
          )}
          <span className="text-2xl font-black tracking-tighter neon-text uppercase">{settings?.siteName || 'LEARN AI'}</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                'text-sm font-medium hover:text-primary hover:drop-shadow-[0_0_8px_rgba(0,242,255,0.5)] transition-all',
                location.pathname === link.path ? 'text-primary drop-shadow-[0_0_8px_rgba(0,242,255,0.3)]' : 'text-slate-400'
              )}
            >
              {link.name}
            </Link>
          ))}
          
          {isAdmin && (
            <Link
              to="/admin"
              className="flex items-center gap-2 text-sm font-medium text-secondary hover:text-secondary/80 transition-colors"
            >
              <LayoutDashboard size={16} />
              Dashboard
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
                <img
                  src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`}
                  alt="Profile"
                  className="w-6 h-6 rounded-full border border-primary/30"
                  referrerPolicy="no-referrer"
                />
                <span className="text-[10px] font-black tracking-widest uppercase text-slate-300 hidden lg:block">{user.displayName}</span>
              </div>
              <button
                onClick={logout}
                className="p-2 hover:bg-red-500/10 rounded-full transition-colors text-slate-400 hover:text-red-400 border border-transparent hover:border-red-500/20"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <NeonButton
              variant="primary"
              size="sm"
              onClick={() => navigate('/login')}
              className="px-6"
            >
              <LogIn size={16} className="mr-2" />
              LOGIN
            </NeonButton>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden p-2 text-slate-400"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 bg-surface border-b border-white/10 p-6 flex flex-col gap-4 md:hidden"
          >
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-lg font-medium text-slate-300"
              >
                {link.name}
              </Link>
            ))}
            {isAdmin && (
              <Link
               to="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-lg font-medium text-secondary"
              >
                Dashboard
              </Link>
            )}
            {!user ? (
              <button
                onClick={() => {
                  navigate('/login');
                  setIsMobileMenuOpen(false);
                }}
                className="w-full py-3 bg-primary text-background font-bold rounded-xl"
              >
                Login
              </button>
            ) : (
              <button
                onClick={() => {
                  logout();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full py-3 bg-white/5 text-red-400 font-bold rounded-xl"
              >
                Logout
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
