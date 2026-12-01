import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import MedicalReport from '@/lib/models/MedicalReport';
import Doctor from '@/lib/models/Doctor';
import User from '@/lib/models/User';
import '@/lib/models/Appointment';
import { requireAuth } from '@/lib/auth';
import { buildSafeReportFilename, getReportsDir } from '@/lib/uploads';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  let savedFilePath = null;

  try {
    const { user, errorResponse } = await requireAuth(req, ['doctor', 'admin']);
    if (errorResponse) return errorResponse;

    const formData = await req.formData();
    const file = formData.get('reportFile');

    if (!file || typeof file === 'string' || typeof file.arrayBuffer !== 'function') {
      return NextResponse.json(
        {
          success: false,
          message: 'Please select a valid PDF report file to upload.',
        },
        { status: 400 }
      );
    }

    const originalName = file.name || 'report.pdf';
    const ext = path.extname(originalName).toLowerCase();
    if (file.type !== 'application/pdf' || ext !== '.pdf') {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid file type! Only PDF documents are allowed for medical reports.',
        },
        { status: 400 }
      );
    }

    const maxMb = parseInt(process.env.MAX_FILE_SIZE_MB, 10) || 5;
    const maxSizeBytes = maxMb * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return NextResponse.json(
        {
          success: false,
          message: `File size exceeds the limit of ${maxMb}MB. Please upload a smaller PDF document.`,
        },
        { status: 400 }
      );
    }

    const patientId = formData.get('patientId')?.toString() || '';
    const appointmentId = formData.get('appointmentId')?.toString() || '';
    const title = formData.get('title')?.toString() || '';
    const reportType = formData.get('reportType')?.toString() || 'Lab Test';
    const description = formData.get('description')?.toString() || '';
    const notes = formData.get('notes')?.toString() || '';
    const adminDoctorId = formData.get('doctorId')?.toString() || '';

    if (!patientId || !title) {
      return NextResponse.json(
        {
          success: false,
          message: 'Please provide patientId and report title.',
        },
        { status: 400 }
      );
    }

    const patient = await User.findById(patientId);
    if (!patient) {
      return NextResponse.json({ success: false, message: 'Patient not found.' }, { status: 404 });
    }

    let doctorId;
    if (user.role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: user._id });
      if (!doctor) {
        return NextResponse.json({ success: false, message: 'Doctor profile not found.' }, { status: 404 });
      }
      doctorId = doctor._id;
    } else {
      doctorId = adminDoctorId;
      if (!doctorId) {
        return NextResponse.json({ success: false, message: 'Admin must specify doctorId.' }, { status: 400 });
      }
    }

    const safeFileName = buildSafeReportFilename(originalName);
    savedFilePath = path.join(getReportsDir(), safeFileName);
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.promises.writeFile(savedFilePath, buffer);

    const report = await MedicalReport.create({
      patientId,
      doctorId,
      appointmentId: appointmentId || null,
      title,
      reportType,
      description,
      notes,
      fileName: safeFileName,
      originalFileName: originalName,
      mimeType: file.type || 'application/pdf',
      fileSize: file.size,
      uploadDate: new Date(),
    });

    await report.populate([
      { path: 'patientId', select: 'name email phone' },
      { path: 'doctorId', select: 'name specialization avatar' },
    ]);

    return NextResponse.json(
      {
        success: true,
        message: 'Medical report uploaded securely and linked to patient records.',
        report,
      },
      { status: 201 }
    );
  } catch (error) {
    if (savedFilePath && fs.existsSync(savedFilePath)) {
      fs.unlinkSync(savedFilePath);
    }
    return handleApiError(error);
  }
}
