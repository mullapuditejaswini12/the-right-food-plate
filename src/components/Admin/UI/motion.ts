/**
 * Admin UI Motion System
 * 
 * Unified animation tokens for the entire admin panel.
 * Every animation in the app should reference these constants
 * to ensure visual consistency.
 * 
 * Philosophy: Motion communicates state, never decorates.
 * All animations use transform/opacity only (GPU-accelerated).
 */

import { Variants, Transition } from "framer-motion";

// ─── Timing ─────────────────────────────────────────────
export const duration = {
  fast: 0.15,
  normal: 0.2,
  slow: 0.3,
  page: 0.35,
} as const;

// ─── Easing ─────────────────────────────────────────────
export const easing = {
  default: [0.25, 0.1, 0.25, 1.0] as [number, number, number, number],
  enter: [0.0, 0.0, 0.2, 1.0] as [number, number, number, number],
  exit: [0.4, 0.0, 1.0, 1.0] as [number, number, number, number],
  spring: { type: "spring" as const, stiffness: 400, damping: 30 },
  springGentle: { type: "spring" as const, stiffness: 300, damping: 25 },
};

// ─── Transitions ────────────────────────────────────────
export const transition: Record<string, Transition> = {
  fast: { duration: duration.fast, ease: easing.default },
  normal: { duration: duration.normal, ease: easing.default },
  slow: { duration: duration.slow, ease: easing.default },
  spring: easing.spring,
  springGentle: easing.springGentle,
  page: { duration: duration.page, ease: easing.enter },
};

// ─── Variant Presets ────────────────────────────────────

/** Fade in/out */
export const fadeIn: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: transition.normal },
  exit: { opacity: 0, transition: transition.fast },
};

/** Slide up on entry (page/card level) */
export const slideUp: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: transition.page },
  exit: { opacity: 0, y: -8, transition: transition.fast },
};

/** Scale in (modals/dialogs) */
export const scaleIn: Variants = {
  initial: { opacity: 0, scale: 0.96, y: 8 },
  animate: { opacity: 1, scale: 1, y: 0, transition: easing.springGentle },
  exit: { opacity: 0, scale: 0.96, y: 8, transition: transition.fast },
};

/** Backdrop overlay */
export const backdrop: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: transition.normal },
  exit: { opacity: 0, transition: transition.fast },
};

/** Slide from right (drawers/sidebars) */
export const slideRight: Variants = {
  initial: { opacity: 0, x: 24 },
  animate: { opacity: 1, x: 0, transition: easing.springGentle },
  exit: { opacity: 0, x: 24, transition: transition.fast },
};

/** Stagger children (list animations) */
export const staggerContainer: Variants = {
  animate: {
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.02,
    },
  },
};

export const staggerItem: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: transition.normal },
};

/** Table row animation */
export const tableRow: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: transition.fast },
  exit: { opacity: 0, x: -12, transition: transition.fast },
};

/** Toast notification */
export const toastVariant: Variants = {
  initial: { opacity: 0, x: 40, scale: 0.95 },
  animate: { opacity: 1, x: 0, scale: 1, transition: easing.spring },
  exit: { opacity: 0, x: 40, scale: 0.95, transition: transition.fast },
};

/** Dropdown & Tooltip Menu */
export const dropdownVariant: Variants = {
  initial: { opacity: 0, scale: 0.95, y: -4 },
  animate: { opacity: 1, scale: 1, y: 0, transition: transition.fast },
  exit: { opacity: 0, scale: 0.95, y: -4, transition: { duration: 0.1 } },
};

/** Accordion expand/collapse */
export const accordionVariant: Variants = {
  initial: { opacity: 0, height: 0 },
  animate: { opacity: 1, height: "auto", transition: transition.normal },
  exit: { opacity: 0, height: 0, transition: transition.fast },
};

/** Success/Error states (micro-animations) */
export const successPop: Variants = {
  initial: { scale: 0.8, opacity: 0 },
  animate: { scale: 1, opacity: 1, transition: easing.spring },
};

export const errorShake: Variants = {
  animate: { x: [-4, 4, -4, 4, 0], transition: { duration: 0.4 } },
};

/** Empty State appearance */
export const emptyStateVariant: Variants = {
  initial: { opacity: 0, scale: 0.98, y: 4 },
  animate: { opacity: 1, scale: 1, y: 0, transition: transition.normal },
};

// ─── Tap / Hover ────────────────────────────────────────

/** Standard interactive button feedback */
export const buttonTap = {
  whileTap: { scale: 0.97 },
  transition: easing.spring,
};

/** Card hover elevation effect */
export const cardHover = {
  whileHover: { y: -2, transition: transition.fast },
};

// ─── Reduced Motion ─────────────────────────────────────

/**
 * CSS class to apply: add `motion-reduce:transition-none motion-reduce:animate-none`
 * to Tailwind classes. Framer Motion automatically respects
 * `prefers-reduced-motion` via the `useReducedMotion` hook.
 */
export const reducedMotionClass = "motion-reduce:transition-none motion-reduce:animate-none";
