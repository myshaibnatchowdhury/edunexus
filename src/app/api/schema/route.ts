import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type') || 'schema';

    const rootDir = process.cwd();
    let filePath = '';

    if (type === 'seed') {
      filePath = path.join(rootDir, 'supabase', 'seed.sql');
    } else {
      filePath = path.join(rootDir, 'supabase', 'migrations', '20261130000001_initial_schema.sql');
    }

    if (!fs.existsSync(filePath)) {
      return new NextResponse('File not found', { status: 404 });
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    return new NextResponse(content, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    });
  } catch (error: any) {
    return new NextResponse(`Error reading SQL file: ${error.message}`, { status: 500 });
  }
}
