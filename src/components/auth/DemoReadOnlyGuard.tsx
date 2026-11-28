import type { ReactNode } from 'react';
import { useAuth } from '../../context/AuthContext';

export function DemoReadOnlyGuard({ children, requiredTier = 'trial', fallbackText, fallbackTooltip }: {
  children: ReactNode;
  requiredTier?: 'trial' | 'pro';
  fallbackText?: string;
  fallbackTooltip?: string;
}) {
  const { isDemo, isPro, openUpgradeModal } = useAuth();

  if (!isDemo && (requiredTier !== 'pro' || isPro)) return <>{children}</>;

  const reason = fallbackText || fallbackTooltip || 'This action requires a different plan.';
  return (
    <div className="relative inline-block w-full" title={reason}>
      <div ref={(element) => { if (element) element.inert = true; }} className="opacity-50">{children}</div>
      <button type="button" className="absolute inset-0 w-full cursor-not-allowed" aria-label={reason} onClick={openUpgradeModal} />
    </div>
  );
}
