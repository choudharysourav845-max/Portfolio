import { useEffect, useRef } from "react";
import { FiArrowUpRight, FiLink2, FiMove } from "react-icons/fi";
import "./CustomCursor.css";

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export default function CustomCursor() {
  const cursorRef = useRef(null);
  const pointerRef = useRef(null);
  const ringRef = useRef(null);
  const rippleRef = useRef(null);
  const particlesRef = useRef([]);

  useEffect(() => {
    const cursor = cursorRef.current;
    const pointer = pointerRef.current;
    const ring = ringRef.current;
    const ripple = rippleRef.current;
    const particles = particlesRef.current;
    if (!cursor || !pointer || !ring || !ripple) return undefined;

    const finePointer = window.matchMedia("(any-hover: hover) and (any-pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    const trail = particles.map(() => ({ x: 0, y: 0 }));
    let enabled = false;
    let visible = false;
    let hasPointer = false;
    let frame = null;
    let trailTimer = null;
    let pointerX = 0;
    let pointerY = 0;
    let ringX = 0;
    let ringY = 0;
    let ringTargetX = 0;
    let ringTargetY = 0;
    let hoverTarget = null;

    const clearState = () => {
      cursor.classList.remove(
        "is-visible",
        "is-button",
        "is-link",
        "is-project",
        "is-drag",
        "is-trailing",
      );
      hoverTarget = null;
      if (trailTimer !== null) window.clearTimeout(trailTimer);
      trailTimer = null;
    };

    const setEnabled = () => {
      enabled = finePointer.matches && !reducedMotion.matches;
      if (!enabled) {
        root.classList.remove("has-premium-cursor");
        visible = false;
        hasPointer = false;
        clearState();
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
      }
    };

    const getTarget = (target) => {
      if (!(target instanceof Element)) return null;
      const project = target.closest(".luxury-project-card");
      if (project) return { element: project, type: "project" };
      const drag = target.closest("[draggable='true'], [data-cursor-drag]");
      if (drag) return { element: drag, type: "drag" };
      const button = target.closest("button, [role='button']");
      if (button) return { element: button, type: "button" };
      const link = target.closest("a");
      return link ? { element: link, type: "link" } : null;
    };

    const draw = () => {
      frame = null;
      if (!enabled || !visible) return;

      ringX += (ringTargetX - ringX) * 0.18;
      ringY += (ringTargetY - ringY) * 0.18;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;

      let remaining = Math.hypot(ringTargetX - ringX, ringTargetY - ringY);
      trail.forEach((particle, index) => {
        const leader = index === 0 ? { x: pointerX, y: pointerY } : trail[index - 1];
        particle.x += (leader.x - particle.x) * (0.38 - index * 0.035);
        particle.y += (leader.y - particle.y) * (0.38 - index * 0.035);
        particles[index]?.style.setProperty(
          "transform",
          `translate3d(${particle.x}px, ${particle.y}px, 0) translate(-50%, -50%)`,
        );
        remaining = Math.max(remaining, Math.hypot(leader.x - particle.x, leader.y - particle.y));
      });

      if (remaining > 0.18) frame = requestAnimationFrame(draw);
      else {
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
      const type = hoverTarget?.type;
      cursor.classList.toggle("is-button", type === "button");
      cursor.classList.toggle("is-link", type === "link");
      cursor.classList.toggle("is-project", type === "project");
      cursor.classList.toggle("is-drag", type === "drag");
    };

    const handlePointerMove = (event) => {
      if (!enabled || event.pointerType === "touch") return;
      visible = true;
      pointerX = event.clientX;
      pointerY = event.clientY;
      pointer.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
      updateHover(event.target);

      ringTargetX = pointerX;
      ringTargetY = pointerY;
      if (hoverTarget && ["button", "link"].includes(hoverTarget.type)) {
        const bounds = hoverTarget.element.getBoundingClientRect();
        ringTargetX += clamp((bounds.left + bounds.width / 2 - pointerX) * 0.12, -5, 5);
        ringTargetY += clamp((bounds.top + bounds.height / 2 - pointerY) * 0.12, -5, 5);
      }

      if (!hasPointer) {
        ringX = ringTargetX;
        ringY = ringTargetY;
        trail.forEach((particle) => {
          particle.x = pointerX;
          particle.y = pointerY;
        });
        hasPointer = true;
      }

      cursor.classList.add("is-visible", "is-trailing");
      root.classList.add("has-premium-cursor");
      if (trailTimer !== null) window.clearTimeout(trailTimer);
      trailTimer = window.setTimeout(() => cursor.classList.remove("is-trailing"), 150);
      scheduleDraw();
    };

    const handlePointerOut = (event) => {
      if (!enabled || event.relatedTarget) return;
      visible = false;
      clearState();
      root.classList.remove("has-premium-cursor");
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
      root.classList.remove("has-premium-cursor");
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
      if (trailTimer !== null) window.clearTimeout(trailTimer);
      if (frame !== null) cancelAnimationFrame(frame);
      root.classList.remove("has-premium-cursor");
    };
  }, []);

  return (
    <div className="premium-cursor" ref={cursorRef} aria-hidden="true">
      <span className="premium-cursor__pointer" ref={pointerRef}>
        <svg viewBox="0 0 18 22" focusable="false">
          <path d="M1.4 1.2v16.4l4.1-4.1 3.1 7 3.1-1.4-3.2-6.9h6.2L1.4 1.2Z" />
        </svg>
        <i />
      </span>
      {Array.from({ length: 4 }, (_, index) => (
        <span
          className={`premium-cursor__particle premium-cursor__particle--${index + 1}`}
          key={index}
          ref={(element) => { particlesRef.current[index] = element; }}
        />
      ))}
      <span className="premium-cursor__ring" ref={ringRef}>
        <span className="premium-cursor__link"><FiLink2 /></span>
        <span className="premium-cursor__view">VIEW <FiArrowUpRight /></span>
        <span className="premium-cursor__drag"><FiMove /></span>
      </span>
      <span className="premium-cursor__ripple" ref={rippleRef} />
    </div>
  );
}
