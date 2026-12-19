import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const result = await sql`SELECT NOW() AS current_time`;

    return NextResponse.json({
      success: true,
      message: 'Neon database connected successfully!',
      databaseTime: result[0].current_time,
    });
  } catch (error) {
    console.error('Database connection error:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Database connection failed.',
      },
      { status: 500 }
    );
  }
}