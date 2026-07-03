import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { signSession, SESSION_COOKIE } from '@/lib/session';

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: 'يرجى إدخال اسم المستخدم وكلمة المرور' },
        { status: 400 }
      );
    }

    // Recherche insensible à la casse + espaces superflus (plus tolérant à la saisie)
    const user = await prisma.user.findFirst({
      where: { username: { equals: username.trim(), mode: 'insensitive' } },
    });

    if (!user) {
      // Journal d'audit : tentative de connexion sur un compte inexistant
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

    // Vérification du mot de passe avec bcrypt
    const passwordValid = await bcrypt.compare(password, user.passwordHash);

    if (!passwordValid) {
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

    // Compte suspendu (gelé) : connexion refusée même avec le bon mot de passe
    if (user.status === 'SUSPENDED') {
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          username: user.name,
          role: user.role,
          action: 'LOGIN_SUSPENDED_ACCOUNT',
          module: 'Security',
          ipAddress: '127.0.0.1',
          status: 'Failed',
        },
      });
      return NextResponse.json(
        { error: 'هذا الحساب موقوف. يرجى مراجعة الإدارة. / Ce compte est suspendu.' },
        { status: 403 }
      );
    }

    // Connexion réussie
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

    // Signe le jeton JWT (24h) et le place dans un cookie httpOnly sécurisé
    const token = await signSession({
      userId: user.id,
      role: user.role as any,
      username: user.username,
    });

    // On ne renvoie jamais le hash du mot de passe au client
    const { passwordHash: _, ...userDetails } = user;
    const response = NextResponse.json(userDetails);
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24, // 24h
      secure: process.env.NODE_ENV === 'production',
    });
    return response;
  } catch (error: any) {
    console.error('Error during authentication:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
