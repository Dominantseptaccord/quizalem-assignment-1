import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useWorkspace, useWorkspaceDispatch } from '../../app/WorkspaceProvider.jsx';
import { Brand, PageHeading } from '../../shared/ui.jsx';

export function SignIn({ onStart }) {
  return <main className="sign-in">
    <section className="panel sign-in-panel">
      <Brand />
      <h1>Study workspace</h1>
      <p>Track your learning progress, plan practice, and discover QuizAlem materials.</p>
      <button className="button primary" onClick={onStart}>Enter demo workspace <ArrowRight size={17} aria-hidden="true" /></button>
      <p className="muted">The demo uses sample data and saves changes in this browser.</p>
    </section>
  </main>;
}

export function Profile() {
  const { profile } = useWorkspace();
  const dispatch = useWorkspaceDispatch();
  const [name, setName] = useState(profile.name);
  const [reminders, setReminders] = useState(profile.reminders);
  const [message, setMessage] = useState('');

  function save(event) {
    event.preventDefault();
    if (!name.trim()) {
      setMessage('Enter a display name.');
      return;
    }
    dispatch({ type: 'profile/save', profile: { name: name.trim(), reminders } });
    setName(name.trim());
    setMessage('Settings saved.');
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
