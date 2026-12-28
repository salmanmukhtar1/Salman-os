/** The approved 768px breakpoint, for behaviour that CSS alone cannot express. */
export function isMobile() {
  return !window.matchMedia('(width >= 768px)').matches
}
