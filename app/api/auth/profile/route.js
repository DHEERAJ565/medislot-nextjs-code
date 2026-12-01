import { NextResponse } from 'next/server';
import User from '@/lib/models/User';
import Doctor from '@/lib/models/Doctor';
import { requireAuth } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PUT(req) {
  try {
    const { user: authUser, errorResponse } = await requireAuth(req);
    if (errorResponse) return errorResponse;

    const { name, phone, gender, dob, bloodGroup, address, avatar } = await req.json();

    const user = await User.findById(authUser._id);
    if (!user) {
      return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
    }

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (gender !== undefined) user.gender = gender;
    if (dob !== undefined) user.dob = dob;
    if (bloodGroup !== undefined) user.bloodGroup = bloodGroup;
    if (address !== undefined) user.address = address;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();

    if (user.role === 'doctor') {
      await Doctor.findOneAndUpdate(
        { userId: user._id },
        {
          name: user.name,
          phone: user.phone,
          avatar: user.avatar,
        }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Profile updated successfully.',
        user,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
