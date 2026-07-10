# Backup Strategy

While running on the JSON database, the backup strategy relies on the newly established `BackupService`.

## Current Backup Architecture
The `src/lib/services/BackupService.ts` provides native methods to export and import the entire database schema as a sanitized JSON payload.

## Future Automated Backups
When migrating to PostgreSQL, the automated backup strategy should shift to the database provider level:
1. **Supabase / Vercel Postgres:** Both providers offer native Point-in-Time Recovery (PITR) and daily automated snapshot backups.
2. **Export API:** The `BackupService.exportDatabase()` method can be hooked up to a secure Cron Job to email a daily JSON dump to the admin for ultimate peace of mind.
