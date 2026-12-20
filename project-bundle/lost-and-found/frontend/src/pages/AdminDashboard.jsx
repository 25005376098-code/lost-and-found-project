import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, FileSearch, Users } from 'lucide-react';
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

export default function AdminDashboard() {
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOverview() {
      const token = getToken();
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      try {
        const [itemsRes, claimsRes] = await Promise.all([
          fetch(`${apiBase}/items`, { headers }).catch(() => null),
          fetch(`${apiBase}/claims/all`, { headers }).catch(() => null)
        ]);

        if (itemsRes?.ok) {
          const itemsData = await itemsRes.json().catch(() => []);
          setItems(Array.isArray(itemsData) ? itemsData : itemsData.items || []);
        }
        if (claimsRes?.ok) {
          const claimsData = await claimsRes.json().catch(() => []);
          setClaims(Array.isArray(claimsData) ? claimsData : claimsData.claims || []);
        }
      } finally {
        setLoading(false);
      }
    }

    loadOverview();
  }, []);

  const lostCount = items.filter((i) => i.type === 'lost').length;
  const foundCount = items.filter((i) => i.type === 'found').length;
  const pendingClaims = claims.filter((c) => (c.status || 'pending') === 'pending').length;
  const approvedClaims = claims.filter((c) => c.status === 'approved').length;

  const cards = [
    { label: 'Total Reports', value: items.length, sub: `${lostCount} lost • ${foundCount} found` },
    { label: 'Pending Claims', value: pendingClaims, sub: 'Needs admin review' },
    { label: 'Approved Claims', value: approvedClaims, sub: 'Verified handovers' },
    { label: 'Total Claims', value: claims.length, sub: 'All submissions' }
  ];

  return (
    <>
      <PageHeader
        title="Admin Control Center"
        description="Complete overview of campus reports, student claims, and verification status."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="card dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {card.label}
            </p>
            <p className="mt-2 text-3xl font-bold text-navy dark:text-white">
              {loading ? '—' : card.value}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Link
          to="/admin/claims"
          className="card flex items-center gap-3 transition hover:border-sky dark:border-slate-800 dark:bg-slate-900"
        >
          <ClipboardList className="text-sky" size={22} />
          <div>
            <p className="font-semibold text-navy dark:text-white">Manage Claims</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Approve or reject claims</p>
          </div>
        </Link>

        <Link
          to="/admin/items"
          className="card flex items-center gap-3 transition hover:border-sky dark:border-slate-800 dark:bg-slate-900"
        >
          <FileSearch className="text-sky" size={22} />
          <div>
            <p className="font-semibold text-navy dark:text-white">All Reports</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">View lost &amp; found items</p>
          </div>
        </Link>

        <Link
          to="/admin/students"
          className="card flex items-center gap-3 transition hover:border-sky dark:border-slate-800 dark:bg-slate-900"
        >
          <Users className="text-sky" size={22} />
          <div>
            <p className="font-semibold text-navy dark:text-white">Students</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Registered student directory</p>
          </div>
        </Link>
      </div>
    </>
  );
}