const fs = require('fs');
const content = fs.readFileSync('C:\\Users\\HP\\Desktop\\lwizare\\src\\lib\\i18n.ts', 'utf8');

// Find the french dictionary 'fr' in the file
const frMatch = content.match(/const fr:\s*Dict\s*=\s*\{([\s\S]*?)\};/);
if (frMatch) {
  const frText = frMatch[1];
  // Parse or scan for keys
  const keys = [
    'hrLeave.newRequest',
    'hrLeave.formTitle',
    'hrLeave.submitToSupervisor',
    'hrLeave.approve',
    'hrLeave.reject',
    'tasks.createBtn',
    'tasks.createModalTitle',
    'tasks.saveAssign',
    'hrEval.newBtn',
    'hrEval.formTitle',
    'hrEval.submitEval',
    'ann.newBtn',
    'annNew.title',
    'annNew.publish'
  ];
  
  console.log('--- French i18n ---');
  for (const k of keys) {
    const line = frText.split('\n').find(l => l.includes(`'${k}'`) || l.includes(`"${k}"`));
    console.log(line ? line.trim() : `${k}: NOT FOUND`);
  }
} else {
  console.log('French dictionary not found');
}
