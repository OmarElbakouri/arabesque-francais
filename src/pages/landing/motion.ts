/** Fade-and-rise on first scroll into view; framer-motion skips it under prefers-reduced-motion via MotionConfig. */
export const rise = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: .5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
};
