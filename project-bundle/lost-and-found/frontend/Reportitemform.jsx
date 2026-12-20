import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from './src/context/AuthContext.jsx';
import PageHeader from './src/components/PageHeader.jsx';

const rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const apiBase = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;

const CATEGORIES = [
  'Electronics',
  'Bags / Accessories',
  'ID / Cards / Keys',
  'Books / Notes',
  'Clothing',
  'Other'
];

function getToken() {
  return (
    localStorage.getItem('lf_token') ||
    localStorage.getItem('token') ||
    localStorage.getItem('authToken') ||
    localStorage.getItem('accessToken')
  );
}

export default function Reportitemform({ type: propType }) {
  const location = useLocation();
  const { user } = useAuth();

  const itemType = useMemo(() => {
    if (propType === 'found' || propType === 'lost') {
      return propType;
    }
    return location.pathname.includes('/report/found') ? 'found' : 'lost';
  }, [propType, location.pathname]);

  const isFound = itemType === 'found';

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [spot, setSpot] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    setMessage('');
    setIsError(false);
  }, [itemType]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');
    setIsError(false);

    const token = getToken();

    try {
      const res = await fetch(`${apiBase}/items`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          title: title.trim(),
          category,
          location: spot.trim(),
          incident_date: incidentDate,
          type: itemType,
          description: description.trim(),
          user_id: user?.id || user?._id || user?.userId || undefined
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || data.error || 'Item save nahi ho saka.');
      }

      setTitle('');
      setCategory(CATEGORIES[0]);
      setSpot('');
      setIncidentDate('');
      setDescription('');
      setIsError(false);
      setMessage(
        isFound
          ? 'Found item report save ho gayi hai.'
          : 'Lost item report save ho gayi hai.'
      );
    } catch (err) {
      setIsError(true);
      setMessage(err.message || 'Item save nahi ho saka.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader
        title={isFound ? 'Report found item' : 'Report lost item'}
        description={
          isFound
            ? 'Submit details of an item you found on campus.'
            : 'Submit details of an item you lost on campus.'
        }
      />

      <div className="card max-w-2xl">
        <h2 className="mb-4 font-display text-lg font-semibold text-navy">
          {isFound ? 'Report Found Item' : 'Report Lost Item'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-navy">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Black Wallet ya Student Card"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy outline-none focus:border-sky"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-navy">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy outline-none focus:border-sky"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-navy">Location</label>
            <input
              type="text"
              required
              value={spot}
              onChange={(e) => setSpot(e.target.value)}
              placeholder="e.g. Library, Lab 2, Canteen"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy outline-none focus:border-sky"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-navy">Date</label>
            <input
              type="date"
              required
              value={incidentDate}
              onChange={(e) => setIncidentDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy outline-none focus:border-sky"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-navy">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Pehchan ya mazeed details likhein..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-navy outline-none focus:border-sky"
            />
          </div>

          {message && (
            <p
              className={`rounded-lg px-3 py-2 text-sm font-medium ${
                isError
                  ? 'bg-red-50 text-red-600'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-navy px-5 py-2 text-sm font-medium text-white transition hover:opacity-95 disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </form>
      </div>
    </>
  );
}