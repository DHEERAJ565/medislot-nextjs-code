import { NextResponse } from 'next/server';
import Appointment from '@/lib/models/Appointment';
import '@/lib/models/Doctor';
import '@/lib/models/User';
import { requireAuth } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  try {
    const { user, errorResponse } = await requireAuth(req);
    if (errorResponse) return errorResponse;

    const { id } = await params;

    const appointment = await Appointment.findById(id)
      .populate('doctorId', 'name specialization consultationFee clinicAddress hospitalAffiliation avatar phone bio')
      .populate('patientId', 'name email phone gender bloodGroup dob address avatar');

    if (!appointment) {
      return NextResponse.json(
        {
          success: false,
          message: 'Appointment not found.',
        },
        { status: 404 }
      );
    }

    const isPatient = appointment.patientId && appointment.patientId._id.toString() === user._id.toString();
    const isDoctor = user.role === 'doctor';
    const isAdmin = user.role === 'admin';

    if (!isPatient && !isDoctor && !isAdmin) {
      return NextResponse.json(
        {
          success: false,
          message: 'You are not authorized to view this appointment.',
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        appointment,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
