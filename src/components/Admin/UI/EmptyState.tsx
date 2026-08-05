"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { slideUp } from "./motion";

interface EmptyStateAction {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
}

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  action?: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
  compact?: boolean;
}

export default function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  compact = false,
}: EmptyStateProps) {
  return (
    <motion.div
      variants={slideUp}
      initial="initial"
      animate="animate"
      className={`flex flex-col items-center justify-center text-center ${compact ? 'py-8' : 'py-16'}`}
    >
      {/* Icon Illustration */}
      <div className={`${compact ? 'w-14 h-14 text-2xl mb-3' : 'w-20 h-20 text-4xl mb-5'} bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex items-center justify-center`}>
        <i className={`bi ${icon} text-gray-300`}></i>
      </div>

      {/* Copy */}
      <h4 className={`font-bold text-dark font-[var(--font-heading)] ${compact ? 'text-base mb-1' : 'text-lg mb-2'}`}>
        {title}
      </h4>
      <p className={`text-text-muted max-w-sm leading-relaxed ${compact ? 'text-xs mb-4' : 'text-sm mb-6'}`}>
        {description}
      </p>

      {/* Actions */}
      {(action || secondaryAction) && (
        <div className="flex items-center gap-3">
          {action && (
            action.href ? (
              <Link
                href={action.href}
                className="px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-xl hover:bg-primary-dark transition-colors shadow-sm active:scale-[0.97]"
              >
                {action.label}
              </Link>
            ) : (
              <button
                onClick={action.onClick}
                className="px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-xl hover:bg-primary-dark transition-colors shadow-sm active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none"
              >
                {action.label}
              </button>
            )
          )}
          {secondaryAction && (
            secondaryAction.href ? (
              <Link
                href={secondaryAction.href}
                className="px-5 py-2.5 text-sm font-medium text-text-muted hover:text-dark hover:bg-gray-100 rounded-xl transition-colors"
              >
                {secondaryAction.label}
              </Link>
            ) : (
              <button
                onClick={secondaryAction.onClick}
                className="px-5 py-2.5 text-sm font-medium text-text-muted hover:text-dark hover:bg-gray-100 rounded-xl transition-colors active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 outline-none"
              >
                {secondaryAction.label}
              </button>
            )
          )}
        </div>
      )}
    </motion.div>
  );
}
