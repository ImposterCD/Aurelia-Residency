"use client";

import React, { useMemo, useRef } from "react";
import { Html, RoundedBox } from "@react-three/drei";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { ApartmentUnit, BlueprintRoom, LightingMode } from "@/data/residences";
import {
  createProceduralTextures,
  type ProceduralTextureSet,
} from "./proceduralMaterials";

export interface MappedRoom3D {
  room: BlueprintRoom;
  cx: number;
  cz: number;
  w: number;
  d: number;
}

interface FloorCutaway3DProps {
  units: ApartmentUnit[];
  selectedUnitId: string | null;
  hoveredUnitId: string | null;
  selectedRoomId: string | null;
  hoveredRoomId: string | null;
  isRoomView: boolean;
  lighting: LightingMode;
  onSelectUnit: (unit: ApartmentUnit) => void;
  onHoverUnit: (unitId: string | null) => void;
  onSelectRoom: (unit: ApartmentUnit, mapped: MappedRoom3D) => void;
  onHoverRoom: (unitId: string | null, roomId: string | null) => void;
}

export function mapRoomsTo3D(unit: ApartmentUnit): MappedRoom3D[] {
  const interior = unit.blueprintRooms.filter((r) => r.kind !== "terrace");
  const terraces = unit.blueprintRooms.filter((r) => r.kind === "terrace");
  if (interior.length === 0) return [];

  const minX = Math.min(...interior.map((r) => r.x));
  const maxX = Math.max(...interior.map((r) => r.x + r.w));
  const minY = Math.min(...interior.map((r) => r.y));
  const maxY = Math.max(...interior.map((r) => r.y + r.h));

  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);

  const { x: ux, z: uz, w: uw, d: ud, terrace: t3dList } = unit.footprint3D;

  const mappedInterior: MappedRoom3D[] = interior.map((room) => {
    const rw = (room.w / spanX) * uw;
    const rd = (room.h / spanY) * ud;
    const nx = (room.x + room.w / 2 - minX) / spanX;
    const ny = (room.y + room.h / 2 - minY) / spanY;
    const cx = ux - uw / 2 + nx * uw;
    const cz = uz - ud / 2 + ny * ud;
    return { room, cx, cz, w: rw, d: rd };
  });

  const mappedTerraces: MappedRoom3D[] = terraces.map((room, idx) => {
    const t3d = t3dList[idx] ?? t3dList[0];
    return {
      room,
      cx: t3d ? t3d.x : ux,
      cz: t3d ? t3d.z : uz + ud / 2 + 0.45,
      w: t3d ? t3d.w : uw,
      d: t3d ? t3d.d : 0.85,
    };
  });

  return [...mappedInterior, ...mappedTerraces];
}

function DiningChair({
  position,
  rotationY,
  textures,
}: {
  position: [number, number, number];
  rotationY: number;
  textures: ProceduralTextureSet;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[
        [-0.046, -0.046],
        [0.046, -0.046],
        [-0.046, 0.046],
        [0.046, 0.046],
      ].map(([lx, lz], idx) => (
        <mesh key={idx} position={[lx, 0.045, lz]} castShadow>
          <cylinderGeometry args={[0.007, 0.005, 0.09, 6]} />
          <meshStandardMaterial map={textures.woodFloorMap} color="#c4a67d" roughness={0.55} />
        </mesh>
      ))}
      <RoundedBox
        args={[0.13, 0.03, 0.13]}
        radius={0.014}
        smoothness={3}
        position={[0, 0.095, 0]}
        castShadow
      >
        <meshStandardMaterial
          map={textures.fabricMap}
          bumpMap={textures.fabricBump}
          bumpScale={0.01}
          color="#efe7da"
          roughness={0.86}
        />
      </RoundedBox>
      <RoundedBox
        args={[0.132, 0.088, 0.024]}
        radius={0.01}
        smoothness={3}
        position={[0, 0.148, -0.052]}
        castShadow
      >
        <meshStandardMaterial
          map={textures.fabricMap}
          bumpMap={textures.fabricBump}
          bumpScale={0.01}
          color="#e8dfd0"
          roughness={0.86}
        />
      </RoundedBox>
    </group>
  );
}

function BarrelBoucleChair({
  position,
  rotationY,
  textures,
}: {
  position: [number, number, number];
  rotationY: number;
  textures: ProceduralTextureSet;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Curved barrel base & seat */}
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.115, 0.11, 0.1, 18]} />
        <meshStandardMaterial
          map={textures.fabricMap}
          bumpMap={textures.fabricBump}
          bumpScale={0.012}
          color="#efe7da"
          roughness={0.9}
        />
      </mesh>
      {/* Curved wrap-around backrest arc */}
      <mesh position={[0, 0.13, -0.035]} castShadow>
        <cylinderGeometry args={[0.115, 0.115, 0.1, 18, 1, false, -Math.PI * 0.65, Math.PI * 1.3]} />
        <meshStandardMaterial
          map={textures.fabricMap}
          bumpMap={textures.fabricBump}
          bumpScale={0.012}
          color="#ebe2d3"
          roughness={0.9}
        />
      </mesh>
    </group>
  );
}

function CurvedBoucleSofa({
  position,
  rotationY,
  radius,
  textures,
}: {
  position: [number, number, number];
  rotationY: number;
  radius: number;
  textures: ProceduralTextureSet;
}) {
  // 5-segment curved cream bouclé crescent sofa matching the 360° Living Room panorama
  const angles = [-0.62, -0.31, 0, 0.31, 0.62];
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {angles.map((ang, idx) => {
        const sx = Math.sin(ang) * radius;
        const sz = (1 - Math.cos(ang)) * radius;
        return (
          <group key={idx} position={[sx, 0, sz]} rotation={[0, -ang, 0]}>
            <RoundedBox
              args={[0.24, 0.095, 0.25]}
              radius={0.03}
              smoothness={4}
              position={[0, 0.065, 0]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial
                map={textures.fabricMap}
                bumpMap={textures.fabricBump}
                bumpScale={0.012}
                color="#f4eee4"
                roughness={0.88}
              />
            </RoundedBox>
            <RoundedBox
              args={[0.23, 0.125, 0.09]}
              radius={0.028}
              smoothness={4}
              position={[0, 0.145, -0.085]}
              castShadow
            >
              <meshStandardMaterial
                map={textures.fabricMap}
                bumpMap={textures.fabricBump}
                bumpScale={0.012}
                color="#ede5d7"
                roughness={0.9}
              />
            </RoundedBox>
          </group>
        );
      })}
      {/* Cream linen throw pillows matching the 360° render */}
      <RoundedBox
        args={[0.09, 0.085, 0.038]}
        radius={0.015}
        position={[-0.22, 0.15, 0.01]}
        rotation={[-0.22, 0.28, 0.06]}
        castShadow
      >
        <meshStandardMaterial map={textures.fabricMap} color="#dfd3bf" roughness={0.88} />
      </RoundedBox>
      <RoundedBox
        args={[0.09, 0.085, 0.038]}
        radius={0.015}
        position={[0.2, 0.15, 0.01]}
        rotation={[-0.22, -0.25, -0.06]}
        castShadow
      >
        <meshStandardMaterial map={textures.fabricMap} color="#d6c7b0" roughness={0.88} />
      </RoundedBox>
    </group>
  );
}

function RoomFurnishings({
  mapped,
  isNight,
  isRoomView,
  isFocusedRoom,
  textures,
}: {
  mapped: MappedRoom3D;
  isNight: boolean;
  isRoomView: boolean;
  isFocusedRoom: boolean;
  textures: ProceduralTextureSet;
}) {
  const { room, cx, cz, w, d } = mapped;
  const wallH = isRoomView && isFocusedRoom ? 1.12 : 0.56;
  const wallT = 0.055;
  const frontWallH = isFocusedRoom ? 0.12 : wallH;

  if (room.kind === "terrace") {
    // Matches the private terrace seen outside the windows in the 360° Primary Bedroom panorama:
    // Two cream-cushioned teak outdoor lounge sofas + low stone table + olive planter
    return (
      <group>
        <RoundedBox
          args={[Math.min(0.68, w * 0.28), 0.095, Math.min(0.36, d * 0.45)]}
          radius={0.024}
          smoothness={3}
          position={[cx - (w > d ? w * 0.22 : 0), 0.1, cz - (d > w ? d * 0.22 : 0)]}
          castShadow
        >
          <meshStandardMaterial
            map={textures.fabricMap}
            bumpMap={textures.fabricBump}
            bumpScale={0.01}
            color="#f0e9dd"
            roughness={0.86}
          />
        </RoundedBox>
        <RoundedBox
          args={[Math.min(0.56, w * 0.24), 0.095, Math.min(0.34, d * 0.42)]}
          radius={0.024}
          smoothness={3}
          position={[cx + (w > d ? w * 0.1 : 0), 0.1, cz + (d > w ? d * 0.1 : 0)]}
          castShadow
        >
          <meshStandardMaterial
            map={textures.fabricMap}
            bumpMap={textures.fabricBump}
            bumpScale={0.01}
            color="#f0e9dd"
            roughness={0.86}
          />
        </RoundedBox>
        <mesh position={[cx - (w > d ? w * 0.05 : 0), 0.085, cz]} castShadow>
          <cylinderGeometry args={[0.12, 0.11, 0.08, 16]} />
          <meshStandardMaterial map={textures.travertineMap} roughness={0.45} />
        </mesh>
        <mesh position={[cx + w * 0.34, 0.12, cz]} castShadow>
          <boxGeometry args={[0.24, 0.13, 0.24]} />
          <meshStandardMaterial color="#574636" roughness={0.8} />
        </mesh>
        <mesh position={[cx + w * 0.34, 0.29, cz]} castShadow>
          <sphereGeometry args={[0.16, 12, 10]} />
          <meshStandardMaterial color="#466340" roughness={0.88} />
        </mesh>
      </group>
    );
  }

  // Open-concept Living + Kitchen: omit partition between living and kitchen so they match the open 360° layout
  const isOpenLivingKitchen = room.kind === "living" || room.kind === "kitchen";

  const renderWalls = () => (
    <group>
      {/* North Back Wall + Baseboard */}
      <mesh position={[cx, wallH / 2, cz - d / 2]} castShadow receiveShadow>
        <boxGeometry args={[w, wallH, wallT]} />
        <meshStandardMaterial
          map={textures.plasterMap}
          bumpMap={textures.plasterBump}
          bumpScale={0.01}
          color="#f2ece2"
          roughness={0.82}
        />
      </mesh>
      <mesh position={[cx, 0.032, cz - d / 2 + 0.03]}>
        <boxGeometry args={[w - 0.04, 0.04, 0.014]} />
        <meshStandardMaterial
          color="#594a3a"
          roughnessMap={textures.bronzeRoughness}
          roughness={0.45}
          metalness={0.35}
        />
      </mesh>

      {/* South Wall with Doorway Opening */}
      <mesh position={[cx - w * 0.28, frontWallH / 2, cz + d / 2]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.44, frontWallH, wallT]} />
        <meshStandardMaterial
          map={textures.plasterMap}
          bumpMap={textures.plasterBump}
          bumpScale={0.01}
          color="#f2ece2"
          roughness={0.82}
        />
      </mesh>
      <mesh position={[cx + w * 0.34, frontWallH / 2, cz + d / 2]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.32, frontWallH, wallT]} />
        <meshStandardMaterial
          map={textures.plasterMap}
          bumpMap={textures.plasterBump}
          bumpScale={0.01}
          color="#f2ece2"
          roughness={0.82}
        />
      </mesh>

      {/* West Wall (skipped on Kitchen so Great Room & Kitchen flow open-concept as in 360° view) */}
      {room.kind !== "kitchen" && (
        <mesh
          position={[cx - w / 2, (isFocusedRoom && cx < 0 ? frontWallH : wallH) / 2, cz]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[wallT, isFocusedRoom && cx < 0 ? frontWallH : wallH, d]} />
          <meshStandardMaterial
            map={textures.plasterMap}
            bumpMap={textures.plasterBump}
            bumpScale={0.01}
            color="#ebe4d8"
            roughness={0.82}
          />
        </mesh>
      )}

      {/* East Wall (skipped on Living so Great Room & Kitchen flow open-concept as in 360° view) */}
      {!isOpenLivingKitchen && (
        <mesh
          position={[
            cx + w / 2,
            (isFocusedRoom && cx >= 0 ? frontWallH : wallH) / 2,
            cz - d * 0.26,
          ]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[wallT, isFocusedRoom && cx >= 0 ? frontWallH : wallH, d * 0.48]} />
          <meshStandardMaterial
            map={textures.plasterMap}
            bumpMap={textures.plasterBump}
            bumpScale={0.01}
            color="#ebe4d8"
            roughness={0.82}
          />
        </mesh>
      )}

      {isFocusedRoom && (
        <mesh position={[cx, wallH - 0.04, cz - d / 2 + 0.04]}>
          <boxGeometry args={[w * 0.9, 0.025, 0.035]} />
          <meshStandardMaterial
            color="#ffe6ba"
            emissive="#ffca7a"
            emissiveIntensity={1.6}
          />
        </mesh>
      )}
    </group>
  );

  if (room.kind === "living") {
    const tableCx = cx + w * 0.26;
    const tableCz = cz + d * 0.14;

    return (
      <group>
        {renderWalls()}

        {/* Fluted Travertine Architectural Column matching 360° Living+Kitchen Panorama */}
        <mesh position={[cx - w * 0.42, wallH / 2, cz - d * 0.4]} castShadow receiveShadow>
          <cylinderGeometry args={[0.075, 0.075, wallH, 16]} />
          <meshStandardMaterial
            map={textures.travertineMap}
            bumpMap={textures.travertineBump}
            bumpScale={0.02}
            roughness={0.55}
          />
        </mesh>

        {/* Curated Gallery Art on North Wall */}
        {isFocusedRoom && (
          <group position={[cx + w * 0.16, wallH * 0.58, cz - d / 2 + 0.04]}>
            <mesh castShadow>
              <boxGeometry args={[0.48, 0.36, 0.022]} />
              <meshStandardMaterial color="#b99052" metalness={0.72} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0, 0.013]}>
              <planeGeometry args={[0.42, 0.3]} />
              <meshStandardMaterial map={textures.artMap} roughness={0.75} />
            </mesh>
          </group>
        )}

        {/* Circular Cream Woven Rug matching 360° Living Room */}
        <mesh position={[cx - w * 0.14, 0.02, cz]} receiveShadow>
          <cylinderGeometry args={[Math.min(0.68, w * 0.32), Math.min(0.68, w * 0.32), 0.012, 32]} />
          <meshStandardMaterial
            map={textures.rugMap}
            bumpMap={textures.rugBump}
            bumpScale={0.014}
            color="#ebe3d5"
            roughness={0.95}
          />
        </mesh>

        {/* Curved Crescent Cream Bouclé Sofa matching 360° Living Room */}
        <CurvedBoucleSofa
          position={[cx - w * 0.14, 0.02, cz - d * 0.14]}
          rotationY={0.12}
          radius={0.72}
          textures={textures}
        />

        {/* Two Curved Cream Bouclé Barrel Armchairs + Small Pedestal Side Table */}
        <BarrelBoucleChair
          position={[cx - w * 0.34, 0.02, cz + d * 0.08]}
          rotationY={0.95}
          textures={textures}
        />
        <BarrelBoucleChair
          position={[cx - w * 0.24, 0.02, cz + d * 0.22]}
          rotationY={2.2}
          textures={textures}
        />
        <mesh position={[cx - w * 0.34, 0.08, cz + d * 0.2]} castShadow>
          <cylinderGeometry args={[0.065, 0.055, 0.12, 14]} />
          <meshStandardMaterial map={textures.travertineMap} roughness={0.45} />
        </mesh>

        {/* Organic Sculpted Travertine Coffee Table with Book & Ceramic Vase */}
        <group position={[cx - w * 0.13, 0.025, cz + d * 0.05]}>
          <mesh position={[-0.08, 0.03, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.055, 0.06, 12]} />
            <meshStandardMaterial map={textures.travertineMap} roughness={0.5} />
          </mesh>
          <mesh position={[0.08, 0.03, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.055, 0.06, 12]} />
            <meshStandardMaterial map={textures.travertineMap} roughness={0.5} />
          </mesh>
          <RoundedBox
            args={[0.38, 0.028, 0.24]}
            radius={0.014}
            smoothness={4}
            position={[0, 0.072, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial map={textures.travertineMap} color="#ebe2d3" roughness={0.42} />
          </RoundedBox>
          <mesh position={[-0.07, 0.092, 0.01]} castShadow>
            <boxGeometry args={[0.1, 0.016, 0.075]} />
            <meshStandardMaterial color="#3b3228" roughness={0.65} />
          </mesh>
          <mesh position={[0.07, 0.118, -0.01]} castShadow>
            <cylinderGeometry args={[0.018, 0.026, 0.06, 12]} />
            <meshStandardMaterial color="#dcd2c2" roughness={0.35} />
          </mesh>
        </group>

        {/* Round Travertine Dining Table & 4 Cream/Oak Chairs (matching right side of 360° panorama) */}
        <group position={[tableCx, 0.02, tableCz]}>
          <mesh position={[0, 0.145, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.26, 0.26, 0.03, 28]} />
            <meshStandardMaterial map={textures.travertineMap} color="#ede4d6" roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.07, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.095, 0.14, 16]} />
            <meshStandardMaterial map={textures.travertineMap} color="#dfd5c6" roughness={0.48} />
          </mesh>
          {/* Ceramic Vase with Greenery */}
          <mesh position={[0, 0.185, 0]} castShadow>
            <cylinderGeometry args={[0.024, 0.032, 0.055, 12]} />
            <meshStandardMaterial color="#e8dfd1" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.225, 0]}>
            <sphereGeometry args={[0.036, 8, 8]} />
            <meshStandardMaterial color="#587049" roughness={0.88} />
          </mesh>
          {[0, 1, 2, 3].map((idx) => {
            const ang = (idx * Math.PI) / 2 + Math.PI / 4;
            return (
              <DiningChair
                key={`dchair-${idx}`}
                position={[Math.cos(ang) * 0.33, 0, Math.sin(ang) * 0.33]}
                rotationY={-ang - Math.PI / 2}
                textures={textures}
              />
            );
          })}
        </group>

        {/* Brushed Brass Floor Lamp */}
        <group position={[cx - w * 0.36, 0.02, cz - d * 0.22]}>
          <mesh position={[0, 0.015, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.05, 0.024, 14]} />
            <meshStandardMaterial color="#b99052" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.011, 0.014, 0.38, 10]} />
            <meshStandardMaterial color="#b99052" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.41, 0]}>
            <sphereGeometry args={[0.062, 16, 14]} />
            <meshStandardMaterial
              color="#fff1d6"
              emissive="#ffca7a"
              emissiveIntensity={isNight || isFocusedRoom ? 1.8 : 0.7}
            />
          </mesh>
        </group>
      </group>
    );
  }

  if (room.kind === "kitchen") {
    const islandW = Math.min(0.98, w * 0.72);
    return (
      <group>
        {renderWalls()}
        {/* Warm Fluted Oak Cabinetry & Calacatta Backsplash (matches 360° Living+Kitchen) */}
        <mesh position={[cx, 0.16, cz - d * 0.34]} castShadow receiveShadow>
          <boxGeometry args={[w * 0.84, 0.28, 0.22]} />
          <meshStandardMaterial
            map={textures.woodFloorMap}
            bumpMap={textures.walnutBump}
            bumpScale={0.012}
            color="#b68c5e"
            roughness={0.55}
          />
        </mesh>
        <mesh position={[cx, 0.305, cz - d * 0.34]} receiveShadow>
          <boxGeometry args={[w * 0.85, 0.02, 0.23]} />
          <meshPhysicalMaterial map={textures.marbleMap} roughness={0.18} clearcoat={0.7} />
        </mesh>
        {/* Tall Oak Refrigerator & Oven Tower */}
        <mesh position={[cx + w * 0.35, 0.42, cz - d * 0.34]} castShadow>
          <boxGeometry args={[0.24, 0.78, 0.23]} />
          <meshStandardMaterial map={textures.woodFloorMap} color="#ad8356" roughness={0.55} />
        </mesh>
        <mesh position={[cx - w * 0.18, 0.318, cz - d * 0.34]}>
          <boxGeometry args={[0.26, 0.008, 0.15]} />
          <meshPhysicalMaterial color="#181a1d" roughness={0.1} metalness={0.4} clearcoat={1} />
        </mesh>
        {isFocusedRoom && (
          <mesh position={[cx - w * 0.08, 0.58, cz - d * 0.38]} castShadow>
            <boxGeometry args={[w * 0.64, 0.34, 0.15]} />
            <meshStandardMaterial map={textures.woodFloorMap} color="#b68c5e" roughness={0.55} />
          </mesh>
        )}

        {/* Calacatta Marble Waterfall Island + Sink + Fruit Bowl */}
        <RoundedBox
          args={[islandW, 0.26, 0.34]}
          radius={0.01}
          smoothness={3}
          position={[cx, 0.15, cz + d * 0.08]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial map={textures.marbleMap} roughness={0.16} clearcoat={0.8} />
        </RoundedBox>
        <mesh position={[cx + 0.06, 0.282, cz + d * 0.06]}>
          <boxGeometry args={[0.18, 0.008, 0.12]} />
          <meshStandardMaterial color="#2b2e33" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[cx + 0.06, 0.32, cz + d * 0.02]}>
          <cylinderGeometry args={[0.008, 0.01, 0.075, 8]} />
          <meshStandardMaterial color="#c8a46b" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[cx - 0.18, 0.295, cz + d * 0.08]} castShadow>
          <cylinderGeometry args={[0.06, 0.035, 0.03, 14]} />
          <meshStandardMaterial color="#6e543a" roughness={0.65} />
        </mesh>

        {/* Linear Champagne-Bronze Pendant Bar over Island (matches 360° Living+Kitchen) */}
        {isFocusedRoom && (
          <mesh position={[cx, 0.72, cz + d * 0.08]}>
            <boxGeometry args={[Math.min(0.84, w * 0.6), 0.022, 0.032]} />
            <meshStandardMaterial
              color="#ffe5b4"
              emissive="#ffca7a"
              emissiveIntensity={1.6}
            />
          </mesh>
        )}

        {/* Three Warm Oak & Cream Barstools (matching 360° Living+Kitchen) */}
        {[-0.26, 0, 0.26].map((ox, idx) => (
          <group key={`stool-${idx}`} position={[cx + ox * islandW, 0.02, cz + d * 0.32]}>
            {[
              [-0.04, -0.04],
              [0.04, -0.04],
              [-0.04, 0.04],
              [0.04, 0.04],
            ].map(([lx, lz], lidx) => (
              <mesh key={lidx} position={[lx, 0.075, lz]} castShadow>
                <cylinderGeometry args={[0.007, 0.005, 0.15, 6]} />
                <meshStandardMaterial map={textures.woodFloorMap} color="#b68c5e" roughness={0.55} />
              </mesh>
            ))}
            <RoundedBox
              args={[0.125, 0.03, 0.125]}
              radius={0.012}
              smoothness={3}
              position={[0, 0.16, 0]}
              castShadow
            >
              <meshStandardMaterial map={textures.fabricMap} color="#efe7da" roughness={0.86} />
            </RoundedBox>
            <RoundedBox
              args={[0.12, 0.045, 0.02]}
              radius={0.008}
              position={[0, 0.19, 0.052]}
              castShadow
            >
              <meshStandardMaterial map={textures.woodFloorMap} color="#b68c5e" roughness={0.55} />
            </RoundedBox>
          </group>
        ))}
      </group>
    );
  }

  if (room.kind === "bedroom") {
    const bedW = Math.min(0.68, w * 0.52);
    const bedD = Math.min(0.78, d * 0.56);
    return (
      <group>
        {renderWalls()}
        {/* Circular Cream Woven Rug matching 360° Primary Bedroom Panorama */}
        <mesh position={[cx, 0.018, cz + d * 0.02]} receiveShadow>
          <cylinderGeometry args={[bedW * 0.92, bedW * 0.92, 0.012, 32]} />
          <meshStandardMaterial
            map={textures.rugMap}
            bumpMap={textures.rugBump}
            bumpScale={0.014}
            color="#ede6da"
            roughness={0.95}
          />
        </mesh>

        {/* Curved Cream Upholstered Low-Profile King Platform Bed */}
        <RoundedBox
          args={[bedW * 1.04, 0.075, bedD * 1.02]}
          radius={0.024}
          position={[cx, 0.055, cz - d * 0.04]}
          castShadow
        >
          <meshStandardMaterial
            map={textures.fabricMap}
            bumpMap={textures.fabricBump}
            bumpScale={0.01}
            color="#e8dfd1"
            roughness={0.86}
          />
        </RoundedBox>
        <RoundedBox
          args={[bedW * 0.96, 0.075, bedD * 0.94]}
          radius={0.025}
          smoothness={4}
          position={[cx, 0.11, cz - d * 0.04]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={textures.fabricMap}
            bumpMap={textures.fabricBump}
            bumpScale={0.01}
            color="#f5f0e7"
            roughness={0.88}
          />
        </RoundedBox>
        <RoundedBox
          args={[bedW * 0.98, 0.028, bedD * 0.42]}
          radius={0.012}
          position={[cx, 0.142, cz + bedD * 0.2]}
          castShadow
        >
          <meshStandardMaterial color="#d8cbb7" roughness={0.9} />
        </RoundedBox>

        {/* Full Fluted Walnut Accent Wall behind Bed matching 360° Primary Bedroom */}
        <mesh position={[cx, isFocusedRoom ? 0.52 : 0.24, cz - d * 0.48]} castShadow>
          <boxGeometry args={[bedW * 1.55, isFocusedRoom ? 0.98 : 0.42, 0.04]} />
          <meshStandardMaterial
            map={textures.walnutMap}
            bumpMap={textures.walnutBump}
            bumpScale={0.016}
            roughness={0.55}
          />
        </mesh>

        {/* Linen Pillows + Bolster */}
        {[-bedW * 0.22, bedW * 0.22].map((px, idx) => (
          <RoundedBox
            key={`pil-${idx}`}
            args={[bedW * 0.36, 0.048, 0.16]}
            radius={0.02}
            smoothness={3}
            position={[cx + px, 0.168, cz - d * 0.04 - bedD * 0.32]}
            rotation={[0.18, 0, 0]}
            castShadow
          >
            <meshStandardMaterial color="#fcfaf6" roughness={0.85} />
          </RoundedBox>
        ))}

        {/* Honed Travertine Nightstands + Hanging Bronze Pendant Lights (matching 360° Primary Bedroom) */}
        {[-bedW * 0.72, bedW * 0.72].map((lx, idx) => (
          <group key={`lamp-${idx}`} position={[cx + lx, 0.02, cz - d * 0.04 - bedD * 0.34]}>
            <RoundedBox args={[0.16, 0.14, 0.16]} radius={0.01} position={[0, 0.07, 0]} castShadow>
              <meshStandardMaterial map={textures.travertineMap} color="#dfd5c7" roughness={0.45} />
            </RoundedBox>
            {isFocusedRoom && (
              <mesh position={[0, 0.42, 0]}>
                <cylinderGeometry args={[0.004, 0.004, 0.36, 6]} />
                <meshStandardMaterial color="#b99052" metalness={0.8} />
              </mesh>
            )}
            <mesh position={[0, 0.24, 0]}>
              <cylinderGeometry args={[0.024, 0.024, 0.065, 12]} />
              <meshStandardMaterial
                color="#ffe5b4"
                emissive="#ffca7a"
                emissiveIntensity={isNight || isFocusedRoom ? 1.8 : 0.7}
              />
            </mesh>
          </group>
        ))}

        {/* Walnut Built-In Wardrobe Wall + Curved Cream Barrel Armchair in Corner */}
        <mesh position={[cx + w * 0.42, isFocusedRoom ? 0.48 : 0.24, cz - d * 0.18]} castShadow>
          <boxGeometry args={[0.16, isFocusedRoom ? 0.92 : 0.44, d * 0.46]} />
          <meshStandardMaterial map={textures.walnutMap} color="#6b4b32" roughness={0.55} />
        </mesh>
        <BarrelBoucleChair
          position={[cx + w * 0.34, 0.02, cz + d * 0.26]}
          rotationY={-2.4}
          textures={textures}
        />
        <mesh position={[cx + w * 0.24, 0.08, cz + d * 0.26]} castShadow>
          <cylinderGeometry args={[0.055, 0.048, 0.11, 14]} />
          <meshStandardMaterial map={textures.travertineMap} roughness={0.42} />
        </mesh>
      </group>
    );
  }

  if (room.kind === "bathroom") {
    return (
      <group>
        {renderWalls()}
        <group position={[cx - w * 0.18, 0.02, cz]} scale={[1.35, 1, 0.82]}>
          <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.18, 0.15, 0.17, 24]} />
            <meshPhysicalMaterial color="#faf8f5" roughness={0.14} clearcoat={0.9} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.15, 0.14, 0.03, 20]} />
            <meshPhysicalMaterial color="#a9cedf" roughness={0.08} clearcoat={1} />
          </mesh>
        </group>
        <mesh position={[cx - w * 0.34, 0.13, cz]}>
          <cylinderGeometry args={[0.009, 0.012, 0.22, 8]} />
          <meshStandardMaterial color="#c8a46b" metalness={0.85} roughness={0.2} />
        </mesh>

        <mesh position={[cx + w * 0.34, 0.32, cz + d * 0.14]}>
          <boxGeometry args={[0.02, 0.62, d * 0.45]} />
          <meshPhysicalMaterial
            color="#a9cedf"
            transparent
            opacity={0.28}
            roughness={0.06}
            clearcoat={1}
          />
        </mesh>

        <mesh position={[cx + w * 0.2, 0.13, cz - d * 0.26]} castShadow receiveShadow>
          <boxGeometry args={[w * 0.46, 0.22, 0.18]} />
          <meshPhysicalMaterial map={textures.marbleMap} roughness={0.2} clearcoat={0.7} />
        </mesh>
        {[-0.08, 0.08].map((vx, idx) => (
          <mesh key={`sink-${idx}`} position={[cx + w * 0.2 + vx, 0.25, cz - d * 0.26]} castShadow>
            <cylinderGeometry args={[0.055, 0.045, 0.03, 14]} />
            <meshStandardMaterial color="#fbf9f6" roughness={0.15} />
          </mesh>
        ))}
        {isFocusedRoom && (
          <group position={[cx + w * 0.2, 0.48, cz - d * 0.34]}>
            <mesh>
              <boxGeometry args={[w * 0.42, 0.34, 0.015]} />
              <meshStandardMaterial
                color="#ffe5ba"
                emissive="#ffca7a"
                emissiveIntensity={1.2}
              />
            </mesh>
            <mesh position={[0, 0, 0.012]}>
              <boxGeometry args={[w * 0.38, 0.3, 0.01]} />
              <meshPhysicalMaterial
                color="#dce8f0"
                metalness={0.88}
                roughness={0.08}
                clearcoat={1}
              />
            </mesh>
          </group>
        )}
      </group>
    );
  }

  if (room.kind === "study") {
    return (
      <group>
        {renderWalls()}
        <RoundedBox
          args={[w * 0.56, 0.04, 0.24]}
          radius={0.01}
          position={[cx, 0.15, cz - d * 0.1]}
          castShadow
        >
          <meshStandardMaterial map={textures.walnutMap} roughness={0.5} />
        </RoundedBox>
        <DiningChair position={[cx, 0.02, cz + d * 0.12]} rotationY={0} textures={textures} />
      </group>
    );
  }

  return renderWalls();
}

export function FloorCutaway3D({
  units,
  selectedUnitId,
  hoveredUnitId,
  selectedRoomId,
  hoveredRoomId,
  isRoomView,
  lighting,
  onSelectUnit,
  onHoverUnit,
  onSelectRoom,
  onHoverRoom,
}: FloorCutaway3DProps) {
  const textures = useMemo(() => createProceduralTextures(), []);
  const isNight = lighting === "night";
  const groupRef = useRef<THREE.Group | null>(null);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        2.2,
        6.0,
        delta
      );
    }
  });

  return (
    <group ref={groupRef} position={[0, 1.85, 0]}>
      {/* Main Structural Travertine Floorplate Base Slab */}
      <mesh position={[0, -0.18, 0]} receiveShadow castShadow>
        <boxGeometry args={[14.8, 0.24, 10.4]} />
        <meshStandardMaterial
          map={textures.travertineMap}
          bumpMap={textures.travertineBump}
          bumpScale={0.015}
          color={isNight ? "#5a5349" : "#ffffff"}
          roughness={0.58}
        />
      </mesh>

      {/* Architectural Champagne-Bronze Perimeter Frame */}
      <mesh position={[0, -0.18, 0]}>
        <boxGeometry args={[15.0, 0.16, 10.6]} />
        <meshStandardMaterial color="#b99257" metalness={0.82} roughness={0.24} />
      </mesh>

      {/* Central Elevator & Private Lift Lobby Spine */}
      <group position={[0, 0.38, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.72, 0.82, 7.8]} />
          <meshStandardMaterial
            map={textures.travertineMap}
            color="#9e9383"
            roughness={0.62}
          />
        </mesh>
        {[-1.8, 1.8].map((ez, idx) => (
          <mesh key={`elev-${idx}`} position={[0, 0.02, ez]}>
            <boxGeometry args={[0.76, 0.65, 0.9]} />
            <meshStandardMaterial color="#c8a46b" metalness={0.84} roughness={0.22} />
          </mesh>
        ))}
        <mesh position={[0, 0.44, 0]}>
          <boxGeometry args={[0.42, 0.06, 7.4]} />
          <meshStandardMaterial
            color="#e7c68c"
            emissive="#c8a46b"
            emissiveIntensity={0.65}
          />
        </mesh>
      </group>

      {/* Interactive 3D Apartment Cutaways */}
      {units.map((unit) => {
        const isSelected = unit.id === selectedUnitId;
        const isHovered = unit.id === hoveredUnitId;
        const activeUnit = isSelected || isHovered;
        const { x, z, w, d, terrace } = unit.footprint3D;
        const mappedRooms = mapRoomsTo3D(unit);

        return (
          <group key={unit.id}>
            <mesh position={[x, -0.025, z]} receiveShadow>
              <boxGeometry args={[w + 0.08, 0.04, d + 0.08]} />
              <meshStandardMaterial
                color={activeUnit ? "#f2cc80" : "#5e5446"}
                emissive={isSelected ? "#e0a84c" : isHovered ? "#b58538" : "#000000"}
                emissiveIntensity={isSelected ? 0.8 : isHovered ? 0.45 : 0}
                metalness={0.5}
                roughness={0.35}
              />
            </mesh>

            {mappedRooms.map((mr) => {
              const isTerrace = mr.room.kind === "terrace";
              const isRoomFocused = isRoomView && isSelected && selectedRoomId === mr.room.id;
              const isRoomHovered = hoveredRoomId === `${unit.id}:${mr.room.id}`;

              // Match 360° views: Living + Kitchen + Foyer use honed travertine stone; Bedroom + Study use European Oak
              const isStoneFloor =
                mr.room.kind === "living" ||
                mr.room.kind === "kitchen" ||
                mr.room.kind === "foyer" ||
                mr.room.kind === "bathroom";

              const handleRoomOver = (e: ThreeEvent<PointerEvent>) => {
                e.stopPropagation();
                document.body.style.cursor = "pointer";
                onHoverUnit(unit.id);
                onHoverRoom(unit.id, mr.room.id);
              };

              const handleRoomOut = (e: ThreeEvent<PointerEvent>) => {
                e.stopPropagation();
                document.body.style.cursor = "auto";
                onHoverUnit(null);
                onHoverRoom(null, null);
              };

              const handleRoomClick = (e: ThreeEvent<MouseEvent>) => {
                e.stopPropagation();
                onSelectUnit(unit);
                onSelectRoom(unit, mr);
              };

              return (
                <group key={mr.room.id}>
                  {isRoomFocused && (
                    <pointLight
                      position={[mr.cx, 1.55, mr.cz]}
                      intensity={3.0}
                      distance={6.0}
                      color="#ffddb0"
                      castShadow
                      shadow-mapSize-width={1024}
                      shadow-mapSize-height={1024}
                      shadow-bias={-0.002}
                    />
                  )}

                  <mesh
                    position={[mr.cx, isTerrace ? 0.03 : -0.005, mr.cz]}
                    receiveShadow
                    onPointerOver={handleRoomOver}
                    onPointerOut={handleRoomOut}
                    onClick={handleRoomClick}
                  >
                    <boxGeometry
                      args={[
                        mr.w - 0.02,
                        isTerrace ? 0.08 : 0.04,
                        mr.d - 0.02,
                      ]}
                    />
                    <meshStandardMaterial
                      map={
                        isTerrace
                          ? textures.pavingMap
                          : isStoneFloor
                          ? textures.travertineMap
                          : textures.woodFloorMap
                      }
                      bumpMap={
                        isTerrace || isStoneFloor
                          ? textures.travertineBump
                          : textures.woodFloorBump
                      }
                      bumpScale={isStoneFloor ? 0.012 : 0.015}
                      color={
                        isRoomHovered || isRoomFocused
                          ? "#fff6e3"
                          : unit.status === "Sold"
                          ? "#938e87"
                          : activeUnit
                          ? "#f7ead5"
                          : "#e8dfd0"
                      }
                      emissive={
                        isRoomHovered
                          ? "#d9a44c"
                          : isRoomFocused
                          ? "#9e7430"
                          : "#000000"
                      }
                      emissiveIntensity={isRoomHovered ? 0.35 : isRoomFocused ? 0.1 : 0}
                      roughness={isTerrace ? 0.68 : isStoneFloor ? 0.42 : 0.55}
                    />
                  </mesh>

                  <mesh
                    position={[mr.cx, 0.25, mr.cz]}
                    onPointerOver={handleRoomOver}
                    onPointerOut={handleRoomOut}
                    onClick={handleRoomClick}
                    visible={false}
                  >
                    <boxGeometry args={[mr.w * 0.96, 0.45, mr.d * 0.96]} />
                    <meshBasicMaterial />
                  </mesh>

                  <RoomFurnishings
                    mapped={mr}
                    isNight={isNight}
                    isRoomView={isRoomView}
                    isFocusedRoom={isRoomFocused}
                    textures={textures}
                  />

                  {isRoomHovered && !isRoomView && (
                    <Html
                      position={[mr.cx, 0.72, mr.cz]}
                      center
                      distanceFactor={14}
                      style={{ pointerEvents: "none" }}
                    >
                      <div className="whitespace-nowrap rounded-lg border border-[#f3d18d]/70 bg-[#14110d]/95 px-2.5 py-1 text-[10px] tracking-[0.12em] text-[#f7dca2] shadow-xl">
                        Enter {mr.room.label} →
                      </div>
                    </Html>
                  )}
                </group>
              );
            })}

            <mesh position={[x, 0.34, z]}>
              <boxGeometry args={[w + 0.02, 0.64, d + 0.02]} />
              <meshPhysicalMaterial
                color="#8cb4cc"
                transparent
                opacity={activeUnit ? 0.14 : 0.09}
                roughness={0.08}
                metalness={0.2}
                clearcoat={1}
                depthWrite={false}
              />
            </mesh>

            {terrace.map((t, idx) => (
              <mesh key={`bal-${idx}`} position={[t.x, 0.18, t.z]}>
                <boxGeometry args={[t.w, 0.24, t.d]} />
                <meshPhysicalMaterial
                  color="#9fc4d9"
                  transparent
                  opacity={0.3}
                  roughness={0.08}
                  metalness={0.2}
                  clearcoat={1}
                  depthWrite={false}
                />
              </mesh>
            ))}

            {!isRoomView && (
              <Html
                position={[x, activeUnit ? 1.15 : 0.98, z]}
                center
                distanceFactor={15}
                style={{ pointerEvents: "none" }}
              >
                <div
                  className={`whitespace-nowrap rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.16em] backdrop-blur-md transition ${
                    activeUnit
                      ? "border-[#f3d18d] bg-[#16130e]/95 text-[#f7dca2] font-semibold shadow-lg"
                      : "border-white/20 bg-[#12100d]/85 text-[#efe8dc]"
                  }`}
                >
                  {unit.unitNumber} · {unit.type}
                </div>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
}
