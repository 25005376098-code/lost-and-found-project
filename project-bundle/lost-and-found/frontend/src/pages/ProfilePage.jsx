import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeader from '../components/PageHeader.jsx';

const rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const apiBase = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;

function getToken() {
  return (
    localStorage.getItem('lf_token') ||
    localStorage.getItem('token') ||
    localStorage.getItem('authToken') ||
    localStorage.getItem('accessToken')
  );
}

export default function ProfilePage() {
  const { user, setUser } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || user?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [studentId, setStudentId] = useState(user?.studentId || user?.student_id || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [role, setRole] = useState(user?.role || 'student');
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    async function loadProfile() {
      const token = getToken();
      if (!token) return;

      try {
        const res = await fetch(`${apiBase}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) return;

        const data = await res.json();
        const profile = data.user || data;

        setFullName(profile.fullName || profile.full_name || '');
        setEmail(profile.email || '');
        setStudentId(profile.studentId || profile.student_id || '');
        setDepartment(profile.department || '');
        setRole(profile.role || 'student');

        if (typeof setUser === 'function') {
          setUser((prev) => ({ ...(prev || {}), ...profile }));
        }
      } catch (err) {
        console.error('Profile fetch error:', err);
      }
    }

    loadProfile();
  }, [setUser]);

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSaving(true);
    setStatusMessage('');
    const token = getToken();

    try {
      const res = await fetch(`${apiBase}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          fullName,
          full_name: fullName,
          studentId,
          student_id: studentId,
          department
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || data.error || 'Profile update nahi ho saki.');
      }

      const updated = data.user || data;
      if (typeof setUser === 'function') {
        setUser((prev) => ({
          ...(prev || {}),
          fullName,
          studentId,
          department,
          ...updated
        }));
      }

      setStatusMessage('Profile update ho gayi hai.');
    } catch (err) {
      setStatusMessage(err.message || 'Profile save karte waqt masla aaya.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Profile"
        description="View and update your student profile details."
      />

      <div className="card max-w-2xl">
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-navy">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy outline-none focus:border-sky"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-navy">Email</label>
            <input
              type="email"
              value={email}
              disabled
              className="w-full rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm text-slate-500"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-navy">Student ID</label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy outline-none focus:border-sky"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-navy">Department</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy outline-none focus:border-sky"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-navy">Role</label>
            <input
              type="text"
              value={role}
              disabled
              className="w-full rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm capitalize text-slate-500"
            />
          </div>

          {statusMessage && (
            <p className="rounded-lg bg-sky-50 px-3 py-2 text-sm font-medium text-sky-deep">
              {statusMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-navy px-5 py-2 text-sm font-medium text-white transition hover:opacity-95 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </form>
      </div>
    </>
  );
}