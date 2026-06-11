import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: 'يرجى إدخال اسم المستخدم وكلمة المرور' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      // Create a failed login audit log
      await prisma.auditLog.create({
        data: {
          username: username,
          action: 'LOGIN',
          module: 'Security',
          ipAddress: '127.0.0.1',
          status: 'Failed',
        },
      });

      return NextResponse.json(
        { error: 'اسم المستخدم أو كلمة المرور غير صحيحة' },
        { status: 401 }
      );
    }

    // Calculate MD5 of password
    const passwordHash = crypto.createHash('md5').update(password).digest('hex');

    if (user.passwordHash !== passwordHash) {
      // Create a failed login audit log
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          username: user.name,
          role: user.role,
          action: 'LOGIN_INCORRECT_PASSWORD',
          module: 'Security',
          ipAddress: '127.0.0.1',
          status: 'Failed',
        },
      });

      return NextResponse.json(
        { error: 'اسم المستخدم أو كلمة المرور غير صحيحة' },
        { status: 401 }
      );
    }

    // Create a successful login audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        username: user.name,
        role: user.role,
        action: 'LOGIN',
        module: 'Security',
        ipAddress: '127.0.0.1',
        status: 'Success',
      },
    });

    // Return user details without password hash
    const { passwordHash: _, ...userDetails } = user;
    return NextResponse.json(userDetails);
  } catch (error: any) {
    console.error('Error during authentication:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
