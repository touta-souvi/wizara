import { prisma } from './db';

interface AuditLogOptions {
  userId?: string;
  username?: string;
  role?: string;
  action: string;
  module: string;
  ipAddress?: string;
  status: 'Success' | 'Failed';
}

export async function logActivity({
  userId,
  username,
  role,
  action,
  module,
  ipAddress = '127.0.0.1',
  status,
}: AuditLogOptions) {
  try {
    // If we have a userId but no username/role, fetch it
    let finalUsername = username;
    let finalRole = role;
    
    if (userId && (!username || !role)) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (user) {
        finalUsername = user.name;
        finalRole = user.role;
      }
    }

    return await prisma.auditLog.create({
      data: {
        userId,
        username: finalUsername || 'مستخدم مجهول',
        role: finalRole || 'MOCK',
        action,
        module,
        ipAddress,
        status,
      },
    });
  } catch (error) {
    console.error('Failed to log audit activity:', error);
  }
}
