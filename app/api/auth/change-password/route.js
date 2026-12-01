import { NextResponse } from 'next/server';
import User from '@/lib/models/User';
import { requireAuth } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PUT(req) {
  try {
    const { user: authUser, errorResponse } = await requireAuth(req);
    if (errorResponse) return errorResponse;

    const { currentPassword, newPassword } = await req.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        {
          success: false,
          message: 'Please provide both current and new password.',
        },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: 'New password must be at least 6 characters long.',
        },
        { status: 400 }
      );
    }

    const user = await User.findById(authUser._id).select('+password');
    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return NextResponse.json(
        {
          success: false,
          message: 'Current password is incorrect.',
        },
        { status: 401 }
      );
    }

    user.password = newPassword;
    await user.save();

    return NextResponse.json(
      {
        success: true,
        message: 'Password updated successfully.',
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
