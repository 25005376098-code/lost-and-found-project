import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import PasswordInput, { validatePassword } from '../components/PasswordInput.jsx';
import { Sun, Moon } from 'lucide-react';

export default function Register() {
  const { register } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialRole = searchParams.get('role') === 'admin' ? 'admin' : 'student';
  const [role, setRole] = useState(initialRole);
  const [adminExists, setAdminExists] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/api$/, '');
    fetch(`${apiBase}/api/auth/admin-exists`)
      .then((r) => r.json())
      .then((d) => {
        const exists = Boolean(d.exists);
        setAdminExists(exists);
        if (exists && role === 'admin') {
          setRole('student');
        }
      })
      .catch(() => {});
  }, [role]);

  const isAdminRole = role === 'admin';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (isAdminRole && adminExists) {
      setError('Admin account pehle se bana hua hai. Dubara admin register nahi ho sakta.');
      return;
    }

    const pwdErrors = validatePassword(password);
    if (pwdErrors.length > 0) {
      setError(pwdErrors[0]);
      return;
    }

    if (password !== confirmPassword) {
      setError('Password aur Confirm Password match nahi kar rahe.');
      return;
    }

    setLoading(true);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        ...(isAdminRole
          ? {}
          : { studentId: studentId.trim(), department: department.trim() }),
        password,
        role
      });
      navigate(isAdminRole ? '/admin' : '/dashboard', { replace: true });
    } catch (err) {
      setError(err?.message || 'Registration nahi ho saki. Dobara try karein.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-10 text-ink transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-deep dark:text-sky">
              Lost &amp; Found Smart Campus
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-navy dark:text-white">
              {isAdminRole ? 'Create Admin Account' : 'Create Student Account'}
            </h1>
            <p className="mt-1 text-sm text-muted dark:text-slate-400">
              {isAdminRole
                ? 'Campus control center ke liye admin details darj karein.'
                : 'Student account bana kar apni information save karein.'}
            </p>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-lg border border-slate-200 p-2 text-navy transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 dark:bg-red-950/50 dark:text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy dark:text-slate-200">
              Full name
            </label>
            <input
              type="text"
              name="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={isAdminRole ? 'Admin Name' : 'Ali Raza'}
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-ink outline-none transition focus:border-sky focus:ring-2 focus:ring-sky/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          {!isAdminRole && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-navy dark:text-slate-200">
                  Student / Roll ID
                </label>
                <input
                  type="text"
                  name="studentId"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="BSCS-22-01"
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-ink outline-none transition focus:border-sky focus:ring-2 focus:ring-sky/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-navy dark:text-slate-200">
                  Department
                </label>
                <input
                  type="text"
                  name="department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Computer Science"
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-ink outline-none transition focus:border-sky focus:ring-2 focus:ring-sky/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy dark:text-slate-200">
              Email address
            </label>
            <input
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@campus.edu"
              autoComplete="email"
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-ink outline-none transition focus:border-sky focus:ring-2 focus:ring-sky/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy dark:text-slate-200">
              Password
            </label>
            <PasswordInput
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create strong password"
              autoComplete="new-password"
              showValidation
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy dark:text-slate-200">
              Confirm password
            </label>
            <PasswordInput
              name="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              autoComplete="new-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-navy px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-dark disabled:opacity-60 dark:bg-sky dark:text-navy dark:hover:opacity-90"
          >
            {loading
              ? 'Creating account...'
              : isAdminRole
              ? 'Create Admin Account'
              : 'Create Student Account'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-muted dark:text-slate-400">
          Pehle se account hai?{' '}
          <Link
            to="/login"
            className="font-semibold text-sky-deep hover:underline dark:text-sky"
          >
            Sign in karein
          </Link>
        </p>
      </div>
    </div>
  );
}