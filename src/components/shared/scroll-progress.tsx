"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/**
 * Continuous scroll progress indicator pinned to the top viewport edge.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#FF4D1C] via-[#FF7A18] to-[#FFD875] shadow-[0_0_14px_rgba(255,122,24,0.85)]"
    />
  );
}
