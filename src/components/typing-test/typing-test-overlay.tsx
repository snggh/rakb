"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { TypingTest } from "./typing-test";

type TypingTestOverlayProps = {
  onClose: () => void;
};

/** The reveal's frames: a circle growing out of `opener`, or a plain fade with reduced motion. */
function revealFrames(opener: Element | null): Keyframe[] {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return [{ opacity: 0 }, { opacity: 1 }];
  const box = opener?.getBoundingClientRect();
  const at = box ? `${box.left + box.width / 2}px ${box.top + box.height / 2}px` : "50% 50%";
  // 150% reaches the far corner from any point on screen.
  return [{ clipPath: `circle(0% at ${at})` }, { clipPath: `circle(150% at ${at})` }];
}

/**
 * The typing test full screen, for when the homepage mascot gives up its
 * secret. It opens out of the mascot and closes back into it. Loaded on demand
 * (see `hero-mascot.tsx`), so it is only ever rendered on the client and can
 * portal straight into `document.body`.
 */
export function TypingTestOverlay({ onClose }: TypingTestOverlayProps) {
  const titleId = useId();
  const screenRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<Animation | null>(null);
  // Read during the first render, before the test takes focus.
  const [opener] = useState(() => document.activeElement);

  useLayoutEffect(() => {
    const reveal = screenRef.current?.animate(revealFrames(opener), {
      duration: 450,
      easing: "cubic-bezier(0.77, 0, 0.175, 1)",
      fill: "both",
    });
    revealRef.current = reveal ?? null;
    return () => reveal?.cancel();
  }, [opener]);

  // Runs the same animation backwards from wherever it is, so closing halfway through opening works.
  const close = useCallback(() => {
    const reveal = revealRef.current;
    if (!reveal) return onClose();
    if (reveal.playbackRate < 0) return;
    reveal.playbackRate = 1.6;
    reveal.reverse();
    reveal.onfinish = onClose;
  }, [onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  useEffect(() => {
    const shell = document.querySelector<HTMLElement>(".site-shell");
    if (shell) shell.inert = true;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      if (shell) shell.inert = false;
      document.body.style.overflow = prev;
      if (opener instanceof HTMLElement || opener instanceof SVGElement) opener.focus({ preventScroll: true });
    };
  }, [opener]);

  return createPortal(
    <div ref={screenRef} role="dialog" aria-modal="true" aria-labelledby={titleId} className="type-screen">
      <div className="type-screen-body">
        <div className="type-screen-head">
          <h2 id={titleId}>You found the typing test</h2>
          <p className="text-(--dim)">The clock starts with your first letter.</p>
        </div>
        <TypingTest autoFocus />
      </div>
      <button type="button" className="btn btn-secondary type-screen-close" onClick={close}>
        Close
      </button>
    </div>,
    document.body,
  );
}
