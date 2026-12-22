'use client';

import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';

/**
 * Re-mounts on every navigation, giving each page the same gentle entrance the
 * old hash router had. The home page has no vertical offset because its hero
 * is full-bleed under the floating navbar; other pages clear the navbar.
 */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === '/';

  return (
    <motion.div
      initial={isHome ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={isHome ? { opacity: 1 } : { opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={isHome ? undefined : 'pt-20 sm:pt-24'}
    >
      {children}
    </motion.div>
  );
}
