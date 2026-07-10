"use client";

import { useRef, useState, ReactNode } from "react";
import { motion } from "framer-motion";
import { useBooking } from "./Booking/BookingContext";
import { useNavigation } from "@/hooks/useNavigation";

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  href?: string;
  variant?: "primary" | "secondary" | "outline" | "whatsapp";
  size?: "sm" | "md" | "lg";
  icon?: string;
  openBookingModal?: boolean;
}

export default function MagneticButton({
  children,
  className = "",
  onClick,
  href,
  variant = "primary",
  size = "md",
  icon,
  openBookingModal = false,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const booking = useBooking();
  const { navigate } = useNavigation();

  const handleMouse = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const { clientX, clientY } = e;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const x = (clientX - (left + width / 2)) * 0.2;
    const y = (clientY - (top + height / 2)) * 0.2;
    setPosition({ x, y });
  };

  const handleMouseLeave = () => setPosition({ x: 0, y: 0 });

  const variantStyles = {
    primary:
      "gradient-primary text-white shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30",
    secondary:
      "bg-secondary text-dark border border-primary/10 hover:border-primary/30 hover:bg-primary/5",
    outline:
      "bg-transparent text-primary border-2 border-primary hover:bg-primary hover:text-white",
    whatsapp:
      "bg-[#25D366] text-white shadow-lg shadow-[#25D366]/20 hover:shadow-xl hover:shadow-[#25D366]/30",
  };

  const sizeStyles = {
    sm: "px-5 py-2.5 text-sm gap-2",
    md: "px-7 py-3.5 text-base gap-2.5",
    lg: "px-9 py-4.5 text-lg gap-3",
  };



  const commonProps = {
    ref,
    onMouseMove: handleMouse,
    onMouseLeave: handleMouseLeave,
    className: "inline-block",
  };

  const buttonClass = `
    inline-flex items-center justify-center font-semibold rounded-full
    transition-all duration-300 cursor-pointer
    ${variantStyles[variant]}
    ${sizeStyles[size]}
    ${className}
  `;

  const handleClick = (e: React.MouseEvent) => {
    if (openBookingModal && booking) {
      e.preventDefault();
      booking.setIsOpen(true);
    } else if (onClick) {
      onClick();
    } else if (href) {
      e.preventDefault();
      navigate(href);
    }
  };

  return (
    <motion.div
      {...commonProps}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: "spring", stiffness: 350, damping: 15 }}
    >
      {href && !openBookingModal ? (
        <a
          href={href}
          target={href.startsWith("http") || href.startsWith("https") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
          className={buttonClass}
          onClick={handleClick}
        >
          {icon && <i className={`bi bi-${icon}`} />}
          {children}
        </a>
      ) : (
        <button className={buttonClass} onClick={handleClick}>
          {icon && <i className={`bi bi-${icon}`} />}
          {children}
        </button>
      )}
    </motion.div>
  );
}
