"use client";

import React, { Suspense, useEffect, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { X, Move, ZoomIn, ZoomOut, Compass } from "lucide-react";
import { ROOM_TOUR_SCENES } from "@/data/residences";

interface RoomTourModalProps {
  open: boolean;
  initialSceneId?: string;
  onClose: () => void;
  onBookViewing: () => void;
}

function PanoramaSphere({ url }: { url: string }) {
  const texture = useTexture(url);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.x = -1;

  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[24, 64, 40]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} />
    </mesh>
  );
}

function FovController({ fov }: { fov: number }) {
  const { camera } = useThree();
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  }, [camera, fov]);
  return null;
}

export function RoomTourModal({
  open,
  initialSceneId,
  onClose,
  onBookViewing,
}: RoomTourModalProps) {
  const [activeSceneId, setActiveSceneId] = useState(
    initialSceneId ?? ROOM_TOUR_SCENES[0].id
  );
  const [fov, setFov] = useState(72);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (open && initialSceneId) {
      setActiveSceneId(initialSceneId);
    }
  }, [open, initialSceneId]);

  if (!open) return null;

  const activeScene =
    ROOM_TOUR_SCENES.find((s) => s.id === activeSceneId) ?? ROOM_TOUR_SCENES[0];

  const handleSwitchScene = (sceneId: string) => {
    if (sceneId === activeSceneId) return;
    setFading(true);
    window.setTimeout(() => {
      setActiveSceneId(sceneId);
      setFading(false);
    }, 200);
  };

  return (
    <div className="aurelia-backdrop-in fixed inset-0 z-50 flex flex-col bg-[#090807] text-[#f4efe6]">
      {/* Top Bar */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8 sm:py-6">
        <div className="pointer-events-auto rounded-2xl border border-white/15 bg-[#12100d]/82 px-4 py-2.5 backdrop-blur-xl">
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#c8a46b]">
            Interactive 360° Interior Panorama
          </p>
          <h2 className="font-display text-xl sm:text-2xl text-[#f8f4ec]">
            {activeScene.label}
          </h2>
        </div>

        {/* Room Switcher Tabs */}
        <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/15 bg-[#12100d]/85 p-1.5 backdrop-blur-xl">
          {ROOM_TOUR_SCENES.map((scene) => {
            const active = scene.id === activeScene.id;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => handleSwitchScene(scene.id)}
                className={`rounded-full px-3.5 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-all duration-300 ease-out ${
                  active
                    ? "bg-[#c8a46b] text-[#12100d] font-semibold"
                    : "text-[#cfc6b6] hover:bg-white/10 hover:text-white"
                }`}
              >
                {scene.label}
              </button>
            );
          })}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onBookViewing}
            className="hidden sm:inline-flex items-center rounded-full bg-[#c8a46b] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#12100d] transition hover:bg-[#dcba80]"
          >
            Book a Viewing
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close 360 tour"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#12100d]/85 text-[#e8e0d2] backdrop-blur-xl transition hover:border-[#c8a46b] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 360° Panorama Three.js Canvas with Smooth Room Cross-Fade */}
      <div className="relative h-full w-full cursor-grab active:cursor-grabbing">
        <div
          className={`pointer-events-none absolute inset-0 z-10 bg-[#090807] transition-opacity duration-300 ease-out ${
            fading ? "opacity-100" : "opacity-0"
          }`}
        />
        <Canvas camera={{ position: [0, 0, 0.1], fov }}>
          <FovController fov={fov} />
          <Suspense fallback={null}>
            <PanoramaSphere url={activeScene.panoramaUrl} />
          </Suspense>
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            enableDamping
            dampingFactor={0.07}
            rotateSpeed={-0.45}
          />
        </Canvas>
      </div>

      {/* Bottom Info & Zoom Controls */}
      <div className="pointer-events-none fixed bottom-5 left-4 right-4 z-20 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:px-4">
        <div className="pointer-events-auto max-w-md rounded-2xl border border-white/12 bg-[#12100d]/82 p-4 backdrop-blur-xl">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#c8a46b]">
            <Compass className="h-3.5 w-3.5" />
            <span>{activeScene.subtitle}</span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-3">
            {activeScene.highlights.map((item, idx) => (
              <div key={idx} className="rounded-xl bg-white/[0.04] p-2.5">
                <p className="text-[11px] font-semibold text-[#f4efe6]">
                  {item.label}
                </p>
                <p className="mt-0.5 text-[11px] text-[#a99e8c]">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="pointer-events-auto flex items-center justify-between gap-3 rounded-full border border-white/15 bg-[#12100d]/82 px-4 py-2 backdrop-blur-xl">
          <span className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#cfc6b6]">
            <Move className="h-3.5 w-3.5 text-[#c8a46b]" />
            Drag to look around
          </span>
          <div className="h-4 w-px bg-white/15" />
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setFov((f) => Math.max(45, f - 8))}
              aria-label="Zoom in"
              className="rounded-full p-1.5 text-[#d9d0c1] hover:bg-white/10"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setFov((f) => Math.min(95, f + 8))}
              aria-label="Zoom out"
              className="rounded-full p-1.5 text-[#d9d0c1] hover:bg-white/10"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
