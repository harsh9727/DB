'use client';

import React, { useEffect, useRef } from 'react';
import { FIREWORKS_CONFIG, type FireworksStage } from '../constants/fireworksConfig';
import { useSiteContent } from '@/hooks/useSiteContent';
import { useContentProtection } from '@/components/security/ContentProtectionProvider';
import { computePhotoRect, pickRandom, type RectBounds } from '../utils/fireworksLayout';

interface PhotoRevealCanvasProps {
  stage: FireworksStage;
  reducedMotion?: boolean;
}

interface PhotoParticle {
  startX: number;
  startY: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  rowProgress: number; // 0 at bottom of photo -> 1 at top of photo
  color: string;
  goldColor: string;
  size: number;
  swirlPhase: number;
}

interface EdgeSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
}

/**
 * Stage 3 – Birthday Girl Photograph Particle Reveal:
 * Samples RGB pixels from the local photograph onto an offscreen canvas,
 * gathers golden firework sparkles from the center bottom upward, reveals the photo
 * progressively from bottom to top with zero distortion, and emits golden edge sparks.
 */
export function PhotoRevealCanvas({
  stage,
  reducedMotion = false,
}: PhotoRevealCanvasProps) {
  const { fireworks } = useSiteContent();
  const { shouldObscureMedia } = useContentProtection();
  const photoPath = fireworks.photoPath;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<FireworksStage>(stage);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const revealStartAtRef = useRef<number | null>(null);
  const syncLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stageRef.current = stage;
    if (stage === 'photo-reveal' && revealStartAtRef.current === null) {
      revealStartAtRef.current = performance.now();
    }
    syncLoopRef.current?.();
  }, [stage]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, width < 640 ? 1.5 : 2);
    let isCanvasSized = false;

    // Offscreen image source (either loaded birthday-girl.jpg or graceful golden heart fallback)
    const sourceCanvas = document.createElement('canvas');
    const sourceCtx = sourceCanvas.getContext('2d');
    let imageAspect = 1.4;
    let isSourceReady = false;
    let currentRect: RectBounds = computePhotoRect(width, height, imageAspect);
    let cachedAura: CanvasGradient | null = null;

    // Single pre-rendered diagonal watermark tile cached once per canvas instance
    const wmTile = document.createElement('canvas');
    wmTile.width = 210;
    wmTile.height = 110;
    const wmCtx = wmTile.getContext('2d');
    if (wmCtx) {
      wmCtx.save();
      wmCtx.translate(105, 55);
      wmCtx.rotate((-24 * Math.PI) / 180);
      wmCtx.font = 'italic 11.5px Georgia, serif';
      wmCtx.textAlign = 'center';
      wmCtx.textBaseline = 'middle';
      wmCtx.strokeStyle = 'rgba(27, 3, 7, 0.45)';
      wmCtx.lineWidth = 2;
      wmCtx.strokeText('Private Birthday Memories ❤️', 0, 0);
      wmCtx.fillStyle = 'rgba(255, 248, 240, 0.9)';
      wmCtx.fillText('Private Birthday Memories ❤️', 0, 0);
      wmCtx.restore();
    }
    const watermarkPattern = ctx.createPattern(wmTile, 'repeat');

    const particles: PhotoParticle[] = [];
    const edgeSparks: EdgeSpark[] = [];

    const buildAuraGradient = () => {
      const { x: rx, y: ry, w: rw, h: rh } = currentRect;
      const auraRadius = Math.max(rw, rh) * 0.92;
      const aura = ctx.createRadialGradient(
        rx + rw / 2,
        ry + rh / 2,
        Math.min(rw, rh) * 0.18,
        rx + rw / 2,
        ry + rh / 2,
        auraRadius
      );
      aura.addColorStop(0, 'rgba(254, 240, 138, 0.52)');
      aura.addColorStop(0.45, 'rgba(244, 63, 94, 0.24)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      cachedAura = aura;
    };

    const drawFallbackArtwork = () => {
      sourceCanvas.width = 480;
      sourceCanvas.height = 340;
      imageAspect = 480 / 340;
      if (!sourceCtx) return;

      const grad = sourceCtx.createLinearGradient(0, 0, 480, 340);
      grad.addColorStop(0, '#450b17');
      grad.addColorStop(0.5, '#7f1d3a');
      grad.addColorStop(1, '#23040a');
      sourceCtx.fillStyle = grad;
      sourceCtx.fillRect(0, 0, 480, 340);

      sourceCtx.save();
      sourceCtx.translate(240, 175);
      sourceCtx.fillStyle = '#fb7185';
      sourceCtx.beginPath();
      sourceCtx.moveTo(0, 45);
      sourceCtx.bezierCurveTo(-75, -12, -88, -72, -36, -80);
      sourceCtx.bezierCurveTo(-8, -84, 0, -52, 0, -40);
      sourceCtx.bezierCurveTo(0, -52, 8, -84, 36, -80);
      sourceCtx.bezierCurveTo(88, -72, 75, -12, 0, 45);
      sourceCtx.fill();
      sourceCtx.restore();
      isSourceReady = true;
    };

    const samplePhotoParticles = () => {
      if (!isSourceReady || !sourceCtx) return;
      particles.length = 0;

      currentRect = computePhotoRect(width, height, imageAspect);
      buildAuraGradient();
      const { x: rx, y: ry, w: rw, h: rh } = currentRect;
      if (rw <= 0 || rh <= 0) return;

      const sampler = document.createElement('canvas');
      sampler.width = rw;
      sampler.height = rh;
      const sCtx = sampler.getContext('2d');
      if (!sCtx) return;

      sCtx.drawImage(sourceCanvas, 0, 0, rw, rh);
      const imgData = sCtx.getImageData(0, 0, rw, rh).data;

      const isCompact = width < 640;
      const step = isCompact
        ? FIREWORKS_CONFIG.particles.mobilePhotoSampleStep
        : FIREWORKS_CONFIG.particles.desktopPhotoSampleStep;

      const originX = width / 2;
      const originY = ry + rh + 48;

      for (let py = 0; py < rh; py += step) {
        const normalizedBottomToTop = 1 - py / rh; // 0 at bottom, 1 at top
        for (let px = 0; px < rw; px += step) {
          const idx = (py * rw + px) * 4;
          const r = imgData[idx];
          const g = imgData[idx + 1];
          const b = imgData[idx + 2];
          const a = imgData[idx + 3];
          if (a < 40) continue;

          // Skip sampling every ultra-dark border pixel when bright pixels exist for better fps
          const luminance = r * 0.299 + g * 0.587 + b * 0.114;
          if (luminance < 18 && Math.random() < 0.5) continue;

          const angle = Math.random() * Math.PI * 2;
          const spread = Math.random() * (isCompact ? 90 : 140);

          particles.push({
            startX: originX + Math.cos(angle) * spread,
            startY: originY + Math.sin(angle) * spread * 0.6,
            x: originX,
            y: originY,
            targetX: rx + px,
            targetY: ry + py,
            rowProgress: Math.min(
              1,
              Math.max(0, normalizedBottomToTop + (Math.random() - 0.5) * 0.09)
            ),
            color: `rgb(${r}, ${g}, ${b})`,
            goldColor: pickRandom(FIREWORKS_CONFIG.palette.gold),
            size: step * 0.52,
            swirlPhase: Math.random() * Math.PI * 2,
          });
        }
      }
    };

    let isDisposed = false;

    const img = new Image();
    img.onload = () => {
      if (isDisposed) return;
      const natW = img.naturalWidth || 480;
      const natH = img.naturalHeight || 340;
      imageAspect = natW / natH;
      sourceCanvas.width = natW;
      sourceCanvas.height = natH;
      sourceCtx?.drawImage(img, 0, 0, natW, natH);
      isSourceReady = true;
      samplePhotoParticles();
    };
    img.onerror = () => {
      if (isDisposed) return;
      drawFallbackArtwork();
      samplePhotoParticles();
    };
    img.src = photoPath;

    const resize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      const isCompact = nextW < 640;
      const nextDpr = Math.min(window.devicePixelRatio || 1, isCompact ? 1.5 : 2);
      const targetW = Math.floor(nextW * nextDpr);
      const targetH = Math.floor(nextH * nextDpr);
      if (
        isCanvasSized &&
        nextW === width &&
        nextH === height &&
        canvas.width === targetW &&
        canvas.height === targetH
      ) {
        return;
      }
      isCanvasSized = true;
      width = nextW;
      height = nextH;
      dpr = nextDpr;
      canvas.width = targetW;
      canvas.height = targetH;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      samplePhotoParticles();
    };

    resize();
    window.addEventListener('resize', resize);
    window.visualViewport?.addEventListener('resize', resize);

    const spawnPerimeterSpark = () => {
      const { x, y, w, h } = currentRect;
      const side = Math.floor(Math.random() * 4);
      let sx = x;
      let sy = y;
      let vx = 0;
      let vy = 0;

      if (side === 0) {
        sx = x + Math.random() * w;
        sy = y;
        vx = (Math.random() - 0.5) * 1.4;
        vy = -(Math.random() * 1.5 + 0.5);
      } else if (side === 1) {
        sx = x + w;
        sy = y + Math.random() * h;
        vx = Math.random() * 1.5 + 0.5;
        vy = (Math.random() - 0.5) * 1.4;
      } else if (side === 2) {
        sx = x + Math.random() * w;
        sy = y + h;
        vx = (Math.random() - 0.5) * 1.4;
        vy = Math.random() * 1.2 + 0.4;
      } else {
        sx = x;
        sy = y + Math.random() * h;
        vx = -(Math.random() * 1.5 + 0.5);
        vy = (Math.random() - 0.5) * 1.4;
      }

      edgeSparks.push({
        x: sx,
        y: sy,
        vx,
        vy,
        alpha: 0.95,
        color: pickRandom(FIREWORKS_CONFIG.palette.all),
        size: Math.random() * 2.1 + 0.9,
      });
    };

    let rafId = 0;
    let isRunning = false;
    let prevTs = performance.now();

    const shouldRenderStage = () => {
      const s = stageRef.current;
      return s === 'photo-reveal' || s === 'text-reveal' || s === 'grand-finale';
    };

    const render = (now: number) => {
      if (document.hidden || !shouldRenderStage()) {
        isRunning = false;
        ctx.clearRect(0, 0, width, height);
        return;
      }

      rafId = requestAnimationFrame(render);
      const dt = Math.min((now - prevTs) / 16.6667, 2.5);
      prevTs = now;

      ctx.clearRect(0, 0, width, height);

      const s = stageRef.current;
      if (!isSourceReady) return;

      const startAt = revealStartAtRef.current ?? now;
      const duration = reducedMotionRef.current
        ? 800
        : FIREWORKS_CONFIG.timings.photoRevealMs;

      const rawProgress =
        s === 'photo-reveal' ? Math.min(1, (now - startAt) / duration) : 1;

      const { x: rx, y: ry, w: rw, h: rh } = currentRect;
      const horizonProgress = Math.min(1, rawProgress * 1.08);
      const revealHeight = rh * horizonProgress;
      const revealTopY = ry + rh - revealHeight;

      // 1. Seamless Warm Golden & Rose Halo Behind Photograph (cached gradient)
      const glowAlpha = Math.min(1, rawProgress * 1.3);
      if (cachedAura) {
        ctx.save();
        ctx.globalAlpha = glowAlpha * 0.7;
        const auraRadius = Math.max(rw, rh) * 0.92;
        ctx.fillStyle = cachedAura;
        ctx.beginPath();
        ctx.arc(rx + rw / 2, ry + rh / 2, auraRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2. Progressive Bottom-to-Top Image Reveal Clipped cleanly to Frame
      if (revealHeight > 2) {
        const photoOpacity =
          s === 'photo-reveal' ? Math.min(0.96, Math.pow(rawProgress, 0.9) * 0.96) : 0.96;

        ctx.save();
        // Rounded clip frame matching photo bounds
        const cornerR = 16;
        ctx.beginPath();
        ctx.roundRect(rx, ry, rw, rh, cornerR);
        ctx.clip();

        // Bottom-to-top horizontal sweep mask
        ctx.beginPath();
        ctx.rect(rx, revealTopY, rw, revealHeight + 2);
        ctx.clip();

        ctx.globalAlpha = photoOpacity;
        ctx.drawImage(sourceCanvas, rx, ry, rw, rh);

        // Subtle repeating watermark bounded strictly to revealed photo area
        if (watermarkPattern) {
          ctx.globalAlpha = photoOpacity * 0.17;
          ctx.fillStyle = watermarkPattern;
          ctx.fillRect(rx, ry, rw, rh);
        }
        ctx.restore();

        // Shimmering golden scan horizon line during upward formation
        if (s === 'photo-reveal' && rawProgress < 0.96) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const bandGrad = ctx.createLinearGradient(0, revealTopY - 14, 0, revealTopY + 14);
          bandGrad.addColorStop(0, 'rgba(255, 215, 0, 0)');
          bandGrad.addColorStop(0.5, 'rgba(254, 240, 138, 0.85)');
          bandGrad.addColorStop(1, 'rgba(255, 215, 0, 0)');
          ctx.fillStyle = bandGrad;
          ctx.fillRect(rx, revealTopY - 14, rw, 28);
          ctx.restore();
        }
      }

      // 3. Converging Firework Pixel-Sampled Particles (dense during Stage 3, fades once crisp image completes)
      if (s === 'photo-reveal' && !reducedMotionRef.current) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const activateAt = p.rowProgress * 0.7;
          if (rawProgress < activateAt) continue;

          const localP = Math.min(1, (rawProgress - activateAt) / 0.28);
          const ease = 1 - Math.pow(1 - localP, 3);

          const swirl = (1 - ease) * Math.sin(localP * Math.PI * 2 + p.swirlPhase) * 18;
          p.x = p.startX + (p.targetX - p.startX) * ease + swirl;
          p.y = p.startY + (p.targetY - p.startY) * ease;

          // Fade particle smoothly after locking into its target pixel so original photo stays crisp
          const fadeOut = localP > 0.8 ? 1 - (localP - 0.8) / 0.2 : 1;
          ctx.globalAlpha = fadeOut * 0.9;
          ctx.fillStyle = ease < 0.58 ? p.goldColor : p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1.35 - ease * 0.45), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. Double Luxury Champagne & Rose-Gold Rim + Twinkling Corner Stars (zero costly shadowBlur)
      if (rawProgress > 0.2) {
        const frameAlpha = Math.min(0.92, (rawProgress - 0.2) * 1.15);
        ctx.save();
        ctx.globalAlpha = frameAlpha * 0.35;
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.roundRect(rx, ry, rw, rh, 16);
        ctx.stroke();

        ctx.globalAlpha = frameAlpha;
        ctx.strokeStyle = 'rgba(248, 241, 229, 0.9)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(rx, ry, rw, rh, 16);
        ctx.stroke();

        // Inner thin rose-gold hairline accent
        ctx.strokeStyle = 'rgba(230, 198, 135, 0.75)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(rx - 5, ry - 5, rw + 10, rh + 10, 20);
        ctx.stroke();

        // Twinkling 4-point star sparkles on top-right and bottom-left corners (zero allocation)
        if (rawProgress > 0.75) {
          const sec = now / 1000;
          const drawCornerStar = (cx: number, cy: number, phase: number) => {
            const pulse = reducedMotionRef.current ? 0.85 : 0.65 + 0.35 * Math.sin(sec * 3.4 + phase);
            const rOuter = 8 * pulse;
            const rInner = 2.2 * pulse;
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            for (let k = 0; k < 8; k++) {
              const rad = k % 2 === 0 ? rOuter : rInner;
              const ang = (k * Math.PI) / 4;
              const px = cx + Math.cos(ang) * rad;
              const py = cy + Math.sin(ang) * rad;
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
          };
          drawCornerStar(rx + rw + 2, ry - 2, 0);
          drawCornerStar(rx - 2, ry + rh + 2, 1.7);
        }
        ctx.restore();
      }

      if (reducedMotionRef.current && rawProgress >= 1) {
        cancelAnimationFrame(rafId);
        isRunning = false;
        return;
      }

      if (rawProgress >= 0.85 && !reducedMotionRef.current) {
        if (edgeSparks.length < 36 && Math.random() < (s === 'photo-reveal' ? 0.75 : 0.3)) {
          spawnPerimeterSpark();
        }
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = edgeSparks.length - 1; i >= 0; i--) {
          const sp = edgeSparks[i];
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.alpha -= 0.025 * dt;
          if (sp.alpha <= 0) {
            edgeSparks[i] = edgeSparks[edgeSparks.length - 1];
            edgeSparks.pop();
            continue;
          }
          ctx.globalAlpha = sp.alpha;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    const syncLoop = () => {
      if (document.hidden || !shouldRenderStage()) {
        if (isRunning) {
          cancelAnimationFrame(rafId);
          isRunning = false;
          ctx.clearRect(0, 0, width, height);
        }
        return;
      }
      if (!isRunning) {
        isRunning = true;
        prevTs = performance.now();
        rafId = requestAnimationFrame(render);
      }
    };

    syncLoopRef.current = syncLoop;
    document.addEventListener('visibilitychange', syncLoop);
    syncLoop();

    return () => {
      isDisposed = true;
      syncLoopRef.current = null;
      cancelAnimationFrame(rafId);
      isRunning = false;
      document.removeEventListener('visibilitychange', syncLoop);
      window.removeEventListener('resize', resize);
      window.visualViewport?.removeEventListener('resize', resize);
    };
  }, [photoPath]);

  return (
    <canvas
      ref={canvasRef}
      data-protected-media="true"
      className={`protected-media absolute inset-0 z-10 h-full w-full pointer-events-none transition-[filter] duration-150 ${
        shouldObscureMedia ? 'blur-2xl brightness-50' : ''
      }`}
      aria-hidden="true"
    />
  );
}
