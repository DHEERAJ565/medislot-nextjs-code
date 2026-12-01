import { NextResponse } from 'next/server';
import Appointment from '@/lib/models/Appointment';
import '@/lib/models/Doctor';
import { requireAuth } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const { user, errorResponse } = await requireAuth(req, ['patient']);
    if (errorResponse) return errorResponse;

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const date = searchParams.get('date');

    const query = { patientId: user._id };

    if (status && status !== 'All') {
      query.status = status;
    }
    if (date) {
      query.date = date;
    }

    const appointments = await Appointment.find(query)
      .populate('doctorId', 'name specialization consultationFee clinicAddress hospitalAffiliation avatar rating phone')
      .sort({ date: -1, createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        count: appointments.length,
        appointments,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
