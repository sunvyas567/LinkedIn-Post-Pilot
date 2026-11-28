import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { APP_NAME } from '../../platform/config';

export default function Header() {
  const { account, user, isAdmin, isDemo, isTrial, isPro, licenseStatus, logout, exitDemoMode, openAuthModal } = useAuth();
  const navigate = useNavigate();
  function leaveWorkspace() {
    if (isDemo) exitDemoMode();
    else logout();
    navigate('/', { replace: true });
  }

  return (
    <header className="platform-header">
      <Link to="/"><strong>{APP_NAME}</strong></Link>
      {account && <span>{account.name}</span>}
      {user && <span className="platform-badge">{isDemo ? 'Demo' : isPro ? licenseStatus?.plan_code || user.plan.planName : isTrial ? 'Trial' : user.plan.planName}</span>}
      <nav aria-label="Account">
        {isAdmin && <Link to="/admin">Admin</Link>}
        {user && !isDemo && !isPro && licenseStatus?.deployment_mode === 'saas' && <Link to="/onboarding">Plans</Link>}
        {isDemo && <button type="button" onClick={() => openAuthModal()}>Sign in</button>}
        {user && <button type="button" onClick={leaveWorkspace}>{isDemo ? 'Exit demo' : 'Sign out'}</button>}
      </nav>
    </header>
  );
}
