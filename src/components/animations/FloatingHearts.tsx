'use client';

import React, { useEffect, useRef } from 'react';

interface HeartParticle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  opacity: number;
  fadeSpeed: number;
  color: string;
  rotation: number;
  rotSpeed: number;
  swaySpeed: number;
  swayOffset: number;
}

interface SparkleParticle {
  x: number;
  y: number;
  size: number;
  alpha: number;
  maxAlpha: number;
  alphaSpeed: number;
  color: string;
}

const HEART_COLORS = [
  'rgba(244, 63, 94, 0.55)',
  'rgba(251, 113, 133, 0.5)',
  'rgba(254, 205, 211, 0.45)',
  'rgba(226, 92, 128, 0.5)',
  'rgba(212, 175, 55, 0.4)',
] as const;

const SPARKLE_COLORS = [
  'rgba(255, 248, 240, 0.9)',
  'rgba(230, 198, 135, 0.85)',
  'rgba(255, 214, 224, 0.9)',
] as const;

/**
 * Ambient background hearts & sparkles canvas.
 * Pauses on hidden tabs and reduced motion, reuses particle objects in place,
 * normalizes motion to delta-time, and avoids costly per-frame shadowBlur passes.
 */
export const FloatingHearts = React.memo(function FloatingHearts() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let isRunning = false;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let isCompact = width < 640;

    const isLowPower =
      typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency > 0 &&
      navigator.hardwareConcurrency <= 4;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = mq.matches;

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isCompact = width < 640;
      dpr = Math.min(window.devicePixelRatio || 1, isCompact ? 1.25 : 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();

    const hearts: HeartParticle[] = [];
    const sparkles: SparkleParticle[] = [];

    const resetHeart = (h: HeartParticle, initialY?: number) => {
      h.x = Math.random() * width;
      h.y = initialY !== undefined ? initialY : height + 20 + Math.random() * 50;
      h.size = Math.random() * 14 + 10;
      h.speedY = Math.random() * 0.7 + 0.4;
      h.speedX = (Math.random() - 0.5) * 0.4;
      h.opacity = Math.random() * 0.5 + 0.3;
      h.fadeSpeed = Math.random() * 0.001 + 0.0005;
      h.color = HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)];
      h.rotation = (Math.random() - 0.5) * 0.5;
      h.rotSpeed = (Math.random() - 0.5) * 0.02;
      h.swaySpeed = Math.random() * 0.02 + 0.01;
      h.swayOffset = Math.random() * Math.PI * 2;
    };

    const createHeart = (initialY?: number): HeartParticle => {
      const h = {} as HeartParticle;
      resetHeart(h, initialY);
      return h;
    };

    const resetSparkle = (s: SparkleParticle) => {
      s.x = Math.random() * width;
      s.y = Math.random() * height;
      s.size = Math.random() * 2.4 + 1;
      s.alpha = 0;
      s.maxAlpha = Math.random() * 0.8 + 0.2;
      s.alphaSpeed = Math.random() * 0.015 + 0.005;
      s.color = SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)];
    };

    const maxHearts = isCompact || isLowPower ? 10 : 22;
    const initialHeartCount = Math.min(Math.floor(width / 58), maxHearts);
    for (let i = 0; i < initialHeartCount; i++) {
      hearts.push(createHeart(Math.random() * height));
    }

    const maxSparkles = isCompact || isLowPower ? 14 : 34;
    const initialSparkleCount = Math.min(Math.floor(width / 42), maxSparkles);
    for (let i = 0; i < initialSparkleCount; i++) {
      const sp = {} as SparkleParticle;
      resetSparkle(sp);
      sparkles.push(sp);
    }

    const handlePointerDown = (e: PointerEvent) => {
      if (prefersReduced || document.hidden) return;
      const cap = isCompact || isLowPower ? 14 : 28;
      if (hearts.length >= cap + 4) return;

      const burstCount = isCompact ? 3 : 5;
      for (let i = 0; i < burstCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 2 + 1;
        hearts.push({
          x: e.clientX,
          y: e.clientY,
          size: Math.random() * 14 + 10,
          speedY: -Math.abs(Math.sin(angle) * speed) - 0.5,
          speedX: Math.cos(angle) * speed,
          opacity: 0.9,
          fadeSpeed: 0.014,
          color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
          rotation: Math.random() * Math.PI,
          rotSpeed: (Math.random() - 0.5) * 0.05,
          swaySpeed: 0.03,
          swayOffset: Math.random() * Math.PI,
        });
      }
    };

    const drawHeart = (
      x: number,
      y: number,
      size: number,
      rotation: number,
      color: string,
      alpha: number
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = color;

      ctx.beginPath();
      const topCurveHeight = size * 0.3;
      ctx.moveTo(0, topCurveHeight);
      ctx.bezierCurveTo(-size / 2, -size / 2, -size, topCurveHeight / 3, 0, size);
      ctx.bezierCurveTo(size, topCurveHeight / 3, size / 2, -size / 2, 0, topCurveHeight);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawSparkle = (sparkle: SparkleParticle) => {
      ctx.save();
      ctx.translate(sparkle.x, sparkle.y);
      ctx.globalAlpha = Math.max(0, Math.min(1, sparkle.alpha));
      ctx.fillStyle = sparkle.color;

      const s = sparkle.size;
      ctx.beginPath();
      ctx.moveTo(0, -s * 2.5);
      ctx.quadraticCurveTo(0, 0, s * 2.5, 0);
      ctx.quadraticCurveTo(0, 0, 0, s * 2.5);
      ctx.quadraticCurveTo(0, 0, -s * 2.5, 0);
      ctx.quadraticCurveTo(0, 0, 0, -s * 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    let tick = 0;
    let prevTs = performance.now();

    const render = (now: number) => {
      if (prefersReduced || document.hidden) {
        isRunning = false;
        ctx.clearRect(0, 0, width, height);
        return;
      }

      const dt = Math.min((now - prevTs) / 16.6667, 2.5);
      prevTs = now;
      tick += dt;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < sparkles.length; i++) {
        const s = sparkles[i];
        s.alpha += s.alphaSpeed * dt;
        if (s.alpha > s.maxAlpha || s.alpha < 0) {
          s.alphaSpeed = -s.alphaSpeed;
          if (s.alpha < 0) {
            resetSparkle(s);
          }
        }
        drawSparkle(s);
      }

      const cap = isCompact || isLowPower ? 14 : 26;
      for (let i = hearts.length - 1; i >= 0; i--) {
        const h = hearts[i];
        h.y -= h.speedY * dt;
        h.x += Math.sin(tick * h.swaySpeed + h.swayOffset) * 0.5 * dt + h.speedX * dt;
        h.rotation += h.rotSpeed * dt;
        h.opacity -= h.fadeSpeed * dt;

        if (h.y < -40 || h.opacity <= 0) {
          if (hearts.length > cap) {
            hearts[i] = hearts[hearts.length - 1];
            hearts.pop();
          } else {
            resetHeart(h);
          }
          continue;
        }

        drawHeart(h.x, h.y, h.size, h.rotation, h.color, h.opacity);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (isRunning || prefersReduced || document.hidden) return;
      isRunning = true;
      prevTs = performance.now();
      animationFrameId = requestAnimationFrame(render);
    };

    const handleMotionChange = () => {
      prefersReduced = mq.matches;
      if (prefersReduced) {
        cancelAnimationFrame(animationFrameId);
        isRunning = false;
        ctx.clearRect(0, 0, width, height);
      } else {
        startLoop();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(animationFrameId);
        isRunning = false;
      } else {
        startLoop();
      }
    };

    mq.addEventListener('change', handleMotionChange);
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    startLoop();

    return () => {
      cancelAnimationFrame(animationFrameId);
      isRunning = false;
      mq.removeEventListener('change', handleMotionChange);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-10 h-full w-full select-none"
      aria-hidden="true"
    />
  );
});
