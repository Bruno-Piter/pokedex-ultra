"use client";

import { useEffect, useRef } from "react";
import { POKEBALL_SHAPES } from "@/components/brand/pokeball";

let dragging = false;
/** The ball is being dragged: the page jumps far at every step. */
export const isRailDragging = () => dragging;

/**
 * Scrollbar of the page: a Poké Ball that runs along the right side of the
 * device, between the header and the dock (styles/shell.css). The ball can be
 * dragged, and with a mouse a click anywhere on the rail takes it there. A
 * finger on a phone has to start on the ball: the rest of the edge scrolls
 * the page.
 */
export function ScrollRail() {
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rail = railRef.current;
    const ball = rail?.firstElementChild;
    if (!rail || !ball) return;
    const page = document.documentElement;
    const range = () => page.scrollHeight - window.innerHeight;

    const update = () => {
      const max = range();
      rail.toggleAttribute("data-scrollable", max > 1);
      // While dragging, the ball is already where the pointer is.
      if (!dragging) place(max > 1 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const place = (progress: number) => rail.style.setProperty("--progress", progress.toFixed(5));

    /** Distance from the pointer to the top of the ball while dragging. */
    let grip = 0;
    const follow = (event: PointerEvent) => {
      if (!dragging) return;
      const box = rail.getBoundingClientRect();
      const travel = box.height - ball.getBoundingClientRect().height;
      const progress = Math.min(1, Math.max(0, (event.clientY - box.top - grip) / travel));
      place(progress);
      window.scrollTo({ top: progress * range(), behavior: "instant" });
    };
    const grab = (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary) return;
      event.preventDefault();
      const box = ball.getBoundingClientRect();
      const onBall = event.target instanceof Node && ball.contains(event.target);
      grip = onBall ? event.clientY - box.top : box.height / 2;
      dragging = true;
      rail.setPointerCapture(event.pointerId);
      rail.toggleAttribute("data-dragging", true);
      follow(event);
    };
    const release = () => {
      dragging = false;
      rail.removeAttribute("data-dragging");
    };

    update();
    // The page grows and shrinks with its content.
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    rail.addEventListener("pointerdown", grab);
    rail.addEventListener("pointermove", follow);
    rail.addEventListener("pointerup", follow);
    rail.addEventListener("lostpointercapture", release);
    return () => {
      release();
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      rail.removeEventListener("pointerdown", grab);
      rail.removeEventListener("pointermove", follow);
      rail.removeEventListener("pointerup", follow);
      rail.removeEventListener("lostpointercapture", release);
    };
  }, []);

  return (
    <div ref={railRef} className="scroll-rail">
      <div className="scroll-thumb">
        <svg viewBox="0 0 100 100" className="scroll-ball">
          <circle cx="50" cy="50" r="50" fill="var(--ball-line)" />
          <path fill="var(--ball-top)" d={POKEBALL_SHAPES.top} />
          <path fill="var(--ball-bottom)" d={POKEBALL_SHAPES.bottom} />
          <path fill="#fff" fillOpacity="0.45" d={POKEBALL_SHAPES.gloss} />
          <circle cx="50" cy="50" r="14.5" fill="var(--ball-lens)" />
        </svg>
      </div>
    </div>
  );
}
