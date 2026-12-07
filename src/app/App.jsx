import { useEffect, useState } from 'react';
import { Bell, BookOpen, CalendarCheck, ChevronDown, LayoutGrid, LogOut, Settings } from 'lucide-react';
import { useWorkspace, useWorkspaceDispatch } from './WorkspaceProvider.jsx';
import { Overview } from '../features/overview/Overview.jsx';
import { StudyPlan } from '../features/plan/StudyPlan.jsx';
import { Library } from '../features/library/Library.jsx';
import { Profile, SignIn } from '../features/profile/Profile.jsx';
import { Brand } from '../shared/ui.jsx';

const pages = {
  overview: { title: 'Overview', Icon: LayoutGrid, Screen: Overview },
  plan: { title: 'Study plan', Icon: CalendarCheck, Screen: StudyPlan },
  library: { title: 'Library', Icon: BookOpen, Screen: Library },
  profile: { title: 'Settings', Icon: Settings, Screen: Profile },
};

function currentPage() {
  const key = window.location.hash.slice(1);
  return Object.hasOwn(pages, key) ? key : 'overview';
}

export function App() {
  const [page, setPage] = useState(currentPage);
  const { signedIn, profile, plan } = useWorkspace();
  const dispatch = useWorkspaceDispatch();

  useEffect(() => {
    const navigate = () => {
      setPage(currentPage());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);

  if (!signedIn) return <SignIn onStart={() => dispatch({ type: 'session/start' })} />;

  const { title, Screen } = pages[page];
  const pending = plan.filter(item => item.status !== 'completed').length;
  const initials = profile.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();

  return <div className="layout">
    <a className="skip-link" href="#main-content" onClick={event => {
      event.preventDefault();
      document.getElementById('main-content').focus();
    }}>Skip to content</a>
    <aside className="sidebar">
      <a href="#overview" className="brand-link" aria-label="QuizAlem overview"><Brand /></a>
      <nav aria-label="Workspace">
        {Object.entries(pages).map(([key, { title: label, Icon }]) =>
          <a key={key} href={`#${key}`} aria-current={page === key ? 'page' : undefined}>
            <Icon size={19} aria-hidden="true" />{label}
          </a>,
        )}
      </nav>
      <button className="sign-out" onClick={() => {
        if (window.location.hash !== '#overview') window.location.hash = 'overview';
        dispatch({ type: 'session/end' });
      }}><LogOut size={18} aria-hidden="true" /> Sign out</button>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <div className="breadcrumb">Workspace <span aria-hidden="true">/</span> <strong>{title}</strong></div>
        <div className="top-actions">
          <details className="notifications">
            <summary className="icon-button" aria-label="Notifications">
              <Bell size={19} aria-hidden="true" />
              {profile.reminders && pending > 0 && <span className="notification-dot" />}
            </summary>
            <div className="notification-popover panel">
              <h2>Study reminders</h2>
              {profile.reminders
                ? <><p>{pending ? `${pending} ${pending === 1 ? 'item needs' : 'items need'} attention in your study plan.` : 'You are all caught up.'}</p>{pending > 0 && <a href="#plan" onClick={event => event.currentTarget.closest('details').open = false}>Open study plan</a>}</>
                : <p>Reminders are off. Manage them in Settings.</p>}
            </div>
          </details>
          <a className="account" href="#profile" aria-label={`Settings for ${profile.name}`}>
            <span className="avatar">{initials}</span><span className="account-name">{profile.name}</span><ChevronDown size={15} aria-hidden="true" />
          </a>
        </div>
      </header>
      <main id="main-content" className="content" tabIndex={-1}><Screen /></main>
    </div>
  </div>;
}
