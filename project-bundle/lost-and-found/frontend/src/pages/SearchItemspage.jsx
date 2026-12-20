import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';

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

export default function SearchItemsPage() {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    async function loadItems() {
      const token = getToken();
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      try {
        const res = await fetch(`${apiBase}/items`, { headers });
        const data = await res.json().catch(() => []);
        if (res.ok) {
          setItems(Array.isArray(data) ? data : data.items || []);
        }
      } finally {
        setLoading(false);
      }
    }
    loadItems();
  }, []);

  async function handleClaim(item) {
    if (!isAdmin) return;
    setNotice('');
    setClaimingId(item.id);
    try {
      const token = getToken();
      const res = await fetch(`${apiBase}/claims`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          itemId: item.id,
          reason: 'Claimed by admin from Search items'
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Claim submit nahi ho saka.');
      }
      setNotice(`"${item.title || 'Item'}" ke liye admin claim submit ho gaya.`);
    } catch (err) {
      setNotice(err.message || 'Claim submit nahi ho saka.');
    } finally {
      setClaimingId(null);
    }
  }

  const filtered = items.filter((item) => {
    const matchesType = typeFilter === 'all' || item.type === typeFilter;
    const hay = `${item.title || ''} ${item.category || ''} ${item.location || ''}`.toLowerCase();
    const matchesQuery = !query.trim() || hay.includes(query.trim().toLowerCase());
    return matchesType && matchesQuery;
  });

  return (
    <>
      <PageHeader
        title="Search items"
        description="Browse lost and found items by title, category, or location."
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, category, or location..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-ink outline-none focus:border-sky dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div className="flex rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          {['all', 'lost', 'found'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize transition ${
                typeFilter === t
                  ? 'bg-navy text-white dark:bg-sky dark:text-navy'
                  : 'text-slate-600 hover:text-navy dark:text-slate-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="mb-4 rounded-lg bg-sky-soft px-4 py-2.5 text-sm font-medium text-sky-deep dark:bg-sky/15 dark:text-sky">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="card text-sm text-muted">Loading items...</div>
      ) : filtered.length === 0 ? (
        <div className="card text-sm text-muted">Koi item nahi mila.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="card flex flex-col justify-between gap-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-navy dark:text-white">
                    {item.title || 'Untitled item'}
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                      item.type === 'found'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                    }`}
                  >
                    {item.type || 'lost'}
                  </span>
                </div>
                <p className="text-xs text-muted dark:text-slate-400">
                  {item.category || 'General'} • {item.location || 'Campus'}
                </p>
                {item.date_reported && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(item.date_reported).toLocaleDateString()}
                  </p>
                )}
              </div>

              {isAdmin && (
                <button
                  type="button"
                  disabled={claimingId === item.id}
                  onClick={() => handleClaim(item)}
                  className="btn-primary w-full"
                >
                  {claimingId === item.id ? 'Claiming...' : 'Claim item'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}