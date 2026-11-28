// src/components/LicenseManagerCard.tsx
import React, { useEffect, useState } from 'react';
import { getLicense, uploadLicense, syncLicense } from '../platform/api';
import { useAuth } from '../context/AuthContext';

interface LicenseManagerCardProps {
  onOpenSaaSUpgradeModal?: () => void; // Pass your existing Razorpay PlanSelectionModal opener
}

export default function LicenseManagerCard({ onOpenSaaSUpgradeModal }: LicenseManagerCardProps) {
  const { user, isDemo, refreshLicenseStatus } = useAuth();
  const [info, setInfo] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const tenantId = user?.account_id;

  const loadStatus = async () => {
    if (!tenantId || isDemo) {
      setLoading(false);
      return;
    }
    try {
      setInfo(await getLicense(tenantId));
    } catch (err: any) {
      setFeedback({
        type: 'err',
        text: err?.response?.data?.detail || 'Unable to load license status.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, [tenantId, isDemo]);

  const handleUploadLic = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !tenantId) return;
    setBusy(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await uploadLicense(tenantId, formData);
      setFeedback({
        type: 'ok',
        text: `${res.message || 'License activated'} (${res.max_seats} seats)`,
      });
      await loadStatus();
      await refreshLicenseStatus?.();
    } catch (err: any) {
      setFeedback({
        type: 'err',
        text: err?.response?.data?.detail || 'Invalid or mismatched .lic file.',
      });
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleSyncVPC = async () => {
    if (!tenantId) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await syncLicense(tenantId);
      setFeedback({
        type: 'ok',
        text: `${res.message || 'Synced'} — ${res.max_seats} seats active.`,
      });
      await loadStatus();
      await refreshLicenseStatus?.();
    } catch (err: any) {
      setFeedback({
        type: 'err',
        text: err?.response?.data?.detail || 'Failed to sync license with central server.',
      });
    } finally {
      setBusy(false);
    }
  };

  const copyFingerprint = () => {
    if (info?.server_fingerprint) {
      navigator.clipboard.writeText(info.server_fingerprint);
      setFeedback({ type: 'ok', text: 'Server ID copied to clipboard.' });
    }
  };

  if (isDemo) {
    return (
      <div className="p-4 rounded-lg border border-amber-200 bg-amber-50 text-sm text-amber-900">
        <strong>Demo Sandbox Mode:</strong> Sign in with a SaaS or Enterprise account to manage seats and licenses.
      </div>
    );
  }

  if (!loading && !info) return <p role="alert">{feedback?.text || 'License details are unavailable.'}</p>;

  if (loading || !info) {
    return <div className="p-4 rounded-lg border border-slate-200 bg-white text-sm text-slate-500">Loading license details...</div>;
  }

  const mode = info.deployment_mode || 'saas';
  const seatPercent = info.max_seats > 0 ? Math.min(100, Math.round((info.active_seats / info.max_seats) * 100)) : 100;

  return (
    <div className="p-5 rounded-lg border border-slate-200 bg-white shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Subscription & Enterprise License</h3>
          <p className="text-xs text-slate-500">
            Deployment Mode: <strong className="uppercase">{mode}</strong> | Plan:{' '}
            <strong className="uppercase">{info.plan_code}</strong>
          </p>
        </div>
        <span
          className={`px-2.5 py-1 rounded text-xs font-semibold uppercase ${
            info.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
          }`}
        >
          {info.status}
        </span>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded text-xs font-medium ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Seat Utilization Meter (All Modes) */}
      <div>
        <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
          <span>Active Seats</span>
          <span>
            {info.active_seats} / {info.max_seats} seats used
          </span>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full ${seatPercent >= 100 ? 'bg-red-500' : 'bg-indigo-600'}`}
            style={{ width: `${seatPercent}%` }}
          />
        </div>
        {info.expires_at && (
          <p className="text-xs text-slate-500 mt-1.5">
            Valid until: <strong>{new Date(info.expires_at).toLocaleDateString()}</strong>
          </p>
        )}
      </div>

      {/* Mode 1: Pure SaaS (Razorpay Checkout / Upgrade) */}
      {mode === 'saas' && onOpenSaaSUpgradeModal && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onOpenSaaSUpgradeModal}
            className="platform-admin-primary text-sm"
          >
            Upgrade Plan / Add Seats
          </button>
        </div>
      )}

      {/* Mode 2: On-Prem Air-Gapped (Hardware Fingerprint + .lic Upload) */}
      {mode === 'airgapped' && (
        <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Server Hardware ID (Share with vendor when requesting a .lic file)
            </label>
            <div className="flex items-center gap-2">
              <code className="px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs font-mono text-slate-800 select-all">
                {info.server_fingerprint || 'N/A'}
              </code>
              <button
                type="button"
                onClick={copyFingerprint}
                className="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700"
              >
                Copy ID
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Upload Signed Enterprise License (.lic)
            </label>
            <input
              type="file"
              accept=".lic,.txt,.jwt"
              disabled={busy}
              onChange={handleUploadLic}
              className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Mode 3: Enterprise VPC (Heartbeat Sync) */}
      {mode === 'vpc' && (
        <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-600 space-y-0.5">
            <div>
              License Key: <strong className="font-mono">{info.license_key || 'Configured via ENV'}</strong>
            </div>
            <div>
              Last Synced:{' '}
              <strong>
                {info.last_heartbeat_at ? new Date(info.last_heartbeat_at).toLocaleString() : 'Not synced yet'}
              </strong>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={handleSyncVPC}
            className="platform-admin-primary text-xs"
          >
            {busy ? 'Syncing...' : 'Sync License Now'}
          </button>
        </div>
      )}
    </div>
  );
}