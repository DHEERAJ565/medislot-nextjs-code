import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(
    {
      status: 'online',
      timestamp: new Date().toISOString(),
      service: 'MediSlot Next.js API',
      uptime: process.uptime(),
    },
    { status: 200 }
  );
}
