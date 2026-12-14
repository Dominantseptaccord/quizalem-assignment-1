import { createRoot } from 'react-dom/client';
import { SessionApp } from './app/SessionApp.jsx';
import { createCatalogApi } from './features/library/catalogApi.js';
import './styles.css';

const api = createCatalogApi({
  url: '/api/catalog',
  delay: 0,
  failOnce: new URLSearchParams(window.location.search).get('demo') === 'error',
});

createRoot(document.getElementById('root')).render(
  <SessionApp api={api} />,
);
