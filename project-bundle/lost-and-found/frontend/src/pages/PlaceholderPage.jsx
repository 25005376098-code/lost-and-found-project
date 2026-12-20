import PageHeader from '../components/PageHeader';
import ReportItemForm from '../../ReportItemForm.jsx';

// Used for pages that depend on backend APIs arriving in later parts.
export default function PlaceholderPage({ title, part }) {
  const normalizedTitle = (title || '').trim().toLowerCase();

  let defaultType = null;
  if (normalizedTitle === 'report lost item') {
    defaultType = 'lost';
  } else if (normalizedTitle === 'report found item') {
    defaultType = 'found';
  }

  return (
    <>
      <PageHeader title={title} />
      {defaultType ? (
        <div className="card">
          <ReportItemForm defaultType={defaultType} />
        </div>
      ) : (
        <div className="card text-sm text-muted">
          This page is connected to the API in {part}.
        </div>
      )}
    </>
  );
}