import { NextResponse } from 'next/server';
import { getDocuments, type Doc } from '@/lib/data';

export async function GET() {
  const all: Array<Doc> = [
    ...getDocuments('journals'),
    ...getDocuments('sops'),
    ...getDocuments('reports'),
    ...getDocuments('tasks'),
  ];

  // Keep payload light-ish but include content for instant preview.
  return NextResponse.json({ docs: all });
}
