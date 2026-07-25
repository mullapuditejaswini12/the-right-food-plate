import { WorkingDaysRepository } from '../../src/lib/repositories/WorkingDaysRepository';
import { SettingsRepository } from '../../src/lib/repositories/SettingsRepository';
import { DatabaseService } from '../../src/lib/services/DatabaseService';
import { ScheduleOverridesRepository } from '../../src/lib/repositories/ScheduleOverridesRepository';

async function verify() {
  console.log("=== WorkingDaysRepository ===");
  const wd = await new WorkingDaysRepository().findAll();
  console.log(JSON.stringify(wd, null, 2));

  console.log("\n=== SettingsRepository ===");
  const sr = await new SettingsRepository().getSettings();
  console.log(JSON.stringify(sr, null, 2));

  console.log("\n=== ScheduleOverridesRepository ===");
  const so = await new ScheduleOverridesRepository().listAll();
  console.log(JSON.stringify(so, null, 2));

  console.log("\n=== DatabaseService.getContext() ===");
  const db = await DatabaseService.getContext();
  console.log(JSON.stringify(db.settings.workingDays, null, 2));
}

verify().catch(console.error);
