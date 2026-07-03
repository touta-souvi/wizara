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

    let evaluations;

    if (role === 'MINISTER') {
      evaluations = await prisma.evaluation.findMany({
        include: {
          employee: true,
          supervisor: true,
        },
        orderBy: { date: 'desc' },
      });
    } else if (role === 'SUPERVISOR') {
      evaluations = await prisma.evaluation.findMany({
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
        orderBy: { date: 'desc' },
      });
    } else {
      evaluations = await prisma.evaluation.findMany({
        where: { employeeId: userId },
        include: {
          employee: true,
          supervisor: true,
        },
        orderBy: { date: 'desc' },
      });
    }

    return NextResponse.json(evaluations);
  } catch (error: any) {
    console.error('Error fetching evaluations:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role === 'EMPLOYEE') {
      return NextResponse.json({ error: 'لا تملك صلاحية تقييم الموظفين' }, { status: 403 });
    }
    const body = await request.json();
    const { employeeId, punctuality, workQuality, productivity, teamwork, supervisorComments } = body;
    // L'évaluateur = l'utilisateur du jeton
    const supervisorId = session.userId;

    if (!employeeId || punctuality === undefined || workQuality === undefined || productivity === undefined || teamwork === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const score = (punctuality + workQuality + productivity + teamwork) / 4;

    const evaluation = await prisma.evaluation.create({
      data: {
        employeeId,
        supervisorId,
        punctuality: parseInt(punctuality),
        workQuality: parseInt(workQuality),
        productivity: parseInt(productivity),
        teamwork: parseInt(teamwork),
        score,
        supervisorComments: supervisorComments || '',
      },
      include: {
        employee: true,
        supervisor: true,
      },
    });

    // Log action
    await logActivity({
      userId: supervisorId,
      action: `SUBMIT_EVALUATION for employee ${evaluation.employee.name} (النتيجة: ${score.toFixed(2)}%)`,
      module: 'HR',
      status: 'Success',
    });

    return NextResponse.json(evaluation);
  } catch (error: any) {
    console.error('Error creating evaluation:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    }
    const body = await request.json();
    const { evaluationId, employeeResponse } = body;
    const employeeId = session.userId;

    if (!evaluationId || !employeeResponse) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const updated = await prisma.evaluation.update({
      where: { id: evaluationId },
      data: { employeeResponse },
      include: { employee: true, supervisor: true },
    });

    // Log response
    await logActivity({
      userId: employeeId,
      action: `SUBMIT_EVALUATION_RESPONSE for evaluation ${evaluationId}`,
      module: 'HR',
      status: 'Success',
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error('Error responding to evaluation:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
