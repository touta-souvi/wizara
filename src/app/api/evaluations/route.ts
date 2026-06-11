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
    const body = await request.json();
    const { employeeId, supervisorId, punctuality, workQuality, productivity, teamwork, supervisorComments } = body;

    if (!employeeId || !supervisorId || punctuality === undefined || workQuality === undefined || productivity === undefined || teamwork === undefined) {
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
    const body = await request.json();
    const { evaluationId, employeeResponse, employeeId } = body;

    if (!evaluationId || !employeeResponse || !employeeId) {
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
