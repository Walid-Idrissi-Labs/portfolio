"use client";

import { memo, useCallback, useEffect, useRef } from "react";
import { cn } from "../../lib/utils";
import { animate, type AnimationPlaybackControls } from "motion/react";
import { isCoarsePointer, prefersReducedMotion } from "../../lib/device";

// One shared pointermove/scroll subscription for every card on the page,
// instead of one pair of listeners per card. Each card registers a callback
// and the dispatcher fans the event out.
type MoveListener = (e?: { x: number; y: number }) => void;
const listeners = new Set<MoveListener>();
let detachShared: (() => void) | null = null;

function subscribeToMoves(listener: MoveListener) {
  listeners.add(listener);
  if (!detachShared) {
    const onPointerMove = (e: PointerEvent) => {
      const point = { x: e.clientX, y: e.clientY };
      listeners.forEach((fn) => fn(point));
    };
    const onScroll = () => listeners.forEach((fn) => fn());
    document.body.addEventListener("pointermove", onPointerMove, { passive: true });
    // On touch devices the "last pointer position" is a stale tap, so every
    // scroll frame would re-aim the glow at nothing. Skip the scroll hook there.
    const followScroll = !isCoarsePointer();
    if (followScroll) window.addEventListener("scroll", onScroll, { passive: true });
    detachShared = () => {
      document.body.removeEventListener("pointermove", onPointerMove);
      if (followScroll) window.removeEventListener("scroll", onScroll);
      detachShared = null;
    };
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) detachShared?.();
  };
}

interface GlowingEffectProps {
  blur?: number;
  inactiveZone?: number;
  proximity?: number;
  spread?: number;
  variant?: "default" | "white";
  glow?: boolean;
  className?: string;
  disabled?: boolean;
  movementDuration?: number;
  borderWidth?: number;
}
const GlowingEffect = memo(
  ({
    blur = 0,
    inactiveZone = 0.7,
    proximity = 0,
    spread = 20,
    variant = "default",
    glow = false,
    className,
    movementDuration = 2,
    borderWidth = 1,
    disabled = true,
  }: GlowingEffectProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const lastPosition = useRef({ x: 0, y: 0 });
    const animationFrameRef = useRef<number>(0);
    const isVisibleRef = useRef(true);
    // The in-flight angle tween. It is stopped before a new one starts so
    // pointer moves never stack hundreds of concurrent animations per card.
    const controlsRef = useRef<AnimationPlaybackControls | null>(null);

    const handleMove = useCallback(
      (e?: MouseEvent | { x: number; y: number }) => {
        // Skip all measurement/animation work while the card is offscreen.
        if (!containerRef.current || !isVisibleRef.current) return;

        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }

        animationFrameRef.current = requestAnimationFrame(() => {
          const element = containerRef.current;
          if (!element) return;

          const { left, top, width, height } = element.getBoundingClientRect();
          const mouseX = e?.x ?? lastPosition.current.x;
          const mouseY = e?.y ?? lastPosition.current.y;

          if (e) {
            lastPosition.current = { x: mouseX, y: mouseY };
          }

          const center = [left + width * 0.5, top + height * 0.5];
          const distanceFromCenter = Math.hypot(
            mouseX - center[0],
            mouseY - center[1]
          );
          const inactiveRadius = 0.5 * Math.min(width, height) * inactiveZone;

          if (distanceFromCenter < inactiveRadius) {
            element.style.setProperty("--active", "0");
            return;
          }

          const isActive =
            mouseX > left - proximity &&
            mouseX < left + width + proximity &&
            mouseY > top - proximity &&
            mouseY < top + height + proximity;

          element.style.setProperty("--active", isActive ? "1" : "0");

          if (!isActive) return;

          const currentAngle =
            parseFloat(element.style.getPropertyValue("--start")) || 0;
          const targetAngle =
            (180 * Math.atan2(mouseY - center[1], mouseX - center[0])) /
              Math.PI +
            90;

          const angleDiff = ((targetAngle - currentAngle + 180) % 360) - 180;
          // Sub-degree changes are invisible; don't restart the tween for them.
          if (Math.abs(angleDiff) < 0.5) return;
          const newAngle = currentAngle + angleDiff;

          controlsRef.current?.stop();
          controlsRef.current = animate(currentAngle, newAngle, {
            duration: movementDuration,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: (value) => {
              element.style.setProperty("--start", String(value));
            },
          });
        });
      },
      [inactiveZone, proximity, movementDuration]
    );

    useEffect(() => {
      if (disabled || prefersReducedMotion()) return;

      const observer = new IntersectionObserver(([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
      });
      if (containerRef.current) observer.observe(containerRef.current);

      const unsubscribe = subscribeToMoves(handleMove);

      return () => {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        controlsRef.current?.stop();
        controlsRef.current = null;
        observer.disconnect();
        unsubscribe();
      };
    }, [handleMove, disabled]);

    return (
      <>
        <div
          className={cn(
            "pointer-events-none absolute -inset-px hidden rounded-[inherit] border opacity-0 transition-opacity",
            glow && "opacity-100",
            variant === "white" && "border-white",
            disabled && "block!"
          )}
        />
        <div
          ref={containerRef}
          style={
            {
              "--blur": `${blur}px`,
              "--spread": spread,
              "--start": "0",
              "--active": "0",
              "--glowingeffect-border-width": `${borderWidth}px`,
              "--repeating-conic-gradient-times": "5",
              "--gradient":
                variant === "white"
                  ? `repeating-conic-gradient(
                  from 236.84deg at 50% 50%,
                  var(--black),
                  var(--black) calc(25% / var(--repeating-conic-gradient-times))
                )`
                //   : `radial-gradient(circle, #dd7bbb 10%, #dd7bbb00 20%),
                // radial-gradient(circle at 40% 40%, #d79f1e 5%, #d79f1e00 15%),
                // radial-gradient(circle at 60% 60%, #5a922c 10%, #5a922c00 20%), 
                // radial-gradient(circle at 40% 60%, #4c7894 10%, #4c789400 20%),
                // repeating-conic-gradient(
                //   from 236.84deg at 50% 50%,
                //   #dd7bbb 0%,
                //   #d79f1e calc(25% / var(--repeating-conic-gradient-times)),
                //   #5a922c calc(50% / var(--repeating-conic-gradient-times)), 
                //   #4c7894 calc(75% / var(--repeating-conic-gradient-times)),
                //   #dd7bbb calc(100% / var(--repeating-conic-gradient-times))
                                  : `radial-gradient(circle, #F2E6D8 10%, #dd7bbb00 20%),
                radial-gradient(circle at 40% 40%, #c5becc 5%, #d79f1e00 15%),
                radial-gradient(circle at 60% 60%, #5c6a78 10%, #5a922c00 20%), 
                radial-gradient(circle at 40% 60%, #4c7894 10%, #4c789400 20%),
                repeating-conic-gradient(
                  from 236.84deg at 50% 50%,
                  #F2E6D8 0%,
                  #c5becc calc(25% / var(--repeating-conic-gradient-times)),
                  #5c6a78 calc(50% / var(--repeating-conic-gradient-times)), 
                  #4c7894 calc(75% / var(--repeating-conic-gradient-times)),
                  #F2E6D8 calc(100% / var(--repeating-conic-gradient-times))
                )`,
            } as React.CSSProperties
          }
          className={cn(
            "pointer-events-none absolute inset-0 rounded-[inherit] opacity-100 transition-opacity",
            glow && "opacity-100",
            blur > 0 && "blur-(--blur) ",
            className,
            disabled && "hidden!"
          )}
        >
          <div
            className={cn(
              "glow",
              "rounded-[inherit]",
              'after:content-[""] after:rounded-[inherit] after:absolute after:inset-[calc(-1*var(--glowingeffect-border-width))]',
              "after:[border:var(--glowingeffect-border-width)_solid_transparent]",
              // Viewport-anchored gradient only where a mouse can chase it. A
              // fixed background makes the browser repaint on every scroll
              // frame and drop its fast (compositor-only) scroll path for the
              // whole page, which is what phones need most.
              "after:[background:var(--gradient)] pointer-fine:after:bg-fixed",
              "after:opacity-(--active) after:transition-opacity after:duration-300",
              "after:[mask-clip:padding-box,border-box]",
              "after:mask-intersect",
              "after:mask-[linear-gradient(#0000,#0000),conic-gradient(from_calc((var(--start)-var(--spread))*1deg),#00000000_0deg,#fff,#00000000_calc(var(--spread)*2deg))]"
            )}
          />
        </div>
      </>
    );
  }
);

GlowingEffect.displayName = "GlowingEffect";

export { GlowingEffect };

