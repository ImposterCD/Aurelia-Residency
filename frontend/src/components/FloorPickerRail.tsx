"use client";

import React from "react";
import { ArrowRight, Building2, Layers, Sparkles } from "lucide-react";
import {
  TOWERS,
  getFloorLabel,
  getUnitsForFloor,
  isPenthouseLevel,
  type TowerId,
} from "@/data/residences";

interface FloorPickerRailProps {
  selectedTower: TowerId;
  selectedLevel: number;
  hoveredLevel: number | null;
  onSelectTower: (tower: TowerId) => void;
  onSelectLevel: (level: number) => void;
  onHoverLevel: (level: number | null) => void;
  onViewFloorPlan: () => void;
}

export function FloorPickerRail({
  selectedTower,
  selectedLevel,
  hoveredLevel,
  onSelectTower,
  onSelectLevel,
  onHoverLevel,
  onViewFloorPlan,
}: FloorPickerRailProps) {
  const tower = TOWERS[selectedTower];
  const levels = Array.from(
    { length: tower.maxLevel - tower.minLevel + 1 },
    (_, i) => tower.maxLevel - i
  );

  const activeLevel = hoveredLevel ?? selectedLevel;
  const units = getUnitsForFloor(selectedTower, activeLevel);
  const availableCount = units.filter((u) => u.status === "Available").length;
  const minPrice = units[units.length - 1]?.priceFormatted ?? "$1.42M";

  return (
    <aside className="aurelia-panel-in pointer-events-auto fixed bottom-4 left-4 right-4 z-20 flex flex-col gap-2.5 lg:bottom-6 lg:left-auto lg:right-6 lg:top-24 lg:w-[310px] lg:justify-between">
      {/* Selected Floor Summary Card */}
      <div className="aurelia-glass rounded-2xl p-3.5 lg:p-5 transition-all duration-300 ease-out">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[#c8a46b]">
            {isPenthouseLevel(selectedTower, activeLevel) ? (
              <Sparkles className="h-3 w-3" />
            ) : (
              <Layers className="h-3 w-3" />
            )}
            {tower.name}
          </span>
          <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-emerald-300">
            {availableCount} Available
          </span>
        </div>

        <h2 className="font-display mt-1.5 lg:mt-2 text-xl lg:text-[28px] leading-tight text-[#f8f4ec]">
          Level {activeLevel}
        </h2>
        <p className="text-xs text-[#b4a997] mt-0.5">
          {getFloorLabel(selectedTower, activeLevel)} · From {minPrice}
        </p>

        <button
          type="button"
          onClick={onViewFloorPlan}
          className="mt-3 lg:mt-4 flex w-full items-center justify-between rounded-xl bg-[#c8a46b] px-4 py-2 lg:py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#12100d] transition hover:bg-[#dcba80]"
        >
          <span>View Floor Plan</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Tower & Level Selector */}
      <div className="aurelia-glass flex flex-col rounded-2xl p-2.5 lg:p-4 lg:flex-1 lg:min-h-0">
        {/* Tower Switcher */}
        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-white/[0.04] p-1">
          {(["solis", "vespera"] as TowerId[]).map((tid) => {
            const active = selectedTower === tid;
            const spec = TOWERS[tid];
            return (
              <button
                key={tid}
                type="button"
                onClick={() => onSelectTower(tid)}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 lg:py-2 px-2 text-[11px] uppercase tracking-[0.14em] transition ${
                  active
                    ? "bg-[#c8a46b]/20 text-[#f1d39a] border border-[#c8a46b]/45 font-semibold"
                    : "text-[#a99e8c] hover:text-white border border-transparent"
                }`}
              >
                <Building2 className="h-3 w-3" />
                <span>{spec.name.split(" ")[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Level List (horizontal on mobile/tablet, vertical rail on desktop) */}
        <div className="aurelia-scroll mt-2.5 lg:mt-3 flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:pr-1 lg:pb-0">
          {levels.map((lvl) => {
            const isSelected = lvl === selectedLevel;
            const isHovered = lvl === hoveredLevel;
            const isSkyBridge = lvl === 12;
            const isPH = isPenthouseLevel(selectedTower, lvl);

            return (
              <button
                key={lvl}
                type="button"
                onClick={() => onSelectLevel(lvl)}
                onMouseEnter={() => onHoverLevel(lvl)}
                onMouseLeave={() => onHoverLevel(null)}
                className={`group shrink-0 flex items-center justify-between gap-3 rounded-lg px-3 py-1.5 lg:py-2 text-left transition ${
                  isSelected
                    ? "bg-[#c8a46b] text-[#12100d] font-semibold"
                    : isHovered
                    ? "bg-white/12 text-white"
                    : "bg-white/[0.03] text-[#d3cab9] hover:bg-white/[0.08]"
                }`}
              >
                <span className="text-xs tracking-[0.12em] uppercase">
                  Level {lvl}
                </span>
                <span
                  className={`hidden lg:inline text-[10px] uppercase tracking-[0.14em] ${
                    isSelected
                      ? "text-[#12100d]/75"
                      : isPH
                      ? "text-[#e5c388]"
                      : isSkyBridge
                      ? "text-sky-300"
                      : "text-[#8e8475]"
                  }`}
                >
                  {isPH ? "Penthouse" : isSkyBridge ? "Sky-Bridge" : "4 Units"}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
