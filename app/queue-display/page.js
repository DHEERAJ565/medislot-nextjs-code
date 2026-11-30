import { Suspense } from 'react';
import Page from '@/src/screens/public/QueueDisplay';
export default function RoutePage() { return <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading MediSlot...</div>}><Page /></Suspense>; }
