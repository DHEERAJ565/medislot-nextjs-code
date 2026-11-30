import './globals.css';
import Providers from './providers';
export const metadata = { title: 'MediSlot | Care, Connected', description: 'Doctor appointment and clinic queue management system.' };
export default function RootLayout({children}) { return <html lang="en"><body><Providers>{children}</Providers></body></html>; }
