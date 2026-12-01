import { NextResponse } from 'next/server';
import Appointment from '@/lib/models/Appointment';
import Doctor from '@/lib/models/Doctor';
import '@/lib/models/User';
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
    const status = searchParams.get('status');
    const date = searchParams.get('date');
    const search = searchParams.get('search');

    const query = { doctorId: doctor._id };

    if (status && status !== 'All') {
      query.status = status;
    }
    if (date) {
      query.date = date;
    }

    let appointments = await Appointment.find(query)
      .populate('patientId', 'name email phone gender bloodGroup dob address avatar')
      .sort({ date: 1, tokenNumber: 1 });

    if (search) {
      appointments = appointments.filter(
        (apt) =>
          apt.patientId?.name?.toLowerCase().includes(search.toLowerCase()) ||
          apt.appointmentId?.toLowerCase().includes(search.toLowerCase())
      );
    }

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
