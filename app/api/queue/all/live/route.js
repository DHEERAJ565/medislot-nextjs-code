import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Doctor from '@/lib/models/Doctor';
import { getQueueSummary } from '@/lib/services/queueService';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const todayStr = searchParams.get('date') || new Date().toISOString().slice(0, 10);

    const doctors = await Doctor.find({ isActive: true }).select(
      'name specialization avatar clinicAddress slotDurationMinutes'
    );

    const liveQueues = [];

    for (const doc of doctors) {
      const summary = await getQueueSummary(doc._id, todayStr);
      if (summary) {
        liveQueues.push(summary);
      }
    }

    return NextResponse.json(
      {
        success: true,
        date: todayStr,
        queues: liveQueues,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
