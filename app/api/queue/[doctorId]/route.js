import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { getQueueSummary } from '@/lib/services/queueService';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  try {
    await connectDB();
    const { doctorId } = await params;
    const { searchParams } = new URL(req.url);
    const dateStr = searchParams.get('date') || new Date().toISOString().slice(0, 10);

    const summary = await getQueueSummary(doctorId, dateStr);

    if (!summary) {
      return NextResponse.json(
        {
          success: false,
          message: 'Doctor not found.',
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        ...summary,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
