'use client';

import { motion } from 'motion/react';

interface VanvitaLogoProps {
  size?: number;
  inverted?: boolean;
  showWordmark?: boolean;
  className?: string;
}

/**
 * Vanvita Emblem & Signature Brand Identity:
 * Features the sculptural burgundy-rose Fibonacci spiral emblem in
 * Brand Burgundy (#752D43) and Warm Ivory (#FAF6F3).
 */
export function VanvitaLogo({
  size = 32,
  inverted = false,
  showWordmark = false,
  className = '',
}: VanvitaLogoProps) {
  if (showWordmark) {
    return (
      <img
        src={inverted ? '/vanvita-logo-full-light.png?v=2' : '/vanvita-logo-full.png?v=2'}
        alt="VANVITA Wellbeing"
        style={{ height: size, width: 'auto' }}
        className={`object-contain shrink-0 ${className}`}
      />
    );
  }

  return (
    <motion.img
      src={inverted ? '/vanvita-emblem-light.png?v=2' : '/vanvita-emblem.png?v=2'}
      alt="Vanvita Emblem"
      style={{ height: size, width: 'auto' }}
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className={`object-contain shrink-0 ${className}`}
    />
  );
}
