import { NextResponse } from 'next/server';
import User from '@/lib/models/User';
import Doctor from '@/lib/models/Doctor';
import { requireAuth } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const { errorResponse } = await requireAuth(req, ['admin']);
    if (errorResponse) return errorResponse;

    const {
      name,
      email,
      password,
      phone,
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
      avatar,
    } = await req.json();

    if (!name || !email || !password || !specialization) {
      return NextResponse.json(
        {
          success: false,
          message: 'Name, email, password, and specialization are required.',
        },
        { status: 400 }
      );
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return NextResponse.json(
        {
          success: false,
          message: 'A user with this email already exists.',
        },
        { status: 400 }
      );
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: 'doctor',
      phone: phone || '',
      avatar: avatar || `https://api.dicebear.com/7.x/personas/svg?seed=${encodeURIComponent(name)}`,
    });

    const doctor = await Doctor.create({
      userId: user._id,
      name,
      email: email.toLowerCase(),
      phone: phone || '',
      avatar: user.avatar,
      specialization,
      qualifications: qualifications || ['MBBS'],
      experienceYears: experienceYears || 3,
      consultationFee: consultationFee || 500,
      clinicAddress: clinicAddress || {
        name: 'MediSlot Specialty Clinic',
        street: 'Suite 204, Healthcare Boulevard',
        city: 'Metro City',
        state: 'State',
        zip: '100001',
      },
      hospitalAffiliation: hospitalAffiliation || 'Apollo / Fortis Partner Network',
      bio: bio || 'Dedicated healthcare specialist committed to patient wellness.',
      availableDays: availableDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      workingHours: workingHours || { start: '09:00', end: '17:00' },
      slotDurationMinutes: slotDurationMinutes || 20,
      isAvailable: true,
      isActive: true,
    });

    return NextResponse.json(
      {
        success: true,
        message: `Doctor ${doctor.name} registered successfully.`,
        doctor,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
