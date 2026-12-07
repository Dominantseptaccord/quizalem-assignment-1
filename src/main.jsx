import { createRoot } from 'react-dom/client';
import { App } from './app/App.jsx';
import { WorkspaceProvider } from './app/WorkspaceProvider.jsx';
import { createCatalogApi } from './features/library/catalogApi.js';
import './styles.css';

const api = createCatalogApi({
  url: `${import.meta.env.BASE_URL}data/catalog.json`,
  failOnce: new URLSearchParams(window.location.search).get('demo') === 'error',
});

createRoot(document.getElementById('root')).render(
  <WorkspaceProvider api={api}><App /></WorkspaceProvider>,
);
