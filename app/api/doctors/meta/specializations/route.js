import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Doctor from '@/lib/models/Doctor';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();
    const specializations = await Doctor.distinct('specialization', { isActive: true });

    return NextResponse.json(
      {
        success: true,
        specializations: specializations.sort(),
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
