import { useState } from 'react';
import { Eye, EyeOff, Home } from 'lucide-react';
import { apiRequest } from '../api/client';
import { MEDIA_ASSETS } from '../data/mediaAssets';
import BrandLogo from './BrandLogo';

export default function LandscapeAuth({
  initialMode = 'signin',
  onBackToSite,
  onAuthenticate,
}) {
  const [isSignUp, setIsSignUp] = useState(initialMode === 'signup');

  // Unified Sign-In state (no role selector — auto-detects from credentials)
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // One-time Super Admin setup if server env password is empty and username "admin" needs setup
  const [needsSuperSetup, setNeedsSuperSetup] = useState(false);
  const [setupPassword, setSetupPassword] = useState('');
  const [setupMessage, setSetupMessage] = useState('');

  // School Sign-Up state (Students sign in with credentials issued by their school)
  const [schoolForm, setSchoolForm] = useState({
    schoolName: '',
    city: '',
    principalName: '',
    email: '',
    username: '',
    password: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleClaimSuperAdmin(e) {
    e.preventDefault();
    setError('');
    setSetupMessage('');
    if (setupPassword.trim().length < 6) {
      setError('Super Admin password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest('/auth/claim-super-admin', {
        method: 'POST',
        body: { password: setupPassword },
      });
      setNeedsSuperSetup(false);
      setPassword(setupPassword);
      setSetupPassword('');
      setSetupMessage(res.message || 'Super Admin password configured. Sign in now.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSignIn(e) {
    e.preventDefault();
    setError('');
    setSetupMessage('');
    if (!identifier.trim() || !password) {
      setError('Please enter your username/ID/email and password.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: {
          identifier: identifier.trim(),
          password,
        },
      });
      onAuthenticate(res.token, res.user);
    } catch (err) {
      if (err.data?.needsSetup) {
        setNeedsSuperSetup(true);
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSchoolSignUp(e) {
    e.preventDefault();
    setError('');
    if (
      !schoolForm.schoolName.trim() ||
      !schoolForm.principalName.trim() ||
      !schoolForm.email.trim() ||
      !schoolForm.username.trim() ||
      schoolForm.password.length < 6
    ) {
      setError('Please fill in all required school fields (password min 6 chars).');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest('/auth/school-signup', {
        method: 'POST',
        body: schoolForm,
      });
      onAuthenticate(res.token, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const inputStyle =
    'w-full px-4 py-3 text-sm bg-slate-100 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-teal-600 focus:outline-none transition-colors';

  const SignInFormBlock = (
    <div className="w-full max-w-sm mx-auto text-center">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
        Sign In
      </h1>
      <p className="text-xs sm:text-sm text-slate-500 mb-6">
        Sign in with Username, Email, School Code, or Student ID
      </p>

      {needsSuperSetup ? (
        <form
          onSubmit={handleClaimSuperAdmin}
          className="space-y-3 text-left p-4 bg-slate-50 border border-slate-200 rounded-xl"
        >
          <p className="text-xs font-semibold text-slate-900">
            First-Time Super Admin Setup
          </p>
          <p className="text-xs text-slate-500">
            Set the initial password for <span className="font-mono">admin</span>.
          </p>
          <input
            type="password"
            required
            value={setupPassword}
            onChange={(e) => setSetupPassword(e.target.value)}
            placeholder="Choose password (min 6 chars)"
            className={inputStyle}
          />
          {error && (
            <p className="text-xs font-medium text-red-600" role="alert">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setNeedsSuperSetup(false);
                setError('');
              }}
              className="px-3 py-2.5 text-xs font-semibold text-slate-700 bg-slate-200 rounded-lg cursor-pointer"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
              className="flex-1 py-2.5 text-xs font-bold uppercase tracking-wider text-white rounded-lg hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Saving...' : 'Save Password'}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleSignIn} className="space-y-3.5 text-left">
          <input
            type="text"
            required
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Username, Email, School Code, or Student ID"
            className={inputStyle}
          />

          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter Password"
              className={`${inputStyle} pr-10`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          {setupMessage && (
            <p className="text-xs font-medium text-emerald-700 text-center">
              {setupMessage}
            </p>
          )}
          {error && (
            <p className="text-xs font-medium text-red-600 text-center" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
            className="w-full mt-2 py-3 px-6 text-xs font-bold uppercase tracking-widest text-white rounded-lg hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
          >
            {loading ? 'Signing In...' : 'SIGN IN'}
          </button>
        </form>
      )}
    </div>
  );

  const SchoolSignUpFormBlock = (
    <div className="w-full max-w-sm mx-auto text-center">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-1.5">
        Create Account
      </h1>
      <p className="text-xs text-slate-500 mb-4">
        Register a school campus (Students sign in with school-issued IDs)
      </p>

      <form onSubmit={handleSchoolSignUp} className="space-y-2.5 text-left">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            required
            value={schoolForm.schoolName}
            onChange={(e) =>
              setSchoolForm({ ...schoolForm, schoolName: e.target.value })
            }
            placeholder="School Name"
            className={inputStyle}
          />
          <input
            type="text"
            value={schoolForm.city}
            onChange={(e) => setSchoolForm({ ...schoolForm, city: e.target.value })}
            placeholder="City"
            className={inputStyle}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            required
            value={schoolForm.principalName}
            onChange={(e) =>
              setSchoolForm({ ...schoolForm, principalName: e.target.value })
            }
            placeholder="Principal Name"
            className={inputStyle}
          />
          <input
            type="email"
            required
            value={schoolForm.email}
            onChange={(e) => setSchoolForm({ ...schoolForm, email: e.target.value })}
            placeholder="Official Email"
            className={inputStyle}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            required
            value={schoolForm.username}
            onChange={(e) =>
              setSchoolForm({ ...schoolForm, username: e.target.value })
            }
            placeholder="Username"
            className={inputStyle}
          />
          <input
            type="password"
            required
            value={schoolForm.password}
            onChange={(e) =>
              setSchoolForm({ ...schoolForm, password: e.target.value })
            }
            placeholder="Password (min 6)"
            className={inputStyle}
          />
        </div>

        {error && (
          <p className="text-xs font-medium text-red-600 text-center" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
          className="w-full mt-2 py-3 px-6 text-xs font-bold uppercase tracking-widest text-white rounded-lg hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
        >
          {loading ? 'Creating...' : 'SIGN UP'}
        </button>
      </form>
    </div>
  );

  return (
    <div className="relative min-h-screen bg-slate-100 flex items-center justify-center pt-16 pb-6 px-3 md:p-4">
      <button
        type="button"
        onClick={onBackToSite}
        title="Back to Website"
        aria-label="Back to Website"
        className="fixed top-4 left-4 z-40 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
      >
        <Home className="w-4 h-4" />
      </button>

      {/* Desktop / Tablet Sliding Split-Panel Auth (matching user's index.html structure) */}
      <div className="hidden md:block relative w-full max-w-4xl min-h-[480px] bg-white rounded-[24px] shadow-md border border-slate-200 overflow-hidden">
        {/* Sign Up Container (Right Half) */}
        <div
          className={`absolute top-0 left-0 w-1/2 h-full px-8 lg:px-10 flex items-center justify-center transition-all duration-500 ease-in-out ${
            isSignUp
              ? 'translate-x-full opacity-100 z-20 pointer-events-auto'
              : 'translate-x-0 opacity-0 z-10 pointer-events-none'
          }`}
        >
          {SchoolSignUpFormBlock}
        </div>

        {/* Sign In Container (Left Half) */}
        <div
          className={`absolute top-0 left-0 w-1/2 h-full px-8 lg:px-10 flex items-center justify-center transition-all duration-500 ease-in-out ${
            isSignUp
              ? 'translate-x-full opacity-0 z-10 pointer-events-none'
              : 'translate-x-0 opacity-100 z-20 pointer-events-auto'
          }`}
        >
          {SignInFormBlock}
        </div>

        {/* Sliding Overlay Container */}
        <div
          className={`absolute top-0 left-1/2 w-1/2 h-full overflow-hidden z-30 transition-transform duration-500 ease-in-out ${
            isSignUp ? '-translate-x-full' : 'translate-x-0'
          }`}
        >
          <div
            className={`relative -left-full h-full w-[200%] text-white transition-transform duration-500 ease-in-out ${
              isSignUp ? 'translate-x-1/2' : 'translate-x-0'
            }`}
          >
            <img
              src={MEDIA_ASSETS.loginHexBg}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-slate-950/65" />

            {/* Overlay Left (Visible when Sign Up is active) */}
            <div
              className={`absolute top-0 left-0 w-1/2 h-full px-10 flex flex-col items-center justify-center text-center transition-transform duration-500 ease-in-out ${
                isSignUp ? 'translate-x-0' : '-translate-x-[20%]'
              }`}
            >
              <h2 className="font-display text-3xl font-bold text-white mb-3">
                Welcome Back
              </h2>
              <p className="text-sm text-slate-200 leading-relaxed mb-6 max-w-xs">
                Sign in with your assigned username, school code, or student ID and
                password.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(false);
                  setError('');
                  setNeedsSuperSetup(false);
                }}
                className="px-9 py-2.5 text-xs font-bold uppercase tracking-widest text-white border border-white rounded-full bg-transparent hover:bg-white hover:text-slate-900 transition-colors cursor-pointer"
              >
                SIGN IN
              </button>
            </div>

            {/* Overlay Right (Visible when Sign In is active) */}
            <div
              className={`absolute top-0 right-0 w-1/2 h-full px-10 flex flex-col items-center justify-center text-center transition-transform duration-500 ease-in-out ${
                isSignUp ? 'translate-x-[20%]' : 'translate-x-0'
              }`}
            >
              <h2 className="font-display text-3xl font-bold text-white mb-3">
                Register School
              </h2>
              <p className="text-sm text-slate-200 leading-relaxed mb-6 max-w-xs">
                Create a School Admin account to manage students, attendance, fees,
                and exam marks.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(true);
                  setError('');
                  setNeedsSuperSetup(false);
                }}
                className="px-9 py-2.5 text-xs font-bold uppercase tracking-widest text-white border border-white rounded-full bg-transparent hover:bg-white hover:text-slate-900 transition-colors cursor-pointer"
              >
                SIGN UP
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Phone Clean App Auth (< md, No Background Image) */}
      <div className="md:hidden w-full max-w-md bg-white rounded-[28px] shadow-md border border-slate-200 overflow-hidden">
        <div
          style={{
            background:
              'linear-gradient(135deg, #0f172a 0%, #115e59 60%, var(--erp-accent, #0d9488) 100%)',
          }}
          className="relative px-6 pt-7 pb-9 text-white overflow-hidden"
        >
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10 pointer-events-none" />
          <div className="absolute right-8 -bottom-10 w-24 h-24 rounded-full bg-white/10 pointer-events-none" />
          <div className="relative z-10">
            <BrandLogo inverted />
            <h2 className="font-display text-2xl font-bold text-white mt-4">
              {isSignUp ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="text-xs text-slate-200 mt-1">
              {isSignUp
                ? 'Register your school campus to get started'
                : 'Sign in with your school, admin, or student credentials'}
            </p>
          </div>
        </div>

        <div className="-mt-4 relative z-10 bg-white rounded-t-[24px] px-6 pt-6 pb-7">
          {isSignUp ? SchoolSignUpFormBlock : SignInFormBlock}

          <div className="mt-5 pt-4 border-t border-slate-100 text-center">
            <span className="text-xs text-slate-500">
              {isSignUp
                ? 'Already have a registered account? '
                : "Don't have a school account? "}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsSignUp((prev) => !prev);
                setError('');
                setNeedsSuperSetup(false);
              }}
              style={{ color: 'var(--erp-accent, #0d9488)' }}
              className="text-xs font-bold hover:underline cursor-pointer"
            >
              {isSignUp ? 'Sign In' : 'Sign Up'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
