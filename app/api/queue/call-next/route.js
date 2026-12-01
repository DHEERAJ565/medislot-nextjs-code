import { NextResponse } from 'next/server';
import Doctor from '@/lib/models/Doctor';
import { requireAuth } from '@/lib/auth';
import { callNextPatientInQueue, getQueueSummary } from '@/lib/services/queueService';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const { user, errorResponse } = await requireAuth(req, ['doctor']);
    if (errorResponse) return errorResponse;

    const doctor = await Doctor.findOne({ userId: user._id });
    if (!doctor) {
      return NextResponse.json({ success: false, message: 'Doctor profile not found.' }, { status: 404 });
    }

    const body = await req.json().catch(() => ({}));
    const dateStr = body.date || new Date().toISOString().slice(0, 10);

    const result = await callNextPatientInQueue(doctor._id, dateStr);

    if (!result.success) {
      return NextResponse.json(result, { status: 400 });
    }

    const summary = await getQueueSummary(doctor._id, dateStr);

    return NextResponse.json(
      {
        success: true,
        message: result.message,
        calledToken: result.calledToken,
        summary,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
