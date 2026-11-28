import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthModal from '../auth/AuthModal';
import Header from './Header';

export default function AppShell({ children }: { children?: ReactNode }) {
  const auth = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth.isUpgradeModalOpen) return;
    auth.closeUpgradeModal();
    navigate(auth.isDemo ? '/register' : '/onboarding');
  }, [auth, navigate]);

  return (
    <div className="platform-shell">
      <Header />
      {auth.isDemo && <p className="platform-banner">Demo workspace · Sample data and limited editing</p>}
      <main>{children ?? <Outlet />}</main>
      <AuthModal />
    </div>
  );
}
