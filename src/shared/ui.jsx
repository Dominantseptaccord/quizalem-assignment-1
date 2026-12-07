import { AlertCircle, BookOpen, CodeXml, Database, Network } from 'lucide-react';

export const categoryStyles = {
  Databases: { Icon: Database, tone: 'indigo' },
  Programming: { Icon: CodeXml, tone: 'teal' },
  'Machine Learning': { Icon: Network, tone: 'violet' },
};

export function Brand() {
  return <div className="brand"><span className="brand-icon"><BookOpen size={20} aria-hidden="true" /></span><span>Quiz<span>Alem</span></span></div>;
}

export function CategoryIcon({ category }) {
  const { Icon, tone } = categoryStyles[category] ?? { Icon: BookOpen, tone: 'indigo' };
  return <span className={`category-icon ${tone}`}><Icon size={19} aria-hidden="true" /></span>;
}

export function PageHeading({ description, title }) {
  return <header className="page-heading"><h1>{title}</h1><p>{description}</p></header>;
}

export function CatalogState({ catalog, children }) {
  if (catalog.status === 'loading') {
    return <section className="panel state-message" role="status"><span className="spinner" aria-hidden="true" />Loading learning materials…</section>;
  }
  if (catalog.status === 'error') {
    return <section className="panel state-message">
      <AlertCircle size={24} aria-hidden="true" />
      <div role="alert"><h2>Could not load materials</h2><p>{catalog.message}</p></div>
      <button className="button primary" onClick={catalog.retry}>Try again</button>
    </section>;
  }
  return children(catalog.items);
}
