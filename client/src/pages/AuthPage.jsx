import { useState } from 'react';
import {
  CheckCircle2,
  Footprints,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  Watch,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function AuthPage({ initialMode = 'register' }) {
  const [mode, setMode] = useState(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { register, login, proctoredNotice } = useAuth();
  const navigate = useNavigate();

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
    navigate(nextMode === 'register' ? '/register' : '/login', { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      if (mode === 'register') {
        const res = await register({ fullName, email, phone, password });
        setSuccessMsg(res.message);
        setPassword('');
        setMode('login');
        navigate('/login', { replace: true });
      } else {
        await login({ email, password });
        navigate('/dashboard/watches', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07090f] text-slate-100 flex flex-col lg:flex-row relative overflow-hidden">
      {/* Ambient luxury gradients */}
      <div className="pointer-events-none absolute -top-40 -left-40 h-96 w-96 rounded-full bg-amber-500/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[30rem] w-[30rem] rounded-full bg-indigo-500/10 blur-3xl" />

      {/* Left Brand Showcase */}
      <div className="lg:w-1/2 p-8 sm:p-12 lg:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10 relative z-10">
        <div>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/10 p-2 flex items-center justify-center shrink-0">
              <img src="/logo.png" alt="Brand Logo" className="w-full h-full object-contain" />
            </div>
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/25 text-amber-300 text-xs font-semibold tracking-widest uppercase">
              <ShieldCheck className="w-4 h-4" />
              Proctored Shopping Portal
            </div>
          </div>

          <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white leading-[1.1]">
            ATELIER <span className="text-amber-400">VÉRA</span>
          </h1>
          <p className="mt-4 text-slate-400 text-base sm:text-lg max-w-md leading-relaxed">
            Curated Swiss-grade timepieces, Italian footwear, and couture dresses — secured with persistent database accounts and single-session proctored rules.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-10">
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 backdrop-blur-sm">
            <Watch className="w-6 h-6 text-amber-400 mb-3" />
            <div className="font-semibold text-white">Watches</div>
            <div className="text-xs text-slate-400 mt-1">Chronographs & Tourbillons</div>
          </div>
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 backdrop-blur-sm">
            <Footprints className="w-6 h-6 text-amber-400 mb-3" />
            <div className="font-semibold text-white">Shoes</div>
            <div className="text-xs text-slate-400 mt-1">Handcrafted Boots & Sneakers</div>
          </div>
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 backdrop-blur-sm">
            <Sparkles className="w-6 h-6 text-amber-400 mb-3" />
            <div className="font-semibold text-white">Dresses</div>
            <div className="text-xs text-slate-400 mt-1">Silk Gowns & Tailored Linen</div>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/70 border border-amber-500/20 p-4 flex items-start gap-3">
          <Lock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-300 leading-relaxed">
            <span className="font-semibold text-amber-300">Proctored Access Rule:</span> Register first to save your credentials in our PostgreSQL database, then log in. Once logged in, you cannot log in again until you explicitly click <span className="text-white font-medium">Logout</span>.
          </div>
        </div>
      </div>

      {/* Right Auth Card */}
      <div className="lg:w-1/2 p-6 sm:p-12 lg:p-16 flex items-center justify-center relative z-10">
        <div className="w-full max-w-md rounded-3xl bg-slate-900/80 border border-white/10 p-7 sm:p-9 shadow-2xl backdrop-blur-xl">
          {/* Step Tabs: Register First -> Login */}
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-950/80 border border-white/10 mb-7">
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`py-2.5 px-4 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-amber-400 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              1. Register
            </button>
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`py-2.5 px-4 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-amber-400 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              2. Login
            </button>
          </div>

          <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-white">
            {mode === 'register' ? 'Create Your Account' : 'Welcome Back'}
          </h2>
          <p className="text-sm text-slate-400 mt-1.5 mb-6">
            {mode === 'register'
              ? 'Step 1: Register to save your profile in the database.'
              : 'Step 2: Sign in with your registered credentials.'}
          </p>

          {proctoredNotice && !successMsg && !error && (
            <div className="mb-5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 text-xs text-emerald-300 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{proctoredNotice}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 text-xs text-emerald-300 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {error && (
            <div className="mb-5 rounded-xl bg-rose-500/10 border border-rose-500/30 p-3.5 text-xs text-rose-300 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aria Montgomery"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400/70 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Phone Number (Optional)</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 234-5678"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400/70 transition"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aria@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400/70 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400/70 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-3 px-5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                'Processing...'
              ) : mode === 'register' ? (
                <>
                  Register & Save Account
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  Login to Dashboard
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-400">
            {mode === 'register' ? (
              <>
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="text-amber-400 hover:underline font-semibold cursor-pointer"
                >
                  Login here
                </button>
              </>
            ) : (
              <>
                New shopper?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="text-amber-400 hover:underline font-semibold cursor-pointer"
                >
                  Register first
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

