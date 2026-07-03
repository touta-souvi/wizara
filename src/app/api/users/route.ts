import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { logActivity } from '@/lib/audit';
import { getSession } from '@/lib/session';

// Champs publics d'un utilisateur — on n'expose JAMAIS le hash du mot de passe
const PUBLIC_USER_SELECT = {
  id: true,
  name: true,
  username: true,
  role: true,
  departmentId: true,
  departmentName: true,
  position: true,
  supervisorId: true,
  hiringDate: true,
  avatarUrl: true,
  status: true,
  createdAt: true,
  updatedAt: true,
} as const;

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
    }
    const users = await prisma.user.findMany({
      orderBy: { name: 'asc' },
      select: PUBLIC_USER_SELECT,
    });
    return NextResponse.json(users);
  } catch (error: any) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Création d'un compte (inscription)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, username, password, role, position, departmentName, supervisorId } = body;

    if (!name || !username || !password) {
      return NextResponse.json(
        { error: 'الاسم واسم المستخدم وكلمة المرور حقول مطلوبة' },
        { status: 400 }
      );
    }

    // Nom d'utilisateur déjà pris ? (insensible à la casse)
    const existing = await prisma.user.findFirst({
      where: { username: { equals: username.trim(), mode: 'insensitive' } },
    });
    if (existing) {
      return NextResponse.json(
        { error: 'اسم المستخدم مستخدم بالفعل، يرجى اختيار اسم آخر' },
        { status: 409 }
      );
    }

    // Le tout premier compte créé devient automatiquement le Ministre (propriétaire du système)
    const userCount = await prisma.user.count();

    // Sécurité : seule la création du tout premier compte est publique.
    // Ensuite, seul un Ministre connecté peut créer de nouveaux comptes.
    if (userCount > 0) {
      const session = await getSession();
      if (!session || session.role !== 'MINISTER') {
        return NextResponse.json(
          { error: 'لا يمكن إنشاء حساب إلا بواسطة الوزير (المدير)' },
          { status: 403 }
        );
      }
    }

    const finalRole = userCount === 0 ? 'MINISTER' : (role || 'EMPLOYEE');

    // Mot de passe haché avec bcrypt
    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        username,
        passwordHash,
        role: finalRole,
        position: position || null,
        departmentName: departmentName || null,
        // departmentId aligné sur le nom du département (pas de table départements séparée)
        departmentId: departmentName || null,
        supervisorId: supervisorId || null,
      },
      select: PUBLIC_USER_SELECT,
    });

    await logActivity({
      userId: user.id,
      username: user.name,
      role: user.role,
      action: 'CREATE_ACCOUNT',
      module: 'Security',
      status: 'Success',
    });

    return NextResponse.json(user);
  } catch (error: any) {
    console.error('Error creating user:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
