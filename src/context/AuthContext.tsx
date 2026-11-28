import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { getAccess, getLicense, requireToken, requestDemo } from '../platform/api';
import { APP_ID, SAAS_CONFIG } from '../platform/config';
import type { AppAccess, TenantLicense, UserProfile } from '../platform/types';

export type { UserPlan, UserProfile } from '../platform/types';

const { tokenStorageKey, demoStorageKey } = SAAS_CONFIG;

function tokenExpiry(token: string): number {
  try {
    const encoded = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(encoded));
    return typeof exp === 'number' ? exp * 1000 : 0;
  } catch {
    return 0;
  }
}

function useAuthState() {
  const [token, setToken] = useState(() => localStorage.getItem(tokenStorageKey));
  const [exitedDemo, setExitedDemo] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);
  const [isUpgradeModalOpen, setUpgradeModal] = useState(false);
  const [revision, setRevision] = useState(0);
  const [session, setSession] = useState<{
    token: string;
    access: AppAccess | null;
    license: TenantLicense | null;
    error?: string;
  } | null>(null);

  const logout = useCallback(() => {
    localStorage.removeItem(tokenStorageKey);
    localStorage.removeItem(demoStorageKey);
    setToken(null);
    setSession(null);
  }, []);

  useEffect(() => {
    if (!token) {
      localStorage.removeItem(demoStorageKey);
      return;
    }
    const expiresAt = tokenExpiry(token);
    if (expiresAt <= Date.now()) {
      logout();
      return;
    }

    const timer = window.setTimeout(logout, Math.min(2 ** 31 - 1, expiresAt - Date.now()));
    let current = true;
    void getAccess(token).then(async (access) => {
      const license = access.is_demo ? null : await getLicense(access.account_id).catch(() => null);
      if (!current) return;
      if (access.is_demo) localStorage.setItem(demoStorageKey, 'true');
      else localStorage.removeItem(demoStorageKey);
      setSession({ token, access, license });
    }).catch((error: { response?: { status?: number } }) => {
      if (!current) return;
      if ([401, 403].includes(error?.response?.status ?? 0)) {
        logout();
        return;
      }
      setSession({ token, access: null, license: null, error: 'Unable to verify access with CommonSaaS.' });
    });

    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [token, revision, logout]);

  const login = useCallback(async (jwt: string) => {
    if (tokenExpiry(jwt) <= Date.now()) throw new Error('The session token is invalid or expired.');
    localStorage.setItem(tokenStorageKey, jwt);
    localStorage.removeItem(demoStorageKey);
    setExitedDemo(false);
    setToken(jwt);
    setAuthModalMode(null);
  }, []);

  const refreshProfile = useCallback(async (nextToken?: string) => {
    if (nextToken) await login(nextToken);
    setRevision((value) => value + 1);
  }, [login]);

  function exitDemoMode() {
    setExitedDemo(true);
    logout();
  }

  const startDemo = async () => login(requireToken(await requestDemo()));
  const active = session?.token === token ? session : null;
  const access = active?.access;
  const licenseStatus = active?.license ?? null;
  const user: UserProfile | null = access ? {
    id: access.user_id,
    account_id: access.account_id,
    organization_name: access.organization_name,
    email: access.email,
    name: access.full_name,
    role: access.role,
    plan: {
      planId: access.subscription_plan,
      planName: access.subscription_plan,
      status: access.subscription_status,
      entitlements: Object.keys(access.entitlements),
      isDemo: access.is_demo,
    },
  } : null;
  const isDemo = access?.tier === 'demo';
  const hasAppAccess = access?.has_access === true;

  return {
    user, token, licenseStatus, isDemo, hasAppAccess,
    isPro: access?.tier === 'paid',
    hasEntitlement: hasAppAccess,
    loading: Boolean(token && !active),
    error: active?.error,
    isTrial: access?.tier === 'trial',
    isAdmin: Boolean(!isDemo && user && ['admin', 'owner', 'org_admin', 'tenant_admin'].includes(user.role)),
    licenseExpired: access?.reason === 'license_expired',
    seats: licenseStatus ? { active: licenseStatus.active_seats, max: licenseStatus.max_seats } : null,
    account: user ? { id: user.account_id, name: user.organization_name } : null,
    appId: APP_ID,
    login, loginWithToken: login, logout, refreshProfile,
    refreshLicenseStatus: () => refreshProfile(),
    startDemo, exitDemoMode, exitedDemo,
    authModalMode,
    isAuthModalOpen: Boolean(authModalMode),
    openAuthModal: (mode: 'login' | 'register' = 'login') => setAuthModalMode(mode),
    closeAuthModal: () => setAuthModalMode(null),
    isUpgradeModalOpen,
    openUpgradeModal: () => setUpgradeModal(true),
    closeUpgradeModal: () => setUpgradeModal(false),
  };
}

const AuthContext = createContext<ReturnType<typeof useAuthState> | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  return <AuthContext.Provider value={useAuthState()}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth requires AuthProvider.');
  return value;
}
