import { NextResponse } from 'next/server';
import Doctor from '@/lib/models/Doctor';
import Appointment from '@/lib/models/Appointment';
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

    const appointments = await Appointment.find({ doctorId: doctor._id })
      .populate('patientId', 'name email phone gender bloodGroup dob address avatar')
      .sort({ createdAt: -1 });

    const patientMap = new Map();

    appointments.forEach((apt) => {
      if (!apt.patientId) return;
      const pid = apt.patientId._id.toString();
      if (!patientMap.has(pid)) {
        patientMap.set(pid, {
          patient: apt.patientId,
          totalAppointments: 1,
          latestAppointment: {
            id: apt._id,
            date: apt.date,
            timeSlot: apt.timeSlot,
            status: apt.status,
            reason: apt.reason,
          },
        });
      } else {
        const item = patientMap.get(pid);
        item.totalAppointments += 1;
      }
    });

    return NextResponse.json(
      {
        success: true,
        patients: Array.from(patientMap.values()),
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
