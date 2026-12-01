import { NextResponse } from 'next/server';
import Doctor from '@/lib/models/Doctor';
import { requireAuth } from '@/lib/auth';
import { completePatientConsultation, getQueueSummary } from '@/lib/services/queueService';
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

    const { tokenNumber, date, consultationNotes, diagnosis, prescription, vitals } = await req.json();
    if (!tokenNumber) {
      return NextResponse.json(
        { success: false, message: 'Please provide tokenNumber to complete.' },
        { status: 400 }
      );
    }

    const dateStr = date || new Date().toISOString().slice(0, 10);
    const result = await completePatientConsultation({
      doctorId: doctor._id,
      dateStr,
      tokenNumber,
      consultationNotes,
      diagnosis,
      prescription,
      vitals,
    });

    if (!result.success) {
      return NextResponse.json(result, { status: 400 });
    }

    const summary = await getQueueSummary(doctor._id, dateStr);

    return NextResponse.json(
      {
        success: true,
        message: result.message,
        appointment: result.appointment,
        summary,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
