import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { APP_NAME } from '../../platform/config';

export default function RouteGuard({ children, admin = false, allowDemo = false, requireApp = true }: {
  children: ReactNode;
  admin?: boolean;
  allowDemo?: boolean;
  requireApp?: boolean;
}) {
  const auth = useAuth();
  const { pathname, search } = useLocation();

  if (auth.error) {
    return <p role="alert">{auth.error} <button type="button" onClick={() => void auth.refreshProfile()}>Retry</button></p>;
  }
  if (auth.loading) return <p role="status">Loading your workspace…</p>;
  if (!auth.user) {
    if (auth.exitedDemo) return <Navigate to="/" replace />;
    return <Navigate to="/login" state={{ from: pathname + search }} replace />;
  }
  if (auth.isDemo && !allowDemo) return <p role="alert">Sign in with an organization account to use this page.</p>;
  if (admin && !auth.isAdmin) return <p role="alert">This page requires an organization administrator.</p>;
  if (requireApp && !auth.hasAppAccess) {
    return (
      <section className="platform-access" aria-labelledby="app-access-title">
        <div className="platform-access-card">
          <span className="platform-access-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="5" y="10" width="14" height="11" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
            </svg>
          </span>
          <h1 id="app-access-title">{auth.licenseExpired ? 'License expired' : 'App access unavailable'}</h1>
          <p>{auth.licenseExpired
            ? `Your organization’s license for ${APP_NAME} has expired.`
            : `${APP_NAME} isn’t available under your organization’s current license.`}</p>
          {auth.isAdmin ? (
            <Link className="platform-access-action" to="/admin">Manage license</Link>
          ) : (
            <p>Contact your organization administrator to request access.</p>
          )}
        </div>
      </section>
    );
  }
  return <>{children}</>;
}
