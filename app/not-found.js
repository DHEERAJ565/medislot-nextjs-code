import { Suspense } from 'react';
import Page from '@/src/screens/public/NotFound';
import PublicLayout from '@/src/components/layouts/PublicLayout';
export default function NotFound(){ return <PublicLayout><Suspense fallback={<div>Loading...</div>}><Page /></Suspense></PublicLayout>; }
