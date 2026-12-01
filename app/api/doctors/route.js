import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Doctor from '@/lib/models/Doctor';
import { handleApiError } from '@/lib/apiError';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search');
    const specialization = searchParams.get('specialization');
    const availability = searchParams.get('availability');
    const minFee = searchParams.get('minFee');
    const maxFee = searchParams.get('maxFee');
    const sortBy = searchParams.get('sortBy') || 'rating';
    const order = searchParams.get('order') || 'desc';
    const page = searchParams.get('page') || '1';
    const limit = searchParams.get('limit') || '10';

    const query = { isActive: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { specialization: { $regex: search, $options: 'i' } },
        { hospitalAffiliation: { $regex: search, $options: 'i' } },
        { 'clinicAddress.city': { $regex: search, $options: 'i' } },
      ];
    }

    if (specialization && specialization !== 'All') {
      query.specialization = { $regex: new RegExp(`^${specialization}$`, 'i') };
    }

    if (availability !== null && availability !== '') {
      query.isAvailable = availability === 'true';
    }

    if (minFee || maxFee) {
      query.consultationFee = {};
      if (minFee) query.consultationFee.$gte = Number(minFee);
      if (maxFee) query.consultationFee.$lte = Number(maxFee);
    }

    const sort = {};
    if (sortBy === 'experience') sort.experienceYears = order === 'asc' ? 1 : -1;
    else if (sortBy === 'fee') sort.consultationFee = order === 'asc' ? 1 : -1;
    else if (sortBy === 'name') sort.name = order === 'asc' ? 1 : -1;
    else sort.rating = order === 'asc' ? 1 : -1;

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const skip = (pageNum - 1) * limitNum;

    const [doctors, total] = await Promise.all([
      Doctor.find(query).sort(sort).skip(skip).limit(limitNum),
      Doctor.countDocuments(query),
    ]);

    return NextResponse.json(
      {
        success: true,
        count: doctors.length,
        total,
        totalPages: Math.ceil(total / limitNum),
        currentPage: pageNum,
        doctors,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
