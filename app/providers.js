'use client';
import { AuthProvider } from '@/src/contexts/AuthContext';
import { Toaster } from 'react-hot-toast';
export default function Providers({children}) { return <AuthProvider><Toaster position="top-right" toastOptions={{duration:3500,style:{background:'#fff',color:'#0f172a',borderRadius:'16px',border:'1px solid #e2e8f0',fontSize:'13px',fontWeight:500}}}/>{children}</AuthProvider>; }
