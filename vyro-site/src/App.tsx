import { lazy, Suspense, useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { SiteShell } from './components/site/SiteShell';
import { trackPageView } from './lib/analytics';
import { applySeo } from './lib/seo';

// Client portal + admin dashboard: loaded only when someone opens them.
const SaasApp = lazy(() => import('./saas/SaasApp'));
// The camera try-on engine is large: it is fetched only when a visitor opens it.
const TryOnPage = lazy(() => import('./pages/TryOnPage').then((m) => ({ default: m.TryOnPage })));
const EmbedTryOnPage = lazy(() => import('./pages/EmbedTryOnPage').then((m) => ({ default: m.EmbedTryOnPage })));
const SAAS_PATHS = /^\/(login|register|portal|admin)(\/|$)/;

function AppRoutes() {
  const { pathname } = useLocation();
  useEffect(() => {
    applySeo(pathname);
    trackPageView(pathname);
  }, [pathname]);
  if (SAAS_PATHS.test(pathname)) {
    return (
      <Suspense fallback={null}>
        <SaasApp />
      </Suspense>
    );
  }
  return <SiteRoutes />;
}

/**
 * The public website is a separate static page at "/". Any address this app
 * does not own (including "/" itself and "/#contact") goes there with a real
 * page load.
 */
function ToWebsite() {
  const { hash } = useLocation();
  useEffect(() => {
    if (!import.meta.env.DEV) window.location.replace('/' + hash);
  }, [hash]);
  return null;
}

function SiteRoutes() {
  return (
    <Routes>
      <Route path="embed" element={<Suspense fallback={null}><EmbedTryOnPage /></Suspense>} />
      <Route element={<SiteShell />}>
        <Route path="try-on" element={<Suspense fallback={null}><TryOnPage /></Suspense>} />
        <Route path="demo" element={<Navigate to="/try-on" replace />} />
        <Route path="*" element={<ToWebsite />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
