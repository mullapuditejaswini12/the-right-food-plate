# Database Architecture

## Overview
This document describes the Supabase PostgreSQL database architecture, integrating the legacy `db.json` structure with modern relational database paradigms through the Repository Pattern.

## Supabase Project
- **URL:** `https://vhgthulfzwlmuwhoycbf.supabase.co`

## Tables
The schema consists of the following 19 tables:
- `admins`
- `appointments`
- `audit_logs`
- `calendar_events`
- `consultation_notes`
- `diet_plans`
- `email_logs`
- `invoices`
- `lab_reports`
- `measurements`
- `packages`
- `patients`
- `payments`
- `recommendations`
- `schedule_overrides`
- `settings`
- `timeline_events`
- `whatsapp_logs`
- `working_days`

## Repository Mapping
Each table corresponds directly to a TypeScript Repository class in `src/lib/repositories/`, implementing interface boundaries for data access. For example:
- `SettingsRepository` -> `settings`
- `WorkingDaysRepository` -> `working_days`

## Compatibility Layer Overview
The application maintains backward compatibility with the legacy Scheduling Engine via `DatabaseService.ts`. 
- `DatabaseService.getContext()` dynamically merges data fetched from individual repositories into a single `DatabaseSchema` object structure that mimics the legacy `db.json` format.
- This ensures that UI components and older services receive the exact nested data shapes they expect.

## RLS Overview
Row Level Security (RLS) is strictly enabled across all 19 tables. 
- Policies are defined per-operation (SELECT, INSERT, UPDATE, DELETE).
- Policies are granted to the `anon` role (using the `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
- Each repository's RLS policies correspond strictly to the operations they implement in code (Principle of Least Privilege).

## Working Days Mapping
The application maps Day IDs between the Frontend (JavaScript) and PostgreSQL structures:
- **Frontend ID:** `0` (Sun) to `6` (Sat)
- **PostgreSQL ID:** `1` (Mon) to `7` (Sun)
The translation happens transparently within `WorkingDaysRepository.ts` during reads (`findAll`) and writes (`update`).

## Data Flows

### Settings Flow
1. Fetch `settings` table via `SettingsRepository`.
2. Fetch `working_days` table via `WorkingDaysRepository`.
3. `SettingsService` merges both payloads into a unified `Settings` object.

### Booking & Scheduling Flow
1. Fetch configuration overrides via `AvailabilityService`.
2. Generate slots via `generateSlotsForDate()` relying purely on the unified data object resolved by `DatabaseService.getContext()`.
3. Ensures immediate synchronization without polling flat files.

## Migration History
- **001_missing_columns.sql**: Aligned the pre-existing Supabase schema with the application's TS interfaces by injecting missing columns (`deleted_at`, `timestamp`, `package_name`, etc.).
- **002_working_days_seed.sql**: Seeded the `working_days` table with the legacy `db.json` configuration.
- **003_rls_policies.sql**: Created idempotent, atomic RLS policies for all 19 tables restricted to the exact operations required by the repositories.

## Current Architecture Post-Checkpoint 3A
As of Checkpoint 3A, the **Configuration Domain** (Settings, Working Days, Schedule Overrides) is fully migrated to the repository layer. The application is completely functional, retrieving these configurations dynamically from Supabase while passing a shimmed payload to the legacy engines.
