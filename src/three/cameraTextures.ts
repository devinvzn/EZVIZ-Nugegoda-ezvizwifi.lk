import * as THREE from 'three';

export interface CameraTextureBundle {
  polymerBump: THREE.CanvasTexture;
  polymerRoughness: THREE.CanvasTexture;
  ezvizLogoDecal: THREE.CanvasTexture;
  lens4K: THREE.CanvasTexture;
  lens3K: THREE.CanvasTexture;
  lens2K: THREE.CanvasTexture;
  spotlightReflector: THREE.CanvasTexture;
  pirFresnel: THREE.CanvasTexture;
  rearSpecPlate: THREE.CanvasTexture;
  floorShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function createCanvas(width: number, height: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable for PBR textures');
  }
  return { canvas, ctx };
}

/**
 * Deterministic PRNG so procedural polymer grain looks consistent across builds & browsers.
 */
function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function createPolymerMaps(maxAnisotropy: number): {
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = 512;
  const rand = mulberry32(84219);

  const bumpPack = createCanvas(size, size);
  const roughPack = createCanvas(size, size);

  const bumpImg = bumpPack.ctx.createImageData(size, size);
  const roughImg = roughPack.ctx.createImageData(size, size);

  for (let i = 0; i < size * size; i++) {
    const n = rand();
    // Ultra-fine bead-blasted ABS polymer micro-texture
    const bumpVal = Math.round(120 + (n - 0.5) * 28);
    // Roughness range ~0.34..0.44 mapped around mid-grey
    const roughVal = Math.round(112 + (n - 0.5) * 20);
    const idx = i * 4;

    bumpImg.data[idx] = bumpVal;
    bumpImg.data[idx + 1] = bumpVal;
    bumpImg.data[idx + 2] = bumpVal;
    bumpImg.data[idx + 3] = 255;

    roughImg.data[idx] = roughVal;
    roughImg.data[idx + 1] = roughVal;
    roughImg.data[idx + 2] = roughVal;
    roughImg.data[idx + 3] = 255;
  }

  bumpPack.ctx.putImageData(bumpImg, 0, 0);
  roughPack.ctx.putImageData(roughImg, 0, 0);

  const bump = new THREE.CanvasTexture(bumpPack.canvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(4, 4);
  bump.anisotropy = maxAnisotropy;

  const roughness = new THREE.CanvasTexture(roughPack.canvas);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.repeat.set(4, 4);
  roughness.anisotropy = maxAnisotropy;

  return { bump, roughness };
}

/**
 * High-resolution transparent EZVIZ 4-petal emblem + geometric wordmark matching real matte-grey pad printing.
 */
function createEzvizLogoDecal(maxAnisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(1024, 320);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const ink = '#6E7685';
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;

  // Draw stylized 4-petal EZVIZ aperture emblem on left
  const cx = 195;
  const cy = 160;
  const angles = [-Math.PI * 0.75, -Math.PI * 0.25, Math.PI * 0.25, Math.PI * 0.75];

  for (const ang of angles) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.bezierCurveTo(22, -42, 66, -44, 68, -6);
    ctx.bezierCurveTo(68, 22, 32, 34, 12, 12);
    ctx.closePath();
    ctx.fill();

    // Inner negative-space aperture arc cut
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(28, 6, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Crisp geometric EZVIZ wordmark matching the hardware pad-print typography
  ctx.save();
  ctx.fillStyle = ink;
  ctx.font = '600 132px "Space Grotesk", "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = '10px';
  ctx.fillText('EZVIZ', 298, 166);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Multi-element optical camera lens texture with concentric anti-glare baffles,
 * subtle micro-engraved aperture text, and deep emerald/sapphire AR coating reflections.
 */
function createOpticalLensTexture(
  specText: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 1024;
  const { canvas, ctx } = createCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  // Outer anodized dark barrel base
  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, size * 0.5);
  bg.addColorStop(0, '#04060A');
  bg.addColorStop(0.55, '#0B0F17');
  bg.addColorStop(0.78, '#171C26');
  bg.addColorStop(0.92, '#0E121A');
  bg.addColorStop(1, '#252B36');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Machined concentric anti-reflection light baffle grooves
  for (let r = 470; r >= 230; r -= 16) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle =
      r % 32 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.65)';
    ctx.lineWidth = r % 32 === 0 ? 2 : 3.5;
    ctx.stroke();
  }

  // Subtle metallic chamfer ring around inner optic
  ctx.beginPath();
  ctx.arc(cx, cy, 248, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(186, 200, 224, 0.28)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Deep multi-coated glass chamber
  const glassGrad = ctx.createRadialGradient(cx - 38, cy - 42, 12, cx, cy, 220);
  glassGrad.addColorStop(0, '#1A2B4C');
  glassGrad.addColorStop(0.28, '#0A1328');
  glassGrad.addColorStop(0.58, '#050914');
  glassGrad.addColorStop(0.84, '#0D1C36');
  glassGrad.addColorStop(1, '#03050A');
  ctx.beginPath();
  ctx.arc(cx, cy, 220, 0, Math.PI * 2);
  ctx.fillStyle = glassGrad;
  ctx.fill();

  // Inner optical element iris ring
  ctx.beginPath();
  ctx.arc(cx, cy, 132, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(120, 175, 255, 0.24)';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Deep sensor pupil
  const pupilGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 82);
  pupilGrad.addColorStop(0, '#020408');
  pupilGrad.addColorStop(0.7, '#060B18');
  pupilGrad.addColorStop(1, '#122244');
  ctx.beginPath();
  ctx.arc(cx, cy, 82, 0, Math.PI * 2);
  ctx.fillStyle = pupilGrad;
  ctx.fill();

  // Authentic multi-coated AR specular flares (violet/cyan optical coating glints)
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const ar1 = ctx.createRadialGradient(cx - 72, cy - 68, 4, cx - 72, cy - 68, 92);
  ar1.addColorStop(0, 'rgba(147, 197, 253, 0.62)');
  ar1.addColorStop(0.45, 'rgba(99, 102, 241, 0.26)');
  ar1.addColorStop(1, 'rgba(99, 102, 241, 0)');
  ctx.fillStyle = ar1;
  ctx.beginPath();
  ctx.arc(cx - 72, cy - 68, 92, 0, Math.PI * 2);
  ctx.fill();

  const ar2 = ctx.createRadialGradient(cx + 62, cy + 56, 2, cx + 62, cy + 56, 72);
  ar2.addColorStop(0, accentHex);
  ar2.addColorStop(0.5, 'rgba(56, 189, 248, 0.16)');
  ar2.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = ar2;
  ctx.beginPath();
  ctx.arc(cx + 62, cy + 56, 72, 0, Math.PI * 2);
  ctx.fill();

  // Tiny sharp pinpoint studio softbox reflection
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.ellipse(cx - 58, cy - 58, 16, 8, -Math.PI / 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Curved technical lettering on lens shroud ring
  ctx.save();
  ctx.fillStyle = 'rgba(203, 213, 225, 0.42)';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const radius = 345;
  const startAngle = -Math.PI * 0.72;
  const angleStep = 0.062;
  for (let i = 0; i < specText.length; i++) {
    const ch = specText[i];
    const a = startAngle + i * angleStep;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Faceted circular LED spotlight / IR emitter cup texture.
 */
function createSpotlightReflectorTexture(
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const { canvas, ctx } = createCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 126);
  grad.addColorStop(0, '#FEF08A');
  grad.addColorStop(0.18, '#FDE047');
  grad.addColorStop(0.32, '#94A3B8');
  grad.addColorStop(0.75, '#475569');
  grad.addColorStop(0.92, '#1E293B');
  grad.addColorStop(1, '#0F172A');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Radial reflector facets
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 32, cy + Math.sin(a) * 32);
    ctx.lineTo(cx + Math.cos(a) * 116, cy + Math.sin(a) * 116);
    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(15,23,42,0.35)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Concentric micro-lens rings
  for (let r = 42; r <= 106; r += 20) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Faceted translucent PIR & dual-spotlight diffuser texture for the EZVIZ HB8 lower crescent window.
 */
function createPirFresnelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(512, 256);

  const base = ctx.createLinearGradient(0, 0, 512, 256);
  base.addColorStop(0, '#5E646E');
  base.addColorStop(0.5, '#8F96A2');
  base.addColorStop(1, '#585F6B');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle segmented Fresnel lens cells
  const cols = 16;
  const rows = 6;
  const cw = 512 / cols;
  const ch = 256 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw;
      const y = r * ch;
      const cellGrad = ctx.createRadialGradient(
        x + cw * 0.5,
        y + ch * 0.5,
        2,
        x + cw * 0.5,
        y + ch * 0.5,
        cw * 0.72
      );
      cellGrad.addColorStop(0, 'rgba(255,255,255,0.36)');
      cellGrad.addColorStop(0.7, 'rgba(148,163,184,0.12)');
      cellGrad.addColorStop(1, 'rgba(15,23,42,0.35)');
      ctx.fillStyle = cellGrad;
      ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
    }
  }

  // Dual recessed warm LED chips visible softly behind the diffuser
  for (const lx of [165, 347]) {
    const led = ctx.createRadialGradient(lx, 128, 4, lx, 128, 48);
    led.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
    led.addColorStop(0.45, 'rgba(253, 224, 71, 0.25)');
    led.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = led;
    ctx.beginPath();
    ctx.arc(lx, 128, 48, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Rear product compliance label & QR setup sticker texture visible when rotating 180° behind the camera.
 */
function createRearSpecPlateTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(512, 320);

  ctx.fillStyle = '#E6E9EF';
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = '#C4CBD6';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 300);

  // Subtle compliance header
  ctx.fillStyle = '#475569';
  ctx.font = '700 28px "Space Grotesk", system-ui, sans-serif';
  ctx.fillText('EZVIZ SMART SECURITY', 34, 62);

  ctx.fillStyle = '#64748B';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('IP65 WEATHERPROOF · 12V DC', 34, 100);
  ctx.fillText('CE  FC  RoHS  UKCA', 34, 134);
  ctx.fillText('EZVIZWIFI.LK · ORIGINAL', 34, 272);

  // Stylized pairing QR matrix on right
  const qx = 342;
  const qy = 92;
  const cell = 11;
  ctx.fillStyle = '#334155';
  const rand = mulberry32(99102);
  for (let r = 0; r < 12; r++) {
    for (let c = 0; c < 12; c++) {
      const corner =
        (r < 3 && c < 3) || (r < 3 && c > 8) || (r > 8 && c < 3);
      if (corner || rand() > 0.48) {
        ctx.fillRect(qx + c * cell, qy + r * cell, cell - 1, cell - 1);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Soft studio floor contact shadow & subtle specular reflection disc under the floating camera.
 */
function createFloorShadowTexture(): THREE.CanvasTexture {
  const size = 512;
  const { canvas, ctx } = createCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, size * 0.48);
  grad.addColorStop(0, 'rgba(2, 6, 16, 0.72)');
  grad.addColorStop(0.42, 'rgba(3, 8, 22, 0.34)');
  grad.addColorStop(0.75, 'rgba(14, 165, 233, 0.08)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createCameraTextureBundle(
  maxAnisotropy: number
): CameraTextureBundle {
  const polymer = createPolymerMaps(maxAnisotropy);
  const ezvizLogoDecal = createEzvizLogoDecal(maxAnisotropy);
  const lens4K = createOpticalLensTexture(
    '4K ULTRA HD · F1.6 · 4MM',
    'rgba(56, 189, 248, 0.45)',
    maxAnisotropy
  );
  const lens3K = createOpticalLensTexture(
    'DUAL 3K OPTICS · F1.6',
    'rgba(129, 140, 248, 0.46)',
    maxAnisotropy
  );
  const lens2K = createOpticalLensTexture(
    'HB8 2K+ · COLOR NIGHT',
    'rgba(52, 211, 153, 0.45)',
    maxAnisotropy
  );
  const spotlightReflector = createSpotlightReflectorTexture(maxAnisotropy);
  const pirFresnel = createPirFresnelTexture(maxAnisotropy);
  const rearSpecPlate = createRearSpecPlateTexture(maxAnisotropy);
  const floorShadow = createFloorShadowTexture();

  return {
    polymerBump: polymer.bump,
    polymerRoughness: polymer.roughness,
    ezvizLogoDecal,
    lens4K,
    lens3K,
    lens2K,
    spotlightReflector,
    pirFresnel,
    rearSpecPlate,
    floorShadow,
    dispose() {
      polymer.bump.dispose();
      polymer.roughness.dispose();
      ezvizLogoDecal.dispose();
      lens4K.dispose();
      lens3K.dispose();
      lens2K.dispose();
      spotlightReflector.dispose();
      pirFresnel.dispose();
      rearSpecPlate.dispose();
      floorShadow.dispose();
    },
  };
}
