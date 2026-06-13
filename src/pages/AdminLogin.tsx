import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth, ADMIN_EMAIL } from '../context/AuthContext';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Mail, Lock, Eye, EyeOff, ArrowRight, KeyRound, RefreshCw, Chrome } from 'lucide-react';

type Tab = 'login' | 'forgot' | 'change';

export default function AdminLogin() {
  const { loginWithEmail, login, forgotPassword, changePassword, user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('login');

  // Login form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Forgot password form
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  // Change password form
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [changeLoading, setChangeLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    try {
      await loginWithEmail(email, password);
      // Auth context will check role and redirect via AdminLoginRoute
      toast.success('Authenticating admin...');
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      await login();
      toast.success('Google signed in, verifying admin role...');
    } catch (error: any) {
      toast.error(error.message || 'Google sign-in failed');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotLoading(true);
    try {
      await forgotPassword(forgotEmail);
      toast.success('Password reset email sent! Check your inbox.');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send reset email');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass !== confirmPass) {
      toast.error('New passwords do not match');
      return;
    }
    if (newPass.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setChangeLoading(true);
    try {
      await changePassword(currentPass, newPass);
      toast.success('Password changed successfully!');
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
      setTab('login');
    } catch (error: any) {
      toast.error(error.message || 'Failed to change password');
    } finally {
      setChangeLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-secondary/5 blur-[100px]" />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(0,242,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(0,242,255,0.5) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md mx-4"
      >
        {/* Card */}
        <div className="glass rounded-[2rem] border border-white/10 overflow-hidden shadow-[0_0_80px_rgba(0,242,255,0.08)]">
          {/* Header */}
          <div className="px-8 pt-10 pb-6 border-b border-white/5">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center">
                <Shield className="text-primary" size={24} />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight text-white">ADMIN PORTAL</h1>
                <p className="text-xs text-slate-500 font-medium">Restricted access — authorized personnel only</p>
              </div>
            </div>

            {/* Tab Switcher */}
            <div className="flex gap-1 p-1 bg-white/5 rounded-xl">
              {[
                { id: 'login', label: 'Login', icon: Lock },
                { id: 'forgot', label: 'Reset', icon: RefreshCw },
                { id: 'change', label: 'Change Pass', icon: KeyRound },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id as Tab)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                    tab === id
                      ? 'bg-primary/20 text-primary border border-primary/30'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <Icon size={12} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Forms */}
          <div className="px-8 py-8">
            <AnimatePresence mode="wait">
              {/* ── LOGIN ── */}
              {tab === 'login' && (
                <motion.form
                  key="login"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  onSubmit={handleLogin}
                  className="space-y-5"
                >
                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Admin Email</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" size={16} />
                      <input
                        id="admin-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-surface border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-primary/50 transition-all"
                        placeholder="admin@example.com"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                      <input
                        id="admin-password"
                        type={showPass ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-surface border border-white/10 rounded-xl pl-11 pr-12 py-3 text-sm focus:outline-none focus:border-primary/50 transition-all"
                        placeholder="••••••••"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass(!showPass)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                      >
                        {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => setTab('forgot')}
                      className="text-primary hover:underline font-bold"
                    >
                      Forgot password?
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('change')}
                      className="text-slate-500 hover:text-white font-bold transition-colors"
                    >
                      Change password
                    </button>
                  </div>

                  <button
                    id="admin-login-btn"
                    type="submit"
                    disabled={loggingIn}
                    className="w-full flex items-center justify-center gap-2 py-3.5 bg-primary text-black font-black rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(0,242,255,0.3)] hover:shadow-[0_0_30px_rgba(0,242,255,0.5)]"
                  >
                    {loggingIn ? (
                      <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    ) : (
                      <>SIGN IN AS ADMIN <ArrowRight size={18} /></>
                    )}
                  </button>

                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5" /></div>
                    <div className="relative flex justify-center"><span className="bg-surface px-4 text-xs text-slate-600 font-bold uppercase tracking-widest">or</span></div>
                  </div>

                  <button
                    id="admin-google-login-btn"
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={googleLoading}
                    className="w-full flex items-center justify-center gap-3 py-3.5 border border-white/10 rounded-xl hover:bg-white/5 transition-all text-sm font-bold disabled:opacity-50"
                  >
                    {googleLoading ? (
                      <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    ) : (
                      <><Chrome size={18} className="text-blue-400" /> Continue with Google</>
                    )}
                  </button>

                  <p className="text-center text-xs text-slate-600 mt-4">
                    Not admin?{' '}
                    <Link to="/login" className="text-primary hover:underline font-bold">
                      Student login →
                    </Link>
                  </p>
                </motion.form>
              )}

              {/* ── FORGOT PASSWORD ── */}
              {tab === 'forgot' && (
                <motion.form
                  key="forgot"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  onSubmit={handleForgot}
                  className="space-y-5"
                >
                  <div className="p-4 bg-amber-400/5 border border-amber-400/20 rounded-xl">
                    <p className="text-xs text-amber-300 font-medium">
                      A password reset link will be sent to the admin email address.
                    </p>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Admin Email</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" size={16} />
                      <input
                        type="email"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="w-full bg-surface border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-primary/50 transition-all"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full flex items-center justify-center gap-2 py-3.5 bg-amber-400 text-black font-black rounded-xl hover:bg-amber-300 transition-all disabled:opacity-50"
                  >
                    {forgotLoading ? (
                      <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    ) : (
                      <><RefreshCw size={16} /> SEND RESET EMAIL</>
                    )}
                  </button>

                  <button type="button" onClick={() => setTab('login')} className="w-full text-center text-xs text-slate-500 hover:text-white transition-colors font-bold">
                    ← Back to login
                  </button>
                </motion.form>
              )}

              {/* ── CHANGE PASSWORD ── */}
              {tab === 'change' && (
                <motion.form
                  key="change"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  onSubmit={handleChangePassword}
                  className="space-y-5"
                >
                  {!user && (
                    <div className="p-4 bg-red-400/5 border border-red-400/20 rounded-xl">
                      <p className="text-xs text-red-300 font-medium">
                        You must be logged in to change your password. Please login first.
                      </p>
                    </div>
                  )}

                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Current Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                      <input
                        type={showCurrentPass ? 'text' : 'password'}
                        value={currentPass}
                        onChange={(e) => setCurrentPass(e.target.value)}
                        className="w-full bg-surface border border-white/10 rounded-xl pl-11 pr-12 py-3 text-sm focus:outline-none focus:border-primary/50 transition-all"
                        placeholder="Current password"
                        required
                      />
                      <button type="button" onClick={() => setShowCurrentPass(!showCurrentPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
                        {showCurrentPass ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">New Password</label>
                    <div className="relative">
                      <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" size={16} />
                      <input
                        type={showNewPass ? 'text' : 'password'}
                        value={newPass}
                        onChange={(e) => setNewPass(e.target.value)}
                        className="w-full bg-surface border border-white/10 rounded-xl pl-11 pr-12 py-3 text-sm focus:outline-none focus:border-primary/50 transition-all"
                        placeholder="New password (min 6 chars)"
                        required
                        minLength={6}
                      />
                      <button type="button" onClick={() => setShowNewPass(!showNewPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
                        {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Confirm New Password</label>
                    <div className="relative">
                      <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                      <input
                        type="password"
                        value={confirmPass}
                        onChange={(e) => setConfirmPass(e.target.value)}
                        className={`w-full bg-surface border rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none transition-all ${
                          confirmPass && confirmPass !== newPass
                            ? 'border-red-400/50 focus:border-red-400'
                            : 'border-white/10 focus:border-primary/50'
                        }`}
                        placeholder="Confirm new password"
                        required
                      />
                    </div>
                    {confirmPass && confirmPass !== newPass && (
                      <p className="text-xs text-red-400 mt-1 font-medium">Passwords don't match</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={changeLoading || !user}
                    className="w-full flex items-center justify-center gap-2 py-3.5 bg-primary text-black font-black rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(0,242,255,0.3)]"
                  >
                    {changeLoading ? (
                      <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    ) : (
                      <><KeyRound size={16} /> UPDATE PASSWORD</>
                    )}
                  </button>

                  <button type="button" onClick={() => setTab('login')} className="w-full text-center text-xs text-slate-500 hover:text-white transition-colors font-bold">
                    ← Back to login
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
