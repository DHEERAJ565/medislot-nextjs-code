import { NextResponse } from 'next/server';
import User from '@/lib/models/User';
import { requireAuth } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PUT(req, { params }) {
  try {
    const { errorResponse } = await requireAuth(req, ['admin']);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const patient = await User.findById(id);
    if (!patient || patient.role !== 'patient') {
      return NextResponse.json({ success: false, message: 'Patient not found.' }, { status: 404 });
    }

    patient.isActive = !patient.isActive;
    await patient.save();

    return NextResponse.json(
      {
        success: true,
        message: `Patient ${patient.name} is now ${patient.isActive ? 'Active' : 'Deactivated'}.`,
        patient,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
