import { NextResponse } from 'next/server';
import MedicalReport from '@/lib/models/MedicalReport';
import '@/lib/models/Doctor';
import '@/lib/models/Appointment';
import { requireAuth } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const { user, errorResponse } = await requireAuth(req, ['patient']);
    if (errorResponse) return errorResponse;

    const reports = await MedicalReport.find({ patientId: user._id })
      .populate('doctorId', 'name specialization hospitalAffiliation avatar')
      .populate('appointmentId', 'appointmentId date timeSlot reason diagnosis')
      .sort({ uploadDate: -1 });

    return NextResponse.json(
      {
        success: true,
        count: reports.length,
        reports,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
