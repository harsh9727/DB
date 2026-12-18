'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { useSiteContent } from '@/hooks/useSiteContent';
import { resolveSafeMediaUrl } from '@/lib/media/mediaTypes';
import { isWebGLAvailable } from '@/lib/performance/webglUtils';
import { GIFT_CONTENT, type GiftStage } from '../constants/giftContent';
import { createRealisticGiftBoxModel, type GiftBox3DRefs } from '../utils/giftBoxModel';
import { GiftLoader } from './GiftLoader';

interface GiftBoxCanvasProps {
  stage: GiftStage;
  onTapGift: () => void;
  reducedMotion?: boolean;
  onWebGLError?: () => void;
}

/**
 * Photorealistic Three.js Studio Canvas for the Blush-Pink Linen & Satin Gift Box.
 * Supports responsive portrait/landscape framing, soft studio PCF shadows, mouse/touch tap,
 * and clean WebGL resource disposal.
 */
export function GiftBoxCanvas({
  stage,
  onTapGift,
  reducedMotion = false,
  onWebGLError,
}: GiftBoxCanvasProps) {
  const { gift } = useSiteContent();
  const giftPhotoUrl = resolveSafeMediaUrl(gift.media.photoUrl, GIFT_CONTENT.media.photoUrl);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const giftModelRef = useRef<GiftBox3DRefs | null>(null);
  const stageRef = useRef<GiftStage>(stage);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const onWebGLErrorRef = useRef(onWebGLError);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    stageRef.current = stage;
    giftModelRef.current?.setStage(stage, reducedMotion);
  }, [stage, reducedMotion]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    onWebGLErrorRef.current = onWebGLError;
  }, [onWebGLError]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      onWebGLErrorRef.current?.();
      return;
    }

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    const aspect = width / height;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(41, aspect, 0.1, 40);
    // Pull camera back gracefully on narrow mobile viewports so the full 3D gift + open lid + keepsake fit
    const getCamDist = (asp: number) => (asp < 0.85 ? 7.25 : asp < 1.2 ? 6.2 : 5.75);
    camera.position.set(0, 2.55, getCamDist(aspect));
    camera.lookAt(0, 0.44, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'default',
        failIfMajorPerformanceCaveat: false,
      });
    } catch {
      onWebGLErrorRef.current?.();
      return;
    }

    const isCompactViewport = width < 640;
    const isLowPower =
      typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency > 0 &&
      navigator.hardwareConcurrency <= 4;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      onWebGLErrorRef.current?.();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCompactViewport || isLowPower ? 1.5 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    // --- Studio Lighting (Warm Blush-Cream Daylight + Soft Rose Rim) ---
    const ambientLight = new THREE.AmbientLight(0xfff1f4, 1.35);
    scene.add(ambientLight);

    const shadowMapSize = isCompactViewport || isLowPower ? 512 : 1024;
    const keyLight = new THREE.DirectionalLight(0xfffaf2, 2.2);
    keyLight.position.set(3.8, 6.5, 4.6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = shadowMapSize;
    keyLight.shadow.mapSize.height = shadowMapSize;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -3.5;
    keyLight.shadow.camera.right = 3.5;
    keyLight.shadow.camera.top = 3.5;
    keyLight.shadow.camera.bottom = -3.5;
    keyLight.shadow.bias = -0.0008;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffd6e0, 1.05);
    fillLight.position.set(-4.2, 3.2, 3.0);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfbe5ec, 1.25);
    rimLight.position.set(0.5, 4.5, -5.0);
    scene.add(rimLight);

    // Ground Shadow Receiver Plane under the gift box
    const shadowFloorGeom = new THREE.PlaneGeometry(10, 10);
    const shadowFloorMat = new THREE.ShadowMaterial({ opacity: 0.36 });
    const shadowFloor = new THREE.Mesh(shadowFloorGeom, shadowFloorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -0.02;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    // --- Realistic Blush-Pink Linen Gift Box Model ---
    let isDisposed = false;
    let isTextureLoaded = false;
    let readyFallbackTimer = 0;

    const loadingManager = new THREE.LoadingManager();
    const markTexturesLoaded = () => {
      isTextureLoaded = true;
    };
    loadingManager.onLoad = markTexturesLoaded;
    loadingManager.onError = markTexturesLoaded;
    readyFallbackTimer = window.setTimeout(markTexturesLoaded, 4000);

    const model = createRealisticGiftBoxModel(giftPhotoUrl, loadingManager);
    giftModelRef.current = model;
    model.setStage(stageRef.current, reducedMotionRef.current);
    scene.add(model.rootGroup);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      const asp = w / h;
      camera.aspect = asp;
      camera.position.z = getCamDist(asp);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 640 || isLowPower ? 1.5 : 2));
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);

    const clock = new THREE.Clock();
    const lookTarget = new THREE.Vector3(0, 0.44, 0);
    let animId = 0;
    let isAnimating = false;

    let hasSignaledReady = false;
    const animate = () => {
      if (isDisposed || document.hidden) {
        isAnimating = false;
        return;
      }
      animId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      model.update(delta, elapsed);

      // Smoothly pan camera target upward during emergence/rotation so open box + floating keepsake both fit cleanly
      const activeStage = stageRef.current;
      const isRisingOrRotating =
        activeStage === 'gift-emerging' ||
        activeStage === 'gift-pausing' ||
        activeStage === 'gift-rotating' ||
        activeStage === 'gift-settling';

      const desiredCamY = isRisingOrRotating ? 2.15 : 2.55;
      const desiredLookY = isRisingOrRotating ? 1.05 : 0.44;
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, desiredCamY, Math.min(1, delta * 3.2));
      lookTarget.y = THREE.MathUtils.lerp(lookTarget.y, desiredLookY, Math.min(1, delta * 3.2));
      camera.lookAt(lookTarget);

      // Keep shadow floor gently aligned beneath box
      shadowFloor.position.y = model.rootGroup.position.y - 0.02;

      renderer.render(scene, camera);
      if (!hasSignaledReady && isTextureLoaded) {
        hasSignaledReady = true;
        setIsReady(true);
      }
    };

    const startLoop = () => {
      if (isDisposed || isAnimating || document.hidden) return;
      isAnimating = true;
      clock.getDelta();
      animId = requestAnimationFrame(animate);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(animId);
        isAnimating = false;
      } else {
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    startLoop();

    return () => {
      isDisposed = true;
      isAnimating = false;
      window.clearTimeout(readyFallbackTimer);
      cancelAnimationFrame(animId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      model.dispose();
      shadowFloorGeom.dispose();
      shadowFloorMat.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.dispose();
      renderer.forceContextLoss();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      giftModelRef.current = null;
    };
  }, [giftPhotoUrl]);

  const isInteractive = stage === 'intro';

  return (
    <div
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      aria-label={isInteractive ? 'Tap the gift to unwrap your surprise' : 'Birthday gift box'}
      onClick={isInteractive ? onTapGift : undefined}
      onKeyDown={(e) => {
        if (!isInteractive) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onTapGift();
        }
      }}
      className={`relative h-[min(46dvh,320px)] w-[min(92vw,360px)] sm:h-[min(52dvh,410px)] sm:w-[min(86vw,490px)] lg:h-[460px] lg:w-[560px] outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold rounded-3xl ${
        isInteractive ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      {/* Animated Gift Loader until first 3D WebGL frame renders */}
      <AnimatePresence>
        {!isReady && (
          <div key="gift-loader-wrap" className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
            <GiftLoader />
          </div>
        )}
      </AnimatePresence>

      <div
        ref={containerRef}
        className={`h-full w-full transition-opacity duration-500 ${
          isReady ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
