"use client";

import React from "react";
import { Sun, Sunset, Moon, Compass, Calendar, Info, Mail } from "lucide-react";
import type { LightingMode } from "@/data/residences";

interface TopNavProps {
  lighting: LightingMode;
  onLightingChange: (mode: LightingMode) => void;
  onOpenAbout: () => void;
  onOpenTour: () => void;
  onOpenContact: () => void;
  viewMode: "site" | "floor" | "room";
  onReturnToSite: () => void;
}

const LIGHTING_OPTIONS: {
  id: LightingMode;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "day", label: "Day", Icon: Sun },
  { id: "sunset", label: "Sunset", Icon: Sunset },
  { id: "night", label: "Night", Icon: Moon },
];

export function TopNav({
  lighting,
  onLightingChange,
  onOpenAbout,
  onOpenTour,
  onOpenContact,
  viewMode,
  onReturnToSite,
}: TopNavProps) {
  return (
    <header className="pointer-events-none fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-4 sm:px-8 sm:py-6">
      {/* Brand Mark */}
      <div className="pointer-events-auto flex items-center gap-4">
        <button
          type="button"
          onClick={onReturnToSite}
          className="group aurelia-glass flex items-center gap-2.5 rounded-full px-3 py-1.5 lg:px-4 lg:py-2 transition-all duration-300 ease-out hover:border-[#c8a46b]/55"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#c8a46b]/60 text-[10px] font-semibold tracking-widest text-[#e5c388]">
            A
          </span>
          <div className="text-left whitespace-nowrap">
            <span className="font-display block text-sm lg:text-lg leading-none tracking-[0.14em] text-[#f8f4ec]">
              THE AURELIA
            </span>
            <span className="hidden lg:block text-[9px] uppercase tracking-[0.26em] text-[#b4a997] mt-0.5">
              Marina Heights
            </span>
          </div>
        </button>

        {viewMode !== "site" && (
          <button
            type="button"
            onClick={onReturnToSite}
            className="aurelia-panel-in aurelia-glass hidden lg:inline-flex items-center gap-2 rounded-full border-[#c8a46b]/40 px-3.5 py-2 text-xs uppercase tracking-[0.16em] text-[#e5c388] transition-all duration-300 ease-out hover:bg-[#c8a46b]/20"
          >
            ← All Towers
          </button>
        )}
      </div>

      {/* Center / Right Controls */}
      <div className="pointer-events-auto flex items-center gap-1.5 lg:gap-3">
        {/* Lighting Switch */}
        <div
          className="aurelia-glass hidden md:flex items-center rounded-full p-1"
          role="group"
          aria-label="Atmosphere lighting mode"
        >
          {LIGHTING_OPTIONS.map(({ id, label, Icon }) => {
            const active = lighting === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onLightingChange(id)}
                className={`flex items-center gap-1.5 rounded-full px-2.5 lg:px-3 py-1.5 text-[10px] lg:text-[11px] uppercase tracking-[0.12em] transition-all duration-300 ease-out ${
                  active
                    ? "bg-[#c8a46b] text-[#12100d] font-semibold shadow-sm"
                    : "text-[#cfc6b6] hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Navigation Links */}
        <nav className="aurelia-glass flex items-center gap-0.5 lg:gap-1 rounded-full p-1">
          <button
            type="button"
            onClick={onOpenAbout}
            className="flex items-center gap-1.5 rounded-full px-2.5 lg:px-3 py-1.5 text-[10px] lg:text-[11px] uppercase tracking-[0.14em] text-[#e8e0d2] transition hover:bg-white/10"
          >
            <Info className="h-3.5 w-3.5 text-[#c8a46b] md:hidden" />
            <span className="hidden md:inline">About</span>
          </button>
          <button
            type="button"
            onClick={onOpenTour}
            className="flex items-center gap-1.5 rounded-full px-2.5 lg:px-3 py-1.5 text-[10px] lg:text-[11px] uppercase tracking-[0.14em] text-[#e8e0d2] transition hover:bg-white/10"
          >
            <Compass className="h-3.5 w-3.5 text-[#c8a46b]" />
            <span className="hidden xl:inline">360° Tour</span>
          </button>
          <button
            type="button"
            onClick={onOpenContact}
            className="flex items-center gap-1.5 rounded-full px-2.5 lg:px-3 py-1.5 text-[10px] lg:text-[11px] uppercase tracking-[0.14em] text-[#e8e0d2] transition hover:bg-white/10"
          >
            <Mail className="h-3.5 w-3.5 text-[#c8a46b] md:hidden" />
            <span className="hidden md:inline">Contact</span>
          </button>
        </nav>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={onOpenContact}
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#c8a46b] px-3.5 py-2 lg:px-5 lg:py-2.5 text-[10px] lg:text-[11px] font-semibold uppercase tracking-[0.14em] text-[#12100d] shadow-lg shadow-black/30 transition hover:bg-[#dcba80] active:scale-[0.98]"
        >
          <Calendar className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Book a Viewing</span>
          <span className="lg:hidden">Book</span>
        </button>
      </div>
    </header>
  );
}
