const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Renaming users to match screenshot...');
  
  // Find mohamed, khadija, ahmed
  const mohamed = await prisma.user.findUnique({ where: { username: 'mohamed' } });
  const khadija = await prisma.user.findUnique({ where: { username: 'khadija' } });
  const ahmed = await prisma.user.findUnique({ where: { username: 'ahmed' } });

  if (mohamed) {
    await prisma.user.update({
      where: { username: 'mohamed' },
      data: { username: 'ministre', name: 'Le Ministre' }
    });
    console.log('Renamed mohamed -> ministre');
  }

  if (khadija) {
    await prisma.user.update({
      where: { username: 'khadija' },
      data: { username: 'directeur', name: 'Directrice Informatique' }
    });
    console.log('Renamed khadija -> directeur');
  }

  if (ahmed) {
    await prisma.user.update({
      where: { username: 'ahmed' },
      data: { username: 'employe', name: 'Ahmed Employé' }
    });
    console.log('Renamed ahmed -> employe');
  }
  
  const allUsers = await prisma.user.findMany();
  console.log('Current users in DB:', allUsers.map(u => ({ username: u.username, name: u.name, role: u.role })));
}

main().catch(console.error).finally(() => prisma.$disconnect());
