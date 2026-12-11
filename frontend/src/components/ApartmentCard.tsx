"use client";

import React from "react";
import { ArrowUpRight, BedDouble, Bath, Maximize2, Compass } from "lucide-react";
import type { ApartmentUnit } from "@/data/residences";

interface ApartmentCardProps {
  unit: ApartmentUnit;
  onOpenPlan: (unit: ApartmentUnit) => void;
  onBookViewing: (unit: ApartmentUnit) => void;
}

const STATUS_BADGE: Record<ApartmentUnit["status"], string> = {
  Available: "border-emerald-400/35 bg-emerald-500/15 text-emerald-300",
  Reserved: "border-amber-400/35 bg-amber-500/15 text-amber-200",
  Sold: "border-rose-400/35 bg-rose-500/15 text-rose-200",
};

export function ApartmentCard({
  unit,
  onOpenPlan,
  onBookViewing,
}: ApartmentCardProps) {
  return (
    <div className="aurelia-panel-in aurelia-glass pointer-events-auto w-full sm:w-[360px] rounded-2xl p-5 transition-all duration-300 ease-out">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#c8a46b]">
            {unit.towerName} · Level {unit.level} · Unit {unit.unitNumber}
          </p>
          <h3 className="font-display mt-1 text-2xl text-[#f8f4ec] leading-tight">
            {unit.type}
          </h3>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] ${
            STATUS_BADGE[unit.status]
          }`}
        >
          {unit.status}
        </span>
      </div>

      <p className="mt-1.5 text-xs text-[#b4a997]">{unit.exposure}</p>

      {/* Metrics Grid */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3">
        <div className="flex items-center gap-2">
          <Maximize2 className="h-4 w-4 text-[#c8a46b]" />
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#8e8475]">
              Total Area
            </p>
            <p className="text-xs font-medium text-[#f4efe6]">
              {unit.totalSqFt.toLocaleString()} sq ft ({unit.areaSqM} m²)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <BedDouble className="h-4 w-4 text-[#c8a46b]" />
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#8e8475]">
              Bedrooms
            </p>
            <p className="text-xs font-medium text-[#f4efe6]">
              {unit.bedrooms} {unit.bedrooms === 1 ? "Bedroom" : "Bedrooms"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Bath className="h-4 w-4 text-[#c8a46b]" />
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#8e8475]">
              Bathrooms
            </p>
            <p className="text-xs font-medium text-[#f4efe6]">
              {unit.bathrooms} Baths
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-[#c8a46b]" />
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#8e8475]">
              Balconies
            </p>
            <p className="text-xs font-medium text-[#f4efe6]">
              {unit.balconies} ({unit.exteriorSqFt} sq ft)
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div>
          <span className="block text-[10px] uppercase tracking-[0.16em] text-[#8e8475]">
            Residence Guide
          </span>
          <span className="font-display text-xl text-[#e7c78f]">
            {unit.priceFormatted}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onBookViewing(unit)}
            className="rounded-xl border border-white/15 px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-[#e8e0d2] transition hover:border-[#c8a46b]/50 hover:text-white"
          >
            Inquire
          </button>
          <button
            type="button"
            onClick={() => onOpenPlan(unit)}
            className="flex items-center gap-1 rounded-xl bg-[#c8a46b] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#12100d] transition hover:bg-[#dcba80]"
          >
            <span>Floor Plan</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
