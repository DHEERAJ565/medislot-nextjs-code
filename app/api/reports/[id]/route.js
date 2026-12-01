import fs from 'fs';
import { NextResponse } from 'next/server';
import MedicalReport from '@/lib/models/MedicalReport';
import Doctor from '@/lib/models/Doctor';
import { requireAuth } from '@/lib/auth';
import { resolveReportFilePath } from '@/lib/uploads';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function DELETE(req, { params }) {
  try {
    const { user, errorResponse } = await requireAuth(req, ['doctor', 'admin']);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const report = await MedicalReport.findById(id);

    if (!report) {
      return NextResponse.json({ success: false, message: 'Medical report not found.' }, { status: 404 });
    }

    if (user.role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: user._id });
      if (!doctor || report.doctorId.toString() !== doctor._id.toString()) {
        return NextResponse.json(
          { success: false, message: 'Not authorized to delete this report.' },
          { status: 403 }
        );
      }
    }

    const filePath = resolveReportFilePath(report.fileName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await MedicalReport.findByIdAndDelete(id);

    return NextResponse.json(
      {
        success: true,
        message: 'Medical report deleted successfully.',
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
