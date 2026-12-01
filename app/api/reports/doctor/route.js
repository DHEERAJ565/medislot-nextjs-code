import { NextResponse } from 'next/server';
import MedicalReport from '@/lib/models/MedicalReport';
import Doctor from '@/lib/models/Doctor';
import '@/lib/models/User';
import '@/lib/models/Appointment';
import { requireAuth } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const { user, errorResponse } = await requireAuth(req, ['doctor']);
    if (errorResponse) return errorResponse;

    const doctor = await Doctor.findOne({ userId: user._id });
    if (!doctor) {
      return NextResponse.json({ success: false, message: 'Doctor profile not found.' }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const patientId = searchParams.get('patientId');

    const query = { doctorId: doctor._id };
    if (patientId) {
      query.patientId = patientId;
    }

    const reports = await MedicalReport.find(query)
      .populate('patientId', 'name email phone gender dob bloodGroup')
      .populate('appointmentId', 'appointmentId date timeSlot reason')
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
