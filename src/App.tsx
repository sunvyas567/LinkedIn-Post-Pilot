import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import RouteGuard from './components/auth/RouteGuard';
import SSOCallback from './components/auth/SSOCallback';
import AppShell from './components/layout/AppShell';
import Admin from './pages/Admin';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import Register from './pages/Register';
import Workspace from './workspace';
import Welcome from './welcome';
import { useAuth } from './context/AuthContext';

function Home() {
  const { user, loading, error, refreshProfile } = useAuth();
  if (error) return <p role="alert">{error} <button type="button" onClick={() => void refreshProfile()}>Retry</button></p>;
  if (loading) return <p role="status">Loading your workspace…</p>;
  if (!user) return <Welcome />;
  return <AppShell><RouteGuard allowDemo><Workspace /></RouteGuard></AppShell>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<Home />} />
        <Route path="/welcome" element={<Navigate to="/" replace />} />
        <Route path="/sso-callback" element={<SSOCallback />} />
        <Route element={<AppShell />}>
          <Route path="/onboarding" element={<RouteGuard requireApp={false}><Onboarding /></RouteGuard>} />
          <Route path="/admin" element={<RouteGuard admin requireApp={false}><Admin /></RouteGuard>} />
          <Route path="/*" element={<RouteGuard allowDemo><Workspace /></RouteGuard>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
