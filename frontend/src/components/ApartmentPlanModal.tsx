"use client";

import React from "react";
import { X, Compass, Calendar, BedDouble, Bath, Maximize2, Layers } from "lucide-react";
import type { ApartmentUnit, BlueprintRoom, RoomKind } from "@/data/residences";

interface ApartmentPlanModalProps {
  unit: ApartmentUnit | null;
  onClose: () => void;
  onOpenTour: () => void;
  onEnterRoom3D?: (unit: ApartmentUnit, roomId: string) => void;
  onBookViewing: (unit: ApartmentUnit) => void;
}

const ROOM_FILL: Record<RoomKind, string> = {
  living: "url(#oakPattern)",
  kitchen: "url(#marblePattern)",
  bedroom: "url(#oakPattern)",
  bathroom: "url(#tilePattern)",
  study: "url(#oakPattern)",
  foyer: "url(#marblePattern)",
  closet: "rgba(255, 255, 255, 0.04)",
  terrace: "url(#terracePattern)",
};

function renderRoomFurniture(room: BlueprintRoom) {
  const cx = room.x + room.w / 2;
  const cy = room.y + room.h / 2;

  if (room.kind === "living") {
    return (
      <g opacity={0.58} stroke="#e7decb" strokeWidth={1.1} fill="rgba(244,239,230,0.06)">
        {/* Circular rug + curved crescent bouclé sofa + 2 barrel chairs matching 360° & 3D views */}
        <circle
          cx={room.x + room.w * 0.4}
          cy={cy}
          r={Math.min(54, room.h * 0.34)}
          strokeDasharray="2 2"
          opacity={0.5}
        />
        <path
          d={`M ${room.x + 28} ${room.y + 42} Q ${room.x + 74} ${room.y + 18} ${room.x + 122} ${room.y + 42} L ${room.x + 114} ${room.y + 58} Q ${room.x + 74} ${room.y + 40} ${room.x + 36} ${room.y + 58} Z`}
        />
        {/* Sculpted travertine coffee table */}
        <ellipse cx={room.x + 74} cy={cy - 4} rx={22} ry={13} />
        {/* Two barrel armchairs */}
        <circle cx={room.x + 38} cy={cy + 26} r={10} />
        <circle cx={room.x + 68} cy={cy + 36} r={10} />
        {/* Round travertine dining table + 4 chairs */}
        <circle cx={room.x + room.w - 44} cy={cy + 22} r={18} />
        {[0, 1, 2, 3].map((i) => {
          const ang = (i * Math.PI) / 2 + Math.PI / 4;
          return (
            <circle
              key={i}
              cx={room.x + room.w - 44 + Math.cos(ang) * 24}
              cy={cy + 22 + Math.sin(ang) * 24}
              r={4.2}
            />
          );
        })}
      </g>
    );
  }

  if (room.kind === "kitchen") {
    return (
      <g opacity={0.58} stroke="#e7decb" strokeWidth={1.1} fill="rgba(244,239,230,0.06)">
        {/* Perimeter cabinetry */}
        <rect x={room.x + 10} y={room.y + 10} width={room.w - 20} height={18} />
        {/* Cooktop burners */}
        <circle cx={room.x + 34} cy={room.y + 19} r={3.2} />
        <circle cx={room.x + 44} cy={room.y + 19} r={3.2} />
        {/* Marble waterfall island + sink + barstools */}
        <rect x={cx - 38} y={cy + 4} width={76} height={24} rx={2} />
        <rect x={cx - 10} y={cy + 9} width={20} height={12} rx={1} />
        {[-24, 0, 24].map((dx, i) => (
          <circle key={i} cx={cx + dx} cy={cy + 36} r={4.5} />
        ))}
      </g>
    );
  }

  if (room.kind === "bedroom") {
    const bedW = Math.min(54, room.w * 0.45);
    const bedH = Math.min(58, room.h * 0.52);
    return (
      <g opacity={0.56} stroke="#e7decb" strokeWidth={1.1} fill="rgba(244,239,230,0.06)">
        {/* Circular cream rug matching 360° & 3D Primary Bedroom */}
        <circle cx={cx} cy={cy + 4} r={Math.min(44, room.h * 0.36)} strokeDasharray="2 2" opacity={0.55} />
        {/* Bed frame */}
        <rect x={cx - bedW / 2} y={room.y + 14} width={bedW} height={bedH} rx={3} />
        {/* Pillows */}
        <rect x={cx - bedW / 2 + 4} y={room.y + 17} width={bedW / 2 - 6} height={10} rx={2} />
        <rect x={cx + 2} y={room.y + 17} width={bedW / 2 - 6} height={10} rx={2} />
        {/* Duvet fold */}
        <line
          x1={cx - bedW / 2}
          y1={room.y + 36}
          x2={cx + bedW / 2}
          y2={room.y + 36}
        />
        {/* Nightstands */}
        <rect x={cx - bedW / 2 - 14} y={room.y + 16} width={11} height={12} rx={1} />
        <rect x={cx + bedW / 2 + 3} y={room.y + 16} width={11} height={12} rx={1} />
        {/* Corner barrel chair */}
        <circle cx={room.x + room.w - 18} cy={room.y + room.h - 18} r={8.5} />
      </g>
    );
  }

  if (room.kind === "bathroom") {
    return (
      <g opacity={0.55} stroke="#a8cde0" strokeWidth={1} fill="rgba(168,205,224,0.08)">
        {/* Soaking tub */}
        <rect x={room.x + 12} y={room.y + 14} width={Math.min(34, room.w * 0.35)} height={18} rx={7} />
        {/* Double vanity */}
        <rect x={room.x + room.w - 42} y={room.y + 12} width={30} height={14} rx={1} />
        <circle cx={room.x + room.w - 33} cy={room.y + 19} r={3} />
        <circle cx={room.x + room.w - 21} cy={room.y + 19} r={3} />
      </g>
    );
  }

  if (room.kind === "terrace") {
    return (
      <g opacity={0.45} stroke="#9ed1b7" strokeWidth={0.9}>
        <line
          x1={room.x + 8}
          y1={cy}
          x2={room.x + room.w - 8}
          y2={cy}
          strokeDasharray="3 4"
        />
        {room.w > 180 && (
          <>
            <rect x={room.x + 32} y={cy - 10} width={28} height={20} rx={3} fill="none" />
            <rect x={room.x + 68} y={cy - 10} width={28} height={20} rx={3} fill="none" />
          </>
        )}
      </g>
    );
  }

  return null;
}

export function ApartmentPlanModal({
  unit,
  onClose,
  onOpenTour,
  onEnterRoom3D,
  onBookViewing,
}: ApartmentPlanModalProps) {
  if (!unit) return null;

  return (
    <div className="aurelia-backdrop-in fixed inset-0 z-40 flex items-center justify-center bg-black/78 p-3 sm:p-6 backdrop-blur-md">
      <div className="aurelia-modal-in aurelia-scroll relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-y-auto rounded-3xl border border-white/15 bg-[#12100d] text-[#f4efe6] shadow-2xl lg:flex-row">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close floor plan"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#1b1813]/90 text-[#d8cfc0] transition hover:border-[#c8a46b] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Precision Architectural Blueprint SVG */}
        <div className="flex flex-1 flex-col justify-between border-b border-white/10 bg-[#0d0c0a] p-5 sm:p-8 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between gap-4 pr-10">
            <div>
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#c8a46b]">
                Architectural Floor Plan · Scale 1:100
              </p>
              <h2 className="font-display mt-1 text-2xl sm:text-3xl text-[#f8f4ec]">
                {unit.title}
              </h2>
            </div>
            {/* North Compass Rose */}
            <div className="hidden sm:flex h-11 w-11 flex-col items-center justify-center rounded-full border border-[#c8a46b]/35 text-[9px] uppercase tracking-widest text-[#c8a46b]">
              <span>N</span>
              <span className="text-xs leading-none">↑</span>
            </div>
          </div>

          {/* SVG Blueprint Canvas */}
          <div className="my-5 rounded-2xl border border-[#c8a46b]/25 bg-[#14120f] p-3 sm:p-4 shadow-inner">
            <svg
              viewBox="0 0 600 420"
              className="h-auto w-full"
              role="img"
              aria-label={`Floor plan for ${unit.unitNumber}`}
            >
              <defs>
                <pattern
                  id="blueprintGrid"
                  width="20"
                  height="20"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 20 0 L 0 0 0 20"
                    fill="none"
                    stroke="rgba(200,164,107,0.06)"
                    strokeWidth="0.7"
                  />
                </pattern>
                <pattern
                  id="oakPattern"
                  width="24"
                  height="8"
                  patternUnits="userSpaceOnUse"
                >
                  <rect width="24" height="8" fill="rgba(210,180,132,0.10)" />
                  <line x1="0" y1="8" x2="24" y2="8" stroke="rgba(210,180,132,0.08)" strokeWidth="0.6" />
                </pattern>
                <pattern
                  id="marblePattern"
                  width="18"
                  height="18"
                  patternUnits="userSpaceOnUse"
                >
                  <rect width="18" height="18" fill="rgba(220,210,196,0.11)" />
                  <path d="M 18 0 L 0 0 0 18" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
                </pattern>
                <pattern
                  id="tilePattern"
                  width="12"
                  height="12"
                  patternUnits="userSpaceOnUse"
                >
                  <rect width="12" height="12" fill="rgba(128,168,192,0.12)" />
                  <path d="M 12 0 L 0 0 0 12" fill="none" stroke="rgba(160,200,224,0.08)" strokeWidth="0.5" />
                </pattern>
                <pattern
                  id="terracePattern"
                  width="16"
                  height="16"
                  patternUnits="userSpaceOnUse"
                >
                  <rect width="16" height="16" fill="rgba(116,175,146,0.10)" />
                  <line x1="0" y1="8" x2="16" y2="8" stroke="rgba(158,209,183,0.12)" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="600" height="420" fill="url(#blueprintGrid)" />

              {/* Rooms */}
              {unit.blueprintRooms.map((room, idx) => {
                const isNarrowVertical = room.w < 55 && room.h > 140;
                const cx = room.x + room.w / 2;
                const cy = room.y + room.h / 2;
                const isTerrace = room.kind === "terrace";
                return (
                  <g
                    key={room.id}
                    onClick={() => onEnterRoom3D?.(unit, room.id)}
                    className={onEnterRoom3D ? "cursor-pointer group" : undefined}
                  >
                    {/* Textured Floor Fill */}
                    <rect
                      x={room.x}
                      y={room.y}
                      width={room.w}
                      height={room.h}
                      fill={ROOM_FILL[room.kind]}
                    />

                    {/* Architectural Double-Line Wall Poché */}
                    <rect
                      x={room.x}
                      y={room.y}
                      width={room.w}
                      height={room.h}
                      fill="none"
                      stroke={isTerrace ? "#7bb89a" : "#c8a46b"}
                      strokeWidth={isTerrace ? 1.2 : 3.2}
                      strokeDasharray={isTerrace ? "5 3" : undefined}
                    />
                    {!isTerrace && (
                      <rect
                        x={room.x + 2}
                        y={room.y + 2}
                        width={Math.max(0, room.w - 4)}
                        height={Math.max(0, room.h - 4)}
                        fill="none"
                        stroke="#1b1813"
                        strokeWidth={1.1}
                      />
                    )}

                    {/* Architectural Door Swing Arc (on interior partition rooms) */}
                    {!isTerrace && idx > 0 && room.w > 75 && room.h > 75 && (
                      <path
                        d={`M ${room.x + 12} ${room.y + room.h} A 18 18 0 0 1 ${room.x + 30} ${room.y + room.h - 18} L ${room.x + 30} ${room.y + room.h}`}
                        fill="none"
                        stroke="#c8a46b"
                        strokeWidth={0.9}
                        opacity={0.65}
                      />
                    )}

                    {renderRoomFurniture(room)}

                    {/* Room Label Pill for Crisp Readability Over Furniture */}
                    <g
                      transform={
                        isNarrowVertical
                          ? `rotate(-90 ${cx} ${cy})`
                          : undefined
                      }
                    >
                      <rect
                        x={cx - (room.w < 98 && !isNarrowVertical ? 38 : 54)}
                        y={cy - 14}
                        width={room.w < 98 && !isNarrowVertical ? 76 : 108}
                        height={28}
                        rx={4}
                        fill="rgba(16, 14, 11, 0.78)"
                      />
                      <text
                        x={cx}
                        y={cy - 2}
                        textAnchor="middle"
                        fill="#f6f0e6"
                        fontSize={room.w < 98 && !isNarrowVertical ? 7.8 : 9.4}
                        fontWeight="600"
                        letterSpacing="0.05em"
                      >
                        {room.label.toUpperCase()}
                      </text>
                      <text
                        x={cx}
                        y={cy + 10}
                        textAnchor="middle"
                        fill="#c8b99f"
                        fontSize={room.w < 98 && !isNarrowVertical ? 7 : 8.4}
                      >
                        {room.dimensions}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* Scale Bar */}
              <g transform="translate(24, 404)">
                <line x1="0" y1="0" x2="90" y2="0" stroke="#c8a46b" strokeWidth="1.5" />
                <line x1="0" y1="-4" x2="0" y2="4" stroke="#c8a46b" strokeWidth="1.5" />
                <line x1="45" y1="-3" x2="45" y2="3" stroke="#c8a46b" strokeWidth="1" />
                <line x1="90" y1="-4" x2="90" y2="4" stroke="#c8a46b" strokeWidth="1.5" />
                <text x="98" y="3" fill="#9f9482" fontSize="8.5" letterSpacing="0.14em">
                  0 — 5 — 10 FT
                </text>
              </g>
            </svg>
          </div>

          <p className="text-[11px] text-[#8d8272]">
            Click any room above to enter its 3D interior view · Dimensions are architectural approximations.
          </p>
        </div>

        {/* Right: Key Numbers & Actions */}
        <div className="flex w-full flex-col justify-between p-6 sm:p-8 lg:w-[360px]">
          <div>
            <div className="flex items-center justify-between gap-2 pr-12">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#c8a46b]">
                {unit.towerName} · Unit {unit.unitNumber}
              </span>
              <span className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[#e7decb]">
                {unit.status}
              </span>
            </div>

            <div className="mt-3 flex items-baseline justify-between">
              <span className="font-display text-3xl text-[#e6c588]">
                {unit.priceFormatted}
              </span>
              <span className="text-xs text-[#a99e8c]">Level {unit.level}</span>
            </div>

            {/* Key Specs */}
            <div className="mt-6 space-y-3 border-y border-white/10 py-5 text-sm">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#a99e8c]">
                  <Maximize2 className="h-4 w-4 text-[#c8a46b]" />
                  Interior Area
                </span>
                <span className="font-medium text-[#f4efe6]">
                  {unit.interiorSqFt.toLocaleString()} sq ft
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#a99e8c]">
                  <Layers className="h-4 w-4 text-[#c8a46b]" />
                  Exterior Terrace
                </span>
                <span className="font-medium text-[#f4efe6]">
                  {unit.exteriorSqFt.toLocaleString()} sq ft ({unit.balconies}{" "}
                  {unit.balconies === 1 ? "Balcony" : "Balconies"})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#a99e8c]">
                  <BedDouble className="h-4 w-4 text-[#c8a46b]" />
                  Bedrooms
                </span>
                <span className="font-medium text-[#f4efe6]">{unit.bedrooms}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#a99e8c]">
                  <Bath className="h-4 w-4 text-[#c8a46b]" />
                  Bathrooms
                </span>
                <span className="font-medium text-[#f4efe6]">{unit.bathrooms}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#a99e8c]">Ceiling Height</span>
                <span className="font-medium text-[#f4efe6]">{unit.ceilingHeight}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#a99e8c]">Exposure</span>
                <span className="font-medium text-[#f4efe6] text-right">
                  {unit.exposure}
                </span>
              </div>
            </div>

            {/* Architectural Highlights */}
            <div className="mt-5">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#c8a46b]">
                Residence Highlights
              </p>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#cfc6b6]">
                {unit.blueprintNotes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#c8a46b]" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-7 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onOpenTour}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#c8a46b]/45 bg-[#c8a46b]/12 px-4 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#f1d39a] transition hover:bg-[#c8a46b]/22"
            >
              <Compass className="h-4 w-4" />
              <span>Launch 360° Room Tour</span>
            </button>

            <button
              type="button"
              onClick={() => onBookViewing(unit)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c8a46b] px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#12100d] transition hover:bg-[#dcba80]"
            >
              <Calendar className="h-4 w-4" />
              <span>Book a Viewing</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
