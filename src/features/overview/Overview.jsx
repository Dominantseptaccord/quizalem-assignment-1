import { ArrowRight } from 'lucide-react';
import { useCatalog, useWorkspace } from '../../app/WorkspaceProvider.jsx';
import { statuses, summarize } from '../../domain/workspace.js';
import { CatalogState, CategoryIcon, categoryStyles } from '../../shared/ui.jsx';

export function Overview() {
  const { profile, plan } = useWorkspace();
  const catalog = useCatalog();
  return <OverviewView name={profile.name} plan={plan} summary={summarize(plan)} catalog={catalog} />;
}

function OverviewView({ name, plan, summary, catalog }) {
  const stats = [
    { label: 'Materials in plan', value: summary.total },
    { label: 'In progress', value: summary.active },
    { label: 'Completed', value: summary.completed },
  ];

  return <>
    <header className="page-heading overview-heading">
      <div><h1>Learning overview</h1><p>Welcome back, {name.split(/\s+/)[0]}.</p></div>
      <a className="button primary" href="#plan">Open study plan <ArrowRight size={17} aria-hidden="true" /></a>
    </header>

    <section className="stats" aria-label="Plan statistics">
      <article className="progress-summary">
        <h2>Completion rate</h2>
        <strong>{summary.progress}%</strong>
        <div className="progress-track" aria-hidden="true"><span style={{ width: `${summary.progress}%` }} /></div>
        <p>{summary.completed} of {summary.total} materials completed</p>
      </article>
      <div className="plan-summary panel">
        {stats.map(({ label, value }) => <article className="stat" key={label}>
          <strong>{value}</strong><h2>{label}</h2>
        </article>)}
      </div>
    </section>

    <CatalogState catalog={catalog}>{items => {
      const byId = new Map(items.map(item => [item.id, item]));
      const rows = plan.flatMap(item => byId.has(item.id) ? [{ ...byId.get(item.id), status: item.status }] : []);
      return <div className="overview-grid">
        <section className="panel overview-panel" aria-labelledby="subject-chart">
          <h2 id="subject-chart">Progress by subject</h2>
          <p className="muted">Completed materials in each subject</p>
          <ul className="subjects">
            {Object.entries(categoryStyles).map(([category, { tone }]) => {
              const { total, completed, progress } = summarize(rows.filter(item => item.category === category));
              return <li key={category}>
                <div><span>{category}</span><strong>{completed}/{total}</strong></div>
                <div className="progress-track" aria-hidden="true"><span className={tone} style={{ width: `${progress}%` }} /></div>
              </li>;
            })}
          </ul>
        </section>
        <section className="panel overview-panel" aria-labelledby="up-next">
          <div className="panel-heading"><div><h2 id="up-next">Up next</h2><p className="muted">Unfinished materials from your plan</p></div><a href="#plan">View plan <ArrowRight size={15} aria-hidden="true" /></a></div>
          <ul className="up-next">
            {rows.filter(row => row.status !== 'completed').slice(0, 3).map(row => <li key={row.id}>
              <CategoryIcon category={row.category} /><div><strong>{row.name}</strong><span>{row.category} · {row.minutes} min</span></div>
              <span className={`status ${row.status}`}>{statuses[row.status]}</span>
            </li>)}
          </ul>
          {rows.every(row => row.status === 'completed') && <p className="empty-text">No unfinished materials. <a href="#library">Browse the library</a>.</p>}
        </section>
      </div>;
    }}</CatalogState>
  </>;
}
