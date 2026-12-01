import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { getDoctorSlotsForDate } from '@/lib/services/slotService';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  try {
    await connectDB();
    const { doctorId } = await params;
    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date');

    if (!date) {
      return NextResponse.json(
        {
          success: false,
          message: 'Please provide a date in YYYY-MM-DD format as a query parameter.',
        },
        { status: 400 }
      );
    }

    const slotInfo = await getDoctorSlotsForDate(doctorId, date);

    return NextResponse.json(
      {
        success: true,
        ...slotInfo,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
