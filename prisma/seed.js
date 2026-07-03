// Script de RÉINITIALISATION de la base de données.
// Les anciennes données de démonstration ont été retirées : l'application
// démarre désormais avec une base VIDE, prête pour une utilisation réelle.
// Exécuter `node prisma/seed.js` ne fait que vider toutes les tables.

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Réinitialisation (vidage) de la base de données...');
  await prisma.auditLog.deleteMany({});
  await prisma.evaluation.deleteMany({});
  await prisma.attendance.deleteMany({});
  await prisma.announcement.deleteMany({});
  await prisma.leaveRequest.deleteMany({});
  await prisma.comment.deleteMany({});
  await prisma.task.deleteMany({});
  await prisma.user.deleteMany({});
  console.log('Base de données vide. Créez le premier compte via la page /register (il deviendra le compte Ministre).');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
