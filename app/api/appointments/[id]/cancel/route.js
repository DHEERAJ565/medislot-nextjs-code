import { NextResponse } from 'next/server';
import Appointment from '@/lib/models/Appointment';
import { requireAuth } from '@/lib/auth';
import { removeOrCancelToken } from '@/lib/services/queueService';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PUT(req, { params }) {
  try {
    const { user, errorResponse } = await requireAuth(req);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const { cancellationReason } = body;

    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return NextResponse.json({ success: false, message: 'Appointment not found.' }, { status: 404 });
    }

    if (appointment.status === 'completed') {
      return NextResponse.json(
        {
          success: false,
          message: 'Cannot cancel an appointment that has already been completed.',
        },
        { status: 400 }
      );
    }

    if (appointment.status === 'cancelled') {
      return NextResponse.json(
        {
          success: false,
          message: 'This appointment is already cancelled.',
        },
        { status: 400 }
      );
    }

    const isPatient = appointment.patientId.toString() === user._id.toString();
    const isAdmin = user.role === 'admin';
    const isDoctor = user.role === 'doctor';

    if (!isPatient && !isAdmin && !isDoctor) {
      return NextResponse.json(
        {
          success: false,
          message: 'Not authorized to cancel this appointment.',
        },
        { status: 403 }
      );
    }

    appointment.status = 'cancelled';
    appointment.cancellationReason = cancellationReason || `Cancelled by ${user.role} (${user.name})`;
    appointment.cancelledAt = new Date();
    await appointment.save();

    await removeOrCancelToken(appointment.doctorId, appointment.date, appointment._id);

    return NextResponse.json(
      {
        success: true,
        message: 'Appointment cancelled successfully. The slot is now released.',
        appointment,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
