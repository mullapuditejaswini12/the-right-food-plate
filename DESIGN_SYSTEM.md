# Admin Panel Design System & Governance

This document establishes the canonical rules and interaction philosophy for the Admin Panel. Any future component or feature must adhere strictly to these principles to maintain visual consistency and a premium user experience. Consistency is considered a feature.

## 1. Core Principles
- **Predictability**: Interactions should behave identically across the application.
- **Premium Feel**: Every interaction must feel intentional, smooth, and elegant.
- **Motion with Purpose**: Motion should communicate state, context, or feedback. Never decorate.
- **Zero Drift**: No arbitrary Tailwind classes. Use the defined variables.

## 2. Design Tokens (`globals.css`)
We use a centralized token system to enforce consistency:
- **Spacing Scale**: `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `40px`, `48px`, `64px`. Do not use arbitrary padding or margins.
- **Border Radius**: Use `--radius` (24px), `--radius-sm` (16px), `--radius-xs` (12px).
- **Shadows**: Use `--shadow-card`, `--shadow-modal`, `--shadow-dropdown`, `--shadow-hover`.
- **Z-Index**:
  - `z-toast`: 10000
  - `z-modal`: 5000
  - `z-dropdown`: 4000
  - `z-sticky`: 3000

## 3. Motion Governance (`motion.ts`)
Before adding any animation, ask:
1. Why does this motion exist?
2. What state is it communicating?
3. Could the same result be achieved with less motion?

### Rules for Animation
- **GPU Only**: Never animate `width`, `height`, `margin`, `padding`, `top`, or `left`. Animate only `transform`, `opacity`, `scale`, `translate`, and `rotate`.
- **Reduced Motion**: All animations must respect `prefers-reduced-motion` using the `reducedMotionClass` or framer-motion defaults.
- **Easing Profiles**:
  - `easing.spring` for interactive elements (modals, dialogs, toasts).
  - `easing.enter`/`easing.exit` for page transitions.

## 4. Interaction Standardisation
All interactive components must behave as follows:

### Cards
- **Hover**: Lift slightly (`translate-y: -2px` or `-4px`) and increase shadow size.
- **Duration**: `150ms` to `200ms`.

### Buttons
- **Press**: Use `active:scale-[0.97]` via Framer Motion's `whileTap` or Tailwind for immediate tactile feedback.
- **Loading**: Maintain width to prevent layout shifts. Show spinner.
- **Feedback**: Prevent double clicks on submission buttons.
- **Focus**: Must use `focus-visible:ring-2` for accessibility.

### Dialogs & Modals
- **Backdrop**: Should blur the background (`backdrop-blur`).
- **Entry**: Fade + scale up (`scaleIn` preset via framer-motion).
- **Exit**: Fade out + scale down.

### Drawers / Sidebars
- **Entry**: Slide in with opacity change. Consistent easing (`slideRight` preset).

### Tables
- **Rows**: Subtle background shift on hover.
- **Scroll**: Sticky headers where appropriate to maintain context.

## 5. Delight Moments
Tasteful motion is reserved to reinforce important user achievements. Avoid excessive celebration (no giant confetti blasts). Keep it subtle.
- *Examples*: Booking an appointment, creating a patient, completing a payment, generating an invoice.

## 6. Component Checklist
Whenever a new reusable component is created, the engineer must verify all of the following states:
- [ ] **Loading State** (Skeleton provided? No layout shift?)
- [ ] **Empty State** (Clear copy? Icon? CTA?)
- [ ] **Error State** (Clear recovery path?)
- [ ] **Disabled State** (Visually distinct?)
- [ ] **Keyboard Navigation** (Accessible via Tab/Enter/Esc?)
- [ ] **Mobile Layout** (No horizontal overflow?)
- [ ] **Tablet Layout** (Optimal spacing?)
- [ ] **Desktop Layout** (Optimal use of screen real estate?)
- [ ] **ARIA Labels** (Present on icon-only interactive elements?)
- [ ] **Focus State** (`focus-visible` present?)
- [ ] **Reduced Motion** (Respects OS preferences?)

## 7. Consistency Review Protocol
Before closing any future checkpoint or merging a feature, a visual QA pass must be executed:
- Verify Spacing and Typography scales.
- Verify consistent Hover and Active states.
- Verify Loading and Empty states.
- Verify Status Badges use the standard `<StatusBadge>` component.
- Confirm zero visual drift between pages. No clipped text, layout shifts, or console warnings.
