import { useEffect } from "react";

export function useSectionReveal(ref, { target, y = 22, stagger = 0, start = "top 90%" } = {}) {
  useEffect(() => {
    const section = ref.current;
    if (!section || !window.IntersectionObserver || !Element.prototype.animate) return;
    if (window.matchMedia("(max-width: 767px), (prefers-reduced-motion: reduce)").matches) return;

    const elements = target ? [...section.querySelectorAll(target)] : [section];
    if (!elements.length) return;

    const animations = new Set();
    const startPercent = Number.parseFloat(start.split(" ")[1]) || 90;
    const observer = new IntersectionObserver((entries) => {
      let index = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (entry.target.matches(":focus-within")) continue;

        const animation = entry.target.animate([
          { opacity: 0.45, translate: `0 ${y}px` },
          { opacity: 1, translate: "0 0" },
        ], {
          duration: 420,
          delay: Math.min(160, index * stagger * 1000),
          easing: "cubic-bezier(.22, 1, .36, 1)",
          fill: "backwards",
        });
        index += 1;
        animations.add(animation);
        animation.onfinish = () => animations.delete(animation);
      }
    }, { rootMargin: `0px 0px ${startPercent - 100}% 0px` });

    elements.forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      animations.forEach((animation) => animation.cancel());
    };
  }, [ref, target, y, stagger, start]);
}
