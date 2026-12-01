import { NextResponse } from 'next/server';
import Queue from '@/lib/models/Queue';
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

    const appointments = await Appointment.find({
      patientId: user._id,
      status: { $in: ['scheduled', 'in-queue', 'in-consultation'] },
    })
      .populate('doctorId', 'name specialization consultationFee clinicAddress hospitalAffiliation avatar slotDurationMinutes')
      .sort({ date: 1, tokenNumber: 1 });

    const tokenStatuses = [];

    for (const apt of appointments) {
      if (!apt.doctorId) continue;
      const queue = await Queue.findOne({ doctorId: apt.doctorId._id, date: apt.date });
      const currentToken = queue ? queue.currentToken : 0;
      let waitingAhead = 0;

      if (queue) {
        waitingAhead = queue.activeTokens.filter(
          (t) => t.status === 'waiting' && t.tokenNumber < apt.tokenNumber
        ).length;
      }

      const slotDuration = apt.doctorId.slotDurationMinutes || 15;

      tokenStatuses.push({
        appointmentId: apt._id,
        appointmentCode: apt.appointmentId,
        doctor: apt.doctorId,
        date: apt.date,
        timeSlot: apt.timeSlot,
        myTokenNumber: apt.tokenNumber,
        currentTokenBeingServed: currentToken,
        waitingAhead,
        approxWaitMinutes: waitingAhead * slotDuration,
        status: apt.status,
      });
    }

    return NextResponse.json(
      {
        success: true,
        tokens: tokenStatuses,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
