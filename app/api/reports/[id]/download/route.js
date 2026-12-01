import fs from 'fs';
import { NextResponse } from 'next/server';
import MedicalReport from '@/lib/models/MedicalReport';
import Doctor from '@/lib/models/Doctor';
import { requireAuth } from '@/lib/auth';
import { resolveReportFilePath } from '@/lib/uploads';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  try {
    const { user, errorResponse } = await requireAuth(req);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const report = await MedicalReport.findById(id);

    if (!report) {
      return NextResponse.json(
        {
          success: false,
          message: 'Medical report not found.',
        },
        { status: 404 }
      );
    }

    let isAuthorized = false;

    if (user.role === 'admin') {
      isAuthorized = true;
    } else if (user.role === 'patient') {
      isAuthorized = report.patientId.toString() === user._id.toString();
    } else if (user.role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: user._id });
      if (doctor && report.doctorId.toString() === doctor._id.toString()) {
        isAuthorized = true;
      }
    }

    if (!isAuthorized) {
      return NextResponse.json(
        {
          success: false,
          message: 'Access Denied: You do not have permission to view or download this medical report.',
        },
        { status: 403 }
      );
    }

    const filePath = resolveReportFilePath(report.fileName);

    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Physical report file is missing on server storage.',
        },
        { status: 404 }
      );
    }

    const fileBuffer = await fs.promises.readFile(filePath);

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': report.mimeType || 'application/pdf',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(report.originalFileName)}"`,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
