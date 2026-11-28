import React from 'react';
import LicenseManagerCard from '../components/LicenseManagerCard';
import TeamUserManager from '../components/TeamUserManager';
import { useAuth } from '../context/AuthContext';

export default function Admin() {
  const { openUpgradeModal } = useAuth();

  return (
    <section className="platform-admin">
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Organization & License Administration</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your subscription, enterprise license activation, and team seat assignments.
          </p>
        </div>

        <LicenseManagerCard onOpenSaaSUpgradeModal={openUpgradeModal} />
        <TeamUserManager />
      </div>
    </section>
  );
}