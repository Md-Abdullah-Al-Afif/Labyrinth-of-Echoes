import * as THREE from 'three';
import type { MazeThemeId } from '../data/stagesAndPuzzles';

export interface ThemeVisuals {
  id: MazeThemeId;
  name: string;
  skyTopColor: string;
  skyHorizonColor: string;
  fogColor: string;
  fogDensity: number;
  floorColor: string;
  floorGrooveColor: string;
  wallColor: string;
  wallAccentColor: string;
  trimColor: string;
  outerGroundColor: string;
  hillColor: string;
  keyLightColor: string;
  keyLightIntensity: number;
  hemiSkyColor: string;
  hemiGroundColor: string;
  hemiIntensity: number;
  foliageColors: [string, string, string];
  lanternGlow: string;
  sunColor: string;
  isNight: boolean;
}

export const MAZE_THEMES: Record<MazeThemeId, ThemeVisuals> = {
  'sunlit-courtyard': {
    id: 'sunlit-courtyard',
    name: 'রোদেলা প্রাঙ্গণ',
    skyTopColor: '#5c9ad2',
    skyHorizonColor: '#d9e7f2',
    fogColor: '#d7e4ef',
    fogDensity: 0.0095,
    floorColor: '#ddd1bc',
    floorGrooveColor: '#bfa989',
    wallColor: '#ebe2d3',
    wallAccentColor: '#c97b53',
    trimColor: '#8d5b42',
    outerGroundColor: '#768f5c',
    hillColor: '#5d7655',
    keyLightColor: '#fff2d8',
    keyLightIntensity: 1.65,
    hemiSkyColor: '#9ec8ed',
    hemiGroundColor: '#6f7e4f',
    hemiIntensity: 0.78,
    foliageColors: ['#4d7344', '#5c844f', '#6b8f55'],
    lanternGlow: '#f6b95c',
    sunColor: '#fff6d6',
    isNight: false,
  },
  'stone-archive': {
    id: 'stone-archive',
    name: 'পাথুরে আর্কাইভ',
    skyTopColor: '#2c415e',
    skyHorizonColor: '#889bb5',
    fogColor: '#7589a3',
    fogDensity: 0.011,
    floorColor: '#6b7380',
    floorGrooveColor: '#484f59',
    wallColor: '#7b8491',
    wallAccentColor: '#8f6244',
    trimColor: '#ab8a5b',
    outerGroundColor: '#4c5f4c',
    hillColor: '#3f514b',
    keyLightColor: '#ffe4bd',
    keyLightIntensity: 1.45,
    hemiSkyColor: '#9ab4d4',
    hemiGroundColor: '#3e473c',
    hemiIntensity: 0.74,
    foliageColors: ['#3f5e47', '#4a6b51', '#35503e'],
    lanternGlow: '#f5b04c',
    sunColor: '#ffe9c2',
    isNight: false,
  },
  'twilight-garden': {
    id: 'twilight-garden',
    name: 'গোধূলি উদ্যান',
    skyTopColor: '#131d33',
    skyHorizonColor: '#3d5178',
    fogColor: '#2d3e5e',
    fogDensity: 0.012,
    floorColor: '#4b5953',
    floorGrooveColor: '#303b36',
    wallColor: '#3b5245',
    wallAccentColor: '#6b5643',
    trimColor: '#9c886e',
    outerGroundColor: '#2b4232',
    hillColor: '#223338',
    keyLightColor: '#d4e4ff',
    keyLightIntensity: 1.35,
    hemiSkyColor: '#6d8cc2',
    hemiGroundColor: '#26382b',
    hemiIntensity: 0.76,
    foliageColors: ['#385c42', '#2e4e3a', '#466b4c'],
    lanternGlow: '#ffbe6b',
    sunColor: '#e2ecff',
    isNight: true,
  },
  'ancient-ruins': {
    id: 'ancient-ruins',
    name: 'প্রাচীন ধ্বংসাবশেষ',
    skyTopColor: '#548bb8',
    skyHorizonColor: '#e8d2b3',
    fogColor: '#e3ccb0',
    fogDensity: 0.0095,
    floorColor: '#cfb58e',
    floorGrooveColor: '#9e825e',
    wallColor: '#c7a97f',
    wallAccentColor: '#9c6a47',
    trimColor: '#78513a',
    outerGroundColor: '#a38d65',
    hillColor: '#8d7656',
    keyLightColor: '#ffedc9',
    keyLightIntensity: 1.7,
    hemiSkyColor: '#a7c8e6',
    hemiGroundColor: '#806441',
    hemiIntensity: 0.72,
    foliageColors: ['#5f7545', '#6e824c', '#50643b'],
    lanternGlow: '#f2a44c',
    sunColor: '#fff2cf',
    isNight: false,
  },
  'minimalist-gallery': {
    id: 'minimalist-gallery',
    name: 'উন্মুক্ত উদ্যান-গ্যালারি',
    skyTopColor: '#6aa1cf',
    skyHorizonColor: '#e4eaf0',
    fogColor: '#e0e6ec',
    fogDensity: 0.009,
    floorColor: '#dadfe4',
    floorGrooveColor: '#b7bfc7',
    wallColor: '#eef1f4',
    wallAccentColor: '#b89468',
    trimColor: '#616c78',
    outerGroundColor: '#7f9968',
    hillColor: '#657c68',
    keyLightColor: '#fff9ef',
    keyLightIntensity: 1.55,
    hemiSkyColor: '#bdd1e6',
    hemiGroundColor: '#778566',
    hemiIntensity: 0.82,
    foliageColors: ['#53734a', '#648556', '#46633f'],
    lanternGlow: '#ffd485',
    sunColor: '#fffbe6',
    isNight: false,
  },
};

export const isSoftwareWebGL = (() => {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
})();

const textureCache = new Map<string, THREE.CanvasTexture>();

export function getSkyDomeTexture(theme: ThemeVisuals): THREE.CanvasTexture {
  const key = `sky-${theme.id}`;
  const existing = textureCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, theme.skyTopColor);
  grad.addColorStop(0.55, theme.skyHorizonColor);
  grad.addColorStop(1, theme.fogColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Soft painterly clouds or twilight stars
  if (theme.isNight) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (let i = 0; i < 160; i++) {
      const x = (i * 137) % 512;
      const y = (i * 89) % 240;
      const r = (i % 3 === 0 ? 1.5 : 0.9);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    for (let i = 0; i < 14; i++) {
      const cx = ((i * 97) % 440) + 36;
      const cy = ((i * 53) % 150) + 70;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 48 + (i % 3) * 18, 12 + (i % 2) * 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function getFloorTexture(theme: ThemeVisuals): THREE.CanvasTexture {
  const key = `floor-${theme.id}`;
  const existing = textureCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = theme.floorColor;
  ctx.fillRect(0, 0, 512, 512);

  const tiles = 4;
  const step = 512 / tiles;

  for (let r = 0; r < tiles; r++) {
    for (let c = 0; c < tiles; c++) {
      const shade = ((r * 7 + c * 13) % 5 - 2) * 4;
      ctx.fillStyle =
        shade >= 0 ? `rgba(255,255,255,${shade / 255})` : `rgba(0,0,0,${-shade / 255})`;
      ctx.fillRect(c * step + 3, r * step + 3, step - 6, step - 6);
    }
  }

  for (let i = 0; i < 1800; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.045)';
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.strokeStyle = theme.floorGrooveColor;
  ctx.lineWidth = 4;
  for (let i = 0; i <= tiles; i++) {
    const pos = i * step;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(512, pos);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  textureCache.set(key, tex);
  return tex;
}

export function getOuterGrassTexture(theme: ThemeVisuals): THREE.CanvasTexture {
  const key = `grass-${theme.id}`;
  const existing = textureCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = theme.outerGroundColor;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 2400; i++) {
    const x = (i * 79) % 512;
    const y = (i * 149) % 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(x, y, 3, 5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(28, 28);
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}

export function getWallTexture(theme: ThemeVisuals): THREE.CanvasTexture {
  const key = `wall-${theme.id}`;
  const existing = textureCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = theme.wallColor;
  ctx.fillRect(0, 0, 512, 512);

  const rows = 6;
  const rowH = 512 / rows;
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 3;

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();

    const offset = r % 2 === 0 ? 0 : 128;
    for (let x = offset; x < 512; x += 256) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rowH);
      ctx.stroke();
    }
  }

  ctx.fillStyle = theme.wallAccentColor;
  ctx.globalAlpha = 0.25;
  ctx.fillRect(0, 390, 512, 122);
  ctx.globalAlpha = 1;

  for (let i = 0; i < 1600; i++) {
    const x = (i * 97) % 512;
    const y = (i * 193) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.045)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  textureCache.set(key, tex);
  return tex;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function getClueBoardCanvasTexture(
  label: string,
  clueText: string,
  viewed: boolean
): THREE.CanvasTexture {
  const key = `board-bn-${label}-${clueText.slice(0, 28)}-${viewed ? 'v' : 'u'}`;
  const existing = textureCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = viewed ? '#1b2c28' : '#f4ecd8';
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = viewed ? '#5ec2a4' : '#8d6c45';
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, 480, 288);

  ctx.fillStyle = viewed ? '#b6f2dd' : '#2f2419';
  ctx.font = 'bold 28px "Noto Sans Bengali", Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 256, 62);

  // Subtle divider
  ctx.fillStyle = viewed ? 'rgba(94, 194, 164, 0.35)' : 'rgba(141, 108, 69, 0.35)';
  ctx.fillRect(68, 78, 376, 2);

  // Actual clue text wrapped neatly onto the 3D board
  ctx.fillStyle = viewed ? '#e2f9f0' : '#231911';
  ctx.font = '600 20px "Noto Sans Bengali", DM Sans, sans-serif';
  const lines = wrapCanvasText(ctx, clueText, 420, 4);
  lines.forEach((line, idx) => {
    ctx.fillText(line, 256, 118 + idx * 34);
  });

  ctx.fillStyle = viewed ? '#6ee7b7' : '#9b5c2e';
  ctx.font = '600 18px "Noto Sans Bengali", DM Sans, sans-serif';
  ctx.fillText(
    viewed ? 'ক্লু সংগৃহীত ✓' : 'বড় করে দেখতে কাছে আসুন',
    256,
    274
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}
