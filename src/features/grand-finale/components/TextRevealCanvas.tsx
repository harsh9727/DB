'use client';

import React, { useEffect, useRef } from 'react';
import { FIREWORKS_CONFIG, type FireworksStage } from '../constants/fireworksConfig';
import { useSiteContent } from '@/hooks/useSiteContent';
import { computeTextRect, pickRandom } from '../utils/fireworksLayout';

interface TextRevealCanvasProps {
  stage: FireworksStage;
  reducedMotion?: boolean;
}

interface TextSparkleParticle {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  x: number;
  y: number;
  leftToRightProgress: number; // 0 (far left) -> 1 (far right)
  color: string;
  size: number;
  twinklePhase: number;
  twinkleSpeed: number;
  arcOffset: number;
  isStarFlare: boolean;
}

/**
 * Stage 4 & 5 – "HAPPY BIRTHDAY" Firework Sparkle Text Reveal:
 * Samples letter coordinates from an offscreen canvas (never plain HTML text),
 * animates thousands of glowing golden/champagne/white/rose particles from scattered
 * firework points into letter shapes progressively from left to right, and keeps them sparkling.
 */
export function TextRevealCanvas({
  stage,
  reducedMotion = false,
}: TextRevealCanvasProps) {
  const { fireworks } = useSiteContent();
  const celebrationText = fireworks.celebrationText;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<FireworksStage>(stage);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const revealStartAtRef = useRef<number | null>(null);
  const syncLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stageRef.current = stage;
    if (stage === 'text-reveal' && revealStartAtRef.current === null) {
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
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let isCanvasSized = false;
    let isDisposed = false;

    const particles: TextSparkleParticle[] = [];

    const sampleTextParticles = () => {
      particles.length = 0;
      const textRect = computeTextRect(width, height);
      const isCompact = width < 600;
      // Oversample offscreen canvas at 2x CSS pixels so thin Playfair serifs & crossbars remain crisp on mobile
      const offScale = 2;
      const offCssW = Math.max(1, width);
      const offCssH = Math.max(1, textRect.h + 40);

      const offCanvas = document.createElement('canvas');
      offCanvas.width = Math.max(1, Math.round(offCssW * offScale));
      offCanvas.height = Math.max(1, Math.round(offCssH * offScale));
      const oCtx = offCanvas.getContext('2d');
      if (!oCtx) return;
      oCtx.setTransform(offScale, 0, 0, offScale, 0, 0);

      const textColors = [
        ...FIREWORKS_CONFIG.palette.gold,
        ...FIREWORKS_CONFIG.palette.champagne,
        ...FIREWORKS_CONFIG.palette.white,
        ...FIREWORKS_CONFIG.palette.pink,
      ];

      // Fit typography with explicit letter tracking & smart word wrapping so every word stays sharp & legible
      const maxTextW = width * (isCompact ? 0.90 : 0.88);
      let fontSize = isCompact ? 50 : 68;
      const fontFamily = '"Playfair Display", Georgia, serif';
      const words = celebrationText.trim().split(/\s+/).filter(Boolean);
      const normalized = words.join(' ') || 'HAPPY BIRTHDAY';

      const measureSpacedLine = (text: string, size: number): number => {
        oCtx.font = `700 ${size}px ${fontFamily}`;
        const tracking = size * (isCompact ? 0.11 : 0.12);
        let total = 0;
        for (let c = 0; c < text.length; c++) {
          total += oCtx.measureText(text[c]).width;
          if (c < text.length - 1) total += tracking;
        }
        return total;
      };

      const wrapTextToLines = (size: number): string[] => {
        if (!isCompact || words.length <= 1) {
          return [normalized];
        }
        // Prefer the most visually balanced 2-line split when words fit on 2 lines
        let bestSplit: [string, string] | null = null;
        let bestMaxW = Infinity;
        for (let splitAt = 1; splitAt < words.length; splitAt++) {
          const l1 = words.slice(0, splitAt).join(' ');
          const l2 = words.slice(splitAt).join(' ');
          const wMax = Math.max(
            measureSpacedLine(l1, size),
            measureSpacedLine(l2, size)
          );
          if (wMax < bestMaxW) {
            bestMaxW = wMax;
            bestSplit = [l1, l2];
          }
        }
        if (bestSplit && bestMaxW <= maxTextW) {
          return bestSplit;
        }

        // Greedy multi-line wrap for longer phrases or very narrow screens
        const wrapped: string[] = [];
        let current = '';
        for (const word of words) {
          const candidate = current ? `${current} ${word}` : word;
          if (current && measureSpacedLine(candidate, size) > maxTextW) {
            wrapped.push(current);
            current = word;
          } else {
            current = candidate;
          }
        }
        if (current) wrapped.push(current);
        return wrapped.length > 0 ? wrapped : [normalized];
      };

      let lines = wrapTextToLines(fontSize);
      while (fontSize > 16) {
        lines = wrapTextToLines(fontSize);
        const longestW = lines.reduce(
          (max, l) => Math.max(max, measureSpacedLine(l, fontSize)),
          0
        );
        const stackHeight = lines.length * (fontSize * 1.15);
        if (longestW <= maxTextW && stackHeight <= offCssH - 12) {
          break;
        }
        fontSize -= 2;
      }

      oCtx.font = `700 ${fontSize}px ${fontFamily}`;
      oCtx.textAlign = 'left';
      oCtx.textBaseline = 'middle';
      oCtx.fillStyle = '#ffffff';
      oCtx.strokeStyle = '#ffffff';
      // Reinforce thin Playfair serif horizontal crossbars (e.g., H, A) so every bar samples cleanly
      oCtx.lineWidth = Math.max(1.4, fontSize * 0.042);
      oCtx.lineJoin = 'round';

      const drawSpacedLine = (text: string, centerY: number) => {
        const tracking = fontSize * (isCompact ? 0.11 : 0.12);
        const lineW = measureSpacedLine(text, fontSize);
        let cursorX = (offCssW - lineW) / 2;
        for (let c = 0; c < text.length; c++) {
          const ch = text[c];
          oCtx.strokeText(ch, cursorX, centerY);
          oCtx.fillText(ch, cursorX, centerY);
          cursorX += oCtx.measureText(ch).width + tracking;
        }
      };

      const lineGap = fontSize * 1.15;
      const totalBlockH = (lines.length - 1) * lineGap;
      const startY = offCssH / 2 - totalBlockH / 2;
      for (let i = 0; i < lines.length; i++) {
        drawSpacedLine(lines[i], startY + i * lineGap);
      }

      const imgData = oCtx.getImageData(0, 0, offCanvas.width, offCanvas.height).data;
      // Sample 2x oversampled cells by scanning subpixels inside each cell so hairline bars never drop out
      const baseCssStep = isCompact
        ? Math.min(1.5, FIREWORKS_CONFIG.particles.mobileTextSampleStep)
        : FIREWORKS_CONFIG.particles.desktopTextSampleStep;
      const offStep = Math.max(2, Math.round(baseCssStep * offScale));

      // Track horizontal min/max for exact left-to-right progressive ignition
      let minX = offCssW;
      let maxX = 0;
      const rawPoints: { x: number; y: number }[] = [];

      for (let py = 0; py < offCanvas.height; py += offStep) {
        const yEnd = Math.min(offCanvas.height, py + offStep);
        for (let px = 0; px < offCanvas.width; px += offStep) {
          const xEnd = Math.min(offCanvas.width, px + offStep);
          let bestAlpha = 0;
          let bestX = px;
          let bestY = py;
          for (let sy = py; sy < yEnd; sy++) {
            const rowOffset = sy * offCanvas.width;
            for (let sx = px; sx < xEnd; sx++) {
              const alpha = imgData[(rowOffset + sx) * 4 + 3];
              if (alpha > bestAlpha) {
                bestAlpha = alpha;
                bestX = sx;
                bestY = sy;
              }
            }
          }
          if (bestAlpha > 85) {
            const cssX = bestX / offScale;
            const cssY = bestY / offScale + textRect.y - 20;
            if (cssX < minX) minX = cssX;
            if (cssX > maxX) maxX = cssX;
            rawPoints.push({ x: cssX, y: cssY });
          }
        }
      }

      const spanX = Math.max(1, maxX - minX);
      const maxParticles = isCompact ? 2600 : 3400;
      const keepStride =
        rawPoints.length > maxParticles ? Math.ceil(rawPoints.length / maxParticles) : 1;
      // Scale sparkle dot radius proportionally to rendered font size so mobile counters stay sharp & unblurred
      const fontScale = Math.min(1, Math.max(0.56, fontSize / 62));

      for (let i = 0; i < rawPoints.length; i += keepStride) {
        const pt = rawPoints[i];
        const normX = (pt.x - minX) / spanX;

        // Scatter starting positions outward like nearby firework sparks
        const scatterAngle = Math.random() * Math.PI * 2;
        const scatterDist = 80 + Math.random() * (isCompact ? 130 : 210);

        particles.push({
          startX: pt.x + Math.cos(scatterAngle) * scatterDist,
          startY: pt.y + Math.sin(scatterAngle) * scatterDist - 25,
          targetX: pt.x,
          targetY: pt.y,
          x: pt.x,
          y: pt.y,
          leftToRightProgress: Math.min(1, Math.max(0, normX + (Math.random() - 0.5) * 0.05)),
          color: pickRandom(textColors),
          size: (Math.random() * 0.36 + 0.64) * fontScale,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: Math.random() * 3.4 + 2.0,
          arcOffset: (Math.random() - 0.5) * 30,
          isStarFlare: Math.random() < 0.025,
        });
      }
    };

    const setupCanvasSize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.floor(nextW * nextDpr);
      const targetH = Math.floor(nextH * nextDpr);
      if (
        isCanvasSized &&
        nextW === width &&
        nextH === height &&
        canvas.width === targetW &&
        canvas.height === targetH
      ) {
        return false;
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
      return true;
    };

    const resize = () => {
      if (!setupCanvasSize()) return;
      sampleTextParticles();
    };

    // Setup canvas dimensions immediately, defer expensive getImageData sampling off initial mount frame
    setupCanvasSize();
    const initSampleTimer = window.setTimeout(() => {
      if (!isDisposed) sampleTextParticles();
    }, 120);
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready
        .then(() => {
          if (!isDisposed && !shouldRenderStage()) {
            sampleTextParticles();
          }
        })
        .catch(() => {});
    }
    window.addEventListener('resize', resize);
    window.visualViewport?.addEventListener('resize', resize);

    let rafId = 0;
    let isRunning = false;

    const shouldRenderStage = () => {
      const s = stageRef.current;
      return s === 'text-reveal' || s === 'grand-finale';
    };

    const render = (now: number) => {
      if (document.hidden || !shouldRenderStage()) {
        isRunning = false;
        ctx.clearRect(0, 0, width, height);
        return;
      }
      rafId = requestAnimationFrame(render);
      ctx.clearRect(0, 0, width, height);

      if (particles.length === 0) {
        sampleTextParticles();
      }

      const s = stageRef.current;

      const startAt = revealStartAtRef.current ?? now;
      const duration = reducedMotionRef.current
        ? 750
        : FIREWORKS_CONFIG.timings.textRevealMs;

      const rawProgress =
        s === 'text-reveal' ? Math.min(1, (now - startAt) / duration) : 1;

      const elapsedSec = now / 1000;

      const isCompactViewport = width < 600;
      const maxDrift = isCompactViewport ? 0.16 : 0.35;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const activateAt = p.leftToRightProgress * 0.66;
        if (rawProgress < activateAt) continue;

        const localP = Math.min(1, (rawProgress - activateAt) / 0.34);
        const ease = 1 - Math.pow(1 - localP, 3);

        if (reducedMotionRef.current) {
          p.x = p.targetX;
          p.y = p.targetY;
          ctx.globalAlpha = ease * 0.92;
        } else {
          const arcLift = Math.sin(localP * Math.PI) * p.arcOffset;
          const idleDriftX =
            localP >= 0.98 ? Math.sin(elapsedSec * 2.2 + p.twinklePhase) * maxDrift : 0;
          const idleDriftY =
            localP >= 0.98 ? Math.cos(elapsedSec * 1.9 + p.twinklePhase) * maxDrift : 0;

          p.x = p.startX + (p.targetX - p.startX) * ease + idleDriftX;
          p.y = p.startY + (p.targetY - p.startY) * ease - arcLift + idleDriftY;

          const twinkle =
            0.80 + 0.20 * Math.sin(elapsedSec * p.twinkleSpeed + p.twinklePhase);
          ctx.globalAlpha = Math.min(1, localP * 1.45) * twinkle;
        }

        // Crisp colored sparkle glow without blurring adjacent letter strokes
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 1.05, 0, Math.PI * 2);
        ctx.fill();

        // Sharp bright star core so every letterform stays crisp on mobile & desktop
        ctx.fillStyle = '#fffdf7';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.56, 0, Math.PI * 2);
        ctx.fill();

        // Occasional 4-point mini star glints across letters
        if (p.isStarFlare && !reducedMotionRef.current && localP > 0.85) {
          const glint = 0.5 + 0.5 * Math.sin(elapsedSec * 5.2 + p.twinklePhase);
          if (glint > 0.65) {
            const len = p.size * 4.2 * glint;
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(p.x - len, p.y);
            ctx.lineTo(p.x + len, p.y);
            ctx.moveTo(p.x, p.y - len);
            ctx.lineTo(p.x, p.y + len);
            ctx.stroke();
          }
        }
      }

      ctx.restore();
      if (reducedMotionRef.current && rawProgress >= 1) {
        cancelAnimationFrame(rafId);
        isRunning = false;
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
        rafId = requestAnimationFrame(render);
      }
    };

    syncLoopRef.current = syncLoop;
    document.addEventListener('visibilitychange', syncLoop);
    syncLoop();

    return () => {
      isDisposed = true;
      syncLoopRef.current = null;
      window.clearTimeout(initSampleTimer);
      cancelAnimationFrame(rafId);
      isRunning = false;
      document.removeEventListener('visibilitychange', syncLoop);
      window.removeEventListener('resize', resize);
      window.visualViewport?.removeEventListener('resize', resize);
    };
  }, [celebrationText]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 z-20 h-full w-full pointer-events-none"
      aria-label={celebrationText}
    />
  );
}
