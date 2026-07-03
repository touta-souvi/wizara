import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { logActivity } from '@/lib/audit';
import { getSession } from '@/lib/session';

const PUBLIC_USER_SELECT = {
  id: true, name: true, username: true, role: true, departmentId: true,
  departmentName: true, position: true, supervisorId: true, hiringDate: true,
  avatarUrl: true, status: true, createdAt: true, updatedAt: true,
} as const;

// Modifier un utilisateur (Ministre uniquement) : infos, rôle, statut, ou mot de passe
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'MINISTER') {
      return NextResponse.json({ error: 'غير مصرح — الوزير فقط' }, { status: 403 });
    }
    const { id } = await params;
    const body = await request.json();
    const { name, role, departmentName, position, status, supervisorId, password } = body;

    const data: any = {};
    if (name !== undefined) data.name = name;
    if (role !== undefined) data.role = role;
    if (position !== undefined) data.position = position || null;
    if (departmentName !== undefined) {
      data.departmentName = departmentName || null;
      data.departmentId = departmentName || null;
    }
    if (supervisorId !== undefined) data.supervisorId = supervisorId || null;
    if (status !== undefined) {
      // On ne peut pas se suspendre soi-même
      if (id === session.userId && status === 'SUSPENDED') {
        return NextResponse.json({ error: 'لا يمكنك تعليق حسابك الخاص' }, { status: 400 });
      }
      data.status = status;
    }
    // Réinitialisation du mot de passe
    if (password) data.passwordHash = await bcrypt.hash(password, 10);

    const updated = await prisma.user.update({ where: { id }, data, select: PUBLIC_USER_SELECT });

    let action = `UPDATE_USER: ${updated.name}`;
    if (password) action = `RESET_PASSWORD: ${updated.name}`;
    else if (status) action = `${status === 'SUSPENDED' ? 'SUSPEND' : 'ACTIVATE'}_USER: ${updated.name}`;
    await logActivity({ userId: session.userId, username: session.username, role: session.role, action, module: 'Security', status: 'Success' });

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error('Error updating user:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Supprimer un utilisateur (Ministre uniquement) — nettoie aussi ses données liées
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'MINISTER') {
      return NextResponse.json({ error: 'غير مصرح — الوزير فقط' }, { status: 403 });
    }
    const { id } = await params;
    if (id === session.userId) {
      return NextResponse.json({ error: 'لا يمكنك حذف حسابك الخاص' }, { status: 400 });
    }

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) return NextResponse.json({ error: 'المستخدم غير موجود' }, { status: 404 });

    // Supprime/délie les données dépendantes puis l'utilisateur (dans une transaction)
    await prisma.$transaction([
      prisma.comment.deleteMany({ where: { userId: id } }),
      prisma.attendance.deleteMany({ where: { employeeId: id } }),
      prisma.leaveRequest.deleteMany({ where: { OR: [{ employeeId: id }, { supervisorId: id }] } }),
      prisma.evaluation.deleteMany({ where: { OR: [{ employeeId: id }, { supervisorId: id }] } }),
      prisma.announcement.deleteMany({ where: { authorId: id } }),
      prisma.task.updateMany({ where: { assignedId: id }, data: { assignedId: null } }),
      prisma.task.updateMany({ where: { supervisorId: id }, data: { supervisorId: null } }),
      prisma.user.updateMany({ where: { supervisorId: id }, data: { supervisorId: null } }),
      prisma.user.delete({ where: { id } }),
    ]);

    await logActivity({ userId: session.userId, username: session.username, role: session.role, action: `DELETE_USER: ${target.name}`, module: 'Security', status: 'Success' });

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
