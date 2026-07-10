# Changelog

## [1.2.0-beta.1] - Sprint 3: Digital Nutrition Clinic Management System

### Phase 2: Booking Workflow, Double Booking Protection, & Payment Engine
- **Booking Flow Reorder**: Optimized flow (Package -> Date -> Time -> Patient -> Health -> Review -> Payment).
- **Double Booking Protection**: Implemented strict 15-minute backend slot locking using `lockedUntil` timestamp logic.
- **Session Recovery**: Added `localStorage` state restoration linked to an exclusive `reservationToken`.
- **Booking Reference**: Implemented consistent `TRFP-YYYY-XXXXXX` references.
- **Payment Engine**: Integrated Mock `PaymentAdapter.ts` with webhook simulation for transaction lifecycle parity.

### Phase 1: Homepage Restructure & Public Website Adjustments
- Reordered homepage hierarchy to feature "Choose the Right Program" below "How It Works".
- Removed "Lab Report Analysis" add-on entirely from public-facing UI and Booking Wizard.
- Modified Personalized Diet Plan card to hide direct purchasing and require booking a consultation first.
- Fixed Quick Links footer to include "Packages" direct anchor link.
- Resolved Next.js `<Link>` lint errors in Navbar and Footer.

---

## [1.1.0] - 2026-07-06

### Added (Sprint 2.4 - Intelligent Pricing & Packages)
- Built `Pricing.tsx` component introducing 4 service-oriented plans with dynamic Add-On capability.
- Built `PricingComparison.tsx` feature matrix.
- `Appointment` DB schema upgraded to support `packageName`, `packagePrice`, `optionalAddons`, `paymentStatus`, `invoiceId` and `transactionId`.
- Booking Wizard seamlessly carries `selectedPackage` throughout the workflow.
- Admin dashboard upgraded to view Billing & Package details for individual appointments.

---

## [v1.0.0-rc.3] - Sprint 2.4 - Booking & Billing Foundation

### Added
- Centralized `InvoiceService` for generation of Booking IDs, Invoice IDs, and Receipt Numbers.
- 7-Step Booking Wizard splitting user intent into: Patient, Health Questionnaire, Package, Addons, Date, Time, and Review.
- New schema fields in `db.ts` to support full payment lifecycle and tracking.
- Implemented `bookingBufferMinutes` setting to prevent last-minute bookings.
- Medical Disclaimer and Terms checkbox added to the new Review Step.

### Changed
- Replaced the Booking Modal's internal architecture to support 7 distinct components instead of 4.
- Admin dashboard now tracks total active patients and daily/total revenues.
- Refactored `admin/appointments/[id]/page.tsx` to handle 10 different lifecycle statuses instead of 5.

---

## [v1.0.0-rc.2] - Sprint 2.3 - Quality Assuranced (Sprint 2.3)
- Fixed an issue where blog article cards were unclickable due to layout animation overlaps.
- Fixed a bug where the Patient Intake form could fail silently if the email address was omitted (now strictly required).
- Fixed a metadata conflict by removing hardcoded canonical links and standardizing `metadataBase`.

### Verified
- Extensively tested the Booking Engine (capacity limits, lunch breaks, single-day overrides, concurrency).
- Validated all Admin CRM routes, role-based protection, and data handling functions.

---

## [0.9.3] - 2026-07-06

### Added
- Created `src/app/terms-and-policies/page.tsx` as a centralized legal center with an accordion interface.
- Added `business` and `social` configuration objects to `src/lib/config.ts` for dynamic data population.

### Changed
- Refactored `src/components/Footer.tsx` into a 4-column layout pulling dynamically from configuration.
- Consolidated Privacy, Cookie, Terms, Refund, and Disclaimer policies into the new Legal Center route.
- Updated footer bottom bar links to point exclusively to `/terms-and-policies` and Admin Login.
- Removed hardcoded business emails, phone numbers, and working hours from UI components.

### Fixed
- Improved footer responsiveness across mobile, tablet, and desktop views.
- Upgraded footer accessibility with proper ARIA attributes, semantic tags, and keyboard-friendly navigation.

### Removed
- Removed clutter of individual policy links from the footer to improve UX and visual hierarchy. (Note: original policy pages remain for SEO/backward compatibility).
