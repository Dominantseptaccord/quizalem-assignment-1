import { ArrowRight, BookOpen, CheckCircle2, CircleDot, Target } from 'lucide-react';
import { useCatalog, useWorkspace } from '../../app/WorkspaceProvider.jsx';
import { statuses, summarize } from '../../domain/workspace.js';
import { CatalogState, CategoryIcon, PageHeading, categoryStyles } from '../../shared/ui.jsx';

export function Overview() {
  const { profile, plan } = useWorkspace();
  const catalog = useCatalog();
  return <OverviewView name={profile.name} plan={plan} summary={summarize(plan)} catalog={catalog} />;
}

function OverviewView({ name, plan, summary, catalog }) {
  const stats = [
    { label: 'Materials in plan', value: summary.total, note: 'Across all subjects', Icon: BookOpen, tone: 'indigo' },
    { label: 'In progress', value: summary.active, note: 'Started materials', Icon: CircleDot, tone: 'violet' },
    { label: 'Completed', value: summary.completed, note: 'Finished materials', Icon: CheckCircle2, tone: 'teal' },
    { label: 'Completion rate', value: `${summary.progress}%`, note: 'Of materials in your plan', Icon: Target, tone: 'amber' },
  ];

  return <>
    <PageHeading title="Learning overview" description="Track your practice and decide what to study next." />
    <section className="hero" aria-labelledby="hero-title">
      <div>
        <h2 id="hero-title">Welcome back, {name.split(/\s+/)[0]}.</h2>
        <p>Your study plan has {summary.total - summary.completed} {summary.total - summary.completed === 1 ? 'material' : 'materials'} left to complete.</p>
        <a className="button hero-button" href="#plan">Open study plan <ArrowRight size={17} aria-hidden="true" /></a>
      </div>
      <div className="hero-graphic" aria-hidden="true">
        <div className="orbit orbit-outer"></div><div className="orbit orbit-inner"></div>
        <span className="orbit-dot"></span><span className="orbit-dot orbit-dot-small"></span>
        <div className="hero-emblem"><BookOpen size={62} strokeWidth={1.35} /></div>
      </div>
    </section>

    <div className="stats" aria-label="Plan statistics">
      {stats.map(({ label, value, note, Icon, tone }) => <article className="panel stat" key={label}>
        <span className={`category-icon ${tone}`}><Icon aria-hidden="true" size={19} /></span>
        <div><h2>{label}</h2><strong>{value}</strong><p>{note}</p></div>
      </article>)}
    </div>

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
