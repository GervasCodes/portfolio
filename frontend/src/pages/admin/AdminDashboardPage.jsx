import { useEffect, useState } from 'react';
import { Eye, Users, FolderKanban, Mail } from 'lucide-react';
import AdminShell from '@/components/layout/AdminShell';
import BarSeries from '@/components/ui/BarSeries';
import { PortfolioAPI } from '@/services/api';

const RANGES = [7, 30, 90];

/** Area chart for daily visits; days with no visits are drawn as zero. */
function VisitsChart({ rows, days }) {
  const byDay = Object.fromEntries(rows.map((r) => [String(r.date).slice(0, 10), Number(r.visits)]));
  const series = Array.from({ length: days }, (_, i) => {
    const date = new Date(Date.now() - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10);
    return { date, visits: byDay[date] || 0 };
  });
  const top = Math.max(1, ...series.map((d) => d.visits));
  const line = series.map((d, i) => `${(i / (days - 1)) * 600},${170 - (d.visits / top) * 160}`).join(' ');
  return (
    <figure className="m-0">
      <svg viewBox="0 0 600 172" preserveAspectRatio="none" className="h-48 w-full text-accent" role="img" aria-label={`Visits per day, peak ${top}`}>
        <polygon points={`0,170 ${line} 600,170`} fill="currentColor" opacity="0.18" />
        <polyline points={line} fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <figcaption className="mt-2 flex justify-between text-xs text-muted">
        <span>{series[0].date}</span><span>Peak {top}</span><span>{series[days - 1].date}</span>
      </figcaption>
    </figure>
  );
}

function Panel({ title, className = '', children }) {
  return (
    <section className={`surface min-w-0 rounded-2xl p-5 ${className}`}>
      <h2 className="mb-4 text-sm font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function AdminDashboardPage() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    setData(null);
    setError('');
    PortfolioAPI.getAnalytics(days).then((res) => {
      if (!live) return;
      if (res.error) setError(res.error);
      else setData(res.data);
    });
    return () => { live = false; };
  }, [days]);

  const [extra, setExtra] = useState({});
  useEffect(() => {
    Promise.all([
      PortfolioAPI.getProjects({ limit: 1 }),
      PortfolioAPI.getNewsletterSubscribers({ limit: 1 }),
    ]).then(([projects, subs]) => {
      setExtra({ projects: projects.meta?.total, subscribers: subs.data?.counts?.all });
    });
  }, []);

  const cards = [
    ['Page visits', data?.totalVisits, Eye],
    ['Unique visitors', data?.uniqueVisitors, Users],
    ['Projects', extra.projects, FolderKanban],
    ['Subscribers', extra.subscribers, Mail],
  ];

  return (
    <AdminShell title="Dashboard" description={`Site activity over the last ${days} days`}>
      <div className="mb-4 flex gap-2" role="group" aria-label="Date range">
        {RANGES.map((r) => (
          <button key={r} type="button" onClick={() => setDays(r)} aria-pressed={days === r}
            className={`rounded-lg px-3 py-1.5 text-sm ${days === r ? 'bg-accent text-accent-ink font-medium' : 'surface text-muted'}`}>
            {r} days
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mb-4 text-sm text-danger">{error}</p>}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map(([label, value, Icon]) => (
          <div key={label} className="surface rounded-2xl p-4">
            <Icon size={18} className="text-accent" aria-hidden="true" />
            <p className="mt-3 text-3xl font-semibold tabular-nums">{value ?? '–'}</p>
            <p className="text-xs text-muted">{label}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel title="Visits" className="lg:col-span-2">
          {data ? <VisitsChart rows={data.dailyTrend || []} days={days} /> : <div className="skeleton h-48 rounded-xl" />}
        </Panel>
        <Panel title="Top pages">
          {data?.topPages?.length
            ? <BarSeries data={data.topPages.slice(0, 6)} labelKey="path" valueKey="visits" label="Top pages" />
            : <p className="text-sm text-muted">{data ? 'No visits in this period yet.' : 'Loading…'}</p>}
        </Panel>
      </div>
    </AdminShell>
  );
}
