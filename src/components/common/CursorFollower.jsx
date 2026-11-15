import { useEffect, useRef } from "react";
import gsap from "gsap";

const interactive = "a, button, [role='button'], input, textarea, select, label";

export default function CursorFollower() {
  const dotRef = useRef(null);
  const trailerRef = useRef(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let stop;

    function update() {
      stop?.();
      if (!desktop.matches) return;

      const dot = dotRef.current;
      const trailer = trailerRef.current;
      const dotX = gsap.quickTo(dot, "x", { duration: 0.06 });
      const dotY = gsap.quickTo(dot, "y", { duration: 0.06 });
      const trailerX = gsap.quickTo(trailer, "x", { duration: 0.4 });
      const trailerY = gsap.quickTo(trailer, "y", { duration: 0.4 });
      const onMove = ({ clientX, clientY }) => {
        dotX(clientX);
        dotY(clientY);
        trailerX(clientX);
        trailerY(clientY);
      };

      function onHover({ target, relatedTarget }) {
        const hovered = target instanceof Element && target.closest(interactive);
        const previous = relatedTarget instanceof Element && relatedTarget.closest(interactive);
        if (Boolean(hovered) === Boolean(previous)) return;
        gsap.to(trailer, { scale: hovered ? 1.8 : 1, duration: 0.25, overwrite: "auto" });
        gsap.to(dot, { scale: hovered ? 0 : 1, duration: 0.2, overwrite: "auto" });
      }

      window.addEventListener("mousemove", onMove, { passive: true });
      document.addEventListener("pointerover", onHover, { passive: true });
      stop = () => {
        window.removeEventListener("mousemove", onMove);
        document.removeEventListener("pointerover", onHover);
        gsap.killTweensOf([dot, trailer]);
        stop = undefined;
      };
    }

    update();
    desktop.addEventListener("change", update);
    return () => {
      stop?.();
      desktop.removeEventListener("change", update);
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="cursor-dot hidden lg:block" aria-hidden="true" />
      <div ref={trailerRef} className="cursor-trailer hidden lg:block" aria-hidden="true" />
    </>
  );
}
