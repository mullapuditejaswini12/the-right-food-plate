const fs = require('fs');
const path = require('path');

const repoDir = path.join(__dirname, '../src/lib/repositories');
const files = fs.readdirSync(repoDir).filter(f => f.endsWith('Repository.ts'));

for (const file of files) {
  const content = fs.readFileSync(path.join(repoDir, file), 'utf-8');
  
  // Find table name: .from('table_name')
  let fromMatch = content.match(/\.from\(['"]([^'"]+)['"]\)/);
  let tableName = fromMatch ? fromMatch[1] : null;
  
  if (!tableName) {
    if (file === 'PackagesRepository.ts') tableName = 'packages';
    else if (file === 'WorkingDaysRepository.ts') tableName = 'working_days';
    else if (file === 'SettingsRepository.ts') tableName = 'settings';
    else if (file === 'WhatsappLogsRepository.ts') tableName = 'whatsapp_logs';
    else if (file === 'CalendarRepository.ts') tableName = 'calendar_events';
    else if (file === 'EmailLogsRepository.ts') tableName = 'email_logs';
    else if (file === 'AdminsRepository.ts') tableName = 'admins';
    else if (file === 'PaymentsRepository.ts') tableName = 'payments';
  }

  // Find Row type: type XyzRow = { col1: string, ... }
  const typeMatch = content.match(/type\s+\w+Row\s*=\s*{([^}]+)}/);
  if (typeMatch) {
    const props = typeMatch[1].split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0 && !line.startsWith('//'))
      .map(line => {
        const parts = line.split(':');
        if (parts.length > 1) {
          return parts[0].replace('?', '').trim();
        }
        return null;
      })
      .filter(Boolean);
      
    console.log(`TABLE: ${tableName}`);
    console.log(`COLS: ${props.join(', ')}`);
    console.log('---');
  } else {
    console.log(`NO TYPE MATCH FOR ${file}`);
  }
}
