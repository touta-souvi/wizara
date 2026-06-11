import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { logActivity } from '@/lib/audit';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const departmentId = searchParams.get('departmentId');
    const role = searchParams.get('role');

    let announcements;

    if (role === 'MINISTER') {
      // Minister sees everything
      announcements = await prisma.announcement.findMany({
        include: { author: true },
        orderBy: { createdAt: 'desc' },
      });
    } else {
      // Employees and Supervisors see global ones, or targeted to their role/department
      announcements = await prisma.announcement.findMany({
        where: {
          OR: [
            { targetAudience: 'ALL' },
            role === 'SUPERVISOR' ? { targetAudience: 'SUPERVISORS' } : {},
            departmentId ? { departmentId, targetAudience: 'DEPARTMENT' } : {},
          ].filter(Boolean) as any[],
        },
        include: { author: true },
        orderBy: { createdAt: 'desc' },
      });
    }

    return NextResponse.json(announcements);
  } catch (error: any) {
    console.error('Error fetching announcements:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, content, type, authorId, departmentId, targetAudience } = body;

    if (!title || !content || !type || !authorId || !targetAudience) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const announcement = await prisma.announcement.create({
      data: {
        title,
        content,
        type,
        authorId,
        departmentId: departmentId || null,
        targetAudience,
      },
      include: { author: true },
    });

    // Log action
    await logActivity({
      userId: authorId,
      action: `CREATE_ANNOUNCEMENT: ${title}`,
      module: 'Announcements',
      status: 'Success',
    });

    return NextResponse.json(announcement);
  } catch (error: any) {
    console.error('Error creating announcement:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
