import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useCatalog, useWorkspace, useWorkspaceDispatch } from '../../app/WorkspaceProvider.jsx';
import { statuses } from '../../domain/workspace.js';
import { CatalogState, CategoryIcon, PageHeading } from '../../shared/ui.jsx';

export function StudyPlan() {
  const catalog = useCatalog();
  const { plan } = useWorkspace();
  const dispatch = useWorkspaceDispatch();
  const [filter, setFilter] = useState('all');
  const [announcement, announce] = useState('');

  return <>
    <PageHeading title="Study plan" description="Organize learning materials and update your progress as you study." />
    <CatalogState catalog={catalog}>{items => <PlanView
      items={items}
      plan={plan}
      filter={filter}
      onFilter={setFilter}
      onStatus={async (item, status) => {
        if (await dispatch({ type: 'plan/status', id: item.id, status })) announce(`${item.name} is now ${statuses[status].toLowerCase()}.`);
      }}
      onRemove={async item => {
        if (await dispatch({ type: 'plan/remove', id: item.id })) announce(`${item.name} removed from your study plan.`);
      }}
    />}</CatalogState>
    <p className="sr-only" role="status">{announcement}</p>
  </>;
}

function PlanView({ items, plan, filter, onFilter, onStatus, onRemove }) {
  const byId = new Map(items.map(item => [item.id, item]));
  const rows = plan.filter(item => filter === 'all' || item.status === filter)
    .flatMap(item => byId.has(item.id) ? [{ ...byId.get(item.id), status: item.status }] : []);

  return <section className="panel plan-panel">
    <div className="panel-heading">
      <div><h2>Plan materials</h2><p className="muted">{plan.length} saved</p></div>
      <a className="button primary" href="#library"><Plus size={17} aria-hidden="true" /> Add from library</a>
    </div>
    <div className="filters" role="group" aria-label="Filter plan by status">
      {Object.entries({ all: 'All', ...statuses }).map(([key, label]) => <button
        key={key} className="filter" aria-pressed={filter === key} onClick={() => onFilter(key)}
      >{label}</button>)}
    </div>
    {rows.length ? <ul className="plan-list">{rows.map(item => <li key={item.id}>
      <CategoryIcon category={item.category} />
      <div className="row-text"><strong>{item.name}</strong><span>{item.category} · {item.minutes} min</span></div>
      <select aria-label={`Status for ${item.name}`} value={item.status} onChange={event => onStatus(item, event.target.value)}>
        {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
      <button className="icon-button delete" aria-label={`Remove ${item.name}`} onClick={() => onRemove(item)}><Trash2 size={17} aria-hidden="true" /></button>
    </li>)}</ul> : <p className="empty-text">{plan.length ? 'No materials match this status.' : 'Your plan is empty. Add a material from the library.'}</p>}
  </section>;
}
