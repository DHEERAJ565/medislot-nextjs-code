import { NextResponse } from 'next/server';
import Appointment from '@/lib/models/Appointment';
import { requireAuth } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PUT(req, { params }) {
  try {
    const { errorResponse } = await requireAuth(req, ['doctor']);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const { consultationNotes, diagnosis, prescription, vitals, status } = await req.json();

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return NextResponse.json({ success: false, message: 'Appointment not found.' }, { status: 404 });
    }

    if (consultationNotes !== undefined) appointment.consultationNotes = consultationNotes;
    if (diagnosis !== undefined) appointment.diagnosis = diagnosis;
    if (prescription !== undefined) appointment.prescription = prescription;
    if (vitals) appointment.vitals = { ...appointment.vitals, ...vitals };
    if (status) appointment.status = status;

    await appointment.save();

    return NextResponse.json(
      {
        success: true,
        message: 'Consultation notes and prescription saved successfully.',
        appointment,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
