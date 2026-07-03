const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const CAPTURE_DIR = 'C:\\Users\\HP\\Desktop\\lwizare_captures';
if (!fs.existsSync(CAPTURE_DIR)) {
  fs.mkdirSync(CAPTURE_DIR, { recursive: true });
}

// Helper function to ensure French language is selected
async function ensureFrench(page) {
  const dir = await page.evaluate(() => document.documentElement.dir);
  if (dir === 'rtl') {
    console.log('Page is RTL (Arabic). Toggling to French (LTR)...');
    const clicked = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const btn = buttons.find(b => b.textContent.includes('FR') || b.textContent.includes('Français'));
      if (btn) {
        btn.click();
        return true;
      }
      // Fallback: click button with globe icon or the first language switcher button
      const globeBtn = document.querySelector('button svg');
      if (globeBtn) {
        globeBtn.closest('button').click();
        return true;
      }
      return false;
    });
    if (clicked) {
      await new Promise(r => setTimeout(r, 1500));
    }
  } else {
    console.log('Page is LTR (French). No toggle needed.');
  }
}

async function main() {
  console.log('--- Starting UI Automation and Testing ---');
  
  // Seed some initial attendance history so we have 5 days of attendance (4 historical + 1 today)
  const employee = await prisma.user.findUnique({ where: { username: 'employe' } });
  if (employee) {
    console.log('Seeding 4 days of attendance history in DB for Ahmed...');
    await prisma.attendance.deleteMany({ where: { employeeId: employee.id } });
    
    const history = [
      { date: '2026-06-29', status: 'PRESENT', checkIn: new Date('2026-06-29T07:55:00Z'), checkOut: new Date('2026-06-29T16:05:00Z') },
      { date: '2026-06-30', status: 'PRESENT', checkIn: new Date('2026-06-30T08:00:00Z'), checkOut: new Date('2026-06-30T16:00:00Z') },
      { date: '2026-07-01', status: 'LATE', checkIn: new Date('2026-07-01T08:25:00Z'), checkOut: new Date('2026-07-01T16:10:00Z'), lateMinutes: 25 },
      { date: '2026-07-02', status: 'PRESENT', checkIn: new Date('2026-07-02T07:58:00Z'), checkOut: new Date('2026-07-02T16:02:00Z') }
    ];
    
    for (const h of history) {
      await prisma.attendance.create({
        data: {
          employeeId: employee.id,
          date: h.date,
          status: h.status,
          checkIn: h.checkIn,
          checkOut: h.checkOut,
          lateMinutes: h.lateMinutes || 0
        }
      });
    }
  }

  // Clear existing items to start fresh via UI
  console.log('Clearing tasks, evaluations, leaves, and announcements to start fresh via UI...');
  await prisma.evaluation.deleteMany({});
  await prisma.leaveRequest.deleteMany({});
  await prisma.comment.deleteMany({});
  await prisma.task.deleteMany({});
  await prisma.announcement.deleteMany({});

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    defaultViewport: { width: 1280, height: 800 },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  
  // Handle alerts, prompts, and confirms automatically
  page.on('dialog', async dialog => {
    console.log(`[DIALOG] Type: ${dialog.type()}, Message: ${dialog.message()}`);
    if (dialog.type() === 'prompt') {
      await dialog.accept('Besoin urgent de service pour le déploiement fibre optique.');
    } else {
      await dialog.accept();
    }
  });

  try {
    // -------------------------------------------------------------------------
    // STEP 1: LOGIN AS EMPLOYEE AND SUBMIT LEAVES & DO TODAY'S POINTAGE
    // -------------------------------------------------------------------------
    console.log('\n--- Step 1: Connecting as Employee (Ahmed) ---');
    await page.goto('http://localhost:3000/login');
    await page.waitForSelector('input[name="username"]');
    
    await ensureFrench(page);
    await page.screenshot({ path: path.join(CAPTURE_DIR, '01_page_connexion.png') });
    
    // Fill login form
    await page.evaluate((u, p) => {
      const uInput = document.querySelector('input[name="username"]');
      const pInput = document.querySelector('input[name="password"]');
      if (uInput && pInput) {
        uInput.value = u;
        uInput.dispatchEvent(new Event('input', { bubbles: true }));
        pInput.value = p;
        pInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, 'employe', 'Wizara2026');
    
    await page.click('button[type="submit"]');
    await page.waitForNavigation();
    console.log('Logged in successfully as Ahmed!');
    
    await ensureFrench(page);
    await page.screenshot({ path: path.join(CAPTURE_DIR, '02_tableau_de_bord_employe.png') });

    // Do today's check-in (attendance)
    console.log('Performing check-in for today...');
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const btn = buttons.find(b => b.textContent.includes('présence') || b.textContent.includes('Arrivée') || b.textContent.includes('حضور'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 1000));

    // Submit 5 Leave Requests via the UI
    console.log('Navigating to Leaves Page...');
    await page.goto('http://localhost:3000/hr/leaves');
    await page.waitForSelector('h2');
    await ensureFrench(page);
    
    const leaveRequests = [
      { start: '2026-08-01', end: '2026-08-15', type: 'ANNUAL', reason: 'Repos annuel en famille dans la région du Guidimakha (Selibaby).' },
      { start: '2026-06-10', end: '2026-06-12', type: 'MEDICAL', reason: 'Consultation médicale urgente suite à une grippe à la clinique Ibn Sina de Nouakchott.' },
      { start: '2026-07-15', end: '2026-07-20', type: 'EXCEPTIONAL', reason: 'Voyage familial urgent à Chinguetti (Adrar) pour assister à un événement de famille.' },
      { start: '2026-05-05', end: '2026-05-07', type: 'EXCEPTIONAL', reason: 'Participation à un événement social de famille à Rosso (Trarza).' },
      { start: '2026-04-12', end: '2026-04-13', type: 'MEDICAL', reason: 'Soins dentaires urgents dans un cabinet spécialisé à Nouakchott.' }
    ];

    for (let i = 0; i < leaveRequests.length; i++) {
      const lr = leaveRequests[i];
      console.log(`Submitting Leave Request ${i + 1}/${leaveRequests.length}...`);
      
      // Click "Nouvelle demande" button
      await page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const btn = buttons.find(b => b.textContent.includes('Nouvelle demande') || b.textContent.includes('طلب إجازة'));
        if (btn) btn.click();
      });
      await new Promise(r => setTimeout(r, 800));

      await page.waitForSelector('input[type="date"]');
      
      // Fill dates and fields
      await page.evaluate((start, end, type, reason) => {
        const dateInputs = Array.from(document.querySelectorAll('input[type="date"]'));
        if (dateInputs.length >= 2) {
          dateInputs[0].value = start;
          dateInputs[0].dispatchEvent(new Event('input', { bubbles: true }));
          dateInputs[0].dispatchEvent(new Event('change', { bubbles: true }));
          
          dateInputs[1].value = end;
          dateInputs[1].dispatchEvent(new Event('input', { bubbles: true }));
          dateInputs[1].dispatchEvent(new Event('change', { bubbles: true }));
        }
        
        const select = document.querySelector('select');
        if (select) {
          select.value = type;
          select.dispatchEvent(new Event('change', { bubbles: true }));
        }
        
        const textarea = document.querySelector('textarea');
        if (textarea) {
          textarea.value = reason;
          textarea.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }, lr.start, lr.end, lr.type, lr.reason);
      
      // Submit
      await page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const btn = buttons.find(b => b.textContent.includes('Envoyer au superviseur') || b.textContent.includes('إرسال الطلب'));
        if (btn) btn.click();
      });
      await new Promise(r => setTimeout(r, 1200));
    }

    await page.screenshot({ path: path.join(CAPTURE_DIR, '03_demandes_de_conges_employe.png') });

    // Log out
    console.log('Logging out employee...');
    await page.goto('http://localhost:3000/dashboard');
    await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll('button, a'));
      const btn = links.find(el => el.textContent.includes('Déconnexion') || el.textContent.includes('خروج'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 1200));

    // -------------------------------------------------------------------------
    // STEP 2: LOGIN AS SUPERVISOR (KHADIJA) & APPROVE LEAVES & ASSIGN TASKS & EVALUATE
    // -------------------------------------------------------------------------
    console.log('\n--- Step 2: Connecting as Supervisor (Khadija) ---');
    await page.goto('http://localhost:3000/login');
    await page.waitForSelector('input[name="username"]');
    
    await page.evaluate((u, p) => {
      const uInput = document.querySelector('input[name="username"]');
      const pInput = document.querySelector('input[name="password"]');
      if (uInput && pInput) {
        uInput.value = u;
        uInput.dispatchEvent(new Event('input', { bubbles: true }));
        pInput.value = p;
        pInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, 'directeur', 'Wizara2026');
    
    await page.click('button[type="submit"]');
    await page.waitForNavigation();
    console.log('Logged in successfully as Khadija!');
    
    await ensureFrench(page);
    await page.screenshot({ path: path.join(CAPTURE_DIR, '04_tableau_de_bord_directeur.png') });

    // Go to leaves page to review leave requests
    console.log('Reviewing leave requests...');
    await page.goto('http://localhost:3000/hr/leaves');
    await page.waitForSelector('h2');
    await ensureFrench(page);
    
    // We have 5 requests pending. Let's approve 3, reject 1, and leave 1 pending.
    for (let k = 0; k < 4; k++) {
      await new Promise(r => setTimeout(r, 1000));
      const actionClicked = await page.evaluate((step) => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const approveBtn = buttons.find(btn => btn.textContent.includes('Approuver'));
        const rejectBtn = buttons.find(btn => btn.textContent.includes('Refuser'));

        if (step === 2) {
          // Reject this one (Leave 4: Rosso)
          if (rejectBtn) {
            rejectBtn.click();
            return 'REJECTED';
          }
        } else {
          // Approve this one
          if (approveBtn) {
            approveBtn.click();
            return 'APPROVED';
          }
        }
        return 'NONE';
      }, k);
      console.log(`Action on leave request ${k + 1}: ${actionClicked}`);
    }
    
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(CAPTURE_DIR, '04b_conges_traites_directeur.png') });

    // Assign 5 Tasks to Ahmed
    console.log('Creating 5 Tasks...');
    await page.goto('http://localhost:3000/tasks/list');
    await page.waitForSelector('h2');
    await ensureFrench(page);
    
    const tasksToCreate = [
      { title: 'Migration du Data Center gouvernemental', desc: 'Migration des bases de données du Ministère vers le nouveau Cloud National.', priority: 'HIGH', due: '2026-07-10' },
      { title: 'Déploiement fibre optique inter-ministériel', desc: 'Raccordement des principaux bâtiments administratifs de Nouakchott au réseau haut débit.', priority: 'URGENT', due: '2026-08-15' },
      { title: 'Audit de cybersécurité des portails web', desc: 'Analyse des vulnérabilités des sites web des ministères et rapports de sécurité.', priority: 'NORMAL', due: '2026-09-01' },
      { title: 'Mise en place de la messagerie Wizara', desc: 'Configuration et tests de la nouvelle application de gestion des e-mails sécurisés.', priority: 'URGENT', due: '2026-07-25' },
      { title: 'Formation du personnel aux outils collaboratifs', desc: 'Sessions d\'initiation aux nouveaux outils numériques pour les agents administratifs.', priority: 'LOW', due: '2026-08-30' }
    ];

    for (let i = 0; i < tasksToCreate.length; i++) {
      const t = tasksToCreate[i];
      console.log(`Creating Task ${i + 1}/${tasksToCreate.length}: ${t.title}...`);
      
      // Open modal
      await page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const btn = buttons.find(b => b.textContent.includes('Créer et assigner'));
        if (btn) btn.click();
      });
      await page.waitForSelector('form input');
      
      // Fill Form
      await page.evaluate((taskData) => {
        const inputs = Array.from(document.querySelectorAll('form input'));
        const textarea = document.querySelector('form textarea');
        const selects = Array.from(document.querySelectorAll('form select'));
        
        // Title (the first text input)
        const titleInput = inputs.find(i => i.type === 'text');
        if (titleInput) {
          titleInput.value = taskData.title;
          titleInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
        
        // Description
        if (textarea) {
          textarea.value = taskData.desc;
          textarea.dispatchEvent(new Event('input', { bubbles: true }));
        }
        
        // Priority
        if (selects[0]) {
          selects[0].value = taskData.priority;
          selects[0].dispatchEvent(new Event('change', { bubbles: true }));
        }
        
        // Due Date
        const dateInput = inputs.find(i => i.type === 'date');
        if (dateInput) {
          dateInput.value = taskData.due;
          dateInput.dispatchEvent(new Event('input', { bubbles: true }));
          dateInput.dispatchEvent(new Event('change', { bubbles: true }));
        }
        
        // Assignee (Ahmed)
        if (selects[1]) {
          const options = Array.from(selects[1].options);
          const ahmedOpt = options.find(opt => opt.text.includes('Ahmed'));
          if (ahmedOpt) {
            selects[1].value = ahmedOpt.value;
            selects[1].dispatchEvent(new Event('change', { bubbles: true }));
          }
        }
      }, t);
      
      // Submit
      await page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const btn = buttons.find(b => b.textContent.includes('Enregistrer et assigner'));
        if (btn) btn.click();
      });
      await new Promise(r => setTimeout(r, 1200));
    }
    
    await page.screenshot({ path: path.join(CAPTURE_DIR, '04c_taches_creees_directeur.png') });

    // Create 5 evaluations for Ahmed
    console.log('Creating 5 evaluations...');
    await page.goto('http://localhost:3000/hr/evaluation');
    await page.waitForSelector('h2');
    await ensureFrench(page);
    
    const evalsToCreate = [
      { p: 85, w: 90, pr: 88, t: 92, notes: 'Excellent travail sur le projet de migration du Data Center, Ahmed fait preuve d\'un grand sérieux.' },
      { p: 75, w: 92, pr: 85, t: 80, notes: 'Très bon développeur, mais des retards de pointage répétés ce mois-ci. À corriger.' },
      { p: 90, w: 95, pr: 95, t: 90, notes: 'Engagement exceptionnel lors des interventions urgentes sur la fibre optique.' },
      { p: 80, w: 88, pr: 82, t: 85, notes: 'Rendement global satisfaisant et conforme aux exigences techniques du service.' },
      { p: 85, w: 85, pr: 85, t: 85, notes: 'Performances stables. Bon esprit collaboratif au sein du département informatique.' }
    ];

    for (let i = 0; i < evalsToCreate.length; i++) {
      const ev = evalsToCreate[i];
      console.log(`Creating Evaluation ${i + 1}/${evalsToCreate.length}...`);
      
      // Open form
      await page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const btn = buttons.find(b => b.textContent.includes('Nouvelle évaluation'));
        if (btn) btn.click();
      });
      await page.waitForSelector('form select');
      
      // Fill Form
      await page.evaluate((evData) => {
        const select = document.querySelector('form select');
        if (select) {
          const options = Array.from(select.options);
          const ahmedOpt = options.find(opt => opt.text.includes('Ahmed'));
          if (ahmedOpt) {
            select.value = ahmedOpt.value;
            select.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }
        
        const sliders = Array.from(document.querySelectorAll('form input[type="range"]'));
        if (sliders.length >= 4) {
          const values = [evData.p, evData.w, evData.pr, evData.t];
          for (let j = 0; j < 4; j++) {
            sliders[j].value = values[j];
            sliders[j].dispatchEvent(new Event('input', { bubbles: true }));
            sliders[j].dispatchEvent(new Event('change', { bubbles: true }));
          }
        }
        
        const textarea = document.querySelector('form textarea');
        if (textarea) {
          textarea.value = evData.notes;
          textarea.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }, ev);
      
      // Submit
      await page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const btn = buttons.find(b => b.textContent.includes('Valider et publier'));
        if (btn) btn.click();
      });
      await new Promise(r => setTimeout(r, 1200));
    }
    
    await page.screenshot({ path: path.join(CAPTURE_DIR, '05_evaluation_directeur.png') });

    // Log out
    console.log('Logging out director...');
    await page.goto('http://localhost:3000/dashboard');
    await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll('button, a'));
      const btn = links.find(el => el.textContent.includes('Déconnexion') || el.textContent.includes('خروج'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 1200));

    // -------------------------------------------------------------------------
    // STEP 3: LOGIN AS EMPLOYEE (AHMED) TO UPDATE TASKS & WRITE COMMENTS & REPLY TO EVAL
    // -------------------------------------------------------------------------
    console.log('\n--- Step 3: Connecting as Employee again to update tasks & comments ---');
    await page.goto('http://localhost:3000/login');
    await page.waitForSelector('input[name="username"]');
    
    await page.evaluate((u, p) => {
      const uInput = document.querySelector('input[name="username"]');
      const pInput = document.querySelector('input[name="password"]');
      if (uInput && pInput) {
        uInput.value = u;
        uInput.dispatchEvent(new Event('input', { bubbles: true }));
        pInput.value = p;
        pInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, 'employe', 'Wizara2026');
    
    await page.click('button[type="submit"]');
    await page.waitForNavigation();
    console.log('Logged in as Ahmed!');

    // Fetch tasks from DB to get their IDs and update them via the UI
    const dbTasks = await prisma.task.findMany({ where: { assignedId: employee.id } });
    console.log(`Updating task status and progress via UI for ${dbTasks.length} tasks...`);
    
    const taskUpdates = {
      'Migration du Data Center gouvernemental': { status: 'COMPLETED', progress: 100, comment: 'La migration est achevée avec succès. Aucun problème majeur rencontré.' },
      'Déploiement fibre optique inter-ministériel': { status: 'IN_PROGRESS', progress: 60, comment: 'Nous attendons la livraison des routeurs pour connecter le bureau de Nouadhibou.' },
      'Mise en place de la messagerie Wizara': { status: 'IN_PROGRESS', progress: 80, comment: 'Le module RH de l\'application est presque finalisé.' },
      'Formation du personnel aux outils collaboratifs': { status: 'DELAYED', progress: 15, comment: 'Les supports de formation sont prêts à être distribués.' }
    };

    for (const t of dbTasks) {
      const update = taskUpdates[t.title];
      if (update) {
        console.log(`Navigating to task details for: ${t.title}...`);
        await page.goto(`http://localhost:3000/tasks/${t.id}`);
        await page.waitForSelector('h2');
        await ensureFrench(page);
        
        // Update progress and status
        await page.select('select', update.status);
        const progressSlider = await page.$('input[type="range"]');
        await page.evaluate((el, val) => el.value = val, progressSlider, update.progress);
        await page.evaluate(el => el.dispatchEvent(new Event('input', { bubbles: true })), progressSlider);
        
        // Save
        await page.evaluate(() => {
          const buttons = Array.from(document.querySelectorAll('button'));
          const btn = buttons.find(b => b.textContent.includes('Enregistrer les modifications') || b.textContent.includes('Enregistrer'));
          if (btn) btn.click();
        });
        await new Promise(r => setTimeout(r, 1200));
        
        // Add comment
        await page.evaluate((commentText) => {
          const input = document.querySelector('input[placeholder*="comment"]');
          if (input) {
            input.value = commentText;
            input.dispatchEvent(new Event('input', { bubbles: true }));
          }
        }, update.comment);
        
        // Click Send Comment Button (it contains an SVG)
        await page.evaluate(() => {
          const buttons = Array.from(document.querySelectorAll('button'));
          const btn = buttons.find(b => b.querySelector('svg') !== null);
          if (btn) btn.click();
        });
        await new Promise(r => setTimeout(r, 1200));
      }
    }

    // Add response to evaluation
    console.log('Replying to evaluation...');
    await page.goto('http://localhost:3000/hr/evaluation');
    await page.waitForSelector('h2');
    await ensureFrench(page);
    
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const btn = buttons.find(b => b.textContent.includes('Ajouter un mot') || b.textContent.includes('Répondre') || b.textContent.includes('réponse'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 500));
    
    await page.evaluate(() => {
      const input = document.querySelector('input[placeholder*="réponse"]');
      if (input) {
        input.value = 'Merci pour ce retour positif. Je ferai de mon mieux pour maintenir ce niveau de performance.';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await new Promise(r => setTimeout(r, 500));
    
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const btn = buttons.find(b => b.textContent.includes('Envoyer') || b.textContent.includes('إرسال'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 1200));
    
    await page.goto('http://localhost:3000/tasks/list');
    await page.waitForSelector('h2');
    await ensureFrench(page);
    await page.screenshot({ path: path.join(CAPTURE_DIR, '09_liste_taches_mises_a_jour.png') });

    // Log out
    console.log('Logging out employee...');
    await page.goto('http://localhost:3000/dashboard');
    await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll('button, a'));
      const btn = links.find(el => el.textContent.includes('Déconnexion') || el.textContent.includes('خروج'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 1200));

    // -------------------------------------------------------------------------
    // STEP 4: LOGIN AS MINISTER (MOHAMED) & CREATE 5 ANNOUNCEMENTS
    // -------------------------------------------------------------------------
    console.log('\n--- Step 4: Connecting as Minister (Mohamed) ---');
    await page.goto('http://localhost:3000/login');
    await page.waitForSelector('input[name="username"]');
    
    await page.evaluate((u, p) => {
      const uInput = document.querySelector('input[name="username"]');
      const pInput = document.querySelector('input[name="password"]');
      if (uInput && pInput) {
        uInput.value = u;
        uInput.dispatchEvent(new Event('input', { bubbles: true }));
        pInput.value = p;
        pInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, 'ministre', 'Wizara2026');
    
    await page.click('button[type="submit"]');
    await page.waitForNavigation();
    console.log('Logged in successfully as Minister!');
    
    await ensureFrench(page);
    await page.screenshot({ path: path.join(CAPTURE_DIR, '06_tableau_de_bord_ministre.png') });

    const announcements = [
      { title: 'Note de service - Horaires de travail durant le Ramadan', type: 'OFFICIAL_DECISION', aud: 'ALL', content: 'Les horaires officiels de travail dans tous les ministères sont fixés de 09:00 à 15:00 du lundi au jeudi...' },
      { title: 'Lancement de la plateforme nationale d\'interopérabilité', type: 'INSTITUTIONAL_NEWS', aud: 'ALL', content: 'Le ministre annonce le déploiement de la nouvelle plateforme reliant les administrations pour simplifier les procédures...' },
      { title: 'Alerte de sécurité - Cyber-vigilance Phishing', type: 'URGENT_ALERT', aud: 'ALL', content: 'Une campagne de phishing cible les boîtes mails du gouvernement. Ne partagez jamais vos identifiants...' },
      { title: 'Réunion générale de suivi des projets numériques', type: 'GENERAL_INFO', aud: 'SUPERVISORS', content: 'Tous les directeurs de département sont invités à assister à la réunion mensuelle de suivi ce lundi à la salle de réunion...' },
      { title: 'Généralisation de la dématérialisation des congés', type: 'GENERAL_INFO', aud: 'ALL', content: 'Toutes les demandes de congés doivent désormais être introduites uniquement via l\'application Wizara...' }
    ];

    for (let i = 0; i < announcements.length; i++) {
      const ann = announcements[i];
      console.log(`Publishing Announcement ${i + 1}/${announcements.length}: ${ann.title}...`);
      await page.goto('http://localhost:3000/announcements/create');
      await page.waitForSelector('input[type="text"]');
      await ensureFrench(page);
      
      // Fill Form
      await page.evaluate((annData) => {
        const titleInput = document.querySelector('input[type="text"]');
        if (titleInput) {
          titleInput.value = annData.title;
          titleInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
        
        const selects = Array.from(document.querySelectorAll('select'));
        if (selects[0]) {
          selects[0].value = annData.type;
          selects[0].dispatchEvent(new Event('change', { bubbles: true }));
        }
        if (selects[1]) {
          selects[1].value = annData.aud;
          selects[1].dispatchEvent(new Event('change', { bubbles: true }));
        }
        
        const textarea = document.querySelector('textarea');
        if (textarea) {
          textarea.value = annData.content;
          textarea.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }, ann);
      
      // Submit
      await page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const btn = buttons.find(b => b.textContent.includes('Publier'));
        if (btn) btn.click();
      });
      await page.waitForNavigation();
    }

    await page.goto('http://localhost:3000/announcements');
    await page.waitForSelector('h2');
    await ensureFrench(page);
    await page.screenshot({ path: path.join(CAPTURE_DIR, '07_liste_annonces_ministre.png') });

    // Go to leaves page to show approved history for minister
    await page.goto('http://localhost:3000/hr/leaves');
    await page.waitForSelector('h2');
    await ensureFrench(page);
    await page.screenshot({ path: path.join(CAPTURE_DIR, '08_historique_conges_approuves.png') });

    // Log out minister
    await page.goto('http://localhost:3000/dashboard');
    await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll('button, a'));
      const btn = links.find(el => el.textContent.includes('Déconnexion') || el.textContent.includes('خروج'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 1200));

    console.log('\n--- UI Testing and Data Seeding completed successfully! ---');
    console.log(`Screenshots saved to: ${CAPTURE_DIR}`);

  } catch (error) {
    console.error('Automation failed:', error);
  } finally {
    await browser.close();
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
