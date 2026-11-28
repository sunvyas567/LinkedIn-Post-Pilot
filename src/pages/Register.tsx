import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRegistrationPolicy, register, requireToken } from '../platform/api';
import AuthFrame from '../components/auth/AuthFrame';

export default function Register() {
  const [params] = useSearchParams();
  const invite = params.get('invite');
  const [policy, setPolicy] = useState<Awaited<ReturnType<typeof getRegistrationPolicy>>>();
  const [policyError, setPolicyError] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (invite) return;
    void getRegistrationPolicy().then(setPolicy).catch(() => setPolicyError(true));
  }, [invite]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const password = String(fields.get('password'));
    if (password !== fields.get('confirm')) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const session = await register({
        email: String(fields.get('email')).trim(),
        password,
        ...(invite ? { invite_token: invite } : { organization_name: String(fields.get('organization')).trim() }),
      });
      await login(requireToken(session));
      navigate(invite ? '/' : policy?.bootstrap_mode ? '/admin' : '/onboarding', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame invitation={Boolean(invite)}>
      <h1>{invite ? 'Accept your invitation' : policy?.bootstrap_mode ? 'Set up your first administrator' : 'Create an account'}</h1>
      {invite && <p className="auth-help">Use the email address your invitation was sent to.</p>}
      {!invite && !policy?.allow_public_signup ? (
        <p>{policyError ? 'Could not load the registration policy.' : policy ? 'An invitation is required to register.' : 'Loading registration options…'}</p>
      ) : (
        <form onSubmit={submit}>
          {!invite && <label>Organization<input name="organization" required /></label>}
          <label>{invite ? 'Invited email' : 'Admin email'}<input name="email" type="email" autoComplete="email" required /></label>
          <label>Password<input name="password" type="password" autoComplete="new-password" minLength={6} required /></label>
          <label>Confirm password<input name="confirm" type="password" autoComplete="new-password" minLength={6} required /></label>
          {error && <p role="alert">{error}</p>}
          <button className="auth-submit" disabled={busy}>{busy ? 'Creating account…' : invite ? 'Accept invitation' : 'Create account'}</button>
        </form>
      )}
      <Link to="/login">Sign in</Link>
    </AuthFrame>
  );
}
