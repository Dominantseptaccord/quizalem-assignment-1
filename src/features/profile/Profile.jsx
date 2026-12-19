import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useWorkspace, useWorkspaceDispatch } from '../../app/WorkspaceProvider.jsx';
import { Brand, PageHeading } from '../../shared/ui.jsx';

export function SignIn({ onLogin, busy, error }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  function fill(account) {
    setUsername(account);
    setPassword('quizalem-demo');
  }

  return <main className="sign-in">
    <div className="sign-in-shell">
      <header className="sign-in-brand">
        <Brand />
        <div>
          <h1>Study workspace</h1>
          <p>Find practice materials, build a study plan, and track your progress.</p>
        </div>
      </header>
      <section className="sign-in-panel" aria-labelledby="sign-in-title">
        <h2 id="sign-in-title">Sign in</h2>
        <p className="muted">Choose a demo account to fill in the form.</p>
        <div className="demo-accounts">
          <button type="button" className="button secondary" onClick={() => fill('student')} disabled={busy} aria-pressed={username === 'student'}>Student demo</button>
          <button type="button" className="button secondary" onClick={() => fill('admin')} disabled={busy} aria-pressed={username === 'admin'}>Admin demo</button>
        </div>
        <form onSubmit={event => {
          event.preventDefault();
          onLogin({ username: username.trim(), password });
        }}>
          <label className="field">Username<input autoComplete="username" required value={username} onChange={event => setUsername(event.target.value)} /></label>
          <label className="field">Password<input type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} /></label>
          <button className="button primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={17} aria-hidden="true" /></button>
          {error && <p className="notice-error" role="alert">{error}</p>}
        </form>
      </section>
    </div>
  </main>;
}

export function Profile() {
  const { profile } = useWorkspace();
  const dispatch = useWorkspaceDispatch();
  const [name, setName] = useState(profile.name);
  const [reminders, setReminders] = useState(profile.reminders);
  const [message, setMessage] = useState('');

  async function save(event) {
    event.preventDefault();
    if (!name.trim()) {
      setMessage('Enter a display name.');
      return;
    }
    if (await dispatch({ type: 'profile/save', profile: { name: name.trim(), reminders } })) {
      setName(name.trim());
      setMessage('Settings saved.');
    }
  }

  return <>
    <PageHeading title="Settings" description="Manage your demo profile and study reminders." />
    <form className="panel settings-panel" onSubmit={save}>
      <h2>Profile</h2>
      <label className="field">Display name
        <input value={name} onChange={event => { setName(event.target.value); setMessage(''); }} required maxLength={40} />
      </label>
      <label className="check"><input type="checkbox" checked={reminders} onChange={event => {
        setReminders(event.target.checked);
        setMessage('');
      }} /> Show reminders for unfinished materials</label>
      <button className="button primary" type="submit">Save settings</button>
      <p className="form-message" role="status">{message}</p>
    </form>
  </>;
}
