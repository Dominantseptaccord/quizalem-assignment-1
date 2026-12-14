import { useCallback, useEffect, useState } from 'react';
import { App } from './App.jsx';
import { WorkspaceProvider } from './WorkspaceProvider.jsx';
import { demoApi } from './demoApi.js';
import { SignIn } from '../features/profile/Profile.jsx';
import { Admin } from '../features/admin/Admin.jsx';

export function SessionApp({ api }) {
  const [session, setSession] = useState(undefined);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    demoApi.session(controller.signal).then(setSession, failure => {
      if (controller.signal.aborted) return;
      if (failure.status !== 401) setError(failure.message);
      setSession(null);
    });
    return () => controller.abort();
  }, []);

  async function login(credentials) {
    setBusy(true);
    setError('');
    try {
      setSession(await demoApi.login(credentials));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setError('');
    try {
      await demoApi.logout();
      window.location.hash = '';
      setSession(null);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  const expireSession = useCallback(() => {
    setError('The demo session expired. Sign in again.');
    setSession(null);
  }, []);

  if (session === undefined) return <main className="sign-in"><p role="status">Checking demo session…</p></main>;
  if (!session) return <SignIn onLogin={login} busy={busy} error={error} />;

  return <WorkspaceProvider api={api} session={session} onSessionExpired={expireSession}>
    {error && <p className="notice-error" role="alert">{error}</p>}
    {session.role === 'admin' ? <Admin onLogout={logout} busy={busy} /> : <App onLogout={logout} busy={busy} />}
  </WorkspaceProvider>;
}
