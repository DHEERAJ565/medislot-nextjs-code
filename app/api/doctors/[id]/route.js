import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Doctor from '@/lib/models/Doctor';
import { requireAuth } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  try {
    await connectDB();
    const { id } = await params;

    const doctor = await Doctor.findById(id);

    if (!doctor) {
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
        doctor,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(req, { params }) {
  try {
    const { user, errorResponse } = await requireAuth(req, ['doctor', 'admin']);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const doctor = await Doctor.findById(id);

    if (!doctor) {
      return NextResponse.json(
        {
          success: false,
          message: 'Doctor profile not found.',
        },
        { status: 404 }
      );
    }

    if (user.role === 'doctor' && doctor.userId.toString() !== user._id.toString()) {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to update another doctor's profile.",
        },
        { status: 403 }
      );
    }

    const {
      name,
      specialization,
      qualifications,
      experienceYears,
      consultationFee,
      clinicAddress,
      hospitalAffiliation,
      bio,
      availableDays,
      workingHours,
      slotDurationMinutes,
      isAvailable,
      isActive,
      avatar,
      phone,
    } = await req.json();

    if (name) doctor.name = name;
    if (specialization) doctor.specialization = specialization;
    if (qualifications) doctor.qualifications = qualifications;
    if (experienceYears !== undefined) doctor.experienceYears = experienceYears;
    if (consultationFee !== undefined) doctor.consultationFee = consultationFee;
    if (clinicAddress) doctor.clinicAddress = { ...doctor.clinicAddress, ...clinicAddress };
    if (hospitalAffiliation) doctor.hospitalAffiliation = hospitalAffiliation;
    if (bio) doctor.bio = bio;
    if (availableDays) doctor.availableDays = availableDays;
    if (workingHours) doctor.workingHours = workingHours;
    if (slotDurationMinutes) doctor.slotDurationMinutes = slotDurationMinutes;
    if (isAvailable !== undefined) doctor.isAvailable = isAvailable;
    if (isActive !== undefined && user.role === 'admin') doctor.isActive = isActive;
    if (avatar) doctor.avatar = avatar;
    if (phone) doctor.phone = phone;

    await doctor.save();

    return NextResponse.json(
      {
        success: true,
        message: 'Doctor profile updated successfully.',
        doctor,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
