import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { logActivity } from '@/lib/audit';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');
    const userId = searchParams.get('userId');

    if (!role || !userId) {
      return NextResponse.json({ error: 'Role and User ID are required parameters' }, { status: 400 });
    }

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
    const body = await request.json();
    const { title, description, status, priority, assignedId, supervisorId, dueDate, requesterId } = body;

    if (!title || !dueDate || !supervisorId || !requesterId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const task = await prisma.task.create({
      data: {
        title,
        description: description || '',
        status: status || 'NOT_STARTED',
        priority: priority || 'NORMAL',
        assignedId: assignedId || null,
        supervisorId,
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
      userId: requesterId,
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
