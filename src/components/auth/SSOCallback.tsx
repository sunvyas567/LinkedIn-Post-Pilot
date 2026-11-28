import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function SSOCallback() {
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get('token');
    if (!token) {
      navigate('/login?sso_error=MISSING_TOKEN', { replace: true });
      return;
    }
    void login(token).then(
      () => navigate('/', { replace: true }),
      () => navigate('/login?sso_error=INVALID_TOKEN', { replace: true }),
    );
  }, [login, navigate]);

  return <p role="status">Completing Corporate SSO sign-in…</p>;
}
