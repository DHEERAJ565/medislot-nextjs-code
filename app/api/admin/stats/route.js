import { NextResponse } from 'next/server';
import User from '@/lib/models/User';
import Doctor from '@/lib/models/Doctor';
import Appointment from '@/lib/models/Appointment';
import MedicalReport from '@/lib/models/MedicalReport';
import { requireAuth } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const { errorResponse } = await requireAuth(req, ['admin']);
    if (errorResponse) return errorResponse;

    const todayStr = new Date().toISOString().slice(0, 10);

    const [
      totalDoctors,
      activeDoctors,
      totalPatients,
      totalAppointments,
      todayAppointments,
      totalReports,
    ] = await Promise.all([
      Doctor.countDocuments(),
      Doctor.countDocuments({ isActive: true }),
      User.countDocuments({ role: 'patient' }),
      Appointment.countDocuments(),
      Appointment.countDocuments({ date: todayStr }),
      MedicalReport.countDocuments(),
    ]);

    const statusCounts = await Appointment.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const statusMap = {
      scheduled: 0,
      'in-queue': 0,
      'in-consultation': 0,
      completed: 0,
      cancelled: 0,
      rescheduled: 0,
      skipped: 0,
    };
    statusCounts.forEach((s) => {
      statusMap[s._id] = s.count;
    });

    const specializationStats = await Doctor.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$specialization', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const past7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      past7Days.push(d.toISOString().slice(0, 10));
    }

    const dailyTrend = await Promise.all(
      past7Days.map(async (day) => {
        const total = await Appointment.countDocuments({ date: day });
        const completed = await Appointment.countDocuments({ date: day, status: 'completed' });
        const cancelled = await Appointment.countDocuments({ date: day, status: 'cancelled' });
        const dateObj = new Date(`${day}T00:00:00`);
        const label = dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        return {
          date: day,
          label,
          total,
          completed,
          cancelled,
        };
      })
    );

    const recentAppointments = await Appointment.find()
      .populate('patientId', 'name email phone avatar')
      .populate('doctorId', 'name specialization avatar')
      .sort({ createdAt: -1 })
      .limit(5);

    return NextResponse.json(
      {
        success: true,
        stats: {
          totalDoctors,
          activeDoctors,
          totalPatients,
          totalAppointments,
          todayAppointments,
          totalReports,
          statusMap,
          specializationStats,
          dailyTrend,
          recentAppointments,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
