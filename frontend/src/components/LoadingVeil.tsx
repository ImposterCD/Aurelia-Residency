"use client";

import React, { useEffect, useState } from "react";

interface LoadingVeilProps {
  visible: boolean;
}

export function LoadingVeil({ visible }: LoadingVeilProps) {
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      return;
    }
    const timer = window.setTimeout(() => setMounted(false), 750);
    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0b0a08] text-[#f4efe6] transition-all duration-700 ease-out ${
        visible
          ? "opacity-100 scale-100"
          : "pointer-events-none opacity-0 scale-[1.03]"
      }`}
    >
      <div className="flex flex-col items-center gap-5 text-center px-6">
        <div className="relative h-14 w-14">
          <div className="absolute inset-0 rounded-full border border-[#c8a46b]/25" />
          <div className="absolute inset-0 rounded-full border-t border-[#c8a46b] animate-spin" />
          <div className="absolute inset-3 rounded-full border border-[#c8a46b]/20" />
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.38em] text-[#c8a46b]">
            Marina Heights · Waterfront
          </p>
          <h1 className="font-display mt-2 text-3xl sm:text-4xl font-normal tracking-[0.12em] text-[#f8f4ec]">
            THE AURELIA
          </h1>
          <p className="mt-2 text-xs tracking-[0.18em] uppercase text-[#a39887]">
            Preparing Architectural 3D Experience
          </p>
        </div>
      </div>
    </div>
  );
}
