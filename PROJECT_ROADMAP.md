# Project Roadmap: The Right Food Plate

## Sprint 1: Foundational Launch (Completed)
- Set up Next.js architecture with TailwindCSS and Framer Motion.
- Created fully functional UI components including Hero, About, Services, Conditions.
- Implemented robust Booking Engine and Scheduling logic with conflict resolution.
- Integrated fully working Patient CRM and Staff Portal.
- Achieved stable production-ready build with zero TS/ESLint errors.

## Sprint 2.1: Booking & CRM Enhancements (Completed)
- Enhanced patient intake pipeline.
- Improved lead source tracking in CRM.
- Strengthened Booking Engine architecture and UI.

## Sprint 2.2: Footer UX & Information Architecture (Completed)
- **Centralized Configuration**: Moved business, contact, and social data into `config.ts` to create a single source of truth.
- [x] Consolidate legal pages into an elegant `/terms-and-policies` hub (Framer Motion).
- [x] Streamline footer and isolate authentication access points.

### Sprint 2.3 — Enterprise QA & Validation (Completed)
- [x] Perform full routing and navigation audit.
- [x] Validate Booking Engine logic (Double booking, Sunday bypass, Capacity).
- [x] Fix Blog layout animation hit-area issues.
- [x] Synchronize Intake Form frontend validation with CRM backend rules.
- [x] Align SEO metadata schemas.
- [x] Final Production Build Verification.

### Sprint 2.4 — Intelligent Pricing & Consultation Packages (Completed)
- [x] Centralize pricing config and addon configuration.
- [x] Create highly aesthetic responsive Pricing cards with hover states.
- [x] Build detailed Pricing Comparison table.
- [x] Establish "Selected Package" state across Booking Context.
- [x] Integrate selected package directly into the Booking Engine CRM data flow.
- [x] Enhance Admin Appointment view to display package, pricing, and payment statuses.
- [x] Integrate 7-Step Booking Flow (Booking Buffers, CRM injection)
- [x] Standardize Appointment DB schema for full lifecycle & billing
- [x] Replace Pricing component with `Selected Package` interceptor logic

## Sprint 3: Digital Nutrition Clinic Management System
- [x] **Phase 1: Homepage Restructure & Public Website Adjustments**
  - Moved Consultation Packages
  - Updated Navbar & Mobile Menu links
  - Ensured single URL hash logic
- [x] **Phase 2: Booking Workflow, Double Booking Protection, & Payment Engine**
  - Reordered booking steps: Package -> Date -> Time -> Patient -> Health -> Review -> Payment
  - Implemented backend locking logic (`lockedUntil`) with `BookingService`
  - Created Mock Payment Adapter (`PaymentAdapter.ts`)
  - Implemented Session Recovery with `reservationToken`
  - Updated `Step4Confirmation` with Timezone info
  - Added Booking Reference (`TRFP-YYYY-XXXXXX`)
- [ ] Phase 3: Patient Health Form Engine & Complex Case Logic
- [ ] Phase 4: CRM Dashboard Metrics, Active Care Plan & Status Decoupling
- [ ] Phase 5: Service Catalog, Recommendations, Lab Reports, & Invoicing
- [ ] Phase 6: Communications, Timelines, Follow-ups & Automation
- [ ] Phase 7: Deployment Gate, Documentation Updates, & Launch Candidate Final QA
