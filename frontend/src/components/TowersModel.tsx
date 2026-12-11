"use client";

import React, { useMemo } from "react";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import {
  TOWERS,
  isPenthouseLevel,
  type LightingMode,
  type TowerId,
} from "@/data/residences";
import { createProceduralTextures } from "./proceduralMaterials";

interface TowersModelProps {
  lighting: LightingMode;
  selectedTower: TowerId;
  selectedLevel: number;
  hoveredLevel: number | null;
  hoveredTower: TowerId | null;
  onSelectFloor: (tower: TowerId, level: number) => void;
  onHoverFloor: (tower: TowerId | null, level: number | null) => void;
  dimmed?: boolean;
}

const FLOOR_HEIGHT = 0.56;
const PODIUM_TOP_Y = 1.68;

function getLevelY(level: number): number {
  return PODIUM_TOP_Y + (level - 2) * FLOOR_HEIGHT;
}

interface TreeSpot {
  x: number;
  z: number;
  scale: number;
  kind: "cypress" | "olive";
}

const TREE_SPOTS: TreeSpot[] = [
  { x: -8.1, z: 5.1, scale: 1.05, kind: "cypress" },
  { x: -7.0, z: 5.8, scale: 0.92, kind: "olive" },
  { x: -8.3, z: -4.4, scale: 1.15, kind: "cypress" },
  { x: -7.1, z: -5.5, scale: 0.96, kind: "olive" },
  { x: 0.1, z: 5.3, scale: 1.0, kind: "olive" },
  { x: 1.5, z: 5.7, scale: 0.85, kind: "cypress" },
  { x: 8.1, z: -4.9, scale: 1.1, kind: "cypress" },
  { x: 7.0, z: -5.6, scale: 0.92, kind: "olive" },
  { x: 8.3, z: 4.6, scale: 1.02, kind: "cypress" },
  { x: -0.7, z: -5.2, scale: 0.95, kind: "olive" },
  { x: 6.4, z: 5.3, scale: 0.88, kind: "olive" },
  { x: -6.2, z: 0.2, scale: 0.9, kind: "cypress" },
  // Boulevard & Parkside trees outside the plaza
  { x: 14.7, z: -9.0, scale: 1.15, kind: "olive" },
  { x: 14.7, z: 0.0, scale: 1.1, kind: "olive" },
  { x: 14.7, z: 9.0, scale: 1.2, kind: "olive" },
  { x: -5.5, z: -12.5, scale: 1.15, kind: "cypress" },
  { x: 2.5, z: -12.5, scale: 1.05, kind: "olive" },
  { x: -4.0, z: 12.2, scale: 1.1, kind: "olive" },
  { x: 4.5, z: 12.2, scale: 1.15, kind: "cypress" },
];

export function TowersModel({
  lighting,
  selectedTower,
  selectedLevel,
  hoveredLevel,
  hoveredTower,
  onSelectFloor,
  onHoverFloor,
  dimmed = false,
}: TowersModelProps) {
  const textures = useMemo(() => createProceduralTextures(), []);
  const isNight = lighting === "night";
  const isSunset = lighting === "sunset";

  useFrame((_, delta) => {
    textures.waterBump.offset.x += delta * 0.014;
    textures.waterBump.offset.y += delta * 0.009;
  });

  const palette = useMemo(() => {
    if (isNight) {
      return {
        ground: "#151921",
        asphaltTint: "#686c75",
        contextMass: "#232a36",
        plazaTint: "#80786c",
        water: "#16354d",
        travertineTint: "#998f80",
        darkStone: "#2b2722",
        bronze: "#c59858",
        glassTint: "#89aac4",
        balustrade: "#6b91ae",
        windowGlow: "#ffd18c",
        windowIntensity: 1.4,
        foliage: "#2a4130",
        oliveFoliage: "#39523d",
        grassTint: "#5a7254",
        poolGlow: "#2c7c96",
        teakTint: "#8a6949",
      };
    }
    if (isSunset) {
      return {
        ground: "#261f1c",
        asphaltTint: "#948b84",
        contextMass: "#3f3430",
        plazaTint: "#c4b299",
        water: "#2d556e",
        travertineTint: "#dcc6aa",
        darkStone: "#453b32",
        bronze: "#d2a05a",
        glassTint: "#96b2c9",
        balustrade: "#9bbdd4",
        windowGlow: "#ffc278",
        windowIntensity: 0.86,
        foliage: "#3e5539",
        oliveFoliage: "#516644",
        grassTint: "#7c946e",
        poolGlow: "#3289a3",
        teakTint: "#ae825a",
      };
    }
    return {
      ground: "#2b2e2b",
      asphaltTint: "#b8bdc7",
      contextMass: "#a9a49b",
      plazaTint: "#ffffff",
      water: "#25607c",
      travertineTint: "#ffffff",
      darkStone: "#766e62",
      bronze: "#b99052",
      glassTint: "#99bed4",
      balustrade: "#b5d6e8",
      windowGlow: "#ffe6bd",
      windowIntensity: 0.16,
      foliage: "#46663f",
      oliveFoliage: "#5b774a",
      grassTint: "#a7c496",
      poolGlow: "#358ba6",
      teakTint: "#c79a6b",
    };
  }, [isNight, isSunset]);

  const opacityFactor = dimmed ? 0.25 : 1;

  const renderTower = (towerId: TowerId) => {
    const spec = TOWERS[towerId];
    const levels = Array.from(
      { length: spec.maxLevel - spec.minLevel + 1 },
      (_, idx) => spec.minLevel + idx
    );

    const towerHeight = (spec.maxLevel - spec.minLevel + 1) * FLOOR_HEIGHT;
    const towerMidY = PODIUM_TOP_Y + towerHeight / 2;
    const towerTopY = getLevelY(spec.maxLevel) + FLOOR_HEIGHT;

    const mullionCoords: [number, number][] = [
      [-spec.width * 0.28, -spec.depth * 0.435],
      [0, -spec.depth * 0.435],
      [spec.width * 0.28, -spec.depth * 0.435],
      [-spec.width * 0.28, spec.depth * 0.435],
      [0, spec.depth * 0.435],
      [spec.width * 0.28, spec.depth * 0.435],
      [-spec.width * 0.435, -spec.depth * 0.22],
      [-spec.width * 0.435, spec.depth * 0.22],
      [spec.width * 0.435, -spec.depth * 0.22],
      [spec.width * 0.435, spec.depth * 0.22],
    ];

    const colonnadePillars: [number, number][] = [
      [-spec.width * 0.58, -spec.depth * 0.6],
      [-spec.width * 0.2, -spec.depth * 0.6],
      [spec.width * 0.2, -spec.depth * 0.6],
      [spec.width * 0.58, -spec.depth * 0.6],
      [-spec.width * 0.58, spec.depth * 0.6],
      [-spec.width * 0.2, spec.depth * 0.6],
      [spec.width * 0.2, spec.depth * 0.6],
      [spec.width * 0.58, spec.depth * 0.6],
      [-spec.width * 0.58, 0],
      [spec.width * 0.58, 0],
    ];

    return (
      <group key={towerId} position={[spec.positionX, 0, spec.positionZ]}>
        {/* Podium Colonnade Pillars */}
        {colonnadePillars.map(([px, pz], idx) => (
          <mesh key={`col-${idx}`} position={[px, 0.96, pz]} castShadow receiveShadow>
            <cylinderGeometry args={[0.1, 0.12, 1.44, 12]} />
            <meshStandardMaterial
              map={textures.travertineMap}
              bumpMap={textures.travertineBump}
              bumpScale={0.015}
              color={palette.travertineTint}
              roughness={0.55}
            />
          </mesh>
        ))}

        {/* Podium Rooftop Garden Terrace Deck */}
        <mesh position={[0, PODIUM_TOP_Y - 0.04, 0]} receiveShadow castShadow>
          <boxGeometry args={[spec.width + 1.35, 0.14, spec.depth + 1.25]} />
          <meshStandardMaterial
            map={textures.travertineMap}
            bumpMap={textures.travertineBump}
            bumpScale={0.02}
            color={palette.travertineTint}
            roughness={0.6}
          />
        </mesh>
        <mesh position={[0, PODIUM_TOP_Y + 0.04, 0]} receiveShadow>
          <boxGeometry args={[spec.width + 1.05, 0.04, spec.depth + 0.95]} />
          <meshStandardMaterial
            map={textures.grassMap}
            color={palette.grassTint}
            roughness={0.92}
          />
        </mesh>

        {/* Tower Structural Core Spine */}
        <mesh position={[0, towerMidY, 0]} castShadow receiveShadow>
          <boxGeometry
            args={[spec.width * 0.44, towerHeight, spec.depth * 0.44]}
          />
          <meshStandardMaterial
            map={textures.travertineMap}
            bumpMap={textures.travertineBump}
            bumpScale={0.018}
            color={palette.travertineTint}
            roughness={0.62}
          />
        </mesh>

        {/* Sculpted Corner Champagne-Bronze Pier Fins */}
        {[
          [-spec.width / 2, -spec.depth / 2],
          [spec.width / 2, -spec.depth / 2],
          [-spec.width / 2, spec.depth / 2],
          [spec.width / 2, spec.depth / 2],
        ].map(([cx, cz], i) => (
          <group key={`fin-${i}`} position={[cx, towerMidY, cz]}>
            <mesh castShadow>
              <boxGeometry args={[0.18, towerHeight + 0.35, 0.18]} />
              <meshStandardMaterial
                color={palette.bronze}
                roughnessMap={textures.bronzeRoughness}
                metalness={0.86}
                roughness={0.24}
              />
            </mesh>
            <mesh>
              <boxGeometry args={[0.055, towerHeight + 0.36, 0.21]} />
              <meshStandardMaterial
                map={textures.travertineMap}
                color={palette.travertineTint}
                roughness={0.48}
              />
            </mesh>
          </group>
        ))}

        {/* Full-Height Facade Bronze Mullions */}
        {mullionCoords.map(([mx, mz], i) => (
          <mesh key={`mul-${i}`} position={[mx, towerMidY, mz]}>
            <boxGeometry args={[0.045, towerHeight, 0.045]} />
            <meshStandardMaterial
              color={palette.bronze}
              metalness={0.84}
              roughness={0.24}
            />
          </mesh>
        ))}

        {/* Individual Interactive Floor Levels */}
        {levels.map((level) => {
          const y = getLevelY(level);
          const isSelected = selectedTower === towerId && selectedLevel === level;
          const isHovered = hoveredTower === towerId && hoveredLevel === level;
          const isPH = isPenthouseLevel(towerId, level);
          const isUpperSetback =
            (towerId === "solis" && level >= 18) ||
            (towerId === "vespera" && level >= 15);
          const isSkyGarden =
            (towerId === "solis" && (level === 8 || level === 17)) ||
            (towerId === "vespera" && level === 8);

          const slabScale = isPH ? 0.91 : isUpperSetback ? 0.96 : 1;
          const activeHighlight = isSelected || isHovered;

          const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
            if (dimmed) return;
            e.stopPropagation();
            document.body.style.cursor = "pointer";
            onHoverFloor(towerId, level);
          };

          const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
            if (dimmed) return;
            e.stopPropagation();
            document.body.style.cursor = "auto";
            onHoverFloor(null, null);
          };

          const handleClick = (e: ThreeEvent<MouseEvent>) => {
            if (dimmed) return;
            e.stopPropagation();
            onSelectFloor(towerId, level);
          };

          const balconyW = (spec.width + 0.42) * slabScale;
          const balconyD = (spec.depth + 0.42) * slabScale;

          return (
            <group key={level} position={[0, y, 0]}>
              <mesh
                position={[0, FLOOR_HEIGHT * 0.48, 0]}
                castShadow
                receiveShadow
                onPointerOver={handlePointerOver}
                onPointerOut={handlePointerOut}
                onClick={handleClick}
              >
                <boxGeometry
                  args={[
                    spec.width * 0.87 * slabScale,
                    FLOOR_HEIGHT * 0.8,
                    spec.depth * 0.87 * slabScale,
                  ]}
                />
                <meshPhysicalMaterial
                  map={textures.facadeMap}
                  emissiveMap={textures.facadeEmissive}
                  roughnessMap={textures.facadeRoughness}
                  color={activeHighlight ? "#f5d38c" : palette.glassTint}
                  emissive={
                    isSelected
                      ? "#f0bd65"
                      : isHovered
                      ? "#dfb05e"
                      : palette.windowGlow
                  }
                  emissiveIntensity={
                    isSelected
                      ? 1.45
                      : isHovered
                      ? 0.95
                      : palette.windowIntensity
                  }
                  metalness={activeHighlight ? 0.25 : 0.42}
                  roughness={activeHighlight ? 0.2 : 0.12}
                  clearcoat={0.85}
                  clearcoatRoughness={0.08}
                  reflectivity={0.95}
                />
              </mesh>

              <mesh
                position={[0, 0.04, 0]}
                castShadow
                receiveShadow
                onPointerOver={handlePointerOver}
                onPointerOut={handlePointerOut}
                onClick={handleClick}
              >
                <boxGeometry args={[balconyW, 0.085, balconyD]} />
                <meshStandardMaterial
                  map={textures.travertineMap}
                  bumpMap={textures.travertineBump}
                  bumpScale={0.024}
                  color={activeHighlight ? "#f5d38c" : palette.travertineTint}
                  emissive={
                    isSelected ? "#c89640" : isHovered ? "#a87c32" : "#000000"
                  }
                  emissiveIntensity={isSelected ? 0.55 : isHovered ? 0.35 : 0}
                  roughness={0.52}
                  metalness={0.08}
                />
              </mesh>

              <mesh position={[0, 0.04, 0]}>
                <boxGeometry args={[balconyW + 0.03, 0.032, balconyD + 0.03]} />
                <meshStandardMaterial
                  color={palette.bronze}
                  metalness={0.84}
                  roughness={0.22}
                />
              </mesh>

              <mesh position={[0, 0.17, 0]}>
                <boxGeometry args={[balconyW - 0.04, 0.18, balconyD - 0.04]} />
                <meshPhysicalMaterial
                  color={palette.balustrade}
                  transparent
                  opacity={activeHighlight ? 0.46 : 0.26}
                  roughness={0.08}
                  metalness={0.2}
                  clearcoat={1}
                  reflectivity={0.9}
                  depthWrite={false}
                />
              </mesh>

              {isSkyGarden && (
                <mesh position={[balconyW * 0.36, 0.16, balconyD * 0.36]}>
                  <sphereGeometry args={[0.16, 10, 10]} />
                  <meshStandardMaterial color={palette.oliveFoliage} roughness={0.88} />
                </mesh>
              )}

              {activeHighlight && (
                <mesh position={[0, FLOOR_HEIGHT * 0.48, 0]}>
                  <boxGeometry
                    args={[
                      balconyW + 0.09,
                      FLOOR_HEIGHT * 0.92,
                      balconyD + 0.09,
                    ]}
                  />
                  <meshBasicMaterial
                    color="#f6d58e"
                    wireframe
                    transparent
                    opacity={isSelected ? 0.55 : 0.3}
                  />
                </mesh>
              )}
            </group>
          );
        })}

        {/* Architectural Stepped Crown, Louvered Pergola & Rooftop Lantern */}
        <group position={[0, towerTopY, 0]}>
          <mesh position={[0, 0.12, 0]} castShadow>
            <boxGeometry args={[spec.width + 0.25, 0.18, spec.depth + 0.25]} />
            <meshStandardMaterial
              map={textures.travertineMap}
              color={palette.travertineTint}
              roughness={0.5}
            />
          </mesh>
          <mesh position={[0, 0.42, 0]} castShadow>
            <boxGeometry args={[spec.width * 0.84, 0.42, spec.depth * 0.84]} />
            <meshStandardMaterial
              color={palette.bronze}
              metalness={0.85}
              roughness={0.22}
            />
          </mesh>
          <mesh position={[0, 0.88, 0]} castShadow>
            <boxGeometry args={[spec.width * 0.54, 0.52, spec.depth * 0.54]} />
            <meshPhysicalMaterial
              map={textures.facadeMap}
              emissiveMap={textures.facadeEmissive}
              color={palette.glassTint}
              emissive={palette.windowGlow}
              emissiveIntensity={isNight ? 1.4 : isSunset ? 0.8 : 0.2}
              metalness={0.4}
              roughness={0.1}
              clearcoat={1}
            />
          </mesh>
          <mesh position={[0, 1.18, 0]} castShadow>
            <boxGeometry args={[spec.width * 0.62, 0.1, spec.depth * 0.62]} />
            <meshStandardMaterial
              color={palette.bronze}
              metalness={0.86}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[spec.width * 0.24, 1.65, 0]} castShadow>
            <boxGeometry args={[0.08, 1.0, 0.16]} />
            <meshStandardMaterial
              color={palette.bronze}
              metalness={0.88}
              roughness={0.18}
            />
          </mesh>
          <mesh position={[spec.width * 0.24, 2.2, 0]}>
            <sphereGeometry args={[0.06, 10, 10]} />
            <meshStandardMaterial
              color="#ff9966"
              emissive="#ff7744"
              emissiveIntensity={isNight ? 2.5 : isSunset ? 1.4 : 0.3}
            />
          </mesh>
        </group>
      </group>
    );
  };

  const skyBridgeY = getLevelY(12);

  return (
    <group>
      {/* Textured Urban Ground Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.09, 0]} receiveShadow>
        <planeGeometry args={[125, 125]} />
        <meshStandardMaterial
          map={textures.asphaltMap}
          color={palette.asphaltTint}
          roughness={0.92}
        />
      </mesh>

      {/* Coastal Boulevard Road Network, Curbs & Lane Markings (zero coplanar overlap) */}
      {!dimmed && (
        <group>
          {/* East Boulevard Avenue (spans x: 10.5 .. 13.7, top y = +0.005) */}
          <mesh position={[12.1, -0.035, 0]} receiveShadow>
            <boxGeometry args={[3.2, 0.08, 56]} />
            <meshStandardMaterial
              map={textures.asphaltMap}
              color={palette.asphaltTint}
              roughness={0.88}
            />
          </mesh>
          {/* Dashed Center Lane Markings (clear +0.013 offset above asphalt) */}
          {Array.from({ length: 14 }, (_, i) => -22 + i * 3.4).map((lz, i) => (
            <mesh key={`lane-e-${i}`} position={[12.1, 0.018, lz]}>
              <boxGeometry args={[0.1, 0.008, 1.4]} />
              <meshStandardMaterial color="#d8cfb8" roughness={0.8} />
            </mesh>
          ))}
          {/* Sidewalk Median & Landscaped Park Strip East of Boulevard (x: 13.7 .. 15.7) */}
          <mesh position={[14.7, 0.04, 0]} receiveShadow>
            <boxGeometry args={[2.0, 0.12, 56]} />
            <meshStandardMaterial
              map={textures.pavingMap}
              color={palette.plazaTint}
              roughness={0.78}
            />
          </mesh>
          <mesh position={[14.7, 0.115, 0]} receiveShadow>
            <boxGeometry args={[1.1, 0.03, 48]} />
            <meshStandardMaterial
              map={textures.grassMap}
              color={palette.grassTint}
              roughness={0.92}
            />
          </mesh>

          {/* North & South Cross Streets (x: -8.5 .. 10.5, abutting East Blvd cleanly) */}
          {[-9.8, 9.8].map((rz, idx) => (
            <group key={`road-ns-${idx}`} position={[1.0, -0.035, rz]}>
              <mesh receiveShadow>
                <boxGeometry args={[19.0, 0.08, 3.0]} />
                <meshStandardMaterial
                  map={textures.asphaltMap}
                  color={palette.asphaltTint}
                  roughness={0.88}
                />
              </mesh>
              {/* Pedestrian Crosswalk Stripes clearly above road top */}
              {[-0.8, -0.4, 0, 0.4, 0.8].map((cz, ci) => (
                <mesh key={`cw-${ci}`} position={[8.7, 0.052, cz]}>
                  <boxGeometry args={[1.1, 0.008, 0.2]} />
                  <meshStandardMaterial color="#e5ded0" roughness={0.8} />
                </mesh>
              ))}
            </group>
          ))}

          {/* Parkside Greenbelts Beyond Cross Streets */}
          {[-12.6, 12.6].map((gz, idx) => (
            <mesh key={`park-${idx}`} position={[1.0, 0.02, gz]} receiveShadow>
              <boxGeometry args={[19.0, 0.12, 2.5]} />
              <meshStandardMaterial
                map={textures.grassMap}
                color={palette.grassTint}
                roughness={0.92}
              />
            </mesh>
          ))}

          {/* Architectural Streetlights Along Coastal Boulevard */}
          {[-14, -7, 0, 7, 14].map((sz, idx) => (
            <group key={`stlamp-${idx}`} position={[13.95, 0.1, sz]}>
              <mesh position={[0, 0.85, 0]}>
                <cylinderGeometry args={[0.04, 0.055, 1.7, 8]} />
                <meshStandardMaterial color="#3b3732" metalness={0.7} roughness={0.35} />
              </mesh>
              <mesh position={[-0.22, 1.68, 0]}>
                <boxGeometry args={[0.45, 0.04, 0.08]} />
                <meshStandardMaterial color="#3b3732" metalness={0.7} roughness={0.35} />
              </mesh>
              <mesh position={[-0.38, 1.64, 0]}>
                <boxGeometry args={[0.16, 0.03, 0.09]} />
                <meshStandardMaterial
                  color="#ffe7bd"
                  emissive="#ffca7a"
                  emissiveIntensity={isNight ? 2.4 : isSunset ? 1.4 : 0.2}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Realistic Surrounding Waterfront City Skyline Buildings */}
      {!dimmed &&
        [
          {
            x: 20.5,
            z: -14,
            w: 6.2,
            h: 6.6,
            d: 5.2,
            stone: isNight ? "#333945" : isSunset ? "#786c66" : "#b8b0a4",
            glass: isNight ? "#304156" : isSunset ? "#5f7185" : "#7892a6",
            tiers: 4,
          },
          {
            x: 22.0,
            z: -2,
            w: 5.8,
            h: 9.0,
            d: 6.2,
            stone: isNight ? "#2b323d" : isSunset ? "#69615e" : "#a8a49e",
            glass: isNight ? "#27374b" : isSunset ? "#53677c" : "#6c889e",
            tiers: 5,
          },
          {
            x: 21.0,
            z: 10,
            w: 5.6,
            h: 5.4,
            d: 5.0,
            stone: isNight ? "#373538" : isSunset ? "#847266" : "#c4b8a8",
            glass: isNight ? "#314254" : isSunset ? "#647486" : "#7d96aa",
            tiers: 3,
          },
          {
            x: 17.5,
            z: 19,
            w: 7.2,
            h: 4.8,
            d: 5.2,
            stone: isNight ? "#2f343e" : isSunset ? "#736962" : "#b0aaa0",
            glass: isNight ? "#2a3b4e" : isSunset ? "#586b7e" : "#738ea3",
            tiers: 3,
          },
          {
            x: -1.0,
            z: -20,
            w: 8.4,
            h: 5.8,
            d: 5.2,
            stone: isNight ? "#34363d" : isSunset ? "#7c6e65" : "#bdb4a8",
            glass: isNight ? "#2d3f52" : isSunset ? "#5e7083" : "#7993a8",
            tiers: 4,
          },
          {
            x: 9.5,
            z: -19,
            w: 6.6,
            h: 7.6,
            d: 5.4,
            stone: isNight ? "#2d333e" : isSunset ? "#6e6460" : "#ada79e",
            glass: isNight ? "#29394d" : isSunset ? "#55687b" : "#708a9f",
            tiers: 5,
          },
          {
            x: 2.0,
            z: 20.5,
            w: 7.4,
            h: 3.4,
            d: 4.8,
            stone: isNight ? "#36383f" : isSunset ? "#7d7066" : "#bfb7aa",
            glass: isNight ? "#2d3e50" : isSunset ? "#5d6f82" : "#7892a6",
            tiers: 2,
          },
        ].map((b, i) => {
          const podiumH = 1.25;
          const shaftH = b.h;
          const bandCount = b.tiers;

          return (
            <group key={`ctx-${i}`} position={[b.x, 0, b.z]}>
              {/* Ground-Floor Storefront Podium with Illuminated Retail Glass */}
              <mesh position={[0, podiumH / 2, 0]} receiveShadow castShadow>
                <boxGeometry args={[b.w + 0.6, podiumH, b.d + 0.6]} />
                <meshStandardMaterial
                  map={textures.travertineMap}
                  color={b.stone}
                  roughness={0.72}
                />
              </mesh>
              <mesh position={[0, podiumH * 0.45, 0]}>
                <boxGeometry args={[b.w + 0.66, podiumH * 0.56, b.d + 0.66]} />
                <meshPhysicalMaterial
                  map={textures.facadeMap}
                  emissiveMap={textures.facadeEmissive}
                  color={b.glass}
                  emissive={palette.windowGlow}
                  emissiveIntensity={isNight ? 0.72 : isSunset ? 0.42 : 0.08}
                  roughness={0.18}
                  metalness={0.45}
                  clearcoat={0.7}
                />
              </mesh>
              {/* Podium Canopy & Cornice */}
              <mesh position={[0, podiumH + 0.08, 0]} castShadow>
                <boxGeometry args={[b.w + 0.8, 0.14, b.d + 0.8]} />
                <meshStandardMaterial color={b.stone} roughness={0.62} />
              </mesh>

              {/* Main Glazed Tower Shaft */}
              <mesh position={[0, podiumH + shaftH / 2, 0]} receiveShadow castShadow>
                <boxGeometry args={[b.w * 0.94, shaftH, b.d * 0.94]} />
                <meshPhysicalMaterial
                  map={textures.facadeMap}
                  emissiveMap={textures.facadeEmissive}
                  roughnessMap={textures.facadeRoughness}
                  color={b.glass}
                  emissive={palette.windowGlow}
                  emissiveIntensity={isNight ? 0.62 : isSunset ? 0.3 : 0.06}
                  roughness={0.2}
                  metalness={0.5}
                  clearcoat={0.75}
                />
              </mesh>

              {/* Corner Structural Stone Piers */}
              {[
                [-b.w * 0.48, -b.d * 0.48],
                [b.w * 0.48, -b.d * 0.48],
                [-b.w * 0.48, b.d * 0.48],
                [b.w * 0.48, b.d * 0.48],
              ].map(([px, pz], pidx) => (
                <mesh
                  key={`cp-${pidx}`}
                  position={[px, podiumH + shaftH / 2, pz]}
                  castShadow
                >
                  <boxGeometry args={[0.26, shaftH + 0.1, 0.26]} />
                  <meshStandardMaterial
                    map={textures.travertineMap}
                    color={b.stone}
                    roughness={0.68}
                  />
                </mesh>
              ))}

              {/* Physical Horizontal Slab Ledges / Spandrel Bands */}
              {Array.from({ length: bandCount }, (_, bi) => {
                const bandY = podiumH + ((bi + 1) * shaftH) / (bandCount + 0.4);
                return (
                  <mesh key={`band-${bi}`} position={[0, bandY, 0]} castShadow>
                    <boxGeometry args={[b.w + 0.12, 0.14, b.d + 0.12]} />
                    <meshStandardMaterial
                      map={textures.travertineMap}
                      color={b.stone}
                      roughness={0.65}
                    />
                  </mesh>
                );
              })}

              {/* Stepped Upper Setback Tier */}
              <mesh
                position={[0, podiumH + shaftH + 0.42, 0]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[b.w * 0.72, 0.84, b.d * 0.72]} />
                <meshPhysicalMaterial
                  map={textures.facadeMap}
                  emissiveMap={textures.facadeEmissive}
                  color={b.glass}
                  emissive={palette.windowGlow}
                  emissiveIntensity={isNight ? 0.68 : isSunset ? 0.34 : 0.06}
                  roughness={0.2}
                  metalness={0.48}
                />
              </mesh>

              {/* Rooftop Parapet Rim, Mechanical Penthouse & Green Terrace Accent */}
              <mesh position={[0, podiumH + shaftH + 0.88, 0]} castShadow>
                <boxGeometry args={[b.w * 0.78, 0.14, b.d * 0.78]} />
                <meshStandardMaterial color={b.stone} roughness={0.65} />
              </mesh>
              <mesh position={[b.w * 0.12, podiumH + shaftH + 1.15, 0]} castShadow>
                <boxGeometry args={[b.w * 0.3, 0.42, b.d * 0.32]} />
                <meshStandardMaterial color={b.stone} roughness={0.75} />
              </mesh>
              <mesh position={[-b.w * 0.18, podiumH + shaftH + 0.98, 0]}>
                <boxGeometry args={[b.w * 0.24, 0.06, b.d * 0.44]} />
                <meshStandardMaterial color={palette.oliveFoliage} roughness={0.9} />
              </mesh>
            </group>
          );
        })}

      {/* Marina Waterfront Canal with Animated Ripple Bump Map */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-21, -0.02, 0]} receiveShadow>
        <planeGeometry args={[24, 125]} />
        <meshPhysicalMaterial
          color={palette.water}
          emissive={palette.water}
          emissiveIntensity={isNight ? 0.32 : isSunset ? 0.28 : 0.12}
          bumpMap={textures.waterBump}
          bumpScale={0.045}
          metalness={0.68}
          roughness={0.14}
          clearcoat={0.95}
          clearcoatRoughness={0.08}
          reflectivity={1}
        />
      </mesh>

      {/* Distant Marina Breakwater Jetty & Harbor Beacon */}
      {!dimmed && (
        <group position={[-25, 0.05, -22]}>
          <mesh receiveShadow>
            <boxGeometry args={[14, 0.22, 1.6]} />
            <meshStandardMaterial
              map={textures.travertineMap}
              color={palette.travertineTint}
              roughness={0.78}
            />
          </mesh>
          <mesh position={[6.6, 0.45, 0]}>
            <cylinderGeometry args={[0.08, 0.12, 0.7, 10]} />
            <meshStandardMaterial color={palette.bronze} metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[6.6, 0.85, 0]}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshStandardMaterial
              color="#ffe5b4"
              emissive="#ffaa55"
              emissiveIntensity={isNight ? 2.8 : isSunset ? 1.8 : 0.3}
            />
          </mesh>
        </group>
      )}

      {/* Waterfront Stone Quay & Timber Promenade Steps (x: -9.7 .. -8.3) */}
      <mesh position={[-9.0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[1.4, 0.22, 34]} />
        <meshStandardMaterial
          map={textures.travertineMap}
          bumpMap={textures.travertineBump}
          bumpScale={0.018}
          color={palette.travertineTint}
          roughness={0.68}
        />
      </mesh>
      <mesh position={[-10.05, 0.01, 0]} receiveShadow>
        <boxGeometry args={[0.7, 0.12, 34]} />
        <meshStandardMaterial
          map={textures.teakMap}
          bumpMap={textures.teakBump}
          bumpScale={0.018}
          color={palette.teakTint}
          roughness={0.75}
        />
      </mesh>

      {/* Waterfront Promenade Benches & Timber Shade Pergola */}
      {!dimmed &&
        [-6.0, 2.0].map((bz, idx) => (
          <group key={`bench-${idx}`} position={[-8.6, 0.22, bz]}>
            <mesh castShadow>
              <boxGeometry args={[0.32, 0.08, 1.1]} />
              <meshStandardMaterial map={textures.teakMap} color={palette.teakTint} roughness={0.7} />
            </mesh>
          </group>
        ))}

      {/* Multi-Finger Marina Piers & Detailed Flybridge Yachts */}
      {!dimmed && (
        <group>
          {[-6.5, 0.5, 6.5].map((pz, idx) => (
            <group key={`pier-${idx}`} position={[-12.4, 0.04, pz]}>
              <mesh receiveShadow castShadow>
                <boxGeometry args={[4.8, 0.08, 0.7]} />
                <meshStandardMaterial
                  map={textures.teakMap}
                  bumpMap={textures.teakBump}
                  bumpScale={0.016}
                  color={palette.teakTint}
                  roughness={0.74}
                />
              </mesh>
              <mesh position={[-2.25, 0.2, 0]}>
                <cylinderGeometry args={[0.055, 0.055, 0.38, 10]} />
                <meshStandardMaterial color={palette.bronze} metalness={0.8} roughness={0.25} />
              </mesh>
              {idx !== 1 && (
                <group position={[-0.7, 0.14, idx === 0 ? 1.25 : -1.25]}>
                  {/* Sculpted Yacht Hull */}
                  <mesh castShadow>
                    <boxGeometry args={[3.1, 0.26, 0.78]} />
                    <meshPhysicalMaterial
                      color="#f2eee6"
                      roughness={0.2}
                      metalness={0.12}
                      clearcoat={0.8}
                    />
                  </mesh>
                  {/* Dark Tinted Main Cabin & Flybridge */}
                  <mesh position={[0.15, 0.23, 0]} castShadow>
                    <boxGeometry args={[1.55, 0.22, 0.58]} />
                    <meshPhysicalMaterial
                      color="#203140"
                      emissive="#ffca7a"
                      emissiveIntensity={isNight ? 0.35 : isSunset ? 0.15 : 0}
                      roughness={0.12}
                      metalness={0.45}
                      clearcoat={0.95}
                    />
                  </mesh>
                  <mesh position={[0.25, 0.38, 0]} castShadow>
                    <boxGeometry args={[0.95, 0.12, 0.44]} />
                    <meshStandardMaterial color="#f2eee6" roughness={0.25} />
                  </mesh>
                  {/* Aft Teak Sun Deck */}
                  <mesh position={[-1.05, 0.08, 0]}>
                    <boxGeometry args={[0.85, 0.14, 0.66]} />
                    <meshStandardMaterial
                      map={textures.teakMap}
                      color={palette.teakTint}
                      roughness={0.7}
                    />
                  </mesh>
                </group>
              )}
            </group>
          ))}
        </group>
      )}

      {/* Landscaped Site Plaza Platform (x: -8.3 .. +8.3, top y = 0.24) */}
      <mesh position={[0.0, 0.12, 0]} receiveShadow castShadow>
        <boxGeometry args={[16.6, 0.24, 14.2]} />
        <meshStandardMaterial
          map={textures.pavingMap}
          bumpMap={textures.travertineBump}
          bumpScale={0.012}
          color={palette.plazaTint}
          roughness={0.74}
          transparent={dimmed}
          opacity={opacityFactor}
        />
      </mesh>

      {/* Landscaped Botanical Lawn Beds & Boxwood Hedges */}
      {!dimmed && (
        <group position={[0, 0.25, 0]}>
          {[
            [-6.4, 4.9, 3.4, 2.2],
            [-6.4, -4.9, 3.4, 2.2],
            [6.4, 4.9, 3.4, 2.2],
            [6.4, -4.9, 3.4, 2.2],
          ].map(([gx, gz, gw, gd], idx) => (
            <group key={`bed-${idx}`} position={[gx, 0, gz]}>
              <mesh receiveShadow>
                <boxGeometry args={[gw, 0.04, gd]} />
                <meshStandardMaterial
                  map={textures.grassMap}
                  color={palette.grassTint}
                  roughness={0.92}
                />
              </mesh>
              <mesh position={[0, 0.1, gd * 0.45]} castShadow>
                <boxGeometry args={[gw * 0.9, 0.18, 0.22]} />
                <meshStandardMaterial color={palette.foliage} roughness={0.9} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Arrival Driveway Motor Court & Porte-Cochère (x: 8.3 .. 10.5, top y = 0.04) */}
      {!dimmed && (
        <group position={[9.4, 0, 0]}>
          <mesh position={[0, -0.02, 0]} receiveShadow>
            <boxGeometry args={[2.2, 0.12, 16.6]} />
            <meshStandardMaterial
              map={textures.asphaltMap}
              color={palette.asphaltTint}
              roughness={0.85}
            />
          </mesh>
          {/* Porte-Cochère Canopy extending out from Vespera Podium */}
          <mesh position={[-1.0, 1.24, 0]} castShadow>
            <boxGeometry args={[2.4, 0.16, 4.4]} />
            <meshStandardMaterial color={palette.bronze} metalness={0.82} roughness={0.24} />
          </mesh>
          <mesh position={[-1.0, 1.15, 0]}>
            <boxGeometry args={[2.1, 0.04, 4.0]} />
            <meshStandardMaterial
              color="#ffe6ba"
              emissive="#ffca7a"
              emissiveIntensity={isNight ? 1.7 : isSunset ? 0.95 : 0.18}
            />
          </mesh>
          {/* Arrival Luxury Sedans cleanly resting on y = 0.04 motor court */}
          {[-0.8, 2.6].map((cz, ci) => (
            <group key={`car-${ci}`} position={[-0.2, 0.11, cz]}>
              <mesh castShadow>
                <boxGeometry args={[0.42, 0.14, 0.95]} />
                <meshPhysicalMaterial
                  color={ci === 0 ? "#1e2024" : "#d8d4cc"}
                  metalness={0.65}
                  roughness={0.2}
                  clearcoat={1}
                />
              </mesh>
              <mesh position={[0, 0.11, -0.04]} castShadow>
                <boxGeometry args={[0.36, 0.1, 0.5]} />
                <meshPhysicalMaterial color="#18222d" roughness={0.1} clearcoat={1} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Central Infinity Reflecting Pool & Poolside Teak Lounge Deck */}
      <group position={[0.05, 0.24, 0.05]}>
        <mesh receiveShadow>
          <boxGeometry args={[3.65, 0.08, 7.6]} />
          <meshStandardMaterial color={palette.bronze} metalness={0.78} roughness={0.26} />
        </mesh>
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <boxGeometry args={[3.38, 0.06, 7.3]} />
          <meshPhysicalMaterial
            color={palette.poolGlow}
            bumpMap={textures.waterBump}
            bumpScale={0.015}
            emissive={palette.poolGlow}
            emissiveIntensity={isNight ? 0.65 : isSunset ? 0.35 : 0.12}
            metalness={0.75}
            roughness={0.08}
            clearcoat={0.9}
          />
        </mesh>
        {[-1.1, 0, 1.1].map((sx, idx) => (
          <mesh key={`step-${idx}`} position={[sx, 0.065, 0]} receiveShadow>
            <boxGeometry args={[0.72, 0.04, 1.25]} />
            <meshStandardMaterial
              map={textures.travertineMap}
              color={palette.travertineTint}
              roughness={0.58}
            />
          </mesh>
        ))}
        {/* Poolside Sun Loungers */}
        {!dimmed &&
          [-2.2, 2.2].map((lz, idx) => (
            <mesh key={`lounger-${idx}`} position={[-1.4, 0.08, lz]} castShadow>
              <boxGeometry args={[0.42, 0.08, 0.22]} />
              <meshStandardMaterial color="#f0e8da" roughness={0.85} />
            </mesh>
          ))}
      </group>

      {/* 3-Level Sculpted Travertine & Glass Podium */}
      <group position={[0, 0.24, 0]}>
        <mesh position={[-3.4, 0.72, -1.1]} castShadow receiveShadow>
          <boxGeometry args={[5.4, 1.44, 4.4]} />
          <meshStandardMaterial
            map={textures.travertineMap}
            bumpMap={textures.travertineBump}
            bumpScale={0.016}
            color={palette.travertineTint}
            roughness={0.56}
            transparent={dimmed}
            opacity={opacityFactor}
          />
        </mesh>
        <mesh position={[3.5, 0.72, 1.2]} castShadow receiveShadow>
          <boxGeometry args={[5.0, 1.44, 4.2]} />
          <meshStandardMaterial
            map={textures.travertineMap}
            bumpMap={textures.travertineBump}
            bumpScale={0.016}
            color={palette.travertineTint}
            roughness={0.56}
            transparent={dimmed}
            opacity={opacityFactor}
          />
        </mesh>
        <mesh position={[-3.4, 0.68, -1.1]}>
          <boxGeometry args={[5.52, 0.88, 4.52]} />
          <meshPhysicalMaterial
            map={textures.facadeMap}
            emissiveMap={textures.facadeEmissive}
            color={palette.glassTint}
            emissive={palette.windowGlow}
            emissiveIntensity={isNight ? 1.15 : isSunset ? 0.65 : 0.14}
            metalness={0.42}
            roughness={0.12}
            clearcoat={0.85}
            transparent={dimmed}
            opacity={opacityFactor}
          />
        </mesh>
        <mesh position={[3.5, 0.68, 1.2]}>
          <boxGeometry args={[5.12, 0.88, 4.32]} />
          <meshPhysicalMaterial
            map={textures.facadeMap}
            emissiveMap={textures.facadeEmissive}
            color={palette.glassTint}
            emissive={palette.windowGlow}
            emissiveIntensity={isNight ? 1.15 : isSunset ? 0.65 : 0.14}
            metalness={0.42}
            roughness={0.12}
            clearcoat={0.85}
            transparent={dimmed}
            opacity={opacityFactor}
          />
        </mesh>
      </group>

      {/* Both Sculptural Towers */}
      {!dimmed && renderTower("solis")}
      {!dimmed && renderTower("vespera")}

      {/* Iconic Cantilevered Sky-Bridge Pavilion at Level 12 */}
      {!dimmed && (
        <group
          position={[0.05, skyBridgeY + FLOOR_HEIGHT * 0.48, 0.05]}
          rotation={[0, -Math.atan2(2.3, 6.9), 0]}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[5.5, FLOOR_HEIGHT * 0.96, 1.85]} />
            <meshStandardMaterial
              color={palette.bronze}
              metalness={0.82}
              roughness={0.24}
            />
          </mesh>
          {[-1.5, 0, 1.5].map((bx, idx) => (
            <mesh key={`rib-${idx}`} position={[bx, -0.34, 0]} castShadow>
              <boxGeometry args={[0.14, 0.24, 1.72]} />
              <meshStandardMaterial
                color={palette.bronze}
                metalness={0.85}
                roughness={0.22}
              />
            </mesh>
          ))}
          <mesh>
            <boxGeometry args={[5.35, FLOOR_HEIGHT * 0.64, 1.92]} />
            <meshPhysicalMaterial
              map={textures.facadeMap}
              emissiveMap={textures.facadeEmissive}
              color={palette.glassTint}
              emissive={palette.windowGlow}
              emissiveIntensity={isNight ? 1.3 : isSunset ? 0.75 : 0.22}
              metalness={0.4}
              roughness={0.1}
              clearcoat={0.9}
            />
          </mesh>
          <mesh position={[0, FLOOR_HEIGHT * 0.51, 0]}>
            <boxGeometry args={[4.4, 0.06, 1.25]} />
            <meshPhysicalMaterial
              color={palette.poolGlow}
              bumpMap={textures.waterBump}
              bumpScale={0.015}
              emissive={palette.poolGlow}
              emissiveIntensity={isNight ? 0.85 : isSunset ? 0.45 : 0.2}
              metalness={0.78}
              roughness={0.08}
              clearcoat={0.9}
            />
          </mesh>
          <mesh position={[0, FLOOR_HEIGHT * 0.66, 0]}>
            <boxGeometry args={[5.3, 0.22, 1.8]} />
            <meshPhysicalMaterial
              color={palette.balustrade}
              transparent
              opacity={0.28}
              roughness={0.08}
              metalness={0.2}
              clearcoat={1}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {/* Multi-Tiered Botanical Cypress & Sculpted Olive Trees */}
      {!dimmed &&
        TREE_SPOTS.map((tree, idx) => (
          <group key={idx} position={[tree.x, 0.24, tree.z]} scale={tree.scale}>
            <mesh position={[0, 0.35, 0]} castShadow>
              <cylinderGeometry args={[0.055, 0.09, 0.7, 8]} />
              <meshStandardMaterial color="#4f3e30" roughness={0.9} />
            </mesh>
            {tree.kind === "cypress" ? (
              <group>
                <mesh position={[0, 0.95, 0]} castShadow>
                  <coneGeometry args={[0.38, 1.15, 10]} />
                  <meshStandardMaterial color={palette.foliage} roughness={0.88} />
                </mesh>
                <mesh position={[0, 1.45, 0]} castShadow>
                  <coneGeometry args={[0.26, 0.95, 10]} />
                  <meshStandardMaterial color={palette.oliveFoliage} roughness={0.88} />
                </mesh>
              </group>
            ) : (
              <group position={[0, 0.88, 0]}>
                <mesh castShadow>
                  <sphereGeometry args={[0.4, 12, 10]} />
                  <meshStandardMaterial color={palette.oliveFoliage} roughness={0.88} />
                </mesh>
                <mesh position={[0.24, -0.08, 0.14]} castShadow>
                  <sphereGeometry args={[0.28, 10, 8]} />
                  <meshStandardMaterial color={palette.foliage} roughness={0.9} />
                </mesh>
                <mesh position={[-0.22, -0.05, -0.14]} castShadow>
                  <sphereGeometry args={[0.26, 10, 8]} />
                  <meshStandardMaterial color={palette.foliage} roughness={0.9} />
                </mesh>
              </group>
            )}
          </group>
        ))}

      {/* Plaza Architectural Bollard Lamps & Waterfront Promenade Lights */}
      {!dimmed &&
        [
          [-6.4, 3.8],
          [-6.4, -3.8],
          [6.5, 4.2],
          [6.5, -4.2],
          [-2.2, 4.4],
          [2.2, -4.4],
          [-8.6, -7.5],
          [-8.6, 0.0],
          [-8.6, 7.5],
        ].map(([lx, lz], idx) => (
          <group key={idx} position={[lx, 0.24, lz]}>
            <mesh position={[0, 0.25, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.5, 10]} />
              <meshStandardMaterial color={palette.bronze} metalness={0.82} roughness={0.24} />
            </mesh>
            <mesh position={[0, 0.54, 0]}>
              <sphereGeometry args={[0.075, 12, 12]} />
              <meshStandardMaterial
                color="#ffe5b4"
                emissive="#ffca7a"
                emissiveIntensity={isNight ? 2.6 : isSunset ? 1.5 : 0.2}
              />
            </mesh>
          </group>
        ))}
    </group>
  );
}
