import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/session';

// Renvoie l'utilisateur connecté à partir du cookie de session (pour restaurer la session).
export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true, name: true, username: true, role: true,
      departmentId: true, departmentName: true, position: true,
      supervisorId: true, hiringDate: true, avatarUrl: true,
      createdAt: true, updatedAt: true,
    },
  });

  if (!user) {
    return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 401 });
  }

  return NextResponse.json(user);
}
