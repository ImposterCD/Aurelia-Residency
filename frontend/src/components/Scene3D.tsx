"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  Stars,
} from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { TowersModel } from "./TowersModel";
import { FloorCutaway3D, type MappedRoom3D } from "./FloorCutaway3D";
import { createProceduralTextures } from "./proceduralMaterials";
import type { ApartmentUnit, LightingMode, TowerId } from "@/data/residences";

export type ViewMode = "site" | "floor" | "room";

interface Scene3DProps {
  lighting: LightingMode;
  viewMode: ViewMode;
  selectedTower: TowerId;
  selectedLevel: number;
  hoveredTower: TowerId | null;
  hoveredLevel: number | null;
  floorUnits: ApartmentUnit[];
  selectedUnitId: string | null;
  hoveredUnitId: string | null;
  selectedRoomId: string | null;
  hoveredRoomId: string | null;
  activeRoomFocus: MappedRoom3D | null;
  onSelectFloor: (tower: TowerId, level: number) => void;
  onHoverFloor: (tower: TowerId | null, level: number | null) => void;
  onSelectUnit: (unit: ApartmentUnit) => void;
  onHoverUnit: (unitId: string | null) => void;
  onSelectRoom: (unit: ApartmentUnit, mapped: MappedRoom3D) => void;
  onHoverRoom: (unitId: string | null, roomId: string | null) => void;
  onReady: () => void;
}

interface LightingPreset {
  bg: string;
  fog: string;
  ambientIntensity: number;
  sunColor: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  fillColor: string;
  fillIntensity: number;
  exposure: number;
}

const LIGHTING_PRESETS: Record<LightingMode, LightingPreset> = {
  day: {
    bg: "#b8cde0",
    fog: "#c7d8e8",
    ambientIntensity: 0.65,
    sunColor: "#fff7e8",
    sunIntensity: 2.6,
    sunPosition: [22, 32, 18],
    fillColor: "#8eb8d8",
    fillIntensity: 0.72,
    exposure: 1.05,
  },
  sunset: {
    bg: "#261a1e",
    fog: "#382526",
    ambientIntensity: 0.45,
    sunColor: "#ff9d57",
    sunIntensity: 2.8,
    sunPosition: [-26, 6, 14],
    fillColor: "#7e6b9c",
    fillIntensity: 0.58,
    exposure: 1.12,
  },
  night: {
    bg: "#070a10",
    fog: "#090d14",
    ambientIntensity: 0.28,
    sunColor: "#8fb3e8",
    sunIntensity: 0.9,
    sunPosition: [16, 24, -18],
    fillColor: "#ffbe73",
    fillIntensity: 0.42,
    exposure: 1.08,
  },
};

function SkyDomeCrossFade({ lighting }: { lighting: LightingMode }) {
  const textures = useMemo(() => createProceduralTextures(), []);
  const dayMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const sunsetMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const nightMatRef = useRef<THREE.MeshBasicMaterial | null>(null);

  useFrame((_, delta) => {
    const speed = 3.6;
    if (dayMatRef.current) {
      dayMatRef.current.opacity = THREE.MathUtils.damp(
        dayMatRef.current.opacity,
        lighting === "day" ? 1 : 0,
        speed,
        delta
      );
    }
    if (sunsetMatRef.current) {
      sunsetMatRef.current.opacity = THREE.MathUtils.damp(
        sunsetMatRef.current.opacity,
        lighting === "sunset" ? 1 : 0,
        speed,
        delta
      );
    }
    if (nightMatRef.current) {
      nightMatRef.current.opacity = THREE.MathUtils.damp(
        nightMatRef.current.opacity,
        lighting === "night" ? 1 : 0,
        speed,
        delta
      );
    }
  });

  return (
    <group>
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[94, 48, 32]} />
        <meshBasicMaterial
          ref={dayMatRef}
          map={textures.skyDayMap}
          side={THREE.BackSide}
          fog={false}
          transparent
          opacity={lighting === "day" ? 1 : 0}
          depthWrite={false}
        />
      </mesh>
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[95, 48, 32]} />
        <meshBasicMaterial
          ref={sunsetMatRef}
          map={textures.skySunsetMap}
          side={THREE.BackSide}
          fog={false}
          transparent
          opacity={lighting === "sunset" ? 1 : 0}
          depthWrite={false}
        />
      </mesh>
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[96, 48, 32]} />
        <meshBasicMaterial
          ref={nightMatRef}
          map={textures.skyNightMap}
          side={THREE.BackSide}
          fog={false}
          transparent
          opacity={lighting === "night" ? 1 : 0}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function AtmosphericLightingRig({ lighting }: { lighting: LightingMode }) {
  const { scene, gl } = useThree();
  const ambientRef = useRef<THREE.AmbientLight | null>(null);
  const hemiRef = useRef<THREE.HemisphereLight | null>(null);
  const sunRef = useRef<THREE.DirectionalLight | null>(null);
  const fillRef = useRef<THREE.DirectionalLight | null>(null);

  const bgTarget = useMemo(() => new THREE.Color(), []);
  const fogTarget = useMemo(() => new THREE.Color(), []);
  const sunColorTarget = useMemo(() => new THREE.Color(), []);
  const fillColorTarget = useMemo(() => new THREE.Color(), []);
  const sunPosTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const preset = LIGHTING_PRESETS[lighting];
    const speed = 3.8;
    const t = 1 - Math.exp(-delta * speed);

    bgTarget.set(preset.bg);
    fogTarget.set(preset.fog);
    sunColorTarget.set(preset.sunColor);
    fillColorTarget.set(preset.fillColor);
    sunPosTarget.set(...preset.sunPosition);

    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(bgTarget, t);
    }
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.lerp(fogTarget, t);
    }

    gl.toneMappingExposure = THREE.MathUtils.damp(
      gl.toneMappingExposure,
      preset.exposure,
      speed,
      delta
    );

    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.damp(
        ambientRef.current.intensity,
        preset.ambientIntensity,
        speed,
        delta
      );
    }
    if (hemiRef.current) {
      hemiRef.current.color.lerp(sunColorTarget, t);
      hemiRef.current.groundColor.lerp(bgTarget, t);
      hemiRef.current.intensity = THREE.MathUtils.damp(
        hemiRef.current.intensity,
        preset.fillIntensity,
        speed,
        delta
      );
    }
    if (sunRef.current) {
      sunRef.current.color.lerp(sunColorTarget, t);
      sunRef.current.intensity = THREE.MathUtils.damp(
        sunRef.current.intensity,
        preset.sunIntensity,
        speed,
        delta
      );
      sunRef.current.position.lerp(sunPosTarget, t);
    }
    if (fillRef.current) {
      fillRef.current.color.lerp(fillColorTarget, t);
      fillRef.current.intensity = THREE.MathUtils.damp(
        fillRef.current.intensity,
        preset.fillIntensity * 0.65,
        speed,
        delta
      );
    }
  });

  const initial = LIGHTING_PRESETS[lighting];

  return (
    <>
      <ambientLight ref={ambientRef} intensity={initial.ambientIntensity} />
      <hemisphereLight
        ref={hemiRef}
        args={[initial.sunColor, initial.bg, initial.fillIntensity]}
      />
      <directionalLight
        ref={sunRef}
        position={initial.sunPosition}
        intensity={initial.sunIntensity}
        color={initial.sunColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={75}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={26}
        shadow-camera-bottom={-16}
        shadow-bias={-0.0004}
      />
      <directionalLight
        ref={fillRef}
        position={[-14, 12, -16]}
        intensity={initial.fillIntensity * 0.65}
        color={initial.fillColor}
      />
    </>
  );
}

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function CameraRig({
  viewMode,
  activeRoomFocus,
  controlsRef,
  userInteractingRef,
}: {
  viewMode: ViewMode;
  activeRoomFocus: MappedRoom3D | null;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  userInteractingRef: React.MutableRefObject<boolean>;
}) {
  const { camera } = useThree();
  const animState = useRef<{
    active: boolean;
    elapsed: number;
    duration: number;
    startPos: THREE.Vector3;
    endPos: THREE.Vector3;
    startTarget: THREE.Vector3;
    endTarget: THREE.Vector3;
  }>({
    active: false,
    elapsed: 0,
    duration: 1.0,
    startPos: new THREE.Vector3(26.5, 16.5, 30.5),
    endPos: new THREE.Vector3(26.5, 16.5, 30.5),
    startTarget: new THREE.Vector3(1.8, 9.0, 0),
    endTarget: new THREE.Vector3(1.8, 9.0, 0),
  });

  useEffect(() => {
    const state = animState.current;
    state.startPos.copy(camera.position);
    if (controlsRef.current) {
      state.startTarget.copy(controlsRef.current.target);
    }

    if (viewMode === "room" && activeRoomFocus) {
      const { cx, cz, w, d } = activeRoomFocus;
      const distX = Math.max(1.15, w * 0.56) * (cx < 0 ? -1 : 1);
      const distZ = Math.max(1.35, d * 0.68);
      state.endTarget.set(cx, 2.46, cz);
      state.endPos.set(cx + distX, 3.48, cz + distZ);
      state.duration = 0.85;
    } else if (viewMode === "floor") {
      state.endPos.set(0.4, 12.2, 10.2);
      state.endTarget.set(0, 2.2, 0.2);
      state.duration = 1.05;
    } else {
      state.endPos.set(26.5, 16.5, 30.5);
      state.endTarget.set(1.8, 9.0, 0);
      state.duration = 1.05;
    }

    state.elapsed = 0;
    state.active = true;
    userInteractingRef.current = false;
  }, [viewMode, activeRoomFocus, camera, controlsRef, userInteractingRef]);

  useFrame((_, delta) => {
    const state = animState.current;
    if (!state.active || userInteractingRef.current) {
      if (userInteractingRef.current) {
        state.active = false;
      }
      return;
    }

    state.elapsed = Math.min(state.duration, state.elapsed + delta);
    const progress = state.elapsed / state.duration;
    const eased = easeInOutCubic(progress);

    camera.position.lerpVectors(state.startPos, state.endPos, eased);
    if (controlsRef.current) {
      controlsRef.current.target.lerpVectors(
        state.startTarget,
        state.endTarget,
        eased
      );
      controlsRef.current.update();
    }

    if (progress >= 1) {
      state.active = false;
    }
  });

  return null;
}

function ReadyNotifier({ onReady }: { onReady: () => void }) {
  const fired = useRef(false);
  useFrame(() => {
    if (!fired.current) {
      fired.current = true;
      onReady();
    }
  });
  return null;
}

export function Scene3D({
  lighting,
  viewMode,
  selectedTower,
  selectedLevel,
  hoveredTower,
  hoveredLevel,
  floorUnits,
  selectedUnitId,
  hoveredUnitId,
  selectedRoomId,
  hoveredRoomId,
  activeRoomFocus,
  onSelectFloor,
  onHoverFloor,
  onSelectUnit,
  onHoverUnit,
  onSelectRoom,
  onHoverRoom,
  onReady,
}: Scene3DProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const userInteractingRef = useRef(false);
  const initialPreset = LIGHTING_PRESETS[lighting];
  const showCutaway = viewMode === "floor" || viewMode === "room";

  return (
    <div className="fixed inset-0 z-0 h-full w-full">
      <Canvas
        shadows="soft"
        dpr={[1, 2]}
        camera={{ position: [26.5, 16.5, 30.5], fov: 44, near: 0.15, far: 240 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: initialPreset.exposure,
        }}
      >
        <color attach="background" args={[initialPreset.bg]} />
        <fog attach="fog" args={[initialPreset.fog, 42, 90]} />

        <ReadyNotifier onReady={onReady} />

        {/* Cross-Fading Atmospheric Sky Dome */}
        <SkyDomeCrossFade lighting={lighting} />
        {lighting === "night" && (
          <Stars
            radius={65}
            depth={20}
            count={2200}
            factor={3.2}
            saturation={0.25}
            fade={false}
          />
        )}

        {/* Smoothly Interpolated Sun, Ambient & Exposure Rig */}
        <AtmosphericLightingRig lighting={lighting} />

        {/* Procedural Sky & Horizon Reflections */}
        <Environment resolution={512}>
          <group rotation={[-Math.PI / 3, 0, 0]}>
            <Lightformer
              form="rect"
              intensity={lighting === "night" ? 0.5 : 2.4}
              color={initialPreset.sunColor}
              scale={[26, 8, 1]}
              position={[0, 10, -14]}
            />
            <Lightformer
              form="ring"
              intensity={lighting === "sunset" ? 2.2 : 1.1}
              color={lighting === "sunset" ? "#ffb470" : initialPreset.fillColor}
              scale={[22, 22, 1]}
              position={[-14, 2, 10]}
            />
            <Lightformer
              form="rect"
              intensity={0.85}
              color={initialPreset.fillColor}
              scale={[20, 6, 1]}
              position={[10, 6, 12]}
            />
          </group>
        </Environment>

        {/* Grounding Contact Shadows */}
        {viewMode === "site" && (
          <ContactShadows
            position={[0.4, 0.25, 0]}
            opacity={lighting === "night" ? 0.35 : 0.45}
            scale={28}
            blur={1.8}
            far={6}
          />
        )}
        {showCutaway && (
          <ContactShadows
            position={[0, 2.21, 0]}
            opacity={0.4}
            scale={16}
            blur={1.5}
            far={2.2}
          />
        )}

        {/* Smooth Eased Camera Transitions */}
        <CameraRig
          viewMode={viewMode}
          activeRoomFocus={activeRoomFocus}
          controlsRef={controlsRef}
          userInteractingRef={userInteractingRef}
        />

        {/* Orbit Controls */}
        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.048}
          rotateSpeed={0.62}
          zoomSpeed={0.78}
          minDistance={viewMode === "room" ? 0.9 : viewMode === "floor" ? 7 : 11}
          maxDistance={viewMode === "room" ? 6.5 : viewMode === "floor" ? 24 : 52}
          minPolarAngle={0.22}
          maxPolarAngle={Math.PI / 2 - 0.05}
          enablePan={viewMode === "room"}
          autoRotate={viewMode === "site"}
          autoRotateSpeed={0.28}
          onStart={() => {
            userInteractingRef.current = true;
          }}
        />

        {/* Dual Towers & Landscaped Site */}
        <TowersModel
          lighting={lighting}
          selectedTower={selectedTower}
          selectedLevel={selectedLevel}
          hoveredTower={hoveredTower}
          hoveredLevel={hoveredLevel}
          onSelectFloor={onSelectFloor}
          onHoverFloor={onHoverFloor}
          dimmed={showCutaway}
        />

        {/* Interactive 3D Floorplate Cutaway & Room View */}
        {showCutaway && (
          <FloorCutaway3D
            units={floorUnits}
            selectedUnitId={selectedUnitId}
            hoveredUnitId={hoveredUnitId}
            selectedRoomId={selectedRoomId}
            hoveredRoomId={hoveredRoomId}
            isRoomView={viewMode === "room"}
            lighting={lighting}
            onSelectUnit={onSelectUnit}
            onHoverUnit={onHoverUnit}
            onSelectRoom={onSelectRoom}
            onHoverRoom={onHoverRoom}
          />
        )}
      </Canvas>
    </div>
  );
}
