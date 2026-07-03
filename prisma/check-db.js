const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');

async function main() {
  const users = await prisma.user.findMany();
  console.log('--- Detailed Users ---');
  for (const u of users) {
    const isWizara = await bcrypt.compare('Wizara2026', u.passwordHash);
    console.log({
      id: u.id,
      name: u.name,
      username: u.username,
      role: u.role,
      departmentName: u.departmentName,
      position: u.position,
      supervisorId: u.supervisorId,
      status: u.status,
      passwordIsWizara: isWizara
    });
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
