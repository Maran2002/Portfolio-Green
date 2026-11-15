import { useCallback, useEffect, useRef } from "react";
import { useMotionValue } from "framer-motion";

export function useCarouselAutoplay({ container, enabled, interval, onAdvance }) {
  const elapsed = useRef(0);
  const progress = useMotionValue(0);

  const reset = useCallback(() => {
    elapsed.current = 0;
    progress.set(0);
  }, [progress]);

  useEffect(() => {
    if (!enabled || !container.current) return;

    let frame = 0;
    let previousTime = null;
    let inView = false;

    function tick(time) {
      frame = 0;
      if (document.hidden || !inView) {
        previousTime = null;
        return;
      }

      if (previousTime !== null) elapsed.current += time - previousTime;
      previousTime = time;

      if (elapsed.current >= interval) {
        reset();
        onAdvance();
      } else {
        progress.set(elapsed.current / interval);
      }

      frame = requestAnimationFrame(tick);
    }

    function syncClock() {
      if (inView && !document.hidden) {
        if (!frame) frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        previousTime = null;
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.15;
      syncClock();
    }, { threshold: 0.15 });
    observer.observe(container.current);
    document.addEventListener("visibilitychange", syncClock);

    return () => {
      inView = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncClock);
    };
  }, [container, enabled, interval, onAdvance, progress, reset]);

  return { progress, reset };
}
