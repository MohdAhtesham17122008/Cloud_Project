
import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export const dynamic = 'force-dynamic';

async function ensureTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS cloudwise_scenarios (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      payload JSONB NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
}

// GET: Fetch all scenarios OR one scenario by ID
export async function GET(request: Request) {
  try {
    await ensureTable();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id !== null) {
      const scenarioId = Number(id);

      if (!Number.isInteger(scenarioId) || scenarioId < 1) {
        return NextResponse.json(
          { success: false, error: 'Invalid scenario ID.' },
          { status: 400 }
        );
      }

      const result = await sql`
        SELECT id, name, payload, created_at
        FROM cloudwise_scenarios
        WHERE id = ${scenarioId}
      `;

      if (result.length === 0) {
        return NextResponse.json(
          { success: false, error: 'Scenario not found.' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        scenario: result[0],
      });
    }

    const scenarios = await sql`
      SELECT id, name, created_at
      FROM cloudwise_scenarios
      ORDER BY created_at DESC
    `;

    return NextResponse.json({
      success: true,
      scenarios,
    });
  } catch (error) {
    console.error('Fetch scenarios error:', error);

    return NextResponse.json(
      { success: false, error: 'Could not fetch scenarios.' },
      { status: 500 }
    );
  }
}

// POST: Save a new scenario
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const name =
      typeof body.name === 'string' && body.name.trim()
        ? body.name.trim().slice(0, 100)
        : 'Untitled Scenario';

    const payload = body.payload;

    if (
      !payload ||
      typeof payload !== 'object' ||
      Array.isArray(payload)
    ) {
      return NextResponse.json(
        { success: false, error: 'Valid scenario payload is required.' },
        { status: 400 }
      );
    }

    await ensureTable();

    const result = await sql`
      INSERT INTO cloudwise_scenarios (name, payload)
      VALUES (${name}, ${JSON.stringify(payload)}::jsonb)
      RETURNING id, name, created_at
    `;

    return NextResponse.json({
      success: true,
      message: 'Scenario saved successfully!',
      scenario: result[0],
    });
  } catch (error) {
    console.error('Save scenario error:', error);

    return NextResponse.json(
      { success: false, error: 'Could not save scenario.' },
      { status: 500 }
    );
  }
}