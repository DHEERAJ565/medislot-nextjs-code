import { NextResponse } from 'next/server';
import Appointment from '@/lib/models/Appointment';
import Doctor from '@/lib/models/Doctor';
import '@/lib/models/User';
import { requireAuth } from '@/lib/auth';
import { issueTokenForAppointment } from '@/lib/services/queueService';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const generateAppointmentCode = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `MS-${dateStr}-${randomSuffix}`;
};

export async function POST(req) {
  try {
    const { user, errorResponse } = await requireAuth(req, ['patient']);
    if (errorResponse) return errorResponse;

    const { doctorId, date, timeSlot, reason } = await req.json();

    if (!doctorId || !date || !timeSlot || !reason) {
      return NextResponse.json(
        {
          success: false,
          message: 'Please provide doctorId, date, timeSlot, and reason for consultation.',
        },
        { status: 400 }
      );
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    if (date < todayStr) {
      return NextResponse.json(
        {
          success: false,
          message: 'Cannot book appointments for past dates.',
        },
        { status: 400 }
      );
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isActive || !doctor.isAvailable) {
      return NextResponse.json(
        {
          success: false,
          message: 'The selected doctor is currently unavailable for booking.',
        },
        { status: 400 }
      );
    }

    const existingAppointment = await Appointment.findOne({
      doctorId,
      date,
      timeSlot,
      status: { $nin: ['cancelled', 'rescheduled'] },
    });

    if (existingAppointment) {
      return NextResponse.json(
        {
          success: false,
          message: `The ${timeSlot} slot on ${date} has already been reserved. Please select another slot.`,
        },
        { status: 409 }
      );
    }

    const patientExisting = await Appointment.findOne({
      patientId: user._id,
      doctorId,
      date,
      status: { $nin: ['cancelled', 'completed'] },
    });

    if (patientExisting) {
      return NextResponse.json(
        {
          success: false,
          message: 'You already have an active appointment scheduled with this doctor on this date.',
        },
        { status: 400 }
      );
    }

    const appointmentCode = generateAppointmentCode();

    const appointment = new Appointment({
      appointmentId: appointmentCode,
      patientId: user._id,
      doctorId,
      date,
      timeSlot,
      reason,
      status: 'scheduled',
      amount: doctor.consultationFee || 500,
      paymentStatus: 'cash-on-arrival',
      tokenNumber: 0,
    });

    await appointment.save();

    const { tokenNumber } = await issueTokenForAppointment({
      doctorId,
      dateStr: date,
      appointmentId: appointment._id,
      patientId: user._id,
      patientName: user.name,
      timeSlot,
    });

    appointment.tokenNumber = tokenNumber;
    await appointment.save();

    await appointment.populate([
      { path: 'doctorId', select: 'name specialization consultationFee clinicAddress hospitalAffiliation avatar' },
      { path: 'patientId', select: 'name email phone' },
    ]);

    return NextResponse.json(
      {
        success: true,
        message: `Appointment booked successfully! Your queue token is #${tokenNumber}.`,
        appointment,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
