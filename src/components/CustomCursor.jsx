import { useEffect, useRef } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import "./CustomCursor.css";

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export default function CustomCursor() {
  const cursorRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const rippleRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const ripple = rippleRef.current;
    if (!cursor || !dot || !ring || !ripple) return undefined;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    let enabled = false;
    let visible = false;
    let frame = null;
    let pointerX = 0;
    let pointerY = 0;
    let ringX = 0;
    let ringY = 0;
    let ringTargetX = 0;
    let ringTargetY = 0;
    let hoverTarget = null;

    const clearState = () => {
      cursor.classList.remove("is-visible", "is-interactive", "is-project");
      hoverTarget = null;
    };

    const setEnabled = () => {
      enabled = finePointer.matches && !reducedMotion.matches;
      root.classList.toggle("has-premium-cursor", enabled);
      if (!enabled) {
        visible = false;
        clearState();
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
      }
    };

    const getTarget = (target) => {
      if (!(target instanceof Element)) return null;
      return target.closest(".luxury-project-card, a, button, [role='button']");
    };

    const draw = () => {
      frame = null;
      if (!enabled || !visible) return;

      ringX += (ringTargetX - ringX) * 0.18;
      ringY += (ringTargetY - ringY) * 0.18;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;

      if (Math.hypot(ringTargetX - ringX, ringTargetY - ringY) > 0.18) {
        frame = requestAnimationFrame(draw);
      } else {
        ringX = ringTargetX;
        ringY = ringTargetY;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
    };

    const scheduleDraw = () => {
      if (frame === null) frame = requestAnimationFrame(draw);
    };

    const updateHover = (target) => {
      hoverTarget = getTarget(target);
      const isProject = Boolean(hoverTarget?.matches(".luxury-project-card"));
      cursor.classList.toggle("is-interactive", Boolean(hoverTarget));
      cursor.classList.toggle("is-project", isProject);
    };

    const handlePointerMove = (event) => {
      if (!enabled || event.pointerType === "touch") return;
      visible = true;
      pointerX = event.clientX;
      pointerY = event.clientY;

      dot.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;
      updateHover(event.target);

      ringTargetX = pointerX;
      ringTargetY = pointerY;
      if (hoverTarget && !hoverTarget.matches(".luxury-project-card")) {
        const bounds = hoverTarget.getBoundingClientRect();
        ringTargetX += clamp((bounds.left + bounds.width / 2 - pointerX) * 0.12, -5, 5);
        ringTargetY += clamp((bounds.top + bounds.height / 2 - pointerY) * 0.12, -5, 5);
      }

      cursor.classList.add("is-visible");
      scheduleDraw();
    };

    const handlePointerOut = (event) => {
      if (!enabled || event.relatedTarget) return;
      visible = false;
      clearState();
    };

    const handlePointerDown = (event) => {
      if (!enabled || event.pointerType === "touch" || !visible) return;
      ripple.style.setProperty("--ripple-x", `${pointerX}px`);
      ripple.style.setProperty("--ripple-y", `${pointerY}px`);
      ripple.classList.remove("is-rippling");
      void ripple.offsetWidth;
      ripple.classList.add("is-rippling");
    };

    const handleBlur = () => {
      visible = false;
      clearState();
    };

    setEnabled();
    finePointer.addEventListener("change", setEnabled);
    reducedMotion.addEventListener("change", setEnabled);
    document.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerout", handlePointerOut);
    document.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("blur", handleBlur);

    return () => {
      finePointer.removeEventListener("change", setEnabled);
      reducedMotion.removeEventListener("change", setEnabled);
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerout", handlePointerOut);
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("blur", handleBlur);
      if (frame !== null) cancelAnimationFrame(frame);
      root.classList.remove("has-premium-cursor");
    };
  }, []);

  return (
    <div className="premium-cursor" ref={cursorRef} aria-hidden="true">
      <span className="premium-cursor__dot" ref={dotRef} />
      <span className="premium-cursor__ring" ref={ringRef}>
        <span className="premium-cursor__view">
          VIEW <FiArrowUpRight />
        </span>
      </span>
      <span className="premium-cursor__ripple" ref={rippleRef} />
    </div>
  );
}
