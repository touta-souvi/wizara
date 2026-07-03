import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { logActivity } from '@/lib/audit';
import { getSession } from '@/lib/session';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    }
    const { userId, role } = session;

    let tasks;

    if (role === 'MINISTER') {
      // Minister sees all departments
      tasks = await prisma.task.findMany({
        include: {
          assignedTo: true,
          supervisor: true,
        },
        orderBy: { dueDate: 'asc' },
      });
    } else if (role === 'SUPERVISOR') {
      // Supervisor sees their team's tasks
      tasks = await prisma.task.findMany({
        where: {
          OR: [
            { supervisorId: userId },
            { assignedTo: { supervisorId: userId } },
          ],
        },
        include: {
          assignedTo: true,
          supervisor: true,
        },
        orderBy: { dueDate: 'asc' },
      });
    } else {
      // Employee sees only their own tasks
      tasks = await prisma.task.findMany({
        where: {
          assignedId: userId,
        },
        include: {
          assignedTo: true,
          supervisor: true,
        },
        orderBy: { dueDate: 'asc' },
      });
    }

    return NextResponse.json(tasks);
  } catch (error: any) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    // L'acteur est déterminé par le jeton (pas par le corps de la requête)
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    }
    if (session.role === 'EMPLOYEE') {
      return NextResponse.json({ error: 'لا تملك صلاحية إنشاء مهمة' }, { status: 403 });
    }

    const body = await request.json();
    const { title, description, status, priority, assignedId, supervisorId, dueDate } = body;

    if (!title || !dueDate) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Un superviseur ne peut créer que des tâches qu'il supervise lui-même
    const finalSupervisorId = session.role === 'SUPERVISOR' ? session.userId : (supervisorId || session.userId);

    const task = await prisma.task.create({
      data: {
        title,
        description: description || '',
        status: status || 'NOT_STARTED',
        priority: priority || 'NORMAL',
        assignedId: assignedId || null,
        supervisorId: finalSupervisorId,
        dueDate: new Date(dueDate),
        progress: 0,
      },
      include: {
        assignedTo: true,
        supervisor: true,
      },
    });

    // Log this action
    await logActivity({
      userId: session.userId,
      action: `CREATE_TASK: ${title}`,
      module: 'Tasks',
      status: 'Success',
    });

    return NextResponse.json(task);
  } catch (error: any) {
    console.error('Error creating task:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
