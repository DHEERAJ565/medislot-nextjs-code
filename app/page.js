import { Suspense } from 'react';
import Page from '@/src/screens/public/Intro';
export default function HomePage() { return <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading MediSlot...</div>}><Page /></Suspense>; }
