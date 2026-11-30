import { Suspense } from 'react';
import Page from '@/src/screens/public/DoctorDetails';
import PublicLayout from '@/src/components/layouts/PublicLayout';
export default function RoutePage() { return <PublicLayout><Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading MediSlot...</div>}><Page /></Suspense></PublicLayout>; }
