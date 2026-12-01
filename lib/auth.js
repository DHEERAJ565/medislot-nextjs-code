import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/lib/models/User';

const getJwtSecret = () =>
  process.env.JWT_SECRET || 'medislot_jwt_super_secret_key_2026_cse_project_secure_hash';

export function generateToken(userId, role) {
  return jwt.sign({ id: userId, role }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
}

export async function requireAuth(req, allowedRoles = []) {
  let token = null;

  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies?.get('token')?.value) {
    token = req.cookies.get('token').value;
  }

  if (!token) {
    return {
      errorResponse: NextResponse.json(
        {
          success: false,
          message: 'Not authorized to access this route. Please log in.',
        },
        { status: 401 }
      ),
    };
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());

    await connectDB();
    const user = await User.findById(decoded.id);

    if (!user) {
      return {
        errorResponse: NextResponse.json(
          {
            success: false,
            message: 'The user belonging to this token no longer exists.',
          },
          { status: 401 }
        ),
      };
    }

    if (!user.isActive) {
      return {
        errorResponse: NextResponse.json(
          {
            success: false,
            message: 'Your account has been deactivated. Please contact support.',
          },
          { status: 403 }
        ),
      };
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
      return {
        errorResponse: NextResponse.json(
          {
            success: false,
            message: `Access denied. Role '${user.role}' is not authorized to perform this action.`,
          },
          { status: 403 }
        ),
      };
    }

    return { user };
  } catch {
    return {
      errorResponse: NextResponse.json(
        {
          success: false,
          message: 'Invalid or expired authentication token. Please log in again.',
        },
        { status: 401 }
      ),
    };
  }
}
