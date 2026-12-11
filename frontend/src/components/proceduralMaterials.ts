import * as THREE from "three";

export interface ProceduralTextureSet {
  travertineMap: THREE.CanvasTexture;
  travertineBump: THREE.CanvasTexture;
  pavingMap: THREE.CanvasTexture;
  teakMap: THREE.CanvasTexture;
  teakBump: THREE.CanvasTexture;
  waterBump: THREE.CanvasTexture;
  facadeMap: THREE.CanvasTexture;
  facadeEmissive: THREE.CanvasTexture;
  facadeRoughness: THREE.CanvasTexture;
  woodFloorMap: THREE.CanvasTexture;
  woodFloorBump: THREE.CanvasTexture;
  skyDayMap: THREE.CanvasTexture;
  skySunsetMap: THREE.CanvasTexture;
  skyNightMap: THREE.CanvasTexture;
  marbleMap: THREE.CanvasTexture;
  walnutMap: THREE.CanvasTexture;
  walnutBump: THREE.CanvasTexture;
  fabricMap: THREE.CanvasTexture;
  fabricBump: THREE.CanvasTexture;
  rugMap: THREE.CanvasTexture;
  rugBump: THREE.CanvasTexture;
  plasterMap: THREE.CanvasTexture;
  plasterBump: THREE.CanvasTexture;
  bronzeRoughness: THREE.CanvasTexture;
  artMap: THREE.CanvasTexture;
  asphaltMap: THREE.CanvasTexture;
  grassMap: THREE.CanvasTexture;
}

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createProceduralTextures(): ProceduralTextureSet {
  const rand = mulberry32(4207);

  // 1. Honed Roman Travertine (Color + Deep Bump)
  const travCanvas = makeCanvas(512, 512);
  const travCtx = travCanvas.getContext("2d")!;
  travCtx.fillStyle = "#ded3c2";
  travCtx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const tone = Math.floor(200 + (rand() - 0.5) * 38);
    travCtx.fillStyle = `rgba(${tone + 14}, ${tone + 5}, ${tone - 12}, 0.38)`;
    travCtx.fillRect(0, y, 512, 2);
  }
  for (let i = 0; i < 260; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const len = 30 + rand() * 160;
    travCtx.fillStyle =
      rand() > 0.45 ? "rgba(255,250,242,0.3)" : "rgba(138,122,98,0.28)";
    travCtx.fillRect(x, y, len, 1.8);
  }
  travCtx.strokeStyle = "rgba(108, 96, 80, 0.42)";
  travCtx.lineWidth = 2;
  for (let y = 0; y < 512; y += 64) {
    travCtx.beginPath();
    travCtx.moveTo(0, y);
    travCtx.lineTo(512, y);
    travCtx.stroke();
    const offset = (y / 64) % 2 === 0 ? 0 : 64;
    for (let x = offset; x < 512; x += 128) {
      travCtx.beginPath();
      travCtx.moveTo(x, y);
      travCtx.lineTo(x, y + 64);
      travCtx.stroke();
    }
  }

  const travertineMap = new THREE.CanvasTexture(travCanvas);
  travertineMap.wrapS = THREE.RepeatWrapping;
  travertineMap.wrapT = THREE.RepeatWrapping;
  travertineMap.repeat.set(2, 2);
  travertineMap.colorSpace = THREE.SRGBColorSpace;

  const travBumpCanvas = makeCanvas(512, 512);
  const tbCtx = travBumpCanvas.getContext("2d")!;
  tbCtx.fillStyle = "#888888";
  tbCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const v = Math.floor(95 + rand() * 65);
    tbCtx.fillStyle = `rgb(${v},${v},${v})`;
    tbCtx.fillRect(rand() * 512, rand() * 512, 20 + rand() * 45, 2.5);
  }
  tbCtx.strokeStyle = "#343434";
  tbCtx.lineWidth = 2.5;
  for (let y = 0; y < 512; y += 64) {
    tbCtx.beginPath();
    tbCtx.moveTo(0, y);
    tbCtx.lineTo(512, y);
    tbCtx.stroke();
  }
  const travertineBump = new THREE.CanvasTexture(travBumpCanvas);
  travertineBump.wrapS = THREE.RepeatWrapping;
  travertineBump.wrapT = THREE.RepeatWrapping;
  travertineBump.repeat.set(2, 2);

  // 2. Architectural Plaza Paving Grid
  const pavCanvas = makeCanvas(512, 512);
  const pavCtx = pavCanvas.getContext("2d")!;
  pavCtx.fillStyle = "#cfc5b4";
  pavCtx.fillRect(0, 0, 512, 512);
  for (let gx = 0; gx < 512; gx += 64) {
    for (let gy = 0; gy < 512; gy += 64) {
      const shade = Math.floor((rand() - 0.5) * 20);
      pavCtx.fillStyle = `rgb(${205 + shade}, ${195 + shade}, ${178 + shade})`;
      pavCtx.fillRect(gx + 1.5, gy + 1.5, 61, 61);
    }
  }
  const pavingMap = new THREE.CanvasTexture(pavCanvas);
  pavingMap.wrapS = THREE.RepeatWrapping;
  pavingMap.wrapT = THREE.RepeatWrapping;
  pavingMap.repeat.set(6, 5);
  pavingMap.colorSpace = THREE.SRGBColorSpace;

  // 3. Teak Timber Decking (Color + Bump)
  const teakCanvas = makeCanvas(256, 256);
  const teakCtx = teakCanvas.getContext("2d")!;
  const teakBumpCanvas = makeCanvas(256, 256);
  const teakBCtx = teakBumpCanvas.getContext("2d")!;
  teakCtx.fillStyle = "#8a623f";
  teakCtx.fillRect(0, 0, 256, 256);
  teakBCtx.fillStyle = "#909090";
  teakBCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    const delta = Math.floor((rand() - 0.5) * 28);
    teakCtx.fillStyle = `rgb(${138 + delta}, ${98 + delta}, ${63 + delta})`;
    teakCtx.fillRect(0, y, 256, 14);
    teakCtx.fillStyle = "#3f2918";
    teakCtx.fillRect(0, y + 14, 256, 2);
    teakBCtx.fillStyle = "#303030";
    teakBCtx.fillRect(0, y + 14, 256, 2);
  }
  const teakMap = new THREE.CanvasTexture(teakCanvas);
  teakMap.wrapS = THREE.RepeatWrapping;
  teakMap.wrapT = THREE.RepeatWrapping;
  teakMap.repeat.set(4, 1);
  teakMap.colorSpace = THREE.SRGBColorSpace;

  const teakBump = new THREE.CanvasTexture(teakBumpCanvas);
  teakBump.wrapS = THREE.RepeatWrapping;
  teakBump.wrapT = THREE.RepeatWrapping;
  teakBump.repeat.set(4, 1);

  // 4. Water Normal/Bump Ripple Texture
  const waterCanvas = makeCanvas(512, 512);
  const wCtx = waterCanvas.getContext("2d")!;
  wCtx.fillStyle = "#808080";
  wCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 950; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 14 + rand() * 34;
    const ry = 3 + rand() * 7;
    const g = wCtx.createRadialGradient(x, y, 1, x, y, rx);
    const bright = rand() > 0.5 ? 176 : 84;
    g.addColorStop(0, `rgba(${bright},${bright},${bright},0.4)`);
    g.addColorStop(1, "rgba(128,128,128,0)");
    wCtx.fillStyle = g;
    wCtx.beginPath();
    wCtx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    wCtx.fill();
  }
  const waterBump = new THREE.CanvasTexture(waterCanvas);
  waterBump.wrapS = THREE.RepeatWrapping;
  waterBump.wrapT = THREE.RepeatWrapping;
  waterBump.repeat.set(6, 12);

  // 5. Realistic High-Rise Glazed Curtain Wall
  const facCanvas = makeCanvas(1024, 128);
  const facEmissiveCanvas = makeCanvas(1024, 128);
  const facRoughCanvas = makeCanvas(1024, 128);

  const fCtx = facCanvas.getContext("2d")!;
  const feCtx = facEmissiveCanvas.getContext("2d")!;
  const frCtx = facRoughCanvas.getContext("2d")!;

  fCtx.fillStyle = "#2b3d4f";
  fCtx.fillRect(0, 0, 1024, 128);
  feCtx.fillStyle = "#000000";
  feCtx.fillRect(0, 0, 1024, 128);
  frCtx.fillStyle = "#222222";
  frCtx.fillRect(0, 0, 1024, 128);

  const bays = 16;
  const bayW = 1024 / bays;

  for (let b = 0; b < bays; b++) {
    const bx = b * bayW;
    const isLit = rand() > 0.34;
    const warmStrength = isLit ? 0.35 + rand() * 0.65 : 0.08;

    const grad = fCtx.createLinearGradient(0, 12, 0, 118);
    if (isLit) {
      grad.addColorStop(0, `rgba(255, 224, 175, ${0.42 * warmStrength})`);
      grad.addColorStop(0.5, `rgba(195, 165, 130, ${0.28 * warmStrength})`);
      grad.addColorStop(1, "rgba(42, 56, 70, 0.88)");
    } else {
      grad.addColorStop(0, "rgba(56, 82, 106, 0.92)");
      grad.addColorStop(1, "rgba(25, 38, 52, 0.96)");
    }
    fCtx.fillStyle = grad;
    fCtx.fillRect(bx + 3, 8, bayW - 6, 112);

    if (isLit) {
      const eGrad = feCtx.createLinearGradient(0, 12, 0, 116);
      eGrad.addColorStop(0, `rgba(255, 212, 148, ${0.95 * warmStrength})`);
      eGrad.addColorStop(0.45, `rgba(235, 178, 105, ${0.55 * warmStrength})`);
      eGrad.addColorStop(1, `rgba(110, 78, 44, ${0.22 * warmStrength})`);
      feCtx.fillStyle = eGrad;
      feCtx.fillRect(bx + 4, 10, bayW - 8, 108);

      if (rand() > 0.45) {
        feCtx.fillStyle = "rgba(0,0,0,0.45)";
        feCtx.fillRect(bx + 4, 10, (bayW - 8) * (0.25 + rand() * 0.25), 108);
      }
    }

    fCtx.fillStyle = "#5c4b35";
    fCtx.fillRect(bx, 0, 4, 128);
    feCtx.fillStyle = "#000000";
    feCtx.fillRect(bx, 0, 4, 128);
    frCtx.fillStyle = "#777777";
    frCtx.fillRect(bx, 0, 4, 128);
  }

  fCtx.fillStyle = "#483c2c";
  fCtx.fillRect(0, 0, 1024, 7);
  fCtx.fillRect(0, 121, 1024, 7);
  feCtx.fillStyle = "#000000";
  feCtx.fillRect(0, 0, 1024, 7);
  feCtx.fillRect(0, 121, 1024, 7);

  const facadeMap = new THREE.CanvasTexture(facCanvas);
  facadeMap.wrapS = THREE.RepeatWrapping;
  facadeMap.colorSpace = THREE.SRGBColorSpace;

  const facadeEmissive = new THREE.CanvasTexture(facEmissiveCanvas);
  facadeEmissive.wrapS = THREE.RepeatWrapping;
  facadeEmissive.colorSpace = THREE.SRGBColorSpace;

  const facadeRoughness = new THREE.CanvasTexture(facRoughCanvas);
  facadeRoughness.wrapS = THREE.RepeatWrapping;

  // 6. Wide-Plank European White Oak Floor (Color + Plank Grain Bump)
  const woodCanvas = makeCanvas(512, 512);
  const woodCtx = woodCanvas.getContext("2d")!;
  const woodBumpCanvas = makeCanvas(512, 512);
  const wbCtx = woodBumpCanvas.getContext("2d")!;

  woodCtx.fillStyle = "#cbb799";
  woodCtx.fillRect(0, 0, 512, 512);
  wbCtx.fillStyle = "#969696";
  wbCtx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 32) {
    const d = Math.floor((rand() - 0.5) * 26);
    woodCtx.fillStyle = `rgb(${202 + d}, ${180 + d}, ${148 + d})`;
    woodCtx.fillRect(0, y, 512, 30);

    // Fine wood grain fibers along each plank
    for (let g = 0; g < 16; g++) {
      const gy = y + rand() * 28;
      woodCtx.fillStyle =
        rand() > 0.5 ? "rgba(145, 118, 86, 0.16)" : "rgba(242, 228, 206, 0.14)";
      woodCtx.fillRect(0, gy, 512, 1.5);
      wbCtx.fillStyle = rand() > 0.5 ? "#7a7a7a" : "#adadad";
      wbCtx.fillRect(0, gy, 512, 1.5);
    }

    // Plank horizontal and staggered vertical seams
    woodCtx.fillStyle = "rgba(105, 84, 62, 0.45)";
    woodCtx.fillRect(0, y + 30, 512, 2);
    wbCtx.fillStyle = "#2b2b2b";
    wbCtx.fillRect(0, y + 30, 512, 2);

    const vx = Math.floor(((y / 32) * 173 + 90) % 512);
    woodCtx.fillRect(vx, y, 2, 32);
    wbCtx.fillRect(vx, y, 2, 32);
  }
  const woodFloorMap = new THREE.CanvasTexture(woodCanvas);
  woodFloorMap.wrapS = THREE.RepeatWrapping;
  woodFloorMap.wrapT = THREE.RepeatWrapping;
  woodFloorMap.repeat.set(3, 3);
  woodFloorMap.colorSpace = THREE.SRGBColorSpace;

  const woodFloorBump = new THREE.CanvasTexture(woodBumpCanvas);
  woodFloorBump.wrapS = THREE.RepeatWrapping;
  woodFloorBump.wrapT = THREE.RepeatWrapping;
  woodFloorBump.repeat.set(3, 3);

  // 7. Atmospheric Sky Dome Gradients
  const makeSkyTexture = (
    stops: [number, string][],
    addClouds: boolean,
    cloudColor: string
  ) => {
    const c = makeCanvas(512, 512);
    const ctx = c.getContext("2d")!;
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    for (const [offset, color] of stops) {
      grad.addColorStop(offset, color);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    if (addClouds) {
      for (let i = 0; i < 42; i++) {
        const cx = rand() * 512;
        const cy = 140 + rand() * 140;
        const rx = 38 + rand() * 85;
        const ry = 8 + rand() * 16;
        const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
        g.addColorStop(0, cloudColor);
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const skyDayMap = makeSkyTexture(
    [
      [0.0, "#3b76ad"],
      [0.32, "#7ab0da"],
      [0.5, "#d3e5f2"],
      [0.62, "#9bb5c7"],
      [1.0, "#415463"],
    ],
    true,
    "rgba(255, 255, 255, 0.24)"
  );

  const skySunsetMap = makeSkyTexture(
    [
      [0.0, "#1c233b"],
      [0.24, "#4b3856"],
      [0.4, "#b85c4a"],
      [0.49, "#f5a55d"],
      [0.54, "#ffd594"],
      [0.65, "#423036"],
      [1.0, "#1b1617"],
    ],
    true,
    "rgba(255, 198, 138, 0.22)"
  );

  const skyNightMap = makeSkyTexture(
    [
      [0.0, "#050914"],
      [0.3, "#0b1428"],
      [0.47, "#162642"],
      [0.52, "#24344d"],
      [0.62, "#0d131f"],
      [1.0, "#06080d"],
    ],
    false,
    "rgba(255,255,255,0)"
  );

  // 8. Calacatta Viola Marble (Crisp Veining)
  const marbCanvas = makeCanvas(512, 512);
  const mCtx = marbCanvas.getContext("2d")!;
  mCtx.fillStyle = "#f4efe8";
  mCtx.fillRect(0, 0, 512, 512);
  for (let v = 0; v < 36; v++) {
    mCtx.beginPath();
    let vx = rand() * 512;
    let vy = rand() * 512;
    mCtx.moveTo(vx, vy);
    for (let s = 0; s < 12; s++) {
      vx += (rand() - 0.35) * 65;
      vy += (rand() - 0.4) * 55;
      mCtx.lineTo(vx, vy);
    }
    mCtx.strokeStyle =
      v % 3 === 0 ? "rgba(168, 132, 88, 0.34)" : "rgba(105, 98, 92, 0.32)";
    mCtx.lineWidth = 0.8 + rand() * 2.4;
    mCtx.stroke();
  }
  const marbleMap = new THREE.CanvasTexture(marbCanvas);
  marbleMap.wrapS = THREE.RepeatWrapping;
  marbleMap.wrapT = THREE.RepeatWrapping;
  marbleMap.colorSpace = THREE.SRGBColorSpace;

  // 9. Fluted Walnut Wood (Color + Fluted Groove Bump)
  const walCanvas = makeCanvas(256, 256);
  const walCtx = walCanvas.getContext("2d")!;
  const walBumpCanvas = makeCanvas(256, 256);
  const walBCtx = walBumpCanvas.getContext("2d")!;
  walCtx.fillStyle = "#5c402c";
  walCtx.fillRect(0, 0, 256, 256);
  walBCtx.fillStyle = "#888888";
  walBCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 6) {
    const shade = Math.floor((rand() - 0.5) * 22);
    walCtx.fillStyle = `rgb(${96 + shade}, ${66 + shade}, ${45 + shade})`;
    walCtx.fillRect(x, 0, 4, 256);
    walCtx.fillStyle = "rgba(22, 13, 8, 0.42)";
    walCtx.fillRect(x + 4, 0, 2, 256);

    walBCtx.fillStyle = "#c8c8c8";
    walBCtx.fillRect(x, 0, 4, 256);
    walBCtx.fillStyle = "#303030";
    walBCtx.fillRect(x + 4, 0, 2, 256);
  }
  const walnutMap = new THREE.CanvasTexture(walCanvas);
  walnutMap.wrapS = THREE.RepeatWrapping;
  walnutMap.wrapT = THREE.RepeatWrapping;
  walnutMap.colorSpace = THREE.SRGBColorSpace;

  const walnutBump = new THREE.CanvasTexture(walBumpCanvas);
  walnutBump.wrapS = THREE.RepeatWrapping;
  walnutBump.wrapT = THREE.RepeatWrapping;

  // 10. Woven Bouclé / Linen Upholstery (Color + Tactile Bump)
  const fabCanvas = makeCanvas(256, 256);
  const fabCtx = fabCanvas.getContext("2d")!;
  const fabBumpCanvas = makeCanvas(256, 256);
  const fabBCtx = fabBumpCanvas.getContext("2d")!;
  fabCtx.fillStyle = "#ebe2d4";
  fabCtx.fillRect(0, 0, 256, 256);
  fabBCtx.fillStyle = "#808080";
  fabBCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4200; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const shade = Math.floor((rand() - 0.5) * 34);
    fabCtx.fillStyle = `rgba(${230 + shade}, ${220 + shade}, ${205 + shade}, 0.65)`;
    fabCtx.fillRect(x, y, 2.5, 2.5);
    const bv = Math.floor(128 + shade * 2.2);
    fabBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    fabBCtx.fillRect(x, y, 2.5, 2.5);
  }
  const fabricMap = new THREE.CanvasTexture(fabCanvas);
  fabricMap.wrapS = THREE.RepeatWrapping;
  fabricMap.wrapT = THREE.RepeatWrapping;
  fabricMap.repeat.set(4, 4);
  fabricMap.colorSpace = THREE.SRGBColorSpace;

  const fabricBump = new THREE.CanvasTexture(fabBumpCanvas);
  fabricBump.wrapS = THREE.RepeatWrapping;
  fabricBump.wrapT = THREE.RepeatWrapping;
  fabricBump.repeat.set(4, 4);

  // 11. Knotted Wool Area Rug (Color + Weave Bump)
  const rugCanvas = makeCanvas(256, 256);
  const rCtx = rugCanvas.getContext("2d")!;
  const rugBumpCanvas = makeCanvas(256, 256);
  const rBCtx = rugBumpCanvas.getContext("2d")!;
  rCtx.fillStyle = "#d5cbb8";
  rCtx.fillRect(0, 0, 256, 256);
  rBCtx.fillStyle = "#808080";
  rBCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    const d = Math.floor((rand() - 0.5) * 18);
    rCtx.fillStyle = `rgb(${213 + d}, ${203 + d}, ${184 + d})`;
    rCtx.fillRect(0, y, 256, 2);
    rBCtx.fillStyle = y % 6 === 0 ? "#b8b8b8" : "#585858";
    rBCtx.fillRect(0, y, 256, 2);
  }
  rCtx.strokeStyle = "rgba(125, 108, 84, 0.42)";
  rCtx.lineWidth = 7;
  rCtx.strokeRect(12, 12, 232, 232);
  const rugMap = new THREE.CanvasTexture(rugCanvas);
  rugMap.colorSpace = THREE.SRGBColorSpace;
  const rugBump = new THREE.CanvasTexture(rugBumpCanvas);

  // 12. Venetian Limewash Plaster Walls (Color + Soft Troweled Bump)
  const plasCanvas = makeCanvas(256, 256);
  const pCtx = plasCanvas.getContext("2d")!;
  const plasBumpCanvas = makeCanvas(256, 256);
  const pBCtx = plasBumpCanvas.getContext("2d")!;
  pCtx.fillStyle = "#f2ece2";
  pCtx.fillRect(0, 0, 256, 256);
  pBCtx.fillStyle = "#808080";
  pBCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 10 + rand() * 26;
    const delta = Math.floor((rand() - 0.5) * 16);
    const g = pCtx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, `rgba(${240 + delta}, ${234 + delta}, ${223 + delta}, 0.28)`);
    g.addColorStop(1, "rgba(242, 236, 226, 0)");
    pCtx.fillStyle = g;
    pCtx.beginPath();
    pCtx.arc(x, y, r, 0, Math.PI * 2);
    pCtx.fill();

    const bv = Math.floor(128 + delta * 2.5);
    pBCtx.fillStyle = `rgba(${bv},${bv},${bv},0.28)`;
    pBCtx.beginPath();
    pBCtx.arc(x, y, r, 0, Math.PI * 2);
    pBCtx.fill();
  }
  const plasterMap = new THREE.CanvasTexture(plasCanvas);
  plasterMap.wrapS = THREE.RepeatWrapping;
  plasterMap.wrapT = THREE.RepeatWrapping;
  plasterMap.colorSpace = THREE.SRGBColorSpace;

  const plasterBump = new THREE.CanvasTexture(plasBumpCanvas);
  plasterBump.wrapS = THREE.RepeatWrapping;
  plasterBump.wrapT = THREE.RepeatWrapping;

  // 13. Brushed Champagne Bronze Roughness Map
  const brCanvas = makeCanvas(256, 256);
  const brCtx = brCanvas.getContext("2d")!;
  brCtx.fillStyle = "#484848";
  brCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const v = Math.floor(55 + rand() * 45);
    brCtx.fillStyle = `rgb(${v},${v},${v})`;
    brCtx.fillRect(0, y, 256, 1.5);
  }
  const bronzeRoughness = new THREE.CanvasTexture(brCanvas);
  bronzeRoughness.wrapS = THREE.RepeatWrapping;
  bronzeRoughness.wrapT = THREE.RepeatWrapping;

  // 14. Minimalist Gallery Painting Texture
  const artCanvas = makeCanvas(256, 192);
  const aCtx = artCanvas.getContext("2d")!;
  aCtx.fillStyle = "#efe8dc";
  aCtx.fillRect(0, 0, 256, 192);
  aCtx.fillStyle = "#c49a62";
  aCtx.beginPath();
  aCtx.arc(96, 102, 54, 0, Math.PI * 2);
  aCtx.fill();
  aCtx.fillStyle = "#3a2f26";
  aCtx.beginPath();
  aCtx.arc(160, 88, 42, 0, Math.PI * 2);
  aCtx.fill();
  aCtx.strokeStyle = "#f7f3eb";
  aCtx.lineWidth = 5;
  aCtx.beginPath();
  aCtx.moveTo(30, 145);
  aCtx.quadraticCurveTo(130, 50, 224, 132);
  aCtx.stroke();
  const artMap = new THREE.CanvasTexture(artCanvas);
  artMap.colorSpace = THREE.SRGBColorSpace;

  // 15. Coastal Boulevard Asphalt Texture (grain + subtle aggregate)
  const aspCanvas = makeCanvas(256, 256);
  const aspCtx = aspCanvas.getContext("2d")!;
  aspCtx.fillStyle = "#2b2c30";
  aspCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4500; i++) {
    const shade = Math.floor(34 + rand() * 24);
    aspCtx.fillStyle = `rgb(${shade},${shade},${shade + 2})`;
    aspCtx.fillRect(rand() * 256, rand() * 256, 2, 2);
  }
  const asphaltMap = new THREE.CanvasTexture(aspCanvas);
  asphaltMap.wrapS = THREE.RepeatWrapping;
  asphaltMap.wrapT = THREE.RepeatWrapping;
  asphaltMap.repeat.set(16, 16);
  asphaltMap.colorSpace = THREE.SRGBColorSpace;

  // 16. Lush Botanical Lawn / Garden Turf Texture
  const grCanvas = makeCanvas(256, 256);
  const grCtx = grCanvas.getContext("2d")!;
  grCtx.fillStyle = "#3e5736";
  grCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3800; i++) {
    const g = Math.floor(76 + rand() * 34);
    grCtx.fillStyle = `rgb(${Math.floor(g * 0.68)}, ${g}, ${Math.floor(g * 0.58)})`;
    grCtx.fillRect(rand() * 256, rand() * 256, 2, 3);
  }
  const grassMap = new THREE.CanvasTexture(grCanvas);
  grassMap.wrapS = THREE.RepeatWrapping;
  grassMap.wrapT = THREE.RepeatWrapping;
  grassMap.repeat.set(4, 4);
  grassMap.colorSpace = THREE.SRGBColorSpace;

  return {
    travertineMap,
    travertineBump,
    pavingMap,
    teakMap,
    teakBump,
    waterBump,
    facadeMap,
    facadeEmissive,
    facadeRoughness,
    woodFloorMap,
    woodFloorBump,
    skyDayMap,
    skySunsetMap,
    skyNightMap,
    marbleMap,
    walnutMap,
    walnutBump,
    fabricMap,
    fabricBump,
    rugMap,
    rugBump,
    plasterMap,
    plasterBump,
    bronzeRoughness,
    artMap,
    asphaltMap,
    grassMap,
  };
}
