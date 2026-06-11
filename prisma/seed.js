const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Clearing database...');
  await prisma.auditLog.deleteMany({});
  await prisma.evaluation.deleteMany({});
  await prisma.attendance.deleteMany({});
  await prisma.announcement.deleteMany({});
  await prisma.leaveRequest.deleteMany({});
  await prisma.comment.deleteMany({});
  await prisma.task.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Seeding Users...');
  
  // 1. Minister
  const minister = await prisma.user.create({
    data: {
      name: 'أحمد بن عبد الله آل سعود',
      username: 'minister',
      passwordHash: 'e10adc3949ba59abbe56e057f20f883e', // MD5 of '123456'
      role: 'MINISTER',
      departmentName: 'مكتب الوزير',
      position: 'وزير التخطيط والتنمية البشرية',
      hiringDate: new Date('2018-05-10'),
      avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150',
    }
  });

  // 2. Supervisor A (IT Department)
  const supervisorA = await prisma.user.create({
    data: {
      name: 'خالد المنصوري',
      username: 'supervisor_a',
      passwordHash: 'e10adc3949ba59abbe56e057f20f883e',
      role: 'SUPERVISOR',
      departmentId: 'IT_DEPT',
      departmentName: 'إدارة تقنية المعلومات',
      position: 'مدير إدارة تقنية المعلومات',
      supervisorId: minister.id,
      hiringDate: new Date('2020-03-15'),
      avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150',
    }
  });

  // 3. Supervisor B (HR & Admin Department)
  const supervisorB = await prisma.user.create({
    data: {
      name: 'فاطمة الهاشمي',
      username: 'supervisor_b',
      passwordHash: 'e10adc3949ba59abbe56e057f20f883e',
      role: 'SUPERVISOR',
      departmentId: 'HR_DEPT',
      departmentName: 'إدارة التطوير الإداري والموارد البشرية',
      position: 'مديرة إدارة التطوير والتدريب',
      supervisorId: minister.id,
      hiringDate: new Date('2021-01-20'),
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    }
  });

  // 4. Employees under IT (Supervisor A)
  const employee1 = await prisma.user.create({
    data: {
      name: 'عمر الفاروق البشير',
      username: 'employee_1',
      passwordHash: 'e10adc3949ba59abbe56e057f20f883e',
      role: 'EMPLOYEE',
      departmentId: 'IT_DEPT',
      departmentName: 'إدارة تقنية المعلومات',
      position: 'مطور أول نظم الويب',
      supervisorId: supervisorA.id,
      hiringDate: new Date('2022-09-01'),
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    }
  });

  const employee2 = await prisma.user.create({
    data: {
      name: 'زينب الحسيني الجعفري',
      username: 'employee_2',
      passwordHash: 'e10adc3949ba59abbe56e057f20f883e',
      role: 'EMPLOYEE',
      departmentId: 'IT_DEPT',
      departmentName: 'إدارة تقنية المعلومات',
      position: 'مهندسة أمن معلومات والشبكات',
      supervisorId: supervisorA.id,
      hiringDate: new Date('2023-04-10'),
      avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
    }
  });

  // 5. Employees under HR (Supervisor B)
  const employee3 = await prisma.user.create({
    data: {
      name: 'يوسف الأنصاري الخزرجي',
      username: 'employee_3',
      passwordHash: 'e10adc3949ba59abbe56e057f20f883e',
      role: 'EMPLOYEE',
      departmentId: 'HR_DEPT',
      departmentName: 'إدارة التطوير الإداري والموارد البشرية',
      position: 'أخصائي شؤون موظفين وأجور',
      supervisorId: supervisorB.id,
      hiringDate: new Date('2022-11-15'),
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    }
  });

  const employee4 = await prisma.user.create({
    data: {
      name: 'سارة العتيبة الياسي',
      username: 'employee_4',
      passwordHash: 'e10adc3949ba59abbe56e057f20f883e',
      role: 'EMPLOYEE',
      departmentId: 'HR_DEPT',
      departmentName: 'إدارة التطوير الإداري والموارد البشرية',
      position: 'أخصائية تدريب وتطوير الكفاءات',
      supervisorId: supervisorB.id,
      hiringDate: new Date('2024-02-01'),
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    }
  });

  console.log('Seeding Tasks...');
  
  // Tasks for IT Dept
  const t1 = await prisma.task.create({
    data: {
      title: 'تحديث خوادم الوزارة الرئيسية',
      description: 'نقل قواعد البيانات وتحديث نظام التشغيل الأساسي لخوادم الوزارة الرئيسية لضمان الحماية والسرعة القصوى.',
      status: 'DELAYED',
      priority: 'URGENT',
      assignedId: employee1.id,
      supervisorId: supervisorA.id,
      startDate: new Date('2026-05-15'),
      dueDate: new Date('2026-06-05'),
      progress: 65,
    }
  });

  const t2 = await prisma.task.create({
    data: {
      title: 'إعداد تقرير الأنظمة الأمنية',
      description: 'فحص دوري لكافة ثغرات الشبكة وجدران الحماية وإعداد تقرير مفصل للوزير لاعتماده.',
      status: 'COMPLETED',
      priority: 'HIGH',
      assignedId: employee1.id,
      supervisorId: supervisorA.id,
      startDate: new Date('2026-06-01'),
      dueDate: new Date('2026-06-08'),
      progress: 100,
    }
  });

  const t3 = await prisma.task.create({
    data: {
      title: 'تطوير واجهة نظام المراسلات الإلكترونية',
      description: 'ترقية نظام المراسلات ليدعم التحويل التلقائي مع تتبع الوثائق المشفرة بين مكاتب الوكلاء.',
      status: 'IN_PROGRESS',
      priority: 'NORMAL',
      assignedId: employee2.id,
      supervisorId: supervisorA.id,
      startDate: new Date('2026-06-05'),
      dueDate: new Date('2026-06-20'),
      progress: 40,
    }
  });

  // Tasks for HR Dept
  const t4 = await prisma.task.create({
    data: {
      title: 'إعادة تنظيم الهيكل الوظيفي للأقسام',
      description: 'دراسة الاحتياجات الوظيفية لمختلف الإدارات وصياغة مقترح محدث لبطاقات الوصف الوظيفي.',
      status: 'NOT_STARTED',
      priority: 'NORMAL',
      assignedId: employee3.id,
      supervisorId: supervisorB.id,
      startDate: new Date('2026-06-10'),
      dueDate: new Date('2026-06-30'),
      progress: 0,
    }
  });

  const t5 = await prisma.task.create({
    data: {
      title: 'تنسيق ورشة عمل القيادات الشابة',
      description: 'التخطيط لورشة العمل السنوية الموجهة لتأهيل الكوادر الوطنية الشابة داخل الوزارة بالتعاون مع معهد الإدارة العامة.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      assignedId: employee4.id,
      supervisorId: supervisorB.id,
      startDate: new Date('2026-06-01'),
      dueDate: new Date('2026-06-15'),
      progress: 80,
    }
  });

  console.log('Seeding Comments...');
  await prisma.comment.create({
    data: {
      content: 'تم إنجاز 65% من النقل، بانتظار الموافقة الأمنية على نقل سجلات الأرشفة لتفادي التوقف المؤقت.',
      taskId: t1.id,
      userId: employee1.id,
      createdAt: new Date('2026-06-04T10:00:00Z'),
    }
  });

  await prisma.comment.create({
    data: {
      content: 'يرجى الإسراع بالتنسيق مع مهندسة الأمن لتخطي عقبة التراخيص قبل نهاية الأسبوع.',
      taskId: t1.id,
      userId: supervisorA.id,
      createdAt: new Date('2026-06-04T14:30:00Z'),
    }
  });

  console.log('Seeding Leave Requests...');
  await prisma.leaveRequest.create({
    data: {
      employeeId: employee1.id,
      startDate: new Date('2026-06-15'),
      endDate: new Date('2026-06-18'),
      leaveType: 'ANNUAL',
      reason: 'إجازة سنوية لزيارة العائلة وقضاء التزامات شخصية.',
      status: 'APPROVED',
      supervisorId: supervisorA.id,
      createdAt: new Date('2026-06-05'),
    }
  });

  await prisma.leaveRequest.create({
    data: {
      employeeId: employee2.id,
      startDate: new Date('2026-06-25'),
      endDate: new Date('2026-06-29'),
      leaveType: 'MEDICAL',
      reason: 'فحص طبي دوري بناءً على تقرير معتمد من المستشفى التخصصي.',
      status: 'PENDING',
      supervisorId: supervisorA.id,
      createdAt: new Date('2026-06-10'),
    }
  });

  await prisma.leaveRequest.create({
    data: {
      employeeId: employee3.id,
      startDate: new Date('2026-06-12'),
      endDate: new Date('2026-06-13'),
      leaveType: 'EXCEPTIONAL',
      reason: 'مرافقة عائلية طارئة لأداء التزامات خارج الإمارة.',
      status: 'REJECTED',
      rejectionReason: 'يتزامن طلب الإجازة مع إعداد كشوف الأجور الشهرية ووجود نقص في موظفي القسم.',
      supervisorId: supervisorB.id,
      createdAt: new Date('2026-06-08'),
    }
  });

  console.log('Seeding Attendance...');
  const dates = ['2026-06-08', '2026-06-09', '2026-06-10', '2026-06-11'];
  
  // Employee 1: clean attendance
  for (const date of dates) {
    await prisma.attendance.create({
      data: {
        employeeId: employee1.id,
        date: date,
        checkIn: new Date(`${date}T08:00:00`),
        checkOut: new Date(`${date}T16:00:00`),
        status: 'PRESENT',
        lateMinutes: 0
      }
    });
  }

  // Employee 2: late on 2026-06-10
  await prisma.attendance.create({
    data: {
      employeeId: employee2.id,
      date: '2026-06-08',
      checkIn: new Date('2026-06-08T07:55:00'),
      checkOut: new Date('2026-06-08T16:00:00'),
      status: 'PRESENT',
    }
  });
  await prisma.attendance.create({
    data: {
      employeeId: employee2.id,
      date: '2026-06-09',
      checkIn: new Date('2026-06-09T08:02:00'),
      checkOut: new Date('2026-06-09T16:05:00'),
      status: 'PRESENT',
    }
  });
  await prisma.attendance.create({
    data: {
      employeeId: employee2.id,
      date: '2026-06-10',
      checkIn: new Date('2026-06-10T08:35:00'),
      checkOut: new Date('2026-06-10T16:00:00'),
      status: 'LATE',
      lateMinutes: 35
    }
  });
  await prisma.attendance.create({
    data: {
      employeeId: employee2.id,
      date: '2026-06-11',
      checkIn: new Date('2026-06-11T08:12:00'),
      checkOut: null, // hasn't check out yet
      status: 'LATE',
      lateMinutes: 12
    }
  });

  // Employee 3: absent on 2026-06-09
  await prisma.attendance.create({
    data: {
      employeeId: employee3.id,
      date: '2026-06-08',
      checkIn: new Date('2026-06-08T08:00:00'),
      checkOut: new Date('2026-06-08T16:00:00'),
      status: 'PRESENT',
    }
  });
  await prisma.attendance.create({
    data: {
      employeeId: employee3.id,
      date: '2026-06-09',
      checkIn: null,
      checkOut: null,
      status: 'ABSENT',
    }
  });
  await prisma.attendance.create({
    data: {
      employeeId: employee3.id,
      date: '2026-06-10',
      checkIn: new Date('2026-06-10T07:50:00'),
      checkOut: new Date('2026-06-10T16:00:00'),
      status: 'PRESENT',
    }
  });
  await prisma.attendance.create({
    data: {
      employeeId: employee3.id,
      date: '2026-06-11',
      checkIn: new Date('2026-06-11T07:58:00'),
      checkOut: null,
      status: 'PRESENT',
    }
  });

  console.log('Seeding Performance Evaluations...');
  await prisma.evaluation.create({
    data: {
      employeeId: employee1.id,
      supervisorId: supervisorA.id,
      date: new Date('2025-12-25'),
      punctuality: 95,
      workQuality: 92,
      productivity: 88,
      teamwork: 90,
      score: 91.25,
      supervisorComments: 'عمر موظف متميز ومبادر، يبدي التزاماً تاماً بمواعيد العمل ويسعى دوماً لرفع جودة الأكواد البرمجية.',
      employeeResponse: 'أشكر المهندس خالد على هذا الدعم والتقييم الإيجابي، وأعد بمواصلة الجهود في تطوير مهاراتي لخدمة أهداف الوزارة.',
    }
  });

  await prisma.evaluation.create({
    data: {
      employeeId: employee2.id,
      supervisorId: supervisorA.id,
      date: new Date('2025-12-25'),
      punctuality: 80,
      workQuality: 95,
      productivity: 90,
      teamwork: 85,
      score: 87.5,
      supervisorComments: 'زينب مهندسة ذكية جداً وتتمتع بمهارات تقنية عالية. لوحظ مؤخراً بعض التأخير الطفيف الصباحي الذي نرجو تلافيه مستقبلاً.',
      employeeResponse: 'سأعمل على التواجد المبكر وتعديل مواعيدي لتفادي أي تأخير مستقبلي، مع الحفاظ على ذات الجودة البرمجية المعتادة.',
    }
  });

  console.log('Seeding Announcements...');
  await prisma.announcement.create({
    data: {
      title: 'قرار تعيين لجنة التحول الرقمي الجديدة بالوزارة',
      content: 'بناءً على التوجيهات الوزارية الكريمة، تقرر تشكيل لجنة عليا برئاسة مدير إدارة تقنية المعلومات خالد المنصوري لتسريع التحول الرقمي وتسهيل معاملات المراجعين إلكترونياً.',
      type: 'OFFICIAL_DECISION',
      authorId: minister.id,
      targetAudience: 'ALL',
    }
  });

  await prisma.announcement.create({
    data: {
      title: 'بدء أعمال صيانة الشبكة الداخلية وتحديث الأنظمة',
      content: 'نحيطكم علماً ببدء أعمال الصيانة الوقائية للشبكة يوم الخميس القادم من الساعة الثامنة مساءً وحتى منتصف الليل. قد يحدث توقف جزئي للأنظمة لبعض الوقت.',
      type: 'URGENT_ALERT',
      authorId: supervisorA.id,
      departmentId: 'IT_DEPT',
      targetAudience: 'DEPARTMENT',
    }
  });

  await prisma.announcement.create({
    data: {
      title: 'إطلاق برنامج "تطوير الكوادر القيادية" للربع الثالث',
      content: 'تعلن إدارة التطوير الإداري والموارد البشرية عن بدء التسجيل في برنامج تدريب وتأهيل القادة بالتعاون مع المعهد الوطني، للراغبين بالترشح يرجى تقديم طلب التسجيل للمشرف المباشر.',
      type: 'INSTITUTIONAL_NEWS',
      authorId: supervisorB.id,
      targetAudience: 'SUPERVISORS',
    }
  });

  console.log('Seeding Audit Logs...');
  const logs = [
    { user: minister, action: 'LOGIN', module: 'Security', ip: '192.168.1.20', status: 'Success', date: '2026-06-11T08:00:00Z' },
    { user: supervisorA, action: 'CREATE_TASK', module: 'Tasks', ip: '192.168.1.35', status: 'Success', date: '2026-06-10T09:12:00Z' },
    { user: employee1, action: 'UPDATE_TASK', module: 'Tasks', ip: '192.168.1.50', status: 'Success', date: '2026-06-10T10:45:00Z' },
    { user: supervisorB, action: 'REJECT_LEAVE', module: 'HR', ip: '192.168.1.12', status: 'Success', date: '2026-06-08T15:20:00Z' },
    { user: employee2, action: 'LOGIN', module: 'Security', ip: '192.168.1.88', status: 'Failed', date: '2026-06-10T08:31:00Z' },
    { user: minister, action: 'EXPORT_REPORT', module: 'Reports', ip: '192.168.1.20', status: 'Success', date: '2026-06-11T09:40:00Z' },
  ];

  for (const log of logs) {
    await prisma.auditLog.create({
      data: {
        timestamp: new Date(log.date),
        userId: log.user.id,
        username: log.user.name,
        role: log.user.role,
        action: log.action,
        module: log.module,
        ipAddress: log.ip,
        status: log.status,
      }
    });
  }

  console.log('Database seeding complete successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
