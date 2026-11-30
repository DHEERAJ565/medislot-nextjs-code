import { Suspense } from 'react';
import Page from '@/src/screens/patient/PatientAppointments';
import DashboardLayout from '@/src/components/layouts/DashboardLayout';
export default function RoutePage() { return <DashboardLayout allowedRoles={['patient']}><Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading MediSlot...</div>}><Page /></Suspense></DashboardLayout>; }
