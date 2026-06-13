import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import Admin from './pages/Admin';
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';
import { Toaster } from 'sonner';
import { seedDatabase } from './lib/seed';
import { ThemeProvider } from 'next-themes';

const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({ children, adminOnly }) => {
  const { user, profile, loading } = useAuth();

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary" /></div>;
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && profile?.role !== 'admin') return <Navigate to="/" />;

  return <>{children}</>;
};

const AdminLoginRoute: React.FC = () => {
  const { user, profile, loading, logout } = useAuth();
  
  React.useEffect(() => {
    if (user && profile && profile.role !== 'admin') {
      logout().then(() => {
        toast.error("Unauthorized Access: You do not have an Administrative identity.");
      });
    }
  }, [user, profile, logout]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary" /></div>;
  
  // If already logged in as admin, redirect straight to admin panel
  if (user && profile?.role === 'admin') {
    return <Navigate to="/admin" />;
  }
  
  // If logged in but NOT an admin, wait while the system forcefully logs them out
  if (user && profile && profile.role !== 'admin') {
    return <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-red-500 mb-6" /><p className="text-red-500 font-bold text-xs uppercase tracking-[0.2em] animate-pulse">Rejecting Unauthorized Verification Request...</p></div>;
  }
  
  return <AdminLogin />;
};

const AppContent = () => {
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/admin-login' || location.pathname === '/register';

  React.useEffect(() => {
    seedDatabase();
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {!isAuthPage && <Navbar />}
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Navigate to="/login" />} />
          <Route path="/admin-login" element={<AdminLoginRoute />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:slug" element={<CourseDetail />} />
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute adminOnly>
                <Admin />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
      {!isAuthPage && <Footer />}
      <Toaster position="top-right" theme="dark" richColors />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}
