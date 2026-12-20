import { useEffect, useState } from 'react';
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

export default function AdminStudentsPage() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStudents() {
      const token = getToken();
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      try {
        // 1) Try dedicated users/students endpoints if backend exposes one
        for (const path of ['/users', '/admin/students']) {
          const res = await fetch(`${apiBase}${path}`, { headers }).catch(() => null);
          if (res?.ok) {
            const data = await res.json().catch(() => null);
            const list = Array.isArray(data)
              ? data
              : data?.users || data?.students || [];
            const onlyStudents = list.filter((u) => (u.role || 'student') === 'student');
            if (onlyStudents.length > 0 || Array.isArray(data?.users)) {
              setStudents(onlyStudents);
              return;
            }
          }
        }

        // 2) Fallback: derive unique students from claims & items
        const [claimsRes, itemsRes] = await Promise.all([
          fetch(`${apiBase}/claims/all`, { headers }).catch(() => null),
          fetch(`${apiBase}/items`, { headers }).catch(() => null)
        ]);

        const map = new Map();
        const claimsData = claimsRes?.ok ? await claimsRes.json().catch(() => []) : [];
        const itemsData = itemsRes?.ok ? await itemsRes.json().catch(() => []) : [];

        for (const c of Array.isArray(claimsData) ? claimsData : claimsData.claims || []) {
          const u = c.user || c.student || c.claimant;
          const key = u?.email || u?.student_id || c.user_id;
          if (key && !map.has(key)) {
            map.set(key, {
              id: u?.id || key,
              full_name: u?.full_name || u?.fullName || 'Student',
              email: u?.email || '—',
              student_id: u?.student_id || u?.studentId || '—',
              department: u?.department || '—'
            });
          }
        }

        for (const item of Array.isArray(itemsData) ? itemsData : itemsData.items || []) {
          const u = item.user || item.reporter;
          const key = u?.email || u?.student_id || item.user_id;
          if (key && !map.has(key)) {
            map.set(key, {
              id: u?.id || key,
              full_name: u?.full_name || u?.fullName || 'Student',
              email: u?.email || '—',
              student_id: u?.student_id || u?.studentId || '—',
              department: u?.department || '—'
            });
          }
        }

        setStudents(Array.from(map.values()));
      } finally {
        setLoading(false);
      }
    }

    loadStudents();
  }, []);

  const filtered = students.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${s.full_name || ''} ${s.email || ''} ${s.student_id || ''} ${s.department || ''}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <>
      <PageHeader
        title="Students"
        description="Registered students directory and campus activity."
      />

      <div className="mb-5">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, roll ID, email, or department..."
          className="w-full max-w-md rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-sky dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
      </div>

      {loading ? (
        <div className="card text-sm text-muted">Loading students...</div>
      ) : filtered.length === 0 ? (
        <div className="card text-sm text-muted">Koi student record nahi mila.</div>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Student ID</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Email</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-medium text-navy dark:text-white">
                    {s.full_name}
                  </td>
                  <td className="px-4 py-3">{s.student_id}</td>
                  <td className="px-4 py-3">{s.department}</td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{s.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}