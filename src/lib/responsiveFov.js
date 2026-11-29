/**
 * Computes a responsive vertical FOV so narrow portrait screens (mobile)
 * preserve horizontal framing instead of cropping 3D scenes.
 */
export function getResponsiveFov(baseFov, aspect, maxFov = 88) {
  if (!aspect || aspect >= 1) return baseFov;
  const rad = (baseFov * Math.PI) / 180;
  const refAspect = 1.15;
  const vFov = (2 * Math.atan((Math.tan(rad / 2) * refAspect) / Math.max(0.45, aspect)) * 180) / Math.PI;
  return Math.min(maxFov, Math.max(baseFov, vFov));
}
