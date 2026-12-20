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

export default function AdminClaimsPage() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function fetchAllClaims() {
    setLoading(true);
    setError('');
    const token = getToken();

    try {
      const res = await fetch(`${apiBase}/claims/all`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });

      const data = await res.json().catch(() => ([]));
      if (!res.ok) {
        throw new Error(data.message || data.error || 'Claims load nahi ho sake.');
      }

      setClaims(Array.isArray(data) ? data : data.claims || []);
    } catch (err) {
      setError(err.message || 'Claims load nahi ho sake.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAllClaims();
  }, []);

  async function handleStatusChange(claimId, nextStatus) {
    setActionId(claimId);
    setError('');
    setNotice('');
    const token = getToken();

    try {
      const res = await fetch(`${apiBase}/claims/${claimId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ status: nextStatus })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || data.error || 'Status update nahi ho saka.');
      }

      setClaims((prev) =>
        prev.map((item) =>
          item.id === claimId ? { ...item, status: nextStatus } : item
        )
      );
      setNotice(`Claim ${nextStatus} ho gaya hai.`);
    } catch (err) {
      setError(err.message || 'Status update nahi ho saka.');
    } finally {
      setActionId('');
    }
  }

  return (
    <>
      <PageHeader
        title="Manage claims"
        description="Review submitted claims and approve or reject them."
      />

      {notice && (
        <p className="mb-4 rounded-lg bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
          {notice}
        </p>
      )}

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600">
          {error}
        </p>
      )}

      {loading ? (
        <div className="card text-sm text-slate-600">Loading claims...</div>
      ) : claims.length === 0 ? (
        <div className="card text-sm text-slate-600">Abhi koi claim submit nahi hua.</div>
      ) : (
        <div className="space-y-3">
          {claims.map((claim) => {
            const currentStatus = String(claim.status || 'pending').toLowerCase();
            const isBusy = actionId === claim.id;

            return (
              <div
                key={claim.id}
                className="card flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <p className="font-semibold text-navy">
                    {claim.item_title || claim.title || 'Claimed Item'}
                  </p>
                  <p className="text-xs text-slate-500">
                    Claimant ID: {claim.claimant_id || claim.user_id || 'N/A'}
                    {claim.created_at
                      ? ` • Submitted: ${new Date(claim.created_at).toLocaleDateString()}`
                      : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${
                      currentStatus === 'approved'
                        ? 'bg-emerald-100 text-emerald-700'
                        : currentStatus === 'rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {currentStatus}
                  </span>

                  <button
                    type="button"
                    disabled={isBusy || currentStatus === 'approved'}
                    onClick={() => handleStatusChange(claim.id, 'approved')}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
                  >
                    Approve
                  </button>

                  <button
                    type="button"
                    disabled={isBusy || currentStatus === 'rejected'}
                    onClick={() => handleStatusChange(claim.id, 'rejected')}
                    className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}