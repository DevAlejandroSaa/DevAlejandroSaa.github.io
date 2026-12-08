let activeRafId: number | null = null;
let cleanupListeners: (() => void) | null = null;

function cancelActiveScroll(): void {
  if (activeRafId !== null) {
    cancelAnimationFrame(activeRafId);
    activeRafId = null;
  }
  if (cleanupListeners) {
    cleanupListeners();
    cleanupListeners = null;
  }
  document.documentElement.style.scrollBehavior = '';
}

export function smoothScrollToY(targetY: number): void {
  cancelActiveScroll();

  const startY = window.scrollY;
  const distance = targetY - startY;
  const absDistance = Math.abs(distance);
  if (absDistance < 2) return;

  // Duración equilibrada (480ms - 1100ms) con inicio inmediato y frenado suave (easeOutCubic)
  const duration = Math.min(1100, Math.max(480, Math.round(absDistance * 0.25)));

  const htmlEl = document.documentElement;
  htmlEl.style.scrollBehavior = 'auto';

  const onUserInterrupt = () => cancelActiveScroll();
  window.addEventListener('wheel', onUserInterrupt, { passive: true, once: true });
  window.addEventListener('touchstart', onUserInterrupt, { passive: true, once: true });
  cleanupListeners = () => {
    window.removeEventListener('wheel', onUserInterrupt);
    window.removeEventListener('touchstart', onUserInterrupt);
  };

  let startTime: number | null = null;
  const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

  function step(timestamp: number) {
    if (startTime === null) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const progress = Math.min(elapsed / duration, 1);
    window.scrollTo(0, startY + distance * easeOutCubic(progress));

    if (progress < 1) {
      activeRafId = requestAnimationFrame(step);
    } else {
      cancelActiveScroll();
    }
  }

  activeRafId = requestAnimationFrame(step);
}
