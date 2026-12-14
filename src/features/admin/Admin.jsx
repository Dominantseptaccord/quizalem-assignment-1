import { useState } from 'react';
import { BookOpen, LogOut, Plus } from 'lucide-react';
import { useCatalog } from '../../app/WorkspaceProvider.jsx';
import { demoApi } from '../../app/demoApi.js';
import { Brand, CatalogState, CategoryIcon, PageHeading } from '../../shared/ui.jsx';

export function Admin({ onLogout, busy }) {
  const catalog = useCatalog();
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState(null);

  async function publish(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    setPending(true);
    setNotice(null);
    try {
      const item = await demoApi.publishMaterial({ ...fields, minutes: Number(fields.minutes) });
      form.reset();
      setNotice({ message: `${item.name} published.` });
      catalog.retry();
    } catch (failure) {
      setNotice({ message: failure.message, error: true });
    } finally {
      setPending(false);
    }
  }

  return <div className="layout">
    <aside className="sidebar">
      <div className="brand-link"><Brand /></div>
      <nav aria-label="Workspace"><a href="#catalog" aria-current="page"><BookOpen size={19} aria-hidden="true" /> Catalog admin</a></nav>
      <button type="button" className="sign-out" onClick={onLogout} disabled={busy}><LogOut size={18} aria-hidden="true" /> Sign out</button>
    </aside>
    <div className="workspace">
      <header className="topbar"><div className="breadcrumb">Workspace <span aria-hidden="true">/</span> <strong>Catalog admin</strong></div><span className="status">Administrator</span></header>
      <main className="content">
        <PageHeading title="Manage catalog" description="Publish materials that students can find in their library." />
        <div className="admin-grid">
          <form className="panel settings-panel" onSubmit={publish}>
            <h2>New material</h2>
            <label className="field">Material title<input name="name" required maxLength={80} /></label>
            <label className="field">Subject<select name="category"><option>Programming</option><option>Databases</option><option>Machine Learning</option></select></label>
            <label className="field">Difficulty<select name="difficulty"><option>Beginner</option><option>Intermediate</option></select></label>
            <label className="field">Duration (minutes)<input name="minutes" type="number" min="1" max="180" defaultValue="15" required /></label>
            <label className="field">Description<textarea name="description" rows={3} required maxLength={300} /></label>
            <button className="button primary" disabled={pending}><Plus size={17} aria-hidden="true" /> {pending ? 'Publishing…' : 'Publish material'}</button>
            {notice && <p className="form-message" role={notice.error ? 'alert' : 'status'}>{notice.message}</p>}
          </form>
          <CatalogState catalog={catalog}>{items => <section className="panel overview-panel">
            <h2>Published materials</h2><p className="muted">{items.length} in the student library</p>
            <ul className="up-next">{items.map(item => <li key={item.id}>
              <CategoryIcon category={item.category} /><div><strong>{item.name}</strong><span>{item.category} · {item.minutes} min</span></div>
            </li>)}</ul>
          </section>}</CatalogState>
        </div>
      </main>
    </div>
  </div>;
}
