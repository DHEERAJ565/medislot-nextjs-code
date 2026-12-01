import { NextResponse } from 'next/server';
import User from '@/lib/models/User';
import Doctor from '@/lib/models/Doctor';
import { requireAuth } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PUT(req, { params }) {
  try {
    const { errorResponse } = await requireAuth(req, ['admin']);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return NextResponse.json({ success: false, message: 'Doctor not found.' }, { status: 404 });
    }

    doctor.isActive = !doctor.isActive;
    await doctor.save();

    await User.findByIdAndUpdate(doctor.userId, { isActive: doctor.isActive });

    return NextResponse.json(
      {
        success: true,
        message: `Doctor ${doctor.name} is now ${doctor.isActive ? 'Active' : 'Deactivated'}.`,
        doctor,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
