import { NextResponse } from 'next/server';
import { solveMinConflicts } from '@/lib/minConflicts';

export async function POST() {
  try {
    const steps = solveMinConflicts(600);
    return NextResponse.json({ steps });
  } catch (err) {
    console.error('[/api/solve] error:', err);
    return NextResponse.json({ error: 'Erreur lors de la résolution' }, { status: 500 });
  }
}

// Allow GET too (pratique pour tester dans le navigateur)
export async function GET() {
  return POST();
}
