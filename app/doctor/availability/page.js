import { Suspense } from 'react';
import Page from '@/src/screens/doctor/DoctorAvailability';
import DashboardLayout from '@/src/components/layouts/DashboardLayout';
export default function RoutePage() { return <DashboardLayout allowedRoles={['doctor']}><Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading MediSlot...</div>}><Page /></Suspense></DashboardLayout>; }
