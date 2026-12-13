import { useEffect, useState } from 'react';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Analyzer from './pages/Analyzer';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
import { DRAFT_EVENT, loadDraft } from './services/storage';

const PAGES: Record<string, () => JSX.Element> = {
  '': Home,
  analyzer: Analyzer,
  dashboard: Dashboard,
  login: Login,
  register: Register,
};

const readRoute = () => location.hash.replace(/^#\/?/, '');

const hasActiveDraft = () => {
  const d = loadDraft();
  return Boolean(d.submitted.trim() || d.text.trim());
};

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [draftCount, setDraftCount] = useState(() => (hasActiveDraft() ? 1 : 0));

  useEffect(() => {
    const onHashChange = () => setRoute(readRoute());
    const onDraftChange = () => setDraftCount(hasActiveDraft() ? 1 : 0);
    addEventListener('hashchange', onHashChange);
    addEventListener(DRAFT_EVENT, onDraftChange);
    addEventListener('storage', onDraftChange);
    return () => {
      removeEventListener('hashchange', onHashChange);
      removeEventListener(DRAFT_EVENT, onDraftChange);
      removeEventListener('storage', onDraftChange);
    };
  }, []);

  const Page = PAGES[route] ?? NotFound;

  return (
    <>
      <nav className="nav" aria-label="Primary">
        <a className="brand" href="#/">
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
          >
            <rect
              x="1.5"
              y="1.5"
              width="17"
              height="17"
              rx="4"
              stroke="#1F4E78"
              strokeWidth="1.75"
            />
            <path
              d="M5.5 7h9M5.5 10h6M5.5 13h4"
              stroke="#141413"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="13.5" cy="13" r="1.75" fill="#065F46" />
          </svg>
          <span>BriefReady</span>
        </a>

        <div className="nav-tabs">
          <a
            href="#/analyzer"
            aria-current={route === 'analyzer' ? 'page' : undefined}
          >
            Analyzer
          </a>
          <a
            href="#/dashboard"
            aria-current={route === 'dashboard' ? 'page' : undefined}
          >
            <span>Dashboard</span>
            {draftCount > 0 && <span className="nav-badge">{draftCount}</span>}
          </a>
        </div>

        <a
          className="nav-login"
          href="#/login"
          aria-current={route === 'login' || route === 'register' ? 'page' : undefined}
        >
          Login
        </a>
      </nav>
      <Page />
    </>
  );
}
