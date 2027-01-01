import { useEffect, useRef } from "react";
import { FiArrowUpRight, FiLink2, FiMove } from "react-icons/fi";
import "./CustomCursor.css";

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export default function CustomCursor() {
  const cursorRef = useRef(null);
  const crosshairRef = useRef(null);
  const ringRef = useRef(null);
  const rippleRef = useRef(null);
  const trailPathRef = useRef(null);
  const trailGradientRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const crosshair = crosshairRef.current;
    const ring = ringRef.current;
    const ripple = rippleRef.current;
    const trailPath = trailPathRef.current;
    const trailGradient = trailGradientRef.current;
    if (!cursor || !crosshair || !ring || !ripple || !trailPath || !trailGradient) return undefined;

    const finePointer = window.matchMedia("(any-hover: hover) and (any-pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    const trail = [];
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
      const button = target.closest(
        "button, [role='button'], .luxury-primary-button, .luxury-outline-button, .luxury-nav-button",
      );
      if (button) return { element: button, type: "button" };
      const link = target.closest("a");
      return link ? { element: link, type: "link" } : null;
    };

    const addTrailSegment = (fromX, fromY, toX, toY) => {
      const distance = Math.hypot(toX - fromX, toY - fromY);
      if (distance < 0.7) return;
      const steps = Math.max(1, Math.ceil(distance / 5));
      for (let step = 1; step <= steps; step += 1) {
        const progress = step / steps;
        trail.unshift({
          x: fromX + (toX - fromX) * progress,
          y: fromY + (toY - fromY) * progress,
        });
      }

      let length = 0;
      for (let index = 1; index < trail.length; index += 1) {
        const newer = trail[index - 1];
        const older = trail[index];
        const segment = Math.hypot(older.x - newer.x, older.y - newer.y);
        if (length + segment > 190) {
          const ratio = (190 - length) / segment;
          trail[index] = {
            x: newer.x + (older.x - newer.x) * ratio,
            y: newer.y + (older.y - newer.y) * ratio,
          };
          trail.length = index + 1;
          return;
        }
        length += segment;
      }
    };

    const makeEdge = (points) => {
      if (points.length < 2) return "";
      let edge = `M ${points[0].x} ${points[0].y}`;
      for (let index = 1; index < points.length - 1; index += 1) {
        const current = points[index];
        const next = points[index + 1];
        edge += ` Q ${current.x} ${current.y} ${(current.x + next.x) / 2} ${(current.y + next.y) / 2}`;
      }
      const last = points[points.length - 1];
      return `${edge} L ${last.x} ${last.y}`;
    };

    const drawTrail = () => {
      if (trail.length < 2) {
        trailPath.setAttribute("d", "");
        return;
      }

      const left = [];
      const right = [];
      const lengths = [0];
      let totalLength = 0;
      for (let index = 1; index < trail.length; index += 1) {
        totalLength += Math.hypot(
          trail[index].x - trail[index - 1].x,
          trail[index].y - trail[index - 1].y,
        );
        lengths.push(totalLength);
      }

      trail.forEach((point, index) => {
        const previous = trail[Math.max(index - 1, 0)];
        const next = trail[Math.min(index + 1, trail.length - 1)];
        const tangentX = next.x - previous.x;
        const tangentY = next.y - previous.y;
        const tangentLength = Math.hypot(tangentX, tangentY) || 1;
        const progress = lengths[index] / Math.max(totalLength, 1);
        const halfWidth = 0.08 + 1.72 * Math.pow(Math.max(0, 1 - progress), 0.8);
        const normalX = -tangentY / tangentLength;
        const normalY = tangentX / tangentLength;
        left.push({ x: point.x + normalX * halfWidth, y: point.y + normalY * halfWidth });
        right.push({ x: point.x - normalX * halfWidth, y: point.y - normalY * halfWidth });
      });

      let shape = makeEdge(left);
      const rightEnd = right[right.length - 1];
      shape += ` L ${rightEnd.x} ${rightEnd.y}`;
      for (let index = right.length - 2; index > 0; index -= 1) {
        const current = right[index];
        const previous = right[index - 1];
        shape += ` Q ${current.x} ${current.y} ${(current.x + previous.x) / 2} ${(current.y + previous.y) / 2}`;
      }
      shape += ` L ${right[0].x} ${right[0].y} Z`;
      trailPath.setAttribute("d", shape);
      trailGradient.setAttribute("x1", `${pointerX}`);
      trailGradient.setAttribute("y1", `${pointerY}`);
      trailGradient.setAttribute("x2", `${trail[trail.length - 1].x}`);
      trailGradient.setAttribute("y2", `${trail[trail.length - 1].y}`);
    };

    const draw = () => {
      frame = null;
      if (!enabled || !visible) return;
      ringX += (ringTargetX - ringX) * 0.18;
      ringY += (ringTargetY - ringY) * 0.18;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      drawTrail();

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
      const type = hoverTarget?.type;
      cursor.classList.toggle("is-button", type === "button");
      cursor.classList.toggle("is-link", type === "link");
      cursor.classList.toggle("is-project", type === "project");
      cursor.classList.toggle("is-drag", type === "drag");
    };

    const handlePointerMove = (event) => {
      if (!enabled || event.pointerType === "touch") return;
      const previousX = pointerX;
      const previousY = pointerY;
      const hadPointer = hasPointer;
      visible = true;
      pointerX = event.clientX;
      pointerY = event.clientY;
      crosshair.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;
      if (hadPointer) addTrailSegment(previousX, previousY, pointerX, pointerY);
      else trail.splice(0, trail.length, { x: pointerX, y: pointerY });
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
        hasPointer = true;
      }

      cursor.classList.add("is-visible", "is-trailing");
      if (trailTimer !== null) window.clearTimeout(trailTimer);
      trailTimer = window.setTimeout(() => cursor.classList.remove("is-trailing"), 80);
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
      if (trailTimer !== null) window.clearTimeout(trailTimer);
      if (frame !== null) cancelAnimationFrame(frame);
      root.classList.remove("has-premium-cursor");
    };
  }, []);

  return (
    <div className="premium-cursor" ref={cursorRef} aria-hidden="true">
      <span className="premium-cursor__crosshair" ref={crosshairRef} />
      <svg className="premium-cursor__trail" aria-hidden="true">
        <defs>
          <linearGradient
            id="premium-cursor-trail-gradient"
            ref={trailGradientRef}
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFD2B5" stopOpacity="0.92" />
            <stop offset="52%" stopColor="#DDA47E" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#DDA47E" stopOpacity="0" />
          </linearGradient>
          <filter id="premium-cursor-trail-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.2" result="softGlow" />
            <feMerge>
              <feMergeNode in="softGlow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          ref={trailPathRef}
          fill="url(#premium-cursor-trail-gradient)"
          filter="url(#premium-cursor-trail-glow)"
        />
      </svg>
      <span className="premium-cursor__ring" ref={ringRef}>
        <span className="premium-cursor__link"><FiLink2 /></span>
        <span className="premium-cursor__view">VIEW <FiArrowUpRight /></span>
        <span className="premium-cursor__drag"><FiMove /></span>
      </span>
      <span className="premium-cursor__ripple" ref={rippleRef} />
    </div>
  );
}
