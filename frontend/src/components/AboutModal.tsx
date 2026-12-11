"use client";

import React from "react";
import { X, Building2, Waves, Sparkles, ShieldCheck } from "lucide-react";

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
  onBookViewing: () => void;
}

export function AboutModal({ open, onClose, onBookViewing }: AboutModalProps) {
  if (!open) return null;

  return (
    <div className="aurelia-backdrop-in fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 sm:p-6 backdrop-blur-md">
      <div className="aurelia-modal-in aurelia-scroll relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/15 bg-[#12100d] p-6 sm:p-10 text-[#f4efe6] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close about modal"
          className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#1b1813] text-[#d8cfc0] transition hover:border-[#c8a46b] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-[10px] uppercase tracking-[0.26em] text-[#c8a46b]">
          Architectural Monograph · Marina Heights
        </p>
        <h2 className="font-display mt-2 text-3xl sm:text-4xl text-[#f8f4ec]">
          The Aurelia Residences
        </h2>
        <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#cfc6b6]">
          Positioned along 740 Promenade Way, The Aurelia pairs two sculptural glass-and-champagne-bronze towers—Solis (24 levels) and Vespera (18 levels)—above a terraced limestone podium and botanical reflecting courtyard. Designed for pre-completion private acquisition, every residence frames unobstructed waterfront horizons through floor-to-ceiling low-iron glazing.
        </p>

        {/* Stats */}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { value: "24 & 18", label: "Architectural Levels" },
            { value: "152", label: "Private Residences" },
            { value: "10'6\"–12'", label: "Clear Ceiling Heights" },
            { value: "Q4 2028", label: "Targeted Completion" },
          ].map((stat, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
            >
              <p className="font-display text-2xl text-[#e6c588]">{stat.value}</p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-[#9f9482]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Pillars */}
        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#171410] p-5">
            <Building2 className="h-5 w-5 text-[#c8a46b]" />
            <h3 className="mt-3 text-sm font-semibold uppercase tracking-[0.14em] text-[#f4efe6]">
              Level 12 Sky-Bridge Pavilion
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#b4a997]">
              A cantilevered bronze-and-glass bridge unites both towers at Level 12, housing an infinity-edge horizon pool, resident dining salon, and sunset library.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#171410] p-5">
            <Waves className="h-5 w-5 text-[#c8a46b]" />
            <h3 className="mt-3 text-sm font-semibold uppercase tracking-[0.14em] text-[#f4efe6]">
              Botanical & Thermal Sanctuary
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#b4a997]">
              Three podium levels feature cypress-lined reflecting pools, cedar sauna suites, cold plunge rooms, and direct promenade access.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#171410] p-5">
            <Sparkles className="h-5 w-5 text-[#c8a46b]" />
            <h3 className="mt-3 text-sm font-semibold uppercase tracking-[0.14em] text-[#f4efe6]">
              Natural Materiality
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#b4a997]">
              Honed Roman travertine, wide-plank European white oak, Calacatta Viola marble islands, and brushed champagne-bronze hardware throughout.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#171410] p-5">
            <ShieldCheck className="h-5 w-5 text-[#c8a46b]" />
            <h3 className="mt-3 text-sm font-semibold uppercase tracking-[0.14em] text-[#f4efe6]">
              24/7 Private Concierge
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#b4a997]">
              Dedicated valet arrival porte-cochère, direct keycard elevator access, and private climate-controlled cellar storage.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
          <p className="text-xs text-[#9f9482]">
            Sales Gallery Open Daily by Private Appointment · 740 Promenade Way
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onBookViewing();
            }}
            className="rounded-xl bg-[#c8a46b] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#12100d] transition hover:bg-[#dcba80]"
          >
            Schedule Private Viewing
          </button>
        </div>
      </div>
    </div>
  );
}
