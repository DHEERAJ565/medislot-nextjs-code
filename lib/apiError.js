import { NextResponse } from 'next/server';

export function handleApiError(err) {
  console.error(`[API Error] ${err?.name || 'Error'}: ${err?.message}`);

  if (err?.name === 'CastError') {
    return NextResponse.json(
      { success: false, message: `Resource not found with id: ${err.value}` },
      { status: 404 }
    );
  }

  if (err?.code === 11000) {
    if (err.keyPattern?.doctorId && err.keyPattern?.date && err.keyPattern?.timeSlot) {
      return NextResponse.json(
        {
          success: false,
          message: 'This time slot has just been booked by another patient. Please select another time slot.',
        },
        { status: 409 }
      );
    }

    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return NextResponse.json(
      {
        success: false,
        message: `Duplicate value entered for ${field}. Please use another value.`,
      },
      { status: 400 }
    );
  }

  if (err?.name === 'ValidationError') {
    const message = Object.values(err.errors || {})
      .map((val) => val.message)
      .join(', ');
    return NextResponse.json({ success: false, message }, { status: 400 });
  }

  if (err?.name === 'JsonWebTokenError') {
    return NextResponse.json(
      { success: false, message: 'Invalid authorization token.' },
      { status: 401 }
    );
  }

  if (err?.name === 'TokenExpiredError') {
    return NextResponse.json(
      { success: false, message: 'Authorization token expired. Please log in again.' },
      { status: 401 }
    );
  }

  return NextResponse.json(
    {
      success: false,
      message: err?.message || 'Internal Server Error. Please try again later.',
    },
    { status: err?.statusCode || 500 }
  );
}
