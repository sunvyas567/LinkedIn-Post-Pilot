// src/components/TeamUserManager.tsx
import React, { useEffect, useState } from 'react';
import { createUser, getUsers, setUserStatus, deleteUser } from '../platform/api';
import { useAuth } from '../context/AuthContext';

interface TenantUser {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  auth_provider?: string;
}

export default function TeamUserManager() {
  const { user, isDemo, licenseStatus, refreshLicenseStatus } = useAuth();
  const [users, setUsers] = useState<TenantUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [actionUserId, setActionUserId] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('sales');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const extractErr = (err: any, fallback: string): string => {
    const detail = err?.response?.data?.detail;
    if (typeof detail === 'string') return detail;
    if (detail && typeof detail === 'object' && detail.message) return detail.message;
    return err?.message || fallback;
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await getUsers();
      const data = Array.isArray(res.data) ? res.data : Array.isArray(res) ? res : [];
      setUsers(data);
    } catch (err: any) {
      setFeedback({ type: 'err', text: extractErr(err, 'Failed to load organization users.') });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const seatsFull =
    licenseStatus !== null &&
    licenseStatus.max_seats > 0 &&
    licenseStatus.active_seats >= licenseStatus.max_seats;

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDemo) {
      setFeedback({ type: 'err', text: 'Adding users is disabled in Demo Mode.' });
      return;
    }
    if (!email.trim()) {
      setFeedback({ type: 'err', text: 'Email address is required.' });
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      await createUser({
        full_name: fullName.trim() || undefined,
        email: email.trim(),
        password: password.trim() || undefined,
        role,
      });
      setFullName('');
      setEmail('');
      setPassword('');
      setRole('sales');
      setFeedback({ type: 'ok', text: 'User added and assigned an active seat.' });
      await loadUsers();
      await refreshLicenseStatus();
    } catch (err: any) {
      setFeedback({ type: 'err', text: extractErr(err, 'Failed to add user.') });
    } finally {
      setBusy(false);
    }
  };

  const handleToggleActive = async (target: TenantUser) => {
    if (isDemo) return;
    setActionUserId(target.id);
    setFeedback(null);
    try {
      await setUserStatus(target.id, !target.is_active);
      setFeedback({
        type: 'ok',
        text: target.is_active
          ? `Disabled ${target.email} (1 seat freed).`
          : `Re-enabled ${target.email} (1 seat assigned).`,
      });
      await loadUsers();
      await refreshLicenseStatus();
    } catch (err: any) {
      setFeedback({ type: 'err', text: extractErr(err, 'Failed to update user status.') });
    } finally {
      setActionUserId(null);
    }
  };

  const handleDeleteUser = async (target: TenantUser) => {
    if (isDemo) return;
    if (!window.confirm(`Permanently remove ${target.email} from your organization?`)) return;

    setActionUserId(target.id);
    setFeedback(null);
    try {
      await deleteUser(target.id);
      setFeedback({ type: 'ok', text: `Deleted ${target.email}.` });
      await loadUsers();
      await refreshLicenseStatus();
    } catch (err: any) {
      setFeedback({ type: 'err', text: extractErr(err, 'Failed to delete user.') });
    } finally {
      setActionUserId(null);
    }
  };

  return (
    <div className="p-5 rounded-lg border border-slate-200 bg-white shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Organization Users & Seat Allocation</h3>
          <p className="text-xs text-slate-500">
            Add team members, disable inactive accounts to reclaim seats, or remove users permanently.
          </p>
        </div>
        {licenseStatus && (
          <span className="px-2.5 py-1 rounded bg-slate-100 text-xs font-semibold text-slate-700">
            Active Seats: {licenseStatus.active_seats} / {licenseStatus.max_seats}
          </span>
        )}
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

      {/* Add User Form */}
      <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
        <div>
          <label htmlFor="team-full-name" className="block text-xs font-medium text-slate-600 mb-1">Full Name</label>
          <input
            id="team-full-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Priya Sharma"
            disabled={isDemo || busy || seatsFull}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
          />
        </div>
        <div>
          <label htmlFor="team-work-email" className="block text-xs font-medium text-slate-600 mb-1">Work Email *</label>
          <input
            id="team-work-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="priya@company.com"
            disabled={isDemo || busy || seatsFull}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
          />
        </div>
        <div>
          <label htmlFor="team-temp-password" className="block text-xs font-medium text-slate-600 mb-1">
            Temp Password <span className="text-slate-400">(optional for SSO)</span>
          </label>
          <input
            id="team-temp-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            disabled={isDemo || busy || seatsFull}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
          />
        </div>
        <div>
          <label htmlFor="team-role" className="block text-xs font-medium text-slate-600 mb-1">Role</label>
          <select
            id="team-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            disabled={isDemo || busy || seatsFull}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
          >
            <option value="sales">Member / Sales</option>
            <option value="admin">Admin</option>
            <option value="viewer">Viewer</option>
          </select>
        </div>
        <div>
          <button
            type="submit"
            disabled={isDemo || busy || seatsFull}
            className="platform-admin-primary w-full text-sm"
          >
            {seatsFull ? 'Seat Limit Reached' : busy ? 'Adding...' : 'Add User'}
          </button>
        </div>
      </form>

      {/* Users Table with Enable/Disable & Delete Controls */}
      <div className="overflow-x-auto border border-slate-200 rounded-md">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600 uppercase">
            <tr>
              <th className="px-4 py-2.5">User</th>
              <th className="px-4 py-2.5">Role</th>
              <th className="px-4 py-2.5">Auth</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-4 text-center text-slate-500 text-xs">
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-4 text-center text-slate-500 text-xs">
                  No users found in this organization.
                </td>
              </tr>
            ) : (
              users.map((u) => {
                const isSelf = String(u.id) === String(user?.id);
                const isRowBusy = actionUserId === u.id;
                return (
                  <tr key={u.id} className={!u.is_active ? 'bg-slate-50/70 opacity-75' : ''}>
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-slate-900">
                        {u.full_name}{' '}
                        {isSelf && (
                          <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded bg-indigo-50 text-indigo-700 font-semibold">
                            You
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">{u.email}</div>
                    </td>
                    <td className="px-4 py-2.5 capitalize text-slate-700">{u.role}</td>
                    <td className="px-4 py-2.5 uppercase text-xs text-slate-500">
                      {u.auth_provider || 'local'}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          u.is_active
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {u.is_active ? 'Active (1 Seat)' : 'Disabled (0 Seats)'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right space-x-2">
                      <button
                        type="button"
                        disabled={isSelf || isDemo || isRowBusy}
                        onClick={() => handleToggleActive(u)}
                        className={`px-2.5 py-1 rounded text-xs font-semibold border ${
                          u.is_active
                            ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                            : 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        } disabled:opacity-40 disabled:cursor-not-allowed`}
                      >
                        {u.is_active ? 'Disable' : 'Enable'}
                      </button>

                      <button
                        type="button"
                        disabled={isSelf || isDemo || isRowBusy}
                        onClick={() => handleDeleteUser(u)}
                        className="px-2.5 py-1 rounded text-xs font-semibold border border-red-300 bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}