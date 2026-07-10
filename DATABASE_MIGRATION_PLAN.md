# Database Migration Plan

The system currently uses a fast, local JSON database (`.data/db.json`). This was intentional to speed up prototyping and feature building.

Because of the architectural improvements made in Phase A, migrating to a relational database (like PostgreSQL) will require **zero** changes to the UI, the Server Actions, or the Booking Engine algorithms.

## The Strategy

1. **Provision a PostgreSQL Database:** Use Vercel Postgres, Supabase, or AWS RDS.
2. **Setup Prisma ORM:** 
   ```bash
   npm install prisma --save-dev
   npm install @prisma/client
   npx prisma init
   ```
3. **Define Schema:** Translate `src/lib/db.ts` interfaces (`Patient`, `Appointment`, `ScheduleOverride`) into a `schema.prisma` file.
4. **Update `DatabaseService.ts`:**
   Modify `src/lib/services/DatabaseService.ts` to replace the `readDb()` / `writeDb()` calls with native Prisma calls (e.g., `prisma.appointment.findMany()`).
5. **No other changes required.** All Domain Services (`BookingService`, `AvailabilityService`) will automatically inherit the new database layer.
