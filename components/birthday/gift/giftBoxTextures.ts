'use client';

import * as THREE from 'three';

export interface GiftBoxTextureSet {
  linenColorMap: THREE.CanvasTexture;
  linenBumpMap: THREE.CanvasTexture;
  satinColorMap: THREE.CanvasTexture;
  satinBumpMap: THREE.CanvasTexture;
  velvetBackMap: THREE.CanvasTexture;
  sparkParticleMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Creates photorealistic procedural linen weave textures (matching dusty blush-pink luxury box paper),
 * silky pale-blush satin ribbon textures, engraved velvet back texture, and golden spark sprites.
 */
export function createGiftBoxTextures(): GiftBoxTextureSet {
  // 1. Dusty Blush-Pink Woven Linen Color & Bump Maps
  const linenSize = 512;
  const linenColorCanvas = document.createElement('canvas');
  linenColorCanvas.width = linenSize;
  linenColorCanvas.height = linenSize;
  const lCtx = linenColorCanvas.getContext('2d');

  const linenBumpCanvas = document.createElement('canvas');
  linenBumpCanvas.width = linenSize;
  linenBumpCanvas.height = linenSize;
  const bCtx = linenBumpCanvas.getContext('2d');

  if (lCtx && bCtx) {
    // Base dusty blush pink paper tone matching reference photograph
    lCtx.fillStyle = '#efc2cd';
    lCtx.fillRect(0, 0, linenSize, linenSize);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, linenSize, linenSize);

    const step = 4;
    for (let y = 0; y < linenSize; y += step) {
      for (let x = 0; x < linenSize; x += step) {
        const isWarp = ((x / step + y / step) & 1) === 0;
        const jitter = (Math.random() - 0.5) * 14;

        // Subtle warm/cool linen thread variation
        const r = Math.min(255, Math.max(0, (isWarp ? 245 : 231) + jitter));
        const g = Math.min(255, Math.max(0, (isWarp ? 202 : 182) + jitter));
        const b = Math.min(255, Math.max(0, (isWarp ? 213 : 194) + jitter));
        lCtx.fillStyle = `rgb(${r | 0}, ${g | 0}, ${b | 0})`;
        lCtx.fillRect(x, y, step - 0.6, step - 0.6);

        // Raised vs recessed weave bump value
        const bumpVal = isWarp ? 168 + jitter : 92 + jitter;
        const bv = Math.min(255, Math.max(0, bumpVal | 0));
        bCtx.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
        bCtx.fillRect(x, y, step - 0.5, step - 0.5);
      }
    }

    // Fine horizontal and vertical linen fiber threads
    lCtx.strokeStyle = 'rgba(255, 240, 245, 0.16)';
    lCtx.lineWidth = 1;
    for (let i = 0; i < linenSize; i += 8) {
      lCtx.beginPath();
      lCtx.moveTo(0, i);
      lCtx.lineTo(linenSize, i);
      lCtx.stroke();

      lCtx.beginPath();
      lCtx.moveTo(i, 0);
      lCtx.lineTo(i, linenSize);
      lCtx.stroke();
    }
  }

  const linenColorMap = new THREE.CanvasTexture(linenColorCanvas);
  linenColorMap.wrapS = THREE.RepeatWrapping;
  linenColorMap.wrapT = THREE.RepeatWrapping;
  linenColorMap.repeat.set(2.4, 2.4);
  linenColorMap.colorSpace = THREE.SRGBColorSpace;

  const linenBumpMap = new THREE.CanvasTexture(linenBumpCanvas);
  linenBumpMap.wrapS = THREE.RepeatWrapping;
  linenBumpMap.wrapT = THREE.RepeatWrapping;
  linenBumpMap.repeat.set(2.4, 2.4);

  // 2. Silky Pale-Blush Satin Ribbon Color & Micro-Sheen Bump Maps
  const satinSize = 256;
  const satinColorCanvas = document.createElement('canvas');
  satinColorCanvas.width = satinSize;
  satinColorCanvas.height = satinSize;
  const sCtx = satinColorCanvas.getContext('2d');

  const satinBumpCanvas = document.createElement('canvas');
  satinBumpCanvas.width = satinSize;
  satinBumpCanvas.height = satinSize;
  const sbCtx = satinBumpCanvas.getContext('2d');

  if (sCtx && sbCtx) {
    // Soft luminous pearlescent blush satin gradient across width
    const grad = sCtx.createLinearGradient(0, 0, satinSize, 0);
    grad.addColorStop(0, '#f4c7d4');
    grad.addColorStop(0.14, '#fbe5ec');
    grad.addColorStop(0.5, '#fdf0f4');
    grad.addColorStop(0.86, '#fbe5ec');
    grad.addColorStop(1, '#f4c7d4');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, satinSize, satinSize);

    // Subtle silk sheen striations
    for (let x = 0; x < satinSize; x += 2) {
      const alpha = 0.04 + Math.random() * 0.05;
      sCtx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      sCtx.fillRect(x, 0, 1, satinSize);
    }

    sbCtx.fillStyle = '#808080';
    sbCtx.fillRect(0, 0, satinSize, satinSize);
    for (let x = 0; x < satinSize; x += 2) {
      const v = 118 + Math.random() * 24;
      sbCtx.fillStyle = `rgb(${v | 0}, ${v | 0}, ${v | 0})`;
      sbCtx.fillRect(x, 0, 1, satinSize);
    }
  }

  const satinColorMap = new THREE.CanvasTexture(satinColorCanvas);
  satinColorMap.wrapS = THREE.RepeatWrapping;
  satinColorMap.wrapT = THREE.RepeatWrapping;
  satinColorMap.colorSpace = THREE.SRGBColorSpace;

  const satinBumpMap = new THREE.CanvasTexture(satinBumpCanvas);
  satinBumpMap.wrapS = THREE.RepeatWrapping;
  satinBumpMap.wrapT = THREE.RepeatWrapping;

  // 3. Engraved Burgundy-Velvet & Gold Keepsake Back Texture
  const backCanvas = document.createElement('canvas');
  backCanvas.width = 512;
  backCanvas.height = 384;
  const vCtx = backCanvas.getContext('2d');
  if (vCtx) {
    const bg = vCtx.createRadialGradient(256, 192, 20, 256, 192, 280);
    bg.addColorStop(0, '#5b1425');
    bg.addColorStop(0.65, '#3d0a11');
    bg.addColorStop(1, '#23040a');
    vCtx.fillStyle = bg;
    vCtx.fillRect(0, 0, 512, 384);

    // Gold engraved border
    vCtx.strokeStyle = '#e6c687';
    vCtx.lineWidth = 4;
    vCtx.strokeRect(22, 22, 468, 340);
    vCtx.strokeStyle = 'rgba(230, 198, 135, 0.45)';
    vCtx.lineWidth = 1.5;
    vCtx.strokeRect(32, 32, 448, 320);

    // Heart emblem
    vCtx.save();
    vCtx.translate(256, 152);
    vCtx.fillStyle = '#fb7185';
    vCtx.shadowColor = 'rgba(244, 63, 94, 0.7)';
    vCtx.shadowBlur = 18;
    vCtx.beginPath();
    vCtx.moveTo(0, 24);
    vCtx.bezierCurveTo(-36, -6, -42, -38, -18, -42);
    vCtx.bezierCurveTo(-4, -44, 0, -28, 0, -22);
    vCtx.bezierCurveTo(0, -28, 4, -44, 18, -42);
    vCtx.bezierCurveTo(42, -38, 36, -6, 0, 24);
    vCtx.fill();
    vCtx.restore();

    // Engraved script caption
    vCtx.fillStyle = '#f8f1e5';
    vCtx.font = 'italic 600 30px Georgia, serif';
    vCtx.textAlign = 'center';
    vCtx.fillText('For You With Love', 256, 246);

    vCtx.fillStyle = '#e6c687';
    vCtx.font = '400 16px Georgia, serif';
    vCtx.fillText('✦  A Cherished Keepsake  ✦', 256, 284);
  }

  const velvetBackMap = new THREE.CanvasTexture(backCanvas);
  velvetBackMap.colorSpace = THREE.SRGBColorSpace;

  // 4. Soft Radial Golden Spark Particle Sprite
  const sparkCanvas = document.createElement('canvas');
  sparkCanvas.width = 64;
  sparkCanvas.height = 64;
  const spCtx = sparkCanvas.getContext('2d');
  if (spCtx) {
    const rad = spCtx.createRadialGradient(32, 32, 1, 32, 32, 30);
    rad.addColorStop(0, 'rgba(255, 255, 245, 1)');
    rad.addColorStop(0.28, 'rgba(254, 240, 138, 0.92)');
    rad.addColorStop(0.6, 'rgba(251, 191, 36, 0.4)');
    rad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    spCtx.fillStyle = rad;
    spCtx.fillRect(0, 0, 64, 64);
  }
  const sparkParticleMap = new THREE.CanvasTexture(sparkCanvas);

  return {
    linenColorMap,
    linenBumpMap,
    satinColorMap,
    satinBumpMap,
    velvetBackMap,
    sparkParticleMap,
    dispose: () => {
      linenColorMap.dispose();
      linenBumpMap.dispose();
      satinColorMap.dispose();
      satinBumpMap.dispose();
      velvetBackMap.dispose();
      sparkParticleMap.dispose();
    },
  };
}
