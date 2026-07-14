# Database Recovery Guide

This guide details the procedure for recovering the application database in the event of failure, or setting up a completely fresh Supabase instance.

## 1. Recreate the Database Environment
Ensure you have a live, empty Supabase project ready.

## 2. Execute SQL Migrations
Apply the migrations in the `supabase/migrations/` folder **in the exact order below** using the Supabase SQL Editor:

1. **`001_missing_columns.sql`**
   - Injects required columns and aligns schema data types with the application logic.
2. **`002_working_days_seed.sql`**
   - Populates the `working_days` configuration.
3. **`003_rls_policies.sql`**
   - Creates the Row Level Security policies essential for frontend / API interaction.

## 3. Restore CSV Exports
If you have data backups in the `backups/` directory:
1. Go to the Supabase Dashboard -> **Table Editor**.
2. For each table, select **Insert** -> **Import data from CSV**.
3. Upload the corresponding `YYYY-MM-DD_tablename.csv`.
*(Note: Be mindful of foreign key constraints; import parent tables before child tables if relations are strictly enforced.)*

## 4. Reconnect the Application
Update the local `.env.local` or Vercel environment settings with the new project's credentials.

### Required Environment Variables
```env
NEXT_PUBLIC_SUPABASE_URL=https://[YOUR_NEW_PROJECT_ID].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[YOUR_NEW_ANON_KEY]
```
*(No `SUPABASE_SERVICE_ROLE_KEY` is currently required for the base frontend interactions.)*

## 5. Verification
After recovering the database and updating credentials:
1. Restart the Next.js development server: `npm run dev`
2. Perform a sanity check by navigating to:
   - `http://localhost:3000/` (Ensure it loads instantly without infinite spinners).
   - `http://localhost:3000/admin/settings` (Ensure Settings & Working Days populate without React crashes).
   - `http://localhost:3000/admin` (Ensure dashboard statistics reflect restored data).
