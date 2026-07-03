import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { logActivity } from '@/lib/audit';
import { getSession } from '@/lib/session';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    const { id } = await params;
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        assignedTo: true,
        supervisor: true,
        comments: {
          include: {
            user: true,
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    return NextResponse.json(task);
  } catch (error: any) {
    console.error('Error fetching task details:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    const { id } = await params;
    const body = await request.json();
    const { status, progress, assignedId } = body;

    const currentTask = await prisma.task.findUnique({ where: { id } });
    if (!currentTask) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: {
        status: status !== undefined ? status : currentTask.status,
        progress: progress !== undefined ? parseInt(progress) : currentTask.progress,
        assignedId: assignedId !== undefined ? assignedId : currentTask.assignedId,
      },
      include: {
        assignedTo: true,
        supervisor: true,
      },
    });

    // Audit Log the updates
    let actionDesc = `UPDATE_TASK: ${currentTask.title}`;
    if (status && status !== currentTask.status) {
      actionDesc += ` (حالة: ${currentTask.status} -> ${status})`;
    }
    if (progress !== undefined && progress !== currentTask.progress) {
      actionDesc += ` (تقدم: %${currentTask.progress} -> %${progress})`;
    }

    await logActivity({
      userId: session.userId,
      action: actionDesc,
      module: 'Tasks',
      status: 'Success',
    });

    return NextResponse.json(updatedTask);
  } catch (error: any) {
    console.error('Error updating task:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    const { id } = await params;
    const body = await request.json();
    const { content } = body;

    if (!content) {
      return NextResponse.json({ error: 'Comment content is required' }, { status: 400 });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        taskId: id,
        userId: session.userId,
      },
      include: {
        user: true,
      },
    });

    // Audit log
    await logActivity({
      userId: session.userId,
      action: `ADD_COMMENT on task ${id}`,
      module: 'Tasks',
      status: 'Success',
    });

    return NextResponse.json(comment);
  } catch (error: any) {
    console.error('Error adding comment:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
