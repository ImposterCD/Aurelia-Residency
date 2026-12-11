"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  Compass,
  FileText,
  Layers,
  Move,
  Sun,
  Sunset,
  Moon,
  Calendar,
} from "lucide-react";
import {
  TOWERS,
  getFloorLabel,
  getUnitsForFloor,
  type ApartmentUnit,
  type LightingMode,
  type TowerId,
} from "@/data/residences";
import { LoadingVeil } from "@/components/LoadingVeil";
import { TopNav } from "@/components/TopNav";
import { FloorPickerRail } from "@/components/FloorPickerRail";
import { ApartmentCard } from "@/components/ApartmentCard";
import { ApartmentPlanModal } from "@/components/ApartmentPlanModal";
import { AboutModal } from "@/components/AboutModal";
import { ContactModal } from "@/components/ContactModal";
import { mapRoomsTo3D, type MappedRoom3D } from "@/components/FloorCutaway3D";
import type { ViewMode } from "@/components/Scene3D";

const Scene3D = dynamic(
  () => import("@/components/Scene3D").then((m) => m.Scene3D),
  { ssr: false }
);

const RoomTourModal = dynamic(
  () => import("@/components/RoomTourModal").then((m) => m.RoomTourModal),
  { ssr: false }
);

export default function HomePage() {
  const [sceneReady, setSceneReady] = useState(false);
  const [lighting, setLighting] = useState<LightingMode>("sunset");
  const [viewMode, setViewMode] = useState<ViewMode>("site");

  const [selectedTower, setSelectedTower] = useState<TowerId>("solis");
  const [selectedLevel, setSelectedLevel] = useState<number>(10);
  const [hoveredTower, setHoveredTower] = useState<TowerId | null>(null);
  const [hoveredLevel, setHoveredLevel] = useState<number | null>(null);

  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [hoveredUnitId, setHoveredUnitId] = useState<string | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [hoveredRoomKey, setHoveredRoomKey] = useState<string | null>(null);
  const [planUnit, setPlanUnit] = useState<ApartmentUnit | null>(null);

  const [aboutOpen, setAboutOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactResidence, setContactResidence] = useState<string>("");

  const floorUnits = useMemo(
    () => getUnitsForFloor(selectedTower, selectedLevel),
    [selectedTower, selectedLevel]
  );

  const activeUnit = useMemo(() => {
    const id = hoveredUnitId ?? selectedUnitId;
    if (id) {
      const found = floorUnits.find((u) => u.id === id);
      if (found) return found;
    }
    return floorUnits[0] ?? null;
  }, [floorUnits, hoveredUnitId, selectedUnitId]);

  const activeUnitRooms = useMemo(() => {
    if (!activeUnit) return [];
    return mapRoomsTo3D(activeUnit);
  }, [activeUnit]);

  const activeRoomFocus: MappedRoom3D | null = useMemo(() => {
    if (viewMode !== "room" || !selectedRoomId) return null;
    return activeUnitRooms.find((mr) => mr.room.id === selectedRoomId) ?? null;
  }, [viewMode, selectedRoomId, activeUnitRooms]);

  const handleSelectTower = (tower: TowerId) => {
    setSelectedTower(tower);
    const spec = TOWERS[tower];
    if (selectedLevel > spec.maxLevel) {
      setSelectedLevel(spec.maxLevel);
    }
  };

  const handleSelectFloorFrom3D = (tower: TowerId, level: number) => {
    setSelectedTower(tower);
    setSelectedLevel(level);
  };

  const handleHoverFloorFrom3D = (
    tower: TowerId | null,
    level: number | null
  ) => {
    setHoveredTower(tower);
    setHoveredLevel(level);
  };

  const handleEnterFloorView = () => {
    const units = getUnitsForFloor(selectedTower, selectedLevel);
    setSelectedUnitId(units[0]?.id ?? null);
    setHoveredUnitId(null);
    setSelectedRoomId(null);
    setHoveredRoomKey(null);
    setViewMode("floor");
  };

  const handleEnterRoomView = (unit: ApartmentUnit, roomId: string) => {
    setSelectedUnitId(unit.id);
    setHoveredUnitId(null);
    setSelectedRoomId(roomId);
    setHoveredRoomKey(null);
    setViewMode("room");
  };

  const handleOpenContact = (residenceLabel?: string) => {
    setContactResidence(
      residenceLabel ??
        `${TOWERS[selectedTower].name} · Level ${selectedLevel}`
    );
    setContactOpen(true);
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#0b0a08]">
      <LoadingVeil visible={!sceneReady} />

      {/* Interactive 3D Canvas */}
      <Scene3D
        lighting={lighting}
        viewMode={viewMode}
        selectedTower={selectedTower}
        selectedLevel={selectedLevel}
        hoveredTower={hoveredTower}
        hoveredLevel={hoveredLevel}
        floorUnits={floorUnits}
        selectedUnitId={selectedUnitId}
        hoveredUnitId={hoveredUnitId}
        selectedRoomId={selectedRoomId}
        hoveredRoomId={hoveredRoomKey}
        activeRoomFocus={activeRoomFocus}
        onSelectFloor={handleSelectFloorFrom3D}
        onHoverFloor={handleHoverFloorFrom3D}
        onSelectUnit={(unit) => setSelectedUnitId(unit.id)}
        onHoverUnit={setHoveredUnitId}
        onSelectRoom={(unit, mapped) => handleEnterRoomView(unit, mapped.room.id)}
        onHoverRoom={(unitId, roomId) =>
          setHoveredRoomKey(unitId && roomId ? `${unitId}:${roomId}` : null)
        }
        onReady={() => setSceneReady(true)}
      />

      {/* Top Navigation */}
      <TopNav
        lighting={lighting}
        onLightingChange={setLighting}
        onOpenAbout={() => setAboutOpen(true)}
        onOpenTour={() => setTourOpen(true)}
        onOpenContact={() => handleOpenContact()}
        viewMode={viewMode}
        onReturnToSite={() => {
          setViewMode("site");
          setSelectedUnitId(null);
          setHoveredUnitId(null);
          setSelectedRoomId(null);
          setHoveredRoomKey(null);
        }}
      />

      {/* Mobile Lighting Pill */}
      <div className="pointer-events-auto fixed top-16 left-4 z-20 flex md:hidden items-center gap-1 rounded-full border border-white/12 bg-[#12100d]/80 p-1 backdrop-blur-md">
        {(
          [
            { id: "day", Icon: Sun },
            { id: "sunset", Icon: Sunset },
            { id: "night", Icon: Moon },
          ] as const
        ).map(({ id, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setLighting(id)}
            aria-label={`${id} lighting`}
            className={`rounded-full p-1.5 transition ${
              lighting === id
                ? "bg-[#c8a46b] text-[#12100d]"
                : "text-[#d0c7b8]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        ))}
      </div>

      {/* SITE OVERVIEW HUD */}
      {viewMode === "site" && (
        <>
          {/* Hero Title & One-Line Tagline */}
          <section className="aurelia-panel-in pointer-events-none fixed left-4 top-28 z-10 max-w-[240px] sm:max-w-xs lg:bottom-8 lg:left-8 lg:top-auto lg:max-w-sm">
            <div className="aurelia-glass rounded-2xl p-3.5 lg:p-6">
              <p className="text-[9px] lg:text-[10px] uppercase tracking-[0.26em] text-[#c8a46b]">
                Pre-Completion Private Release
              </p>
              <h1 className="font-display mt-1 lg:mt-1.5 text-2xl lg:text-5xl font-normal tracking-[0.06em] text-[#f8f4ec]">
                THE AURELIA
              </h1>
              <p className="mt-1.5 lg:mt-2 text-[11px] lg:text-sm leading-relaxed text-[#d7cfc0]">
                Two sculptural bronze-and-glass towers rising above a living waterfront promenade.
              </p>
              <div className="mt-2.5 lg:mt-3 hidden lg:flex flex-wrap items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-[#a79c8b]">
                <span className="inline-flex items-center gap-1.5">
                  <Move className="h-3 w-3 text-[#c8a46b]" />
                  Drag to orbit · Scroll to zoom
                </span>
                <span>·</span>
                <span>Click any floor to inspect</span>
              </div>
            </div>
          </section>

          {/* Right Floor Picker & Selected Floor Card */}
          <FloorPickerRail
            selectedTower={selectedTower}
            selectedLevel={selectedLevel}
            hoveredLevel={hoveredTower === selectedTower ? hoveredLevel : null}
            onSelectTower={handleSelectTower}
            onSelectLevel={setSelectedLevel}
            onHoverLevel={(lvl) => {
              setHoveredTower(lvl !== null ? selectedTower : null);
              setHoveredLevel(lvl);
            }}
            onViewFloorPlan={handleEnterFloorView}
          />
        </>
      )}

      {/* FLOOR CUTAWAY VIEW HUD */}
      {viewMode === "floor" && (
        <>
          {/* Floor Header & Unit Quick Chips */}
          <div className="aurelia-panel-in pointer-events-auto fixed top-20 left-4 right-4 z-20 flex flex-col gap-2.5 sm:top-24 sm:left-8 sm:right-auto sm:max-w-lg">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode("site")}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#12100d]/85 px-3.5 py-2 text-[11px] uppercase tracking-[0.16em] text-[#f4efe6] backdrop-blur-xl transition hover:border-[#c8a46b]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#c8a46b]" />
                <span>Towers</span>
              </button>
              <div className="rounded-full border border-white/12 bg-[#12100d]/80 px-4 py-2 backdrop-blur-xl">
                <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#e8decb]">
                  <Layers className="h-3.5 w-3.5 text-[#c8a46b]" />
                  {TOWERS[selectedTower].name} ·{" "}
                  {getFloorLabel(selectedTower, selectedLevel)}
                </span>
              </div>
            </div>

            {/* Selectable Unit Tabs */}
            <div className="flex flex-wrap gap-1.5">
              {floorUnits.map((unit) => {
                const active = activeUnit?.id === unit.id;
                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => setSelectedUnitId(unit.id)}
                    onMouseEnter={() => setHoveredUnitId(unit.id)}
                    onMouseLeave={() => setHoveredUnitId(null)}
                    className={`rounded-full border px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] backdrop-blur-md transition ${
                      active
                        ? "border-[#e5c388] bg-[#c8a46b] text-[#12100d] font-semibold"
                        : "border-white/15 bg-[#12100d]/80 text-[#dfd6c7] hover:border-[#c8a46b]/50"
                    }`}
                  >
                    {unit.unitNumber} · {unit.type}
                  </button>
                );
              })}
            </div>

            <p className="hidden sm:inline-flex w-fit items-center gap-2 rounded-full border border-[#c8a46b]/30 bg-[#12100d]/70 px-3.5 py-1 text-[10px] uppercase tracking-[0.16em] text-[#e5c388] backdrop-blur-md">
              Click any room on the 3D floor plan to step inside
            </p>
          </div>

          {/* Selected / Hovered Apartment Details Card */}
          <div className="pointer-events-none fixed bottom-4 left-4 right-4 z-20 flex flex-col items-end justify-between gap-3 sm:bottom-6 sm:left-8 sm:right-8 sm:flex-row">
            <button
              type="button"
              onClick={() => setTourOpen(true)}
              className="pointer-events-auto hidden sm:inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#12100d]/82 px-4 py-2.5 text-[11px] uppercase tracking-[0.16em] text-[#f1d39a] backdrop-blur-xl transition hover:border-[#c8a46b]"
            >
              <Compass className="h-4 w-4 text-[#c8a46b]" />
              <span>360° Interior Tour</span>
            </button>

            {activeUnit && (
              <ApartmentCard
                unit={activeUnit}
                onOpenPlan={(u) => setPlanUnit(u)}
                onBookViewing={(u) =>
                  handleOpenContact(
                    `${u.towerName} · Level ${u.level} · Unit ${u.unitNumber} (${u.type})`
                  )
                }
              />
            )}
          </div>
        </>
      )}

      {/* 3D ROOM INTERIOR VIEW HUD */}
      {viewMode === "room" && activeUnit && activeRoomFocus && (
        <>
          <div className="aurelia-panel-in pointer-events-auto fixed top-20 left-4 right-4 z-20 flex flex-col gap-2.5 sm:top-24 sm:left-8 sm:right-auto sm:max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setViewMode("floor");
                  setSelectedRoomId(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#c8a46b]/45 bg-[#12100d]/88 px-3.5 py-2 text-[11px] uppercase tracking-[0.16em] text-[#f1d39a] backdrop-blur-xl transition hover:bg-[#c8a46b]/20"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Floor {selectedLevel} Plan</span>
              </button>

              <button
                type="button"
                onClick={() => setPlanUnit(activeUnit)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#12100d]/85 px-3.5 py-2 text-[11px] uppercase tracking-[0.16em] text-[#efe8dc] backdrop-blur-xl transition hover:border-[#c8a46b]"
              >
                <FileText className="h-3.5 w-3.5 text-[#c8a46b]" />
                <span>2D Blueprint</span>
              </button>

              <button
                type="button"
                onClick={() => setTourOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#12100d]/85 px-3.5 py-2 text-[11px] uppercase tracking-[0.16em] text-[#efe8dc] backdrop-blur-xl transition hover:border-[#c8a46b]"
              >
                <Compass className="h-3.5 w-3.5 text-[#c8a46b]" />
                <span>360° Photo Tour</span>
              </button>
            </div>

            {/* Active Room Title Card */}
            <div className="w-fit rounded-2xl border border-white/15 bg-[#12100d]/85 px-4 py-3 backdrop-blur-xl shadow-xl">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#c8a46b]">
                {activeUnit.towerName} · Unit {activeUnit.unitNumber} · 3D Room View
              </p>
              <div className="mt-1 flex items-baseline gap-3">
                <h2 className="font-display text-2xl sm:text-3xl text-[#f8f4ec]">
                  {activeRoomFocus.room.label}
                </h2>
                <span className="text-xs text-[#b7ab97]">
                  {activeRoomFocus.room.dimensions}
                </span>
              </div>
              <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-[#8e8475]">
                Drag to orbit · Right-drag to pan · Scroll to zoom
              </p>
            </div>
          </div>

          {/* Bottom Room Switcher Rail & Booking CTA */}
          <div className="aurelia-panel-in pointer-events-none fixed bottom-4 left-4 right-4 z-20 flex flex-col gap-3 sm:bottom-6 sm:left-8 sm:right-8 sm:flex-row sm:items-end sm:justify-between">
            <div className="aurelia-glass pointer-events-auto aurelia-scroll flex max-w-full gap-1.5 overflow-x-auto rounded-2xl p-1.5 sm:max-w-2xl">
              {activeUnitRooms.map((mr) => {
                const isCurrent = mr.room.id === activeRoomFocus.room.id;
                return (
                  <button
                    key={mr.room.id}
                    type="button"
                    onClick={() => handleEnterRoomView(activeUnit, mr.room.id)}
                    className={`shrink-0 rounded-xl px-3 py-2 text-[11px] uppercase tracking-[0.14em] transition ${
                      isCurrent
                        ? "bg-[#c8a46b] text-[#12100d] font-semibold"
                        : "text-[#d5ccbd] hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {mr.room.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() =>
                handleOpenContact(
                  `${activeUnit.towerName} · Unit ${activeUnit.unitNumber} · ${activeRoomFocus.room.label}`
                )
              }
              className="pointer-events-auto inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#c8a46b] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#12100d] shadow-xl transition hover:bg-[#dcba80]"
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Book Viewing for Unit {activeUnit.unitNumber}</span>
            </button>
          </div>
        </>
      )}

      {/* Modals */}
      <ApartmentPlanModal
        unit={planUnit}
        onClose={() => setPlanUnit(null)}
        onOpenTour={() => {
          setPlanUnit(null);
          setTourOpen(true);
        }}
        onEnterRoom3D={(u, roomId) => {
          setPlanUnit(null);
          handleEnterRoomView(u, roomId);
        }}
        onBookViewing={(u) => {
          setPlanUnit(null);
          handleOpenContact(
            `${u.towerName} · Level ${u.level} · Unit ${u.unitNumber} (${u.type})`
          );
        }}
      />

      <RoomTourModal
        open={tourOpen}
        initialSceneId={
          activeRoomFocus?.room.kind === "bedroom"
            ? "primary-bedroom"
            : "living-kitchen"
        }
        onClose={() => setTourOpen(false)}
        onBookViewing={() => {
          setTourOpen(false);
          handleOpenContact();
        }}
      />

      <AboutModal
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        onBookViewing={() => handleOpenContact()}
      />

      <ContactModal
        open={contactOpen}
        defaultResidence={contactResidence}
        onClose={() => setContactOpen(false)}
      />
    </main>
  );
}
