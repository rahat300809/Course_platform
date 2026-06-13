import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { User, Lock, ArrowRight, Chrome, Mail, ShieldAlert } from 'lucide-react';
import { SmokeyBackground } from '../components/ui/login-form';

type Tab = 'login' | 'register' | 'forgot';

export default function Login() {
  const { loginWithEmail, registerWithEmail, login, forgotPassword, user, profile } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('login');

  React.useEffect(() => {
    if (user && profile) {
      if (profile?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    }
  }, [user, profile, navigate]);

  // Login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Register
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regLoading, setRegLoading] = useState(false);

  // Forgot
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const [googleLoading, setGoogleLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      await loginWithEmail(loginEmail, loginPass);
      toast.success('Welcome back!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to login');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (regPass.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setRegLoading(true);
    try {
      await registerWithEmail(regEmail, regPass, regName);
      toast.success('Account created! Waiting for verification.');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create account');
    } finally {
      setRegLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotLoading(true);
    try {
      await forgotPassword(forgotEmail);
      toast.success('Password reset email sent!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send reset email');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      await login();
      toast.success('Signed in with Google! Preparing dashboard...');
    } catch (error: any) {
      toast.error(error.message || 'Google sign-in failed');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <main className="relative w-screen h-screen bg-gray-900 overflow-hidden font-sans">
      <SmokeyBackground className="absolute inset-0 z-0" color="#0369a1" />
      
      {/* Admin Login Corner Link */}
      <Link 
        to="/admin-login" 
        className="absolute top-6 right-6 z-20 flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 backdrop-blur-md rounded-lg border border-white/10 text-white/70 hover:text-white transition-all text-sm font-semibold"
      >
        <ShieldAlert size={16} /> Admin Portal
      </Link>

      <div className="relative z-10 flex flex-col items-center justify-center w-full h-full p-4 overflow-y-auto">
        <Link to="/" className="text-3xl font-black tracking-wider text-white mb-8 hover:opacity-80 transition-opacity">
          LEARN AI
        </Link>
        <div className="w-full max-w-sm p-8 bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 shadow-[-10px_0_30px_rgba(0,0,0,0.3)]">
          <AnimatePresence mode="wait">
            
            {/* LOGIN FORM */}
            {tab === 'login' && (
              <motion.div key="login" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-white">Welcome Back</h2>
                  <p className="mt-2 text-sm text-gray-300">Sign in to continue</p>
                </div>
                
                <form onSubmit={handleLogin} className="space-y-8">
                  <div className="relative z-0">
                    <input
                      type="email"
                      id="login_email"
                      value={loginEmail}
                      onChange={e => setLoginEmail(e.target.value)}
                      className="block py-2.5 px-0 w-full text-sm text-white bg-transparent border-0 border-b border-gray-300/50 appearance-none focus:outline-none focus:ring-0 focus:border-blue-400 peer"
                      placeholder=" " 
                      required
                    />
                    <label
                      htmlFor="login_email"
                      className="absolute text-sm text-gray-300 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:left-0 peer-focus:text-blue-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
                    >
                      <User className="inline-block mr-2 -mt-1" size={16} />
                      Email Address
                    </label>
                  </div>
                  
                  <div className="relative z-0">
                    <input
                      type="password"
                      id="login_password"
                      value={loginPass}
                      onChange={e => setLoginPass(e.target.value)}
                      className="block py-2.5 px-0 w-full text-sm text-white bg-transparent border-0 border-b border-gray-300/50 appearance-none focus:outline-none focus:ring-0 focus:border-blue-400 peer"
                      placeholder=" "
                      required
                    />
                    <label
                      htmlFor="login_password"
                      className="absolute text-sm text-gray-300 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:left-0 peer-focus:text-blue-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
                    >
                      <Lock className="inline-block mr-2 -mt-1" size={16} />
                      Password
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <button type="button" onClick={() => setTab('forgot')} className="text-xs text-blue-300 hover:text-white transition">Forgot Password?</button>
                  </div>
                  
                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="group w-full flex items-center justify-center py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 rounded-lg text-white font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-blue-500 transition-all duration-300 shadow-lg shadow-blue-900/50"
                  >
                    {loginLoading ? 'Signing In...' : 'Sign In'}
                    {!loginLoading && <ArrowRight className="ml-2 h-5 w-5 transform group-hover:translate-x-1 transition-transform" />}
                  </button>

                  <div className="relative flex py-2 items-center">
                      <div className="flex-grow border-t border-gray-400/30"></div>
                      <span className="flex-shrink mx-4 text-gray-400 text-xs">OR CONTINUE WITH</span>
                      <div className="flex-grow border-t border-gray-400/30"></div>
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogle}
                    disabled={googleLoading}
                    className="w-full flex items-center justify-center py-3 px-4 bg-white/90 hover:bg-white rounded-lg text-gray-700 font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-blue-500 transition-all duration-300"
                  >
                    {googleLoading ? 'Redirecting...' : (
                      <>
                        <svg className="w-5 h-5 mr-2" viewBox="0 0 48 48">
                          <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039L38.802 8.841C34.553 4.806 29.613 2.5 24 2.5C11.983 2.5 2.5 11.983 2.5 24s9.483 21.5 21.5 21.5S45.5 36.017 45.5 24c0-1.538-.135-3.022-.389-4.417z"></path><path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12.5 24 12.5c3.059 0 5.842 1.154 7.961 3.039l5.839-5.841C34.553 4.806 29.613 2.5 24 2.5C16.318 2.5 9.642 6.723 6.306 14.691z"></path><path fill="#4CAF50" d="M24 45.5c5.613 0 10.553-2.306 14.802-6.341l-5.839-5.841C30.842 35.846 27.059 38 24 38c-5.039 0-9.345-2.608-11.124-6.481l-6.571 4.819C9.642 41.277 16.318 45.5 24 45.5z"></path><path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l5.839 5.841C44.196 35.123 45.5 29.837 45.5 24c0-1.538-.135-3.022-.389-4.417z"></path>
                        </svg>
                        Sign in with Google
                      </>
                    )}
                  </button>

                </form>
                <div className="mt-6 text-center text-sm text-gray-300">
                  Don't have an account? <button type="button" onClick={() => setTab('register')} className="font-semibold text-blue-400 hover:text-white transition">Sign Up</button>
                </div>
              </motion.div>
            )}

            {/* REGISTER FORM */}
            {tab === 'register' && (
              <motion.div key="register" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-white">Create Account</h2>
                  <p className="mt-2 text-sm text-gray-300">Join to access premium curriculum</p>
                </div>
                
                <form onSubmit={handleRegister} className="space-y-8">
                  <div className="relative z-0">
                    <input
                      type="text"
                      id="reg_name"
                      value={regName}
                      onChange={e => setRegName(e.target.value)}
                      className="block py-2.5 px-0 w-full text-sm text-white bg-transparent border-0 border-b border-gray-300/50 appearance-none focus:outline-none focus:ring-0 focus:border-blue-400 peer"
                      placeholder=" " 
                      required
                    />
                    <label
                      htmlFor="reg_name"
                      className="absolute text-sm text-gray-300 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:left-0 peer-focus:text-blue-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
                    >
                      <User className="inline-block mr-2 -mt-1" size={16} />
                      Full Name
                    </label>
                  </div>
                  <div className="relative z-0">
                    <input
                      type="email"
                      id="reg_email"
                      value={regEmail}
                      onChange={e => setRegEmail(e.target.value)}
                      className="block py-2.5 px-0 w-full text-sm text-white bg-transparent border-0 border-b border-gray-300/50 appearance-none focus:outline-none focus:ring-0 focus:border-blue-400 peer"
                      placeholder=" " 
                      required
                    />
                    <label
                      htmlFor="reg_email"
                      className="absolute text-sm text-gray-300 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:left-0 peer-focus:text-blue-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
                    >
                      <Mail className="inline-block mr-2 -mt-1" size={16} />
                      Email Address
                    </label>
                  </div>
                  <div className="relative z-0">
                    <input
                      type="password"
                      id="reg_password"
                      value={regPass}
                      onChange={e => setRegPass(e.target.value)}
                      className="block py-2.5 px-0 w-full text-sm text-white bg-transparent border-0 border-b border-gray-300/50 appearance-none focus:outline-none focus:ring-0 focus:border-blue-400 peer"
                      placeholder=" "
                      required
                    />
                    <label
                      htmlFor="reg_password"
                      className="absolute text-sm text-gray-300 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:left-0 peer-focus:text-blue-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
                    >
                      <Lock className="inline-block mr-2 -mt-1" size={16} />
                      Password
                    </label>
                  </div>
                  
                  <button
                    type="submit"
                    disabled={regLoading}
                    className="group w-full flex items-center justify-center py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 rounded-lg text-white font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-blue-500 transition-all duration-300 shadow-lg shadow-blue-900/50"
                  >
                    {regLoading ? 'Creating Account...' : 'Sign Up'}
                    {!regLoading && <ArrowRight className="ml-2 h-5 w-5 transform group-hover:translate-x-1 transition-transform" />}
                  </button>
                </form>
                <div className="mt-6 text-center text-sm text-gray-300">
                  Already have an account? <button type="button" onClick={() => setTab('login')} className="font-semibold text-blue-400 hover:text-white transition">Sign In</button>
                </div>
              </motion.div>
            )}

            {/* FORGOT PASSWORD FORM */}
            {tab === 'forgot' && (
              <motion.div key="forgot" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-white">Reset Password</h2>
                  <p className="mt-2 text-sm text-gray-300">We'll send you a recovery link</p>
                </div>
                
                <form onSubmit={handleForgot} className="space-y-8">
                  <div className="relative z-0">
                    <input
                      type="email"
                      id="forgot_email"
                      value={forgotEmail}
                      onChange={e => setForgotEmail(e.target.value)}
                      className="block py-2.5 px-0 w-full text-sm text-white bg-transparent border-0 border-b border-gray-300/50 appearance-none focus:outline-none focus:ring-0 focus:border-blue-400 peer"
                      placeholder=" " 
                      required
                    />
                    <label
                      htmlFor="forgot_email"
                      className="absolute text-sm text-gray-300 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:left-0 peer-focus:text-blue-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
                    >
                      <Mail className="inline-block mr-2 -mt-1" size={16} />
                      Email Address
                    </label>
                  </div>
                  
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="group w-full flex items-center justify-center py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 rounded-lg text-white font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-blue-500 transition-all duration-300 shadow-lg shadow-blue-900/50"
                  >
                    {forgotLoading ? 'Sending...' : 'Send Link'}
                    {!forgotLoading && <ArrowRight className="ml-2 h-5 w-5 transform group-hover:translate-x-1 transition-transform" />}
                  </button>
                </form>
                <div className="mt-6 text-center text-sm text-gray-300">
                  Remember your password? <button type="button" onClick={() => setTab('login')} className="font-semibold text-blue-400 hover:text-white transition">Sign In</button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
