'use client';
import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';


import { useAuth } from '../../contexts/AuthContext';
import Navbar from '../common/Navbar';
import Sidebar from '../common/Sidebar';
import { MetricSkeleton } from '../common/LoadingSkeleton';

const DashboardLayout = ({ allowedRoles = [], children }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) {
      router.replace(`/login?returnUrl=${encodeURIComponent(pathname)}`);
      return;
    }
    if (allowedRoles.length > 0 && user && !allowedRoles.includes(user.role)) {
      router.replace('/unauthorized');
    }
  }, [loading, isAuthenticated, user, pathname, router, allowedRoles]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-500">Loading MediSlot Workspace...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col dashboard-canvas">
      <Navbar />
      <div className="flex flex-1 max-w-[1440px] w-full mx-auto">
        <div className="hidden md:block">
          <Sidebar />
        </div>
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
