export type LightingMode = "day" | "sunset" | "night";

export type TowerId = "solis" | "vespera";

export type AvailabilityStatus = "Available" | "Reserved" | "Sold";

export type RoomKind =
  | "living"
  | "kitchen"
  | "bedroom"
  | "bathroom"
  | "study"
  | "foyer"
  | "terrace"
  | "closet";

export interface BlueprintRoom {
  id: string;
  label: string;
  dimensions: string;
  kind: RoomKind;
  // Coordinates in a 600x420 SVG architectural viewBox
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ApartmentTemplate {
  codeSuffix: string;
  title: string;
  type: string; // e.g. "3 Bed Corner"
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  interiorSqFt: number;
  exteriorSqFt: number;
  ceilingHeight: string;
  exposure: string;
  basePriceMillions: number;
  // Position on the 3D floorplate (floorplate spans roughly -6.5..6.5 in X, -4.5..4.5 in Z)
  footprint3D: {
    x: number;
    z: number;
    w: number;
    d: number;
    terrace: { x: number; z: number; w: number; d: number }[];
    accentColor: string;
  };
  blueprintRooms: BlueprintRoom[];
  blueprintNotes: string[];
}

export interface ApartmentUnit {
  id: string;
  unitNumber: string;
  towerId: TowerId;
  towerName: string;
  level: number;
  title: string;
  type: string;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  interiorSqFt: number;
  exteriorSqFt: number;
  totalSqFt: number;
  areaSqM: number;
  ceilingHeight: string;
  exposure: string;
  priceFormatted: string;
  status: AvailabilityStatus;
  footprint3D: ApartmentTemplate["footprint3D"];
  blueprintRooms: BlueprintRoom[];
  blueprintNotes: string[];
}

export interface TowerSpec {
  id: TowerId;
  name: string;
  subtitle: string;
  minLevel: number;
  maxLevel: number;
  positionX: number;
  positionZ: number;
  width: number;
  depth: number;
  accent: string;
}

export const TOWERS: Record<TowerId, TowerSpec> = {
  solis: {
    id: "solis",
    name: "Solis Tower",
    subtitle: "North Waterfront · Levels 2–24",
    minLevel: 2,
    maxLevel: 24,
    positionX: -3.4,
    positionZ: -1.1,
    width: 4.4,
    depth: 3.4,
    accent: "#d6b072",
  },
  vespera: {
    id: "vespera",
    name: "Vespera Tower",
    subtitle: "South Botanical · Levels 2–18",
    minLevel: 2,
    maxLevel: 18,
    positionX: 3.5,
    positionZ: 1.2,
    width: 4.0,
    depth: 3.2,
    accent: "#c89f63",
  },
};

const STANDARD_TEMPLATES: ApartmentTemplate[] = [
  {
    codeSuffix: "A",
    title: "Residence A · Marina Corner",
    type: "3 Bed Corner",
    bedrooms: 3,
    bathrooms: 3.5,
    balconies: 2,
    interiorSqFt: 2240,
    exteriorSqFt: 340,
    ceilingHeight: "10'6\" (3.2m)",
    exposure: "South-West Sunset & Marina",
    basePriceMillions: 3.15,
    footprint3D: {
      x: -3.25,
      z: 2.05,
      w: 6.1,
      d: 3.7,
      terrace: [
        { x: -3.25, z: 4.3, w: 6.1, d: 0.9 },
        { x: -6.75, z: 2.05, w: 0.9, d: 3.7 },
      ],
      accentColor: "#d9b474",
    },
    blueprintRooms: [
      { id: "r1", label: "Great Room", dimensions: "24'6\" × 17'4\"", kind: "living", x: 60, y: 170, w: 230, h: 170 },
      { id: "r2", label: "Chef's Kitchen", dimensions: "16'0\" × 12'8\"", kind: "kitchen", x: 290, y: 170, w: 140, h: 110 },
      { id: "r3", label: "Primary Suite", dimensions: "17'8\" × 14'6\"", kind: "bedroom", x: 60, y: 40, w: 175, h: 130 },
      { id: "r4", label: "Primary Bath", dimensions: "12'0\" × 9'6\"", kind: "bathroom", x: 235, y: 40, w: 105, h: 85 },
      { id: "r5", label: "Walk-In Dressing", dimensions: "9'6\" × 8'0\"", kind: "closet", x: 235, y: 125, w: 105, h: 45 },
      { id: "r6", label: "Bedroom 2", dimensions: "13'4\" × 12'0\"", kind: "bedroom", x: 340, y: 40, w: 125, h: 130 },
      { id: "r7", label: "Bedroom 3 / Den", dimensions: "12'6\" × 11'8\"", kind: "bedroom", x: 465, y: 40, w: 95, h: 130 },
      { id: "r8", label: "Gallery Foyer", dimensions: "11'0\" × 7'6\"", kind: "foyer", x: 430, y: 170, w: 130, h: 75 },
      { id: "r9", label: "Guest Baths", dimensions: "9'0\" × 8'4\"", kind: "bathroom", x: 430, y: 245, w: 130, h: 95 },
      { id: "r10", label: "Wrap-Around Sunset Terrace", dimensions: "340 sq ft", kind: "terrace", x: 60, y: 340, w: 500, h: 52 },
      { id: "r11", label: "West Loggia", dimensions: "18'0\" × 5'6\"", kind: "terrace", x: 22, y: 40, w: 38, h: 300 },
    ],
    blueprintNotes: [
      "Private elevator foyer with fluted travertine threshold",
      "10-foot Calacatta Viola marble waterfall island",
      "Dual corner exposure with triple-glazed low-iron glass",
    ],
  },
  {
    codeSuffix: "B",
    title: "Residence B · Parkside Corner",
    type: "3 Bed Parkside",
    bedrooms: 3,
    bathrooms: 3,
    balconies: 2,
    interiorSqFt: 2060,
    exteriorSqFt: 280,
    ceilingHeight: "10'6\" (3.2m)",
    exposure: "North-West Botanical & Skyline",
    basePriceMillions: 2.85,
    footprint3D: {
      x: -3.25,
      z: -2.05,
      w: 6.1,
      d: 3.7,
      terrace: [
        { x: -3.25, z: -4.3, w: 6.1, d: 0.9 },
        { x: -6.75, z: -2.05, w: 0.9, d: 3.7 },
      ],
      accentColor: "#c5a268",
    },
    blueprintRooms: [
      { id: "r1", label: "Corner Salon & Dining", dimensions: "22'8\" × 16'6\"", kind: "living", x: 60, y: 80, w: 220, h: 170 },
      { id: "r2", label: "Open Kitchen", dimensions: "15'2\" × 11'6\"", kind: "kitchen", x: 280, y: 80, w: 145, h: 105 },
      { id: "r3", label: "Primary Suite", dimensions: "16'4\" × 14'0\"", kind: "bedroom", x: 60, y: 250, w: 170, h: 130 },
      { id: "r4", label: "Spa Bath", dimensions: "11'0\" × 9'0\"", kind: "bathroom", x: 230, y: 250, w: 105, h: 130 },
      { id: "r5", label: "Bedroom 2", dimensions: "13'0\" × 11'8\"", kind: "bedroom", x: 335, y: 250, w: 115, h: 130 },
      { id: "r6", label: "Bedroom 3", dimensions: "12'2\" × 11'2\"", kind: "bedroom", x: 450, y: 250, w: 110, h: 130 },
      { id: "r7", label: "Private Foyer", dimensions: "10'6\" × 7'0\"", kind: "foyer", x: 425, y: 80, w: 135, h: 75 },
      { id: "r8", label: "Bathrooms 2 & 3", dimensions: "12'0\" × 8'6\"", kind: "bathroom", x: 425, y: 155, w: 135, h: 95 },
      { id: "r9", label: "North Sky Terrace", dimensions: "280 sq ft", kind: "terrace", x: 60, y: 32, w: 500, h: 48 },
      { id: "r10", label: "West Balcony", dimensions: "16'0\" × 5'0\"", kind: "terrace", x: 22, y: 80, w: 38, h: 300 },
    ],
    blueprintNotes: [
      "Split-wing bedroom plan for maximum privacy",
      "Integrated wine column & champagne bronze millwork",
      "Direct views across the Aurelia botanical courtyard",
    ],
  },
  {
    codeSuffix: "C",
    title: "Residence C · Waterfront Suite",
    type: "2 Bed Terrace",
    bedrooms: 2,
    bathrooms: 2.5,
    balconies: 1,
    interiorSqFt: 1520,
    exteriorSqFt: 210,
    ceilingHeight: "10'6\" (3.2m)",
    exposure: "South-East Waterfront Promenade",
    basePriceMillions: 2.05,
    footprint3D: {
      x: 3.35,
      z: 2.05,
      w: 5.9,
      d: 3.7,
      terrace: [{ x: 3.35, z: 4.3, w: 5.9, d: 0.9 }],
      accentColor: "#b89b6a",
    },
    blueprintRooms: [
      { id: "r1", label: "Living & Dining", dimensions: "21'0\" × 15'8\"", kind: "living", x: 50, y: 160, w: 230, h: 175 },
      { id: "r2", label: "Gallery Kitchen", dimensions: "14'6\" × 10'0\"", kind: "kitchen", x: 280, y: 160, w: 145, h: 105 },
      { id: "r3", label: "Primary Suite", dimensions: "15'8\" × 13'6\"", kind: "bedroom", x: 50, y: 40, w: 185, h: 120 },
      { id: "r4", label: "Primary Bath", dimensions: "10'6\" × 8'6\"", kind: "bathroom", x: 235, y: 40, w: 100, h: 120 },
      { id: "r5", label: "Bedroom 2", dimensions: "13'0\" × 11'6\"", kind: "bedroom", x: 335, y: 40, w: 130, h: 120 },
      { id: "r6", label: "Bath 2 & Powder", dimensions: "11'0\" × 8'0\"", kind: "bathroom", x: 465, y: 40, w: 95, h: 120 },
      { id: "r7", label: "Entry Foyer", dimensions: "9'6\" × 6'6\"", kind: "foyer", x: 425, y: 160, w: 135, h: 175 },
      { id: "r8", label: "Promenade Loggia", dimensions: "210 sq ft", kind: "terrace", x: 50, y: 335, w: 510, h: 52 },
    ],
    blueprintNotes: [
      "Morning light orientation over Marina Promenade",
      "Deep recessed loggia engineered for year-round dining",
      "Wide-plank European white oak flooring throughout",
    ],
  },
  {
    codeSuffix: "D",
    title: "Residence D · Garden Atelier",
    type: "1 Bed + Study",
    bedrooms: 1,
    bathrooms: 1.5,
    balconies: 1,
    interiorSqFt: 1080,
    exteriorSqFt: 140,
    ceilingHeight: "10'6\" (3.2m)",
    exposure: "North-East Courtyard & Harbor",
    basePriceMillions: 1.42,
    footprint3D: {
      x: 3.35,
      z: -2.05,
      w: 5.9,
      d: 3.7,
      terrace: [{ x: 3.35, z: -4.3, w: 5.9, d: 0.9 }],
      accentColor: "#a8916b",
    },
    blueprintRooms: [
      { id: "r1", label: "Atelier Living", dimensions: "19'4\" × 14'8\"", kind: "living", x: 50, y: 90, w: 225, h: 165 },
      { id: "r2", label: "Island Kitchen", dimensions: "13'0\" × 9'8\"", kind: "kitchen", x: 275, y: 90, w: 140, h: 100 },
      { id: "r3", label: "Private Study", dimensions: "11'4\" × 10'0\"", kind: "study", x: 415, y: 90, w: 145, h: 100 },
      { id: "r4", label: "Primary Bedroom", dimensions: "15'0\" × 12'8\"", kind: "bedroom", x: 50, y: 255, w: 215, h: 125 },
      { id: "r5", label: "Limestone Bath", dimensions: "10'4\" × 8'6\"", kind: "bathroom", x: 265, y: 255, w: 125, h: 125 },
      { id: "r6", label: "Powder & Laundry", dimensions: "8'6\" × 7'0\"", kind: "bathroom", x: 390, y: 255, w: 90, h: 125 },
      { id: "r7", label: "Entry Vestibule", dimensions: "8'0\" × 6'0\"", kind: "foyer", x: 480, y: 190, w: 80, h: 190 },
      { id: "r8", label: "Courtyard Balcony", dimensions: "140 sq ft", kind: "terrace", x: 50, y: 38, w: 510, h: 52 },
    ],
    blueprintNotes: [
      "Acoustic glass-partitioned architectural home study",
      "Bespoke fluted walnut kitchen wall with concealed pantry",
      "Ideal pied-à-terre overlooking the reflecting garden",
    ],
  },
];

const PENTHOUSE_TEMPLATES: ApartmentTemplate[] = [
  {
    codeSuffix: "PH-W",
    title: "Crown Penthouse West",
    type: "4 Bed Sky Penthouse",
    bedrooms: 4,
    bathrooms: 4.5,
    balconies: 3,
    interiorSqFt: 3890,
    exteriorSqFt: 680,
    ceilingHeight: "12'0\" (3.65m)",
    exposure: "270° Sunset, Marina & Skyline",
    basePriceMillions: 6.95,
    footprint3D: {
      x: -3.25,
      z: 0,
      w: 6.1,
      d: 7.8,
      terrace: [
        { x: -3.25, z: 4.35, w: 6.1, d: 1.0 },
        { x: -3.25, z: -4.35, w: 6.1, d: 1.0 },
        { x: -6.8, z: 0, w: 1.0, d: 7.8 },
      ],
      accentColor: "#e6c587",
    },
    blueprintRooms: [
      { id: "p1", label: "Double-Aspect Great Salon", dimensions: "31'0\" × 21'0\"", kind: "living", x: 62, y: 145, w: 255, h: 185 },
      { id: "p2", label: "Show Kitchen & Wine Room", dimensions: "19'0\" × 14'0\"", kind: "kitchen", x: 317, y: 145, w: 150, h: 120 },
      { id: "p3", label: "Primary Sanctuary", dimensions: "20'0\" × 16'0\"", kind: "bedroom", x: 62, y: 40, w: 195, h: 105 },
      { id: "p4", label: "Dual Marble Spa Bath", dimensions: "14'6\" × 11'0\"", kind: "bathroom", x: 257, y: 40, w: 125, h: 105 },
      { id: "p5", label: "Bedroom 2 Suite", dimensions: "14'0\" × 13'0\"", kind: "bedroom", x: 382, y: 40, w: 178, h: 105 },
      { id: "p6", label: "Bedroom 3 & 4 Wing", dimensions: "24'0\" × 12'0\"", kind: "bedroom", x: 317, y: 265, w: 150, h: 65 },
      { id: "p7", label: "Private Lift Lobby", dimensions: "14'0\" × 10'0\"", kind: "foyer", x: 467, y: 145, w: 93, h: 185 },
      { id: "p8", label: "South Sunset Sky Deck", dimensions: "410 sq ft", kind: "terrace", x: 62, y: 330, w: 498, h: 55 },
      { id: "p9", label: "West Cantilevered Terrace", dimensions: "270 sq ft", kind: "terrace", x: 20, y: 40, w: 42, h: 290 },
    ],
    blueprintNotes: [
      "Direct dual-key private elevator arrival gallery",
      "12-foot clear ceiling heights with motorized solar shades",
      "Heated cantilevered sky terrace with summer kitchen rough-in",
    ],
  },
  {
    codeSuffix: "PH-E",
    title: "Crown Penthouse East",
    type: "4 Bed Sky Penthouse",
    bedrooms: 4,
    bathrooms: 4.5,
    balconies: 3,
    interiorSqFt: 3720,
    exteriorSqFt: 610,
    ceilingHeight: "12'0\" (3.65m)",
    exposure: "270° Sunrise, Harbor & Courtyard",
    basePriceMillions: 6.45,
    footprint3D: {
      x: 3.35,
      z: 0,
      w: 5.9,
      d: 7.8,
      terrace: [
        { x: 3.35, z: 4.35, w: 5.9, d: 1.0 },
        { x: 3.35, z: -4.35, w: 5.9, d: 1.0 },
        { x: 6.8, z: 0, w: 1.0, d: 7.8 },
      ],
      accentColor: "#d6b072",
    },
    blueprintRooms: [
      { id: "p1", label: "Panoramic Salon & Dining", dimensions: "29'6\" × 20'0\"", kind: "living", x: 145, y: 145, w: 255, h: 185 },
      { id: "p2", label: "Sculptural Kitchen", dimensions: "18'0\" × 13'6\"", kind: "kitchen", x: 40, y: 145, w: 105, h: 120 },
      { id: "p3", label: "Primary Wing", dimensions: "19'0\" × 15'6\"", kind: "bedroom", x: 345, y: 40, w: 195, h: 105 },
      { id: "p4", label: "Travertine Spa Bath", dimensions: "13'6\" × 10'6\"", kind: "bathroom", x: 220, y: 40, w: 125, h: 105 },
      { id: "p5", label: "Guest Suite 2 & 3", dimensions: "21'0\" × 12'6\"", kind: "bedroom", x: 40, y: 40, w: 180, h: 105 },
      { id: "p6", label: "Library / Bedroom 4", dimensions: "14'0\" × 12'0\"", kind: "study", x: 40, y: 265, w: 105, h: 65 },
      { id: "p7", label: "Private Elevator Gallery", dimensions: "13'6\" × 10'0\"", kind: "foyer", x: 400, y: 145, w: 140, h: 185 },
      { id: "p8", label: "Harbor Terrace", dimensions: "360 sq ft", kind: "terrace", x: 40, y: 330, w: 500, h: 55 },
      { id: "p9", label: "East Sunrise Balcony", dimensions: "250 sq ft", kind: "terrace", x: 540, y: 40, w: 42, h: 290 },
    ],
    blueprintNotes: [
      "Wrap-around sunrise terrace overlooking Marina Harbor",
      "Library suite easily configured as 4th en-suite bedroom",
      "Private climate-controlled cellar allocation included",
    ],
  },
];

function computeStatus(towerId: TowerId, level: number, idx: number): AvailabilityStatus {
  const hash = (towerId === "solis" ? 7 : 13) + level * 5 + idx * 3;
  if (level <= 4 && idx === 3) return "Sold";
  if (hash % 11 === 0) return "Sold";
  if (hash % 7 === 0) return "Reserved";
  return "Available";
}

function formatPriceMillions(millions: number): string {
  return `$${millions.toFixed(2)}M`;
}

export function isPenthouseLevel(towerId: TowerId, level: number): boolean {
  return (towerId === "solis" && level >= 22) || (towerId === "vespera" && level === 18);
}

export function getFloorLabel(towerId: TowerId, level: number): string {
  if (level === 12) return `Level 12 · Sky-Bridge Residences`;
  if (isPenthouseLevel(towerId, level)) return `Level ${level} · Crown Penthouses`;
  if (level >= 15) return `Level ${level} · Sky Collection`;
  return `Level ${level} · Terrace Residences`;
}

export function getUnitsForFloor(towerId: TowerId, level: number): ApartmentUnit[] {
  const tower = TOWERS[towerId];
  const templates = isPenthouseLevel(towerId, level)
    ? PENTHOUSE_TEMPLATES
    : STANDARD_TEMPLATES;

  const heightMultiplier = 1 + (level - 2) * 0.018;

  return templates.map((tpl, idx) => {
    const unitNumber = tpl.codeSuffix.startsWith("PH")
      ? `${level}-${tpl.codeSuffix}`
      : `${level}${tpl.codeSuffix}`;
    const totalSqFt = tpl.interiorSqFt + tpl.exteriorSqFt;
    const areaSqM = Math.round(totalSqFt * 0.092903);
    const priceMillions = tpl.basePriceMillions * heightMultiplier;

    return {
      id: `${towerId}-${unitNumber}`,
      unitNumber,
      towerId,
      towerName: tower.name,
      level,
      title: tpl.title,
      type: tpl.type,
      bedrooms: tpl.bedrooms,
      bathrooms: tpl.bathrooms,
      balconies: tpl.balconies,
      interiorSqFt: tpl.interiorSqFt,
      exteriorSqFt: tpl.exteriorSqFt,
      totalSqFt,
      areaSqM,
      ceilingHeight: tpl.ceilingHeight,
      exposure: tpl.exposure,
      priceFormatted: formatPriceMillions(priceMillions),
      status: computeStatus(towerId, level, idx),
      footprint3D: tpl.footprint3D,
      blueprintRooms: tpl.blueprintRooms,
      blueprintNotes: tpl.blueprintNotes,
    };
  });
}

export interface RoomTourScene {
  id: string;
  label: string;
  subtitle: string;
  panoramaUrl: string;
  initialYaw: number;
  highlights: { label: string; detail: string }[];
}

export const ROOM_TOUR_SCENES: RoomTourScene[] = [
  {
    id: "living-kitchen",
    label: "Living + Kitchen",
    subtitle: "Double-aspect Great Room & Calacatta Marble Island",
    panoramaUrl: "/panoramas/living-kitchen.png",
    initialYaw: 0.3,
    highlights: [
      { label: "10'6\" Ceilings", detail: "Floor-to-ceiling low-iron acoustic glazing" },
      { label: "Custom Millwork", detail: "Fluted European oak & champagne bronze" },
    ],
  },
  {
    id: "primary-bedroom",
    label: "Primary Bedroom",
    subtitle: "Corner Sunset Suite with Direct Loggia Access",
    panoramaUrl: "/panoramas/primary-bedroom.png",
    initialYaw: -0.6,
    highlights: [
      { label: "Corner Horizon", detail: "Unobstructed marina & promenade vista" },
      { label: "Warm Minimalism", detail: "Travertine plinths & concealed cove lighting" },
    ],
  },
];
