import { NextResponse } from 'next/server';
import Doctor from '@/lib/models/Doctor';
import { requireAuth } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const { user, errorResponse } = await requireAuth(req);
    if (errorResponse) return errorResponse;

    let doctorProfile = null;
    if (user.role === 'doctor') {
      doctorProfile = await Doctor.findOne({ userId: user._id });
    }

    return NextResponse.json(
      {
        success: true,
        user,
        doctorProfile,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
