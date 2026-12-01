import { NextResponse } from 'next/server';
import User from '@/lib/models/User';
import Appointment from '@/lib/models/Appointment';
import '@/lib/models/Doctor';
import { requireAuth } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const { errorResponse } = await requireAuth(req, ['admin']);
    if (errorResponse) return errorResponse;

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search');

    const query = { role: 'patient' };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const patients = await User.find(query).sort({ createdAt: -1 });

    const patientsWithStats = await Promise.all(
      patients.map(async (p) => {
        const appointmentCount = await Appointment.countDocuments({ patientId: p._id });
        const lastAppointment = await Appointment.findOne({ patientId: p._id })
          .populate('doctorId', 'name specialization')
          .sort({ date: -1 });

        return {
          ...p.toObject(),
          appointmentCount,
          lastAppointment,
        };
      })
    );

    return NextResponse.json(
      {
        success: true,
        count: patientsWithStats.length,
        patients: patientsWithStats,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
