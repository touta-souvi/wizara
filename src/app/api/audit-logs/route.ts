import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/session';

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'MINISTER') {
      return NextResponse.json({ error: 'Unauthorized. Only Minister role can view audit logs' }, { status: 403 });
    }
    const { searchParams } = new URL(request.url);
    const userQuery = searchParams.get('userQuery');
    const moduleQuery = searchParams.get('moduleQuery');

    const where: any = {};

    if (userQuery) {
      where.OR = [
        { username: { contains: userQuery } },
        { action: { contains: userQuery } },
      ];
    }

    if (moduleQuery && moduleQuery !== 'ALL') {
      where.module = moduleQuery;
    }

    const logs = await prisma.auditLog.findMany({
      where,
      orderBy: { timestamp: 'desc' },
      take: 200, // safety cap
    });

    return NextResponse.json(logs);
  } catch (error: any) {
    console.error('Error fetching audit logs:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, username, role, action, module, ipAddress, status } = body;

    if (!action || !module || !status) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const log = await prisma.auditLog.create({
      data: {
        userId,
        username: username || 'مستخدم مجهول',
        role: role || 'MOCK',
        action,
        module,
        ipAddress: ipAddress || '127.0.0.1',
        status,
      },
    });

    return NextResponse.json(log);
  } catch (error: any) {
    console.error('Error writing audit log:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
