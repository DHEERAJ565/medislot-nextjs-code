import { NextResponse } from 'next/server';
import Appointment from '@/lib/models/Appointment';
import User from '@/lib/models/User';
import { requireAuth } from '@/lib/auth';
import { issueTokenForAppointment, removeOrCancelToken } from '@/lib/services/queueService';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PUT(req, { params }) {
  try {
    const { errorResponse } = await requireAuth(req, ['patient', 'admin']);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const { newDate, newTimeSlot, reason } = await req.json();

    if (!newDate || !newTimeSlot) {
      return NextResponse.json(
        {
          success: false,
          message: 'Please provide both newDate and newTimeSlot for rescheduling.',
        },
        { status: 400 }
      );
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return NextResponse.json({ success: false, message: 'Appointment not found.' }, { status: 404 });
    }

    if (['completed', 'cancelled'].includes(appointment.status)) {
      return NextResponse.json(
        {
          success: false,
          message: `Cannot reschedule an appointment that is already ${appointment.status}.`,
        },
        { status: 400 }
      );
    }

    const conflict = await Appointment.findOne({
      doctorId: appointment.doctorId,
      date: newDate,
      timeSlot: newTimeSlot,
      status: { $nin: ['cancelled', 'rescheduled'] },
    });

    if (conflict) {
      return NextResponse.json(
        {
          success: false,
          message: `The slot ${newTimeSlot} on ${newDate} is already booked. Please choose another slot.`,
        },
        { status: 409 }
      );
    }

    await removeOrCancelToken(appointment.doctorId, appointment.date, appointment._id);

    const oldDate = appointment.date;
    const oldSlot = appointment.timeSlot;

    const patientUser = await User.findById(appointment.patientId);
    const { tokenNumber: newTokenNumber } = await issueTokenForAppointment({
      doctorId: appointment.doctorId,
      dateStr: newDate,
      appointmentId: appointment._id,
      patientId: appointment.patientId,
      patientName: patientUser ? patientUser.name : 'Patient',
      timeSlot: newTimeSlot,
    });

    appointment.rescheduledFrom = { date: oldDate, timeSlot: oldSlot };
    appointment.date = newDate;
    appointment.timeSlot = newTimeSlot;
    appointment.tokenNumber = newTokenNumber;
    appointment.status = 'scheduled';
    if (reason) appointment.reason = reason;

    await appointment.save();

    return NextResponse.json(
      {
        success: true,
        message: `Appointment successfully rescheduled to ${newDate} at ${newTimeSlot}. New Token #${newTokenNumber}.`,
        appointment,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
