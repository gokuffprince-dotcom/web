import { useEffect, useState } from 'react';
import { apiRequest } from './api/client';
import LandingPage from './components/LandingPage';
import LandscapeAuth from './components/LandscapeAuth';
import PlatformAdminPortal from './components/PlatformAdminPortal';
import SchoolAdminPortal from './components/SchoolAdminPortal';
import StudentPortal from './components/StudentPortal';

const SESSION_KEY = 'scholargrid_session';

function readStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return { token: null, user: null };
    const parsed = JSON.parse(raw);
    if (parsed?.token && parsed?.user?.role) {
      return parsed;
    }
  } catch {
    // Ignore malformed storage
  }
  return { token: null, user: null };
}

export default function App() {
  const initialSession = readStoredSession();
  const [view, setView] = useState(
    initialSession.token && initialSession.user ? 'portal' : 'landing'
  );
  const [authConfig, setAuthConfig] = useState({ mode: 'signin' });
  const [session, setSession] = useState(initialSession);

  useEffect(() => {
    if (!session.token) return;
    let active = true;
    apiRequest('/auth/me', { token: session.token })
      .then((res) => {
        if (active && res?.user) {
          const updated = { token: session.token, user: res.user };
          setSession(updated);
          try {
            localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
          } catch {
            // Ignore storage quota errors
          }
        }
      })
      .catch((err) => {
        if (active && (err.status === 401 || err.status === 403)) {
          setSession({ token: null, user: null });
          setView('auth');
          try {
            localStorage.removeItem(SESSION_KEY);
          } catch {
            // Ignore
          }
        }
      });
    return () => {
      active = false;
    };
  }, [session.token]);

  function handleOpenAuth(mode = 'signin') {
    if (session?.token && session?.user) {
      setView('portal');
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    setAuthConfig({ mode });
    setView('auth');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleAuthenticate(token, user) {
    const next = { token, user };
    setSession(next);
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
    setView('portal');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleSignOut() {
    setSession({ token: null, user: null });
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
    setView('auth');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  if (view === 'auth' && !(session.token && session.user)) {
    return (
      <LandscapeAuth
        initialMode={authConfig.mode}
        onBackToSite={() => {
          setView('landing');
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
        onAuthenticate={handleAuthenticate}
      />
    );
  }

  if (view === 'portal' && session.token && session.user) {
    const commonProps = {
      user: session.user,
      token: session.token,
      onGoToWebsite: () => {
        setView('landing');
        window.scrollTo({ top: 0, behavior: 'auto' });
      },
      onSignOut: handleSignOut,
    };

    if (session.user.role === 'platform') {
      return <PlatformAdminPortal {...commonProps} />;
    }
    if (session.user.role === 'student') {
      return <StudentPortal {...commonProps} />;
    }
    return <SchoolAdminPortal {...commonProps} />;
  }

  return (
    <LandingPage
      currentUser={session.token && session.user ? session.user : null}
      onOpenAuth={handleOpenAuth}
      onOpenPortal={() => {
        setView('portal');
        window.scrollTo({ top: 0, behavior: 'auto' });
      }}
      onSignOut={handleSignOut}
    />
  );
}
