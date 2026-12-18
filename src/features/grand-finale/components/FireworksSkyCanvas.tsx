'use client';

import React, { useEffect, useRef } from 'react';
import { FIREWORKS_CONFIG, type FireworksStage } from '../constants/fireworksConfig';
import { fireworksAudio } from '../utils/fireworksAudio';
import { computePhotoRect, computeTextRect, pickRandom } from '../utils/fireworksLayout';

interface FireworksSkyCanvasProps {
  stage: FireworksStage;
  reducedMotion?: boolean;
}

interface Star {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  tint: string;
}

interface GoldMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  secondaryColor: string;
  pattern: BurstPattern;
  isGrandFinale?: boolean;
  trail: { x: number; y: number; alpha: number }[];
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  twinkle: boolean;
  trailX: number;
  trailY: number;
}

type BurstPattern = 'chrysanthemum' | 'willow' | 'dual-ring' | 'heart' | 'crackle';

const BURST_PATTERNS: readonly BurstPattern[] = [
  'chrysanthemum',
  'willow',
  'dual-ring',
  'heart',
  'crackle',
];

/**
 * Stage 1, 2 & Background Sky Canvas:
 * Renders the midnight navy/black/purple sky, twinkling stars, floating gold dust,
 * bottom-launched trailing firework rockets, multi-pattern bursts, and the grand finale explosion.
 */
export function FireworksSkyCanvas({
  stage,
  reducedMotion = false,
}: FireworksSkyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<FireworksStage>(stage);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const grandFinaleFiredRef = useRef<boolean>(false);

  useEffect(() => {
    stageRef.current = stage;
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
    const isLowPowerDevice =
      typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency > 0 &&
      navigator.hardwareConcurrency <= 4;

    const stars: Star[] = [];
    const motes: GoldMote[] = [];
    const rockets: Rocket[] = [];
    const particles: BurstParticle[] = [];

    let cachedSkyAtmosphere: CanvasGradient | null = null;
    let cachedPhotoRect = computePhotoRect(width, height);
    let cachedTextRect = computeTextRect(width, height);

    const buildCachedScene = () => {
      const grad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.38,
        20,
        width * 0.5,
        height * 0.38,
        Math.max(width, height) * 0.72
      );
      grad.addColorStop(0, 'rgba(244, 63, 94, 0.08)');
      grad.addColorStop(0.55, 'rgba(27, 3, 7, 0.14)');
      grad.addColorStop(1, 'rgba(15, 2, 5, 0.34)');
      cachedSkyAtmosphere = grad;
      cachedPhotoRect = computePhotoRect(width, height);
      cachedTextRect = computeTextRect(width, height);
    };

    const initAtmosphere = () => {
      stars.length = 0;
      motes.length = 0;
      const isCompact = width < 640;
      const baseStarTotal = isCompact
        ? FIREWORKS_CONFIG.particles.mobileStars
        : FIREWORKS_CONFIG.particles.desktopStars;
      const starTotal = isLowPowerDevice ? Math.round(baseStarTotal * 0.72) : baseStarTotal;

      const starTints = ['#ffffff', '#fff8f0', '#fef08a', '#fda4af', '#e0e7ff'];
      for (let i = 0; i < starTotal; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() < 0.14 ? Math.random() * 1.6 + 0.9 : Math.random() * 1.1 + 0.3,
          baseAlpha: Math.random() * 0.65 + 0.25,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 1.8 + 0.6,
          tint: pickRandom(starTints),
        });
      }

      const moteTotal = isCompact || isLowPowerDevice
        ? Math.round(FIREWORKS_CONFIG.particles.ambientGoldMotes * 0.6)
        : FIREWORKS_CONFIG.particles.ambientGoldMotes;
      for (let i = 0; i < moteTotal; i++) {
        motes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -(Math.random() * 0.35 + 0.12),
          radius: Math.random() * 1.9 + 0.8,
          alpha: Math.random() * 0.5 + 0.2,
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    const resize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      if (nextW === width && nextH === height && canvas.width > 0) return;
      width = nextW;
      height = nextH;
      const isCompact = width < 640;
      dpr = Math.min(window.devicePixelRatio || 1, isCompact || isLowPowerDevice ? 1.25 : 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildCachedScene();
      initAtmosphere();
    };

    resize();
    window.addEventListener('resize', resize);
    window.visualViewport?.addEventListener('resize', resize);

    const createBurst = (
      cx: number,
      cy: number,
      primaryColor: string,
      secondaryColor: string,
      pattern: BurstPattern,
      isGrandFinale = false
    ) => {
      if (reducedMotionRef.current && !isGrandFinale) return;

      fireworksAudio.playExplosion(isGrandFinale).catch(() => {});

      const isCompact = width < 640;
      const maxActiveParticles = isCompact || isLowPowerDevice ? 200 : 380;
      const remainingCapacity = Math.max(0, maxActiveParticles - particles.length);
      if (remainingCapacity === 0 && !isGrandFinale) return;

      const minP = isCompact
        ? FIREWORKS_CONFIG.particles.mobileBurstMin
        : FIREWORKS_CONFIG.particles.desktopBurstMin;
      const maxP = isCompact
        ? FIREWORKS_CONFIG.particles.mobileBurstMax
        : FIREWORKS_CONFIG.particles.desktopBurstMax;

      const rawCount = isGrandFinale
        ? Math.round(maxP * 1.75)
        : Math.floor(Math.random() * (maxP - minP + 1)) + minP;
      const scaledCount = isLowPowerDevice ? Math.round(rawCount * 0.72) : rawCount;
      const count = isGrandFinale ? scaledCount : Math.min(scaledCount, remainingCapacity);

      const powerScale = isGrandFinale ? 1.55 : isCompact ? 0.78 : 1.0;

      for (let i = 0; i < count; i++) {
        let vx = 0;
        let vy = 0;
        let color = i % 3 === 0 ? secondaryColor : primaryColor;
        let drag = 0.968;
        let gravity = 0.055;
        let decay = 0.012 + Math.random() * 0.011;
        let radius = Math.random() * 1.9 + 1.1;

        if (pattern === 'heart') {
          const t = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          );
          const speed = (0.2 + Math.random() * 0.05) * powerScale;
          vx = hx * speed;
          vy = hy * speed;
          color = i % 2 === 0 ? '#FB7185' : '#FFD700';
          gravity = 0.032;
          drag = 0.974;
        } else if (pattern === 'willow') {
          const angle = Math.random() * Math.PI * 2;
          const speed = (Math.random() * 3.6 + 1.4) * powerScale;
          vx = Math.cos(angle) * speed;
          vy = Math.sin(angle) * speed;
          color = i % 4 === 0 ? '#FEF08A' : '#FFD700';
          drag = 0.962;
          gravity = 0.075;
          decay = 0.0085 + Math.random() * 0.007;
        } else if (pattern === 'dual-ring') {
          const isOuter = i % 2 === 0;
          const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
          const speed = (isOuter ? 4.4 : 2.35) * powerScale;
          vx = Math.cos(angle) * speed;
          vy = Math.sin(angle) * speed;
          color = isOuter ? primaryColor : secondaryColor;
          drag = 0.97;
        } else if (pattern === 'crackle') {
          const angle = Math.random() * Math.PI * 2;
          const speed = (Math.random() * 5.0 + 1.0) * powerScale;
          vx = Math.cos(angle) * speed;
          vy = Math.sin(angle) * speed;
          radius = Math.random() * 1.6 + 0.9;
          decay = 0.015 + Math.random() * 0.014;
        } else {
          // Chrysanthemum spherical bloom
          const angle = Math.random() * Math.PI * 2;
          const speed = (Math.random() * 4.6 + 1.2) * powerScale;
          vx = Math.cos(angle) * speed;
          vy = Math.sin(angle) * speed;
        }

        particles.push({
          x: cx,
          y: cy,
          vx,
          vy,
          radius: isGrandFinale ? radius * 1.25 : radius,
          color,
          alpha: 1,
          decay,
          gravity,
          drag,
          twinkle: Math.random() < 0.55,
          trailX: cx,
          trailY: cy,
        });
      }
    };

    const launchRocket = (
      targetX?: number,
      targetY?: number,
      forcedColor?: string,
      forcedPattern?: BurstPattern,
      isGrandFinale = false
    ) => {
      if (reducedMotionRef.current && !isGrandFinale) return;

      const startX =
        targetX !== undefined
          ? targetX + (Math.random() - 0.5) * 60
          : width * (0.12 + Math.random() * 0.76);
      const destX = targetX ?? startX + (Math.random() - 0.5) * 90;
      const destY = targetY ?? height * (0.14 + Math.random() * 0.34);

      const dx = destX - startX;
      const dy = destY - height;
      const travelFrames = 38 + Math.random() * 16;

      const primary = forcedColor ?? pickRandom(FIREWORKS_CONFIG.palette.all);
      const secondary = pickRandom(FIREWORKS_CONFIG.palette.all);
      const pattern = forcedPattern ?? pickRandom(BURST_PATTERNS);

      rockets.push({
        x: startX,
        y: height + 10,
        vx: dx / travelFrames,
        vy: dy / travelFrames,
        targetY: destY,
        color: primary,
        secondaryColor: secondary,
        pattern,
        isGrandFinale,
        trail: [],
      });

      fireworksAudio.playLaunch().catch(() => {});
    };

    // Interactive click-to-launch bonus firework during fireworks or finale
    const handlePointerDown = (e: PointerEvent) => {
      fireworksAudio.unlockFromGesture();
      const s = stageRef.current;
      if (s === 'fireworks-show' || s === 'grand-finale') {
        launchRocket(e.clientX, Math.min(e.clientY, height * 0.65));
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);

    let lastLaunchTime = 0;
    let lastEdgeBurstTime = 0;
    let rafId = 0;
    let isRunning = false;
    let prevTs = performance.now();

    const render = (now: number) => {
      if (document.hidden) {
        isRunning = false;
        return;
      }
      rafId = requestAnimationFrame(render);
      const dt = Math.min((now - prevTs) / 16.6667, 2.5);
      prevTs = now;
      const elapsedSec = now / 1000;
      const currentStage = stageRef.current;

      // 1. Transparent clear preserving exact Screen 1 Burgundy Velvet Master Theme underneath
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, width, height);

      // Cached sky atmosphere gradient (built on resize)
      if (cachedSkyAtmosphere) {
        ctx.fillStyle = cachedSkyAtmosphere;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Twinkling Starfield
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = reducedMotionRef.current
          ? s.baseAlpha
          : s.baseAlpha * (0.55 + 0.45 * Math.sin(elapsedSec * s.speed + s.phase));
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Floating Golden Atmospheric Particles
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        if (!reducedMotionRef.current) {
          m.x += m.vx * dt + Math.sin(elapsedSec * 0.8 + m.phase) * 0.15;
          m.y += m.vy * dt;
          if (m.y < -10) {
            m.y = height + 10;
            m.x = Math.random() * width;
          }
        }
        ctx.globalAlpha = m.alpha * (0.65 + 0.35 * Math.sin(elapsedSec * 2 + m.phase));
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Stage-Timed Firework Launching
      if (currentStage === 'fireworks-show') {
        if (now - lastLaunchTime > FIREWORKS_CONFIG.timings.launchIntervalShowMs) {
          lastLaunchTime = now;
          launchRocket();
          if (Math.random() < 0.45) {
            launchRocket(undefined, undefined, pickRandom(FIREWORKS_CONFIG.palette.pink));
          }
        }
      } else if (currentStage === 'photo-reveal') {
        if (now - lastEdgeBurstTime > 1250) {
          lastEdgeBurstTime = now;
          const pRect = cachedPhotoRect;
          const sideX = Math.random() < 0.5 ? pRect.x - 36 : pRect.x + pRect.w + 36;
          const clampedX = Math.max(40, Math.min(width - 40, sideX));
          const sideY = pRect.y + Math.random() * pRect.h;
          createBurst(
            clampedX,
            sideY,
            pickRandom(FIREWORKS_CONFIG.palette.gold),
            pickRandom(FIREWORKS_CONFIG.palette.pink),
            'dual-ring'
          );
        }
      } else if (currentStage === 'text-reveal') {
        if (now - lastEdgeBurstTime > 1350) {
          lastEdgeBurstTime = now;
          const tRect = cachedTextRect;
          const burstX = tRect.x + Math.random() * tRect.w;
          const burstY = tRect.y + Math.random() * tRect.h;
          createBurst(
            burstX,
            burstY,
            pickRandom(FIREWORKS_CONFIG.palette.gold),
            pickRandom(FIREWORKS_CONFIG.palette.champagne),
            'crackle'
          );
        }
      } else if (currentStage === 'grand-finale') {
        // Trigger ONE spectacular golden firework explosion directly behind HAPPY BIRTHDAY
        if (!grandFinaleFiredRef.current) {
          grandFinaleFiredRef.current = true;
          const tRect = cachedTextRect;
          const cx = tRect.x + tRect.w / 2;
          const cy = tRect.y + tRect.h * 0.45;
          createBurst(cx, cy, '#FFD700', '#FEF08A', 'chrysanthemum', true);
          createBurst(cx - tRect.w * 0.26, cy - 26, '#FB7185', '#FDE68A', 'heart', false);
          createBurst(cx + tRect.w * 0.26, cy - 26, '#FFD700', '#FFFFFF', 'willow', false);
        }

        if (now - lastLaunchTime > FIREWORKS_CONFIG.timings.launchIntervalFinaleMs) {
          lastLaunchTime = now;
          const isLeft = Math.random() < 0.5;
          const rx = isLeft ? width * (0.07 + Math.random() * 0.18) : width * (0.75 + Math.random() * 0.18);
          const ry = height * (0.12 + Math.random() * 0.36);
          launchRocket(rx, ry);
          if (Math.random() < 0.38) {
            const oppX = !isLeft ? width * (0.07 + Math.random() * 0.18) : width * (0.75 + Math.random() * 0.18);
            launchRocket(oppX, height * (0.16 + Math.random() * 0.3));
          }
        }
      }

      // 5. Update & Render Rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y, alpha: 1 });
        if (r.trail.length > 14) r.trail.shift();

        r.x += r.vx * dt;
        r.y += r.vy * dt;

        // Draw rocket glowing trail
        for (let j = 0; j < r.trail.length; j++) {
          const pt = r.trail[j];
          const progress = j / r.trail.length;
          ctx.globalAlpha = progress * 0.75;
          ctx.fillStyle = r.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, progress * 2.3 + 0.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Bright rocket head
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY) {
          createBurst(r.x, r.y, r.color, r.secondaryColor, r.pattern, r.isGrandFinale);
          rockets.splice(i, 1);
        }
      }

      // 6. Update & Render Burst Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.trailX = p.x;
        p.trailY = p.y;

        p.vx *= Math.pow(p.drag, dt);
        p.vy = p.vy * Math.pow(p.drag, dt) + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha -= p.decay * dt;

        if (p.alpha <= 0.02) {
          particles[i] = particles[particles.length - 1];
          particles.pop();
          continue;
        }

        const flicker = p.twinkle ? 0.55 + 0.45 * Math.sin(elapsedSec * 24 + i) : 1;
        ctx.globalAlpha = Math.max(0, p.alpha * flicker);

        // Luminous streak tail
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.radius * 0.9;
        ctx.beginPath();
        ctx.moveTo(p.trailX, p.trailY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        // Glowing particle head
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Wait cleanly for next frame unless reduced motion is active with no live bursts/rockets
      const hasActiveMotion = rockets.length > 0 || particles.length > 0;
      if (reducedMotionRef.current && !hasActiveMotion) {
        isRunning = false;
        cancelAnimationFrame(rafId);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };

    const startLoop = () => {
      if (isRunning || document.hidden) return;
      isRunning = true;
      prevTs = performance.now();
      rafId = requestAnimationFrame(render);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        isRunning = false;
      } else {
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    startLoop();

    return () => {
      cancelAnimationFrame(rafId);
      isRunning = false;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', resize);
      window.visualViewport?.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 z-0 h-full w-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
