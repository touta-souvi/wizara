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

    let leaves;

    if (role === 'MINISTER') {
      leaves = await prisma.leaveRequest.findMany({
        include: {
          employee: true,
          supervisor: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    } else if (role === 'SUPERVISOR') {
      leaves = await prisma.leaveRequest.findMany({
        where: {
          OR: [
            { supervisorId: userId },
            { employee: { supervisorId: userId } },
          ],
        },
        include: {
          employee: true,
          supervisor: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    } else {
      leaves = await prisma.leaveRequest.findMany({
        where: {
          employeeId: userId,
        },
        include: {
          employee: true,
          supervisor: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    return NextResponse.json(leaves);
  } catch (error: any) {
    console.error('Error fetching leaves:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    }
    const body = await request.json();
    const { startDate, endDate, leaveType, reason } = body;
    // L'employé qui demande = l'utilisateur du jeton
    const employeeId = session.userId;

    if (!startDate || !endDate || !leaveType || !reason) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const employee = await prisma.user.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
    }

    const leave = await prisma.leaveRequest.create({
      data: {
        employeeId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        leaveType,
        reason,
        status: 'PENDING',
        supervisorId: employee.supervisorId,
      },
      include: {
        employee: true,
      },
    });

    // Log activity
    await logActivity({
      userId: employeeId,
      action: `SUBMIT_LEAVE: نوع ${leaveType}`,
      module: 'HR',
      status: 'Success',
    });

    return NextResponse.json(leave);
  } catch (error: any) {
    console.error('Error submitting leave request:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role === 'EMPLOYEE') {
      return NextResponse.json({ error: 'لا تملك صلاحية اعتماد الإجازات' }, { status: 403 });
    }
    const body = await request.json();
    const { leaveId, status, rejectionReason } = body;
    const supervisorId = session.userId;

    if (!leaveId || !status) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const currentLeave = await prisma.leaveRequest.findUnique({
      where: { id: leaveId },
      include: { employee: true },
    });

    if (!currentLeave) {
      return NextResponse.json({ error: 'Leave request not found' }, { status: 404 });
    }

    const updatedLeave = await prisma.leaveRequest.update({
      where: { id: leaveId },
      data: {
        status,
        rejectionReason: status === 'REJECTED' ? rejectionReason : null,
        supervisorId,
      },
      include: {
        employee: true,
        supervisor: true,
      },
    });

    // Log supervisor action
    await logActivity({
      userId: supervisorId,
      action: `${status}_LEAVE for employee ${currentLeave.employee.name}`,
      module: 'HR',
      status: 'Success',
    });

    return NextResponse.json(updatedLeave);
  } catch (error: any) {
    console.error('Error reviewing leave request:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
