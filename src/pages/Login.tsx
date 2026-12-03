import { DeploymentSignInNotice } from '@sunarc/platform-ui';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getSsoConfig, requireToken, signIn } from '../platform/api';
import { DEPLOYMENT_MODE, SAAS_API_BASE_URL, SIGN_IN_HELP_URL } from '../platform/config';
import AuthFrame from '../components/auth/AuthFrame';

const ssoErrors: Record<string, string> = {
  SEAT_LIMIT_EXCEEDED: 'All licensed seats are in use. Contact your administrator.',
  ACCOUNT_DEACTIVATED: 'Your organization has disabled this account.',
  LICENSE_EXPIRED: 'Your organization’s license has expired.',
  INVALID_STATE: 'The SSO session expired. Sign in again.',
};

export default function Login({ onSuccess }: { onSuccess?: () => void }) {
  const { token, login, startDemo } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sso, setSso] = useState<{ sso_enabled: boolean; provider_name?: string }>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { void getSsoConfig().then(setSso).catch(() => undefined); }, []);
  const code = new URLSearchParams(location.search).get('sso_error');
  if (token && !onSuccess && !busy) return <Navigate to="/" replace />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      await login(requireToken(await signIn(String(form.get('email')).trim(), String(form.get('password')))));
      onSuccess?.();
      navigate(location.state?.from || '/', { replace: true });
    } catch {
      setError('Unable to sign in. Check your credentials or contact your administrator.');
    } finally {
      setBusy(false);
    }
  }

  async function launchDemo() {
    setBusy(true);
    setError('');
    try {
      await startDemo();
      onSuccess?.();
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start demo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame compact={Boolean(onSuccess)}>
      <h1>Sign in</h1>
      <DeploymentSignInNotice mode={DEPLOYMENT_MODE} helpUrl={SIGN_IN_HELP_URL} />
      {(error || code) && <p role="alert">{error || ssoErrors[code || ''] || 'Corporate SSO sign-in failed.'}</p>}
      {sso?.sso_enabled && <a className="auth-sso" href={`${SAAS_API_BASE_URL}/api/v1/auth/sso/login`}>Sign in with {sso.provider_name || 'Corporate SSO'}</a>}
      <form onSubmit={submit}>
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
        <button className="auth-submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <div className="platform-actions auth-actions">
        <Link to="/register" onClick={onSuccess}>Create an account</Link>
        <button type="button" disabled={busy} onClick={() => void launchDemo()}>Try Demo</button>
      </div>
    </AuthFrame>
  );
}
