import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { logActivity } from '@/lib/audit';
import { getSession } from '@/lib/session';

// Helper to format date in YYYY-MM-DD
function getLocalDateString() {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  const adjustedDate = new Date(date.getTime() - offset * 60 * 1000);
  return adjustedDate.toISOString().split('T')[0];
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    }
    const { userId, role } = session;

    let records;

    if (role === 'MINISTER') {
      records = await prisma.attendance.findMany({
        include: { employee: true },
        orderBy: [{ date: 'desc' }, { checkIn: 'desc' }],
      });
    } else if (role === 'SUPERVISOR') {
      records = await prisma.attendance.findMany({
        where: {
          employee: { supervisorId: userId },
        },
        include: { employee: true },
        orderBy: [{ date: 'desc' }, { checkIn: 'desc' }],
      });
    } else {
      records = await prisma.attendance.findMany({
        where: { employeeId: userId },
        include: { employee: true },
        orderBy: { date: 'desc' },
      });
    }

    return NextResponse.json(records);
  } catch (error: any) {
    console.error('Error fetching attendance:', error);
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
    const { type } = body; // type is 'CHECK_IN' or 'CHECK_OUT'
    // L'employé qui pointe = l'utilisateur du jeton
    const employeeId = session.userId;

    if (!type) {
      return NextResponse.json({ error: 'Missing type' }, { status: 400 });
    }

    const todayStr = getLocalDateString();
    const now = new Date();

    // Check if user already has a record for today
    let record = await prisma.attendance.findFirst({
      where: {
        employeeId,
        date: todayStr,
      },
    });

    if (type === 'CHECK_IN') {
      if (record && record.checkIn) {
        return NextResponse.json({ error: 'لقد قمت بتسجيل الحضور مسبقاً اليوم' }, { status: 400 });
      }

      // Calculate if late (Limit is 08:00 AM)
      const limitTime = new Date();
      limitTime.setHours(8, 0, 0, 0);

      let status = 'PRESENT';
      let lateMinutes = 0;

      const currentHours = now.getHours();
      const currentMinutes = now.getMinutes();

      if (currentHours > 8 || (currentHours === 8 && currentMinutes > 0)) {
        status = 'LATE';
        lateMinutes = (currentHours - 8) * 60 + currentMinutes;
      }

      if (record) {
        record = await prisma.attendance.update({
          where: { id: record.id },
          data: {
            checkIn: now,
            status,
            lateMinutes,
          },
        });
      } else {
        record = await prisma.attendance.create({
          data: {
            employeeId,
            date: todayStr,
            checkIn: now,
            status,
            lateMinutes,
          },
        });
      }

      await logActivity({
        userId: employeeId,
        action: `ATTENDANCE_CHECK_IN (الحالة: ${status === 'LATE' ? 'متأخر' : 'حاضر'})`,
        module: 'HR',
        status: 'Success',
      });

    } else if (type === 'CHECK_OUT') {
      if (!record) {
        // Create an empty record but checked out (unlikely, but fallback)
        record = await prisma.attendance.create({
          data: {
            employeeId,
            date: todayStr,
            checkOut: now,
            status: 'PRESENT',
          },
        });
      } else {
        if (record.checkOut) {
          return NextResponse.json({ error: 'لقد قمت بتسجيل الانصراف مسبقاً اليوم' }, { status: 400 });
        }

        record = await prisma.attendance.update({
          where: { id: record.id },
          data: {
            checkOut: now,
          },
        });
      }

      await logActivity({
        userId: employeeId,
        action: 'ATTENDANCE_CHECK_OUT',
        module: 'HR',
        status: 'Success',
      });
    }

    return NextResponse.json(record);
  } catch (error: any) {
    console.error('Error posting attendance:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
