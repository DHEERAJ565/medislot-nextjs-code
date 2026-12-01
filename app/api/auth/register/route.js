import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/lib/models/User';
import { generateToken } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    await connectDB();
    const { name, email, password, phone, gender, dob, bloodGroup, address } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: 'Please provide full name, email, and password.',
        },
        { status: 400 }
      );
    }

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return NextResponse.json(
        {
          success: false,
          message: 'An account with this email already exists. Please log in.',
        },
        { status: 400 }
      );
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: 'patient',
      phone: phone || '',
      gender: gender || 'other',
      dob: dob || null,
      bloodGroup: bloodGroup || 'Unknown',
      address: address || '',
    });

    const token = generateToken(user._id, user.role);

    return NextResponse.json(
      {
        success: true,
        message: 'Account created successfully! Welcome to MediSlot.',
        token,
        user,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
