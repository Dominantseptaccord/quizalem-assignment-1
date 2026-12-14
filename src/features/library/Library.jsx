import { useState } from 'react';
import { Check, Clock3, Plus, Search } from 'lucide-react';
import { useCatalog, useWorkspace, useWorkspaceDispatch } from '../../app/WorkspaceProvider.jsx';
import { CatalogState, CategoryIcon, PageHeading } from '../../shared/ui.jsx';

export function Library() {
  const catalog = useCatalog();
  const { plan } = useWorkspace();
  const dispatch = useWorkspaceDispatch();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [announcement, announce] = useState('');

  return <>
    <PageHeading title="Learning library" description="Find QuizAlem materials for your next practice session." />
    <CatalogState catalog={catalog}>{items => <LibraryView
      items={items}
      saved={new Set(plan.map(item => item.id))}
      query={query}
      category={category}
      onQuery={setQuery}
      onCategory={setCategory}
      onAdd={async item => {
        if (await dispatch({ type: 'plan/add', id: item.id })) announce(`${item.name} added to your study plan.`);
      }}
    />}</CatalogState>
    <p className="sr-only" role="status">{announcement}</p>
  </>;
}

function LibraryView({ items, saved, query, category, onQuery, onCategory, onAdd }) {
  const categories = [...new Set(items.map(item => item.category))];
  const needle = query.trim().toLowerCase();
  const visible = items.filter(item =>
    (category === 'all' || item.category === category) &&
    `${item.name} ${item.description}`.toLowerCase().includes(needle),
  );

  return <>
    <div className="library-toolbar panel">
      <label className="search"><Search size={18} aria-hidden="true" /><span className="sr-only">Search materials</span>
        <input type="search" placeholder="Search learning materials" value={query} onChange={event => onQuery(event.target.value)} />
      </label>
      <label><span className="sr-only">Subject</span><select value={category} onChange={event => onCategory(event.target.value)}>
        <option value="all">All subjects</option>
        {categories.map(name => <option key={name}>{name}</option>)}
      </select></label>
    </div>
    <p className="results" role="status">{visible.length} {visible.length === 1 ? 'material' : 'materials'}</p>
    {visible.length === 0 && <p className="panel empty-text">No matches. Try another search or subject.</p>}
    <div className="library-grid">
      {visible.map(item => <article className="panel material" key={item.id}>
        <div className="material-top"><CategoryIcon category={item.category} /><span className="status">{item.difficulty}</span></div>
        <div className="material-info"><span className="muted">{item.category}</span><h2>{item.name}</h2><p>{item.description}</p></div>
        <div className="material-footer">
          <span><Clock3 size={15} aria-hidden="true" /> {item.minutes} min</span>
          <button className="button secondary" disabled={saved.has(item.id)}
            aria-label={saved.has(item.id) ? `${item.name} in study plan` : `Add ${item.name} to study plan`}
            onClick={() => onAdd(item)}>{saved.has(item.id) ? <><Check size={16} aria-hidden="true" /> In plan</> : <><Plus size={16} aria-hidden="true" /> Add to plan</>}</button>
        </div>
      </article>)}
    </div>
  </>;
}
