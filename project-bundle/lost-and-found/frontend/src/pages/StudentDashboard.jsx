import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, PackagePlus, Search, ClipboardList } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeader from '../components/PageHeader.jsx';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const quickActions = [
  { to: '/report/lost', label: 'Report lost item', icon: PlusCircle },
  { to: '/report/found', label: 'Report found item', icon: PackagePlus },
  { to: '/search', label: 'Search items', icon: Search },
  { to: '/my-claims', label: 'View my claims', icon: ClipboardList }
];

export default function StudentDashboard() {
  const { user } = useAuth();
  const firstName = user?.fullName?.split(' ')[0] || 'Student';

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      const token =
        localStorage.getItem('lf_token') ||
        localStorage.getItem('token') ||
        localStorage.getItem('authToken') ||
        localStorage.getItem('accessToken');

      try {
        const res = await fetch(`${apiUrl}/items`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });

        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data) ? data : data.items || [];
          setItems(list);
        }
      } catch (err) {
        console.error('Dashboard items load error:', err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  const lostCount = items.filter((item) => item.type?.toLowerCase() === 'lost').length;
  const foundCount = items.filter((item) => item.type?.toLowerCase() === 'found').length;

  const stats = [
    { label: 'Lost reports', value: lostCount },
    { label: 'Found reports', value: foundCount },
    { label: 'Active claims', value: 0 },
    { label: 'Items returned', value: 0 }
  ];

  return (
    <>
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description="Track your reports, claims, and notifications from one place."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value }) => (
          <div key={label} className="card">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-3 font-display text-3xl font-semibold text-navy">
              {loading ? '...' : value}
            </p>
            <p className="mt-1 text-xs text-slate-400">Live data from database</p>
          </div>
        ))}
      </div>

      <section className="mt-10">
        <h2 className="mb-4 font-display text-xl font-semibold text-navy">Quick actions</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="card flex items-center gap-3 transition hover:border-sky hover:shadow-md"
            >
              <Icon className="text-sky-deep" size={22} />
              <span className="font-medium text-navy">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="font-display text-lg font-semibold text-navy">My recent reports</h2>
          {loading ? (
            <p className="mt-4 text-sm text-muted">Loading reports...</p>
          ) : items.length === 0 ? (
            <p className="mt-4 text-sm text-muted">
              No reports yet. Report a lost or found item to see it here.
            </p>
          ) : (
            <ul className="mt-4 space-y-2 text-sm">
              {items.slice(0, 5).map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between rounded border border-slate-100 px-3 py-2"
                >
                  <span className="font-medium text-navy">{item.title}</span>
                  <span className="uppercase text-xs font-semibold text-sky-deep">
                    {item.type}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <h2 className="font-display text-lg font-semibold text-navy">Notifications</h2>
          <p className="mt-4 text-sm text-muted">You are all caught up.</p>
        </section>
      </div>
    </>
  );
}