# Database Backups

This folder contains CSV exports and structured backup procedures for the Supabase Postgres database.

## What Should Be Exported
To maintain a robust backup, you should export data from the following tables:
- `settings`
- `working_days`
- `schedule_overrides`
- `packages`
- `patients`
- `appointments`
- `measurements`
- `consultation_notes`
- `recommendations`
- `lab_reports`
- `diet_plans`
- `timeline_events`
- `whatsapp_logs`
- `audit_logs`
- `invoices`
- `admins`
- `calendar_events`
- `email_logs`
- `payments`

## Backup Location
Store all exported `.csv` files inside this `backups/` directory. Use a naming convention that includes the date, e.g., `backups/YYYY-MM-DD_patients.csv`.

## How to Restore Backups
1. Navigate to your Supabase Project Dashboard -> Table Editor.
2. Select the target table you wish to restore.
3. Click "Insert" -> "Import data from CSV".
4. Upload the corresponding CSV file from this folder.
5. Alternatively, if replacing an existing dataset entirely, first delete the existing rows using the SQL Editor (`TRUNCATE TABLE tablename;`), then import the CSV.
