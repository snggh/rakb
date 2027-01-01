"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { MascotGmkA } from "@/components/mascot-gmk-a";

// The typing test only ships once someone finds it.
const TypingTestOverlay = dynamic(
  () => import("@/components/typing-test/typing-test-overlay").then((m) => m.TypingTestOverlay),
  { ssr: false },
);

type HeroMascotProps = {
  className?: string;
};

/** The homepage mascot, with the typing test hiding behind two quick taps. */
export function HeroMascot({ className }: HeroMascotProps) {
  const [open, setOpen] = useState(false);
  const openTest = useCallback(() => setOpen(true), []);
  const closeTest = useCallback(() => setOpen(false), []);

  return (
    <>
      <MascotGmkA className={className} onSecret={openTest} />
      {open ? <TypingTestOverlay onClose={closeTest} /> : null}
    </>
  );
}
