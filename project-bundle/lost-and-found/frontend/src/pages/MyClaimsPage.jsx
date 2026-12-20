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

export default function MyClaimsPage() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchClaims() {
      setLoading(true);
      setError('');
      const token = getToken();

      try {
        let res = await fetch(`${apiBase}/claims/my`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });

        if (res.status === 404) {
          res = await fetch(`${apiBase}/claims`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          });
        }

        if (res.status === 404) {
          setClaims([]);
          setLoading(false);
          return;
        }

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || data.error || 'Claims load nahi ho sake.');
        }

        const list = Array.isArray(data) ? data : data.claims || [];
        setClaims(list);
      } catch (err) {
        setError(err.message || 'Claims fetch karte waqt masla aaya.');
      } finally {
        setLoading(false);
      }
    }

    fetchClaims();
  }, []);

  return (
    <>
      <PageHeader
        title="My claims"
        description="Track the status of items you have claimed."
      />

      <div className="card">
        {loading ? (
          <p className="text-sm text-muted">Loading your claims...</p>
        ) : error ? (
          <p className="text-sm font-medium text-red-600">{error}</p>
        ) : claims.length === 0 ? (
          <p className="text-sm text-muted">
            Abhi tak koi claim submit nahi hua. Search items se kisi item ko claim karein.
          </p>
        ) : (
          <div className="space-y-3">
            {claims.map((claim) => (
              <div
                key={claim.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 p-4"
              >
                <div>
                  <p className="font-medium text-navy">
                    {claim.item_title || claim.title || `Item #${claim.item_id || claim.id}`}
                  </p>
                  {claim.created_at && (
                    <p className="text-xs text-muted">
                      Submitted: {new Date(claim.created_at).toLocaleDateString()}
                    </p>
                  )}
                </div>

                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-navy">
                  {claim.status || 'Pending'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}