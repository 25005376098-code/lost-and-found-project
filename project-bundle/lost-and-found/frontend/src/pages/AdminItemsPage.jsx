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

export default function AdminItemsPage() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadItems() {
      const token = getToken();
      try {
        const res = await fetch(`${apiBase}/items`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        const data = await res.json().catch(() => []);
        if (!res.ok) {
          throw new Error(data.message || 'Reports load nahi ho sake.');
        }
        setItems(Array.isArray(data) ? data : data.items || []);
      } catch (err) {
        setError(err.message || 'Reports load nahi ho sake.');
      } finally {
        setLoading(false);
      }
    }
    loadItems();
  }, []);

  const visibleItems =
    filter === 'all' ? items : items.filter((item) => item.type === filter);

  return (
    <>
      <PageHeader
        title="All reports"
        description="Complete list of lost and found reports submitted across campus."
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          {['all', 'lost', 'found'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize transition ${
                filter === t
                  ? 'bg-navy text-white dark:bg-sky dark:text-navy'
                  : 'text-slate-600 hover:text-navy dark:text-slate-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <span className="text-sm text-muted dark:text-slate-400">
          Total: {visibleItems.length}
        </span>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-600 dark:bg-red-950/50 dark:text-red-400">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card text-sm text-muted">Loading reports...</div>
      ) : visibleItems.length === 0 ? (
        <div className="card text-sm text-muted">Koi report nahi mili.</div>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {visibleItems.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-medium text-navy dark:text-white">
                    {item.title || 'Untitled'}
                  </td>
                  <td className="px-4 py-3 capitalize">{item.type || 'lost'}</td>
                  <td className="px-4 py-3">{item.category || '—'}</td>
                  <td className="px-4 py-3">{item.location || '—'}</td>
                  <td className="px-4 py-3 capitalize">{item.status || 'open'}</td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                    {item.created_at || item.date_reported
                      ? new Date(item.created_at || item.date_reported).toLocaleDateString()
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}