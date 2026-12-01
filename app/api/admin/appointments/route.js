import { NextResponse } from 'next/server';
import Appointment from '@/lib/models/Appointment';
import '@/lib/models/User';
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
    const status = searchParams.get('status');
    const date = searchParams.get('date');
    const doctorId = searchParams.get('doctorId');
    const search = searchParams.get('search');
    const page = searchParams.get('page') || '1';
    const limit = searchParams.get('limit') || '20';

    const query = {};

    if (status && status !== 'All') query.status = status;
    if (date) query.date = date;
    if (doctorId && doctorId !== 'All') query.doctorId = doctorId;

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    let appointments = await Appointment.find(query)
      .populate('patientId', 'name email phone avatar')
      .populate('doctorId', 'name specialization avatar consultationFee')
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Appointment.countDocuments(query);

    if (search) {
      appointments = appointments.filter(
        (apt) =>
          apt.patientId?.name?.toLowerCase().includes(search.toLowerCase()) ||
          apt.doctorId?.name?.toLowerCase().includes(search.toLowerCase()) ||
          apt.appointmentId?.toLowerCase().includes(search.toLowerCase())
      );
    }

    return NextResponse.json(
      {
        success: true,
        count: appointments.length,
        total,
        totalPages: Math.ceil(total / limitNum),
        currentPage: pageNum,
        appointments,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
