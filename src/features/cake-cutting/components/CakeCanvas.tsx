'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import * as THREE from 'three';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { isWebGLAvailable } from '@/lib/performance/webglUtils';
import { createCakeModel, CakeModelRefs } from '../utils/cakeModel';
import { createCakeKnife } from '../utils/cakeKnifeMesh';
import { cakeAudio } from '../utils/cakeAudio';

const Cupcake2DFallback = dynamic(
  () => import('./Cupcake2DFallback').then((mod) => mod.Cupcake2DFallback),
  { ssr: false, loading: () => null }
);

export type CakeStage = 'UNLIT' | 'LIT' | 'BLOWN' | 'KNIFE_READY' | 'CUTTING' | 'CELEBRATION';

export interface CakeCanvasProps {
  stage: CakeStage;
  onCandlesLit?: () => void;
  onCandlesBlown?: () => void;
  onCutComplete?: () => void;
  onKnifePickedUp?: () => void;
  onReady?: () => void;
}

export function CakeCanvas({
  stage,
  onCutComplete,
  onKnifePickedUp,
  onReady,
}: CakeCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cakeModelRef = useRef<CakeModelRefs | null>(null);
  const stageRef = useRef<CakeStage>(stage);
  const onReadyRef = useRef(onReady);
  const onCutCompleteRef = useRef(onCutComplete);
  const onKnifePickedUpRef = useRef(onKnifePickedUp);
  const reducedMotion = useReducedMotion();
  const reducedMotionRef = useRef(reducedMotion);
  const dragProgressRef = useRef<number>(0);
  const [hasWebGLError, setHasWebGLError] = useState(false);
  const [isSceneReady, setIsSceneReady] = useState(false);

  // Keep refs synchronized with latest props without tearing down WebGL
  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    onCutCompleteRef.current = onCutComplete;
  }, [onCutComplete]);

  useEffect(() => {
    onKnifePickedUpRef.current = onKnifePickedUp;
  }, [onKnifePickedUp]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      setHasWebGLError(true);
      return;
    }

    // 1. Scene, Camera, Renderer with Safe Fallback Handling
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x1b0307, 0.035);

    const initAspect = Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1);
    const getResponsiveCamZ = (asp: number) => (asp < 0.72 ? 5.15 : asp < 1.0 ? 4.65 : 4.3);
    const camera = new THREE.PerspectiveCamera(
      45,
      initAspect,
      0.1,
      50
    );
    // Camera framing the cupcake and sparkler proportionally across mobile portrait & desktop landscape
    camera.position.set(0, 1.10, getResponsiveCamZ(initAspect));
    camera.lookAt(0, 0.74, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'default',
        failIfMajorPerformanceCaveat: false,
      });
    } catch {
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: false,
          alpha: true,
          powerPreference: 'default',
        });
      } catch {
        setHasWebGLError(true);
        return;
      }
    }

    const isCompactViewport = container.clientWidth < 640;
    const isLowPower =
      typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency > 0 &&
      navigator.hardwareConcurrency <= 4;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setHasWebGLError(true);
    };
    const handleContextRestored = () => {
      setHasWebGLError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored, false);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCompactViewport || isLowPower ? 1.5 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // 2. Cinematic Lighting
    const ambientLight = new THREE.AmbientLight(0xffe6eb, 1.1);
    scene.add(ambientLight);

    const shadowMapSize = isCompactViewport || isLowPower ? 512 : 1024;
    const mainLight = new THREE.DirectionalLight(0xfffaee, 2.5);
    mainLight.position.set(4, 9, 5);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = shadowMapSize;
    mainLight.shadow.mapSize.height = shadowMapSize;
    mainLight.shadow.camera.near = 1;
    mainLight.shadow.camera.far = 16;
    mainLight.shadow.camera.left = -2.2;
    mainLight.shadow.camera.right = 2.2;
    mainLight.shadow.camera.top = 2.4;
    mainLight.shadow.camera.bottom = -1.6;
    mainLight.shadow.bias = -0.001;
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0xf43f5e, 1.3);
    fillLight.position.set(-4, 4, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffc2d1, 1.6);
    rimLight.position.set(0, 6, -5);
    scene.add(rimLight);

    // 3. Track texture readiness so loader remains visible until cupcake & knife textures finish loading
    let isDisposed = false;
    let readyNotified = false;
    let readyRafId = 0;
    const notifyReady = () => {
      if (isDisposed || readyNotified) return;
      readyNotified = true;
      readyRafId = requestAnimationFrame(() => {
        if (isDisposed) return;
        renderer.render(scene, camera);
        setIsSceneReady(true);
        onReadyRef.current?.();
      });
    };

    const loadingManager = new THREE.LoadingManager();
    loadingManager.onLoad = notifyReady;
    loadingManager.onError = notifyReady;
    const readyFallbackTimer = window.setTimeout(notifyReady, 6000);

    // 4. Delicate Vanilla Cupcake with Sparkler Model (Decreased Size matching uploaded photo)
    const cakeModel = createCakeModel(loadingManager);
    cakeModelRef.current = cakeModel;
    cakeModel.rootGroup.position.set(0, -0.14, 0);
    const initialStage = stageRef.current;
    cakeModel.setSparklerVisible(initialStage === 'UNLIT' || initialStage === 'LIT');
    scene.add(cakeModel.rootGroup);

    // 5. Authentic Cake Knife (Textured with user's knife image, only shown on "Pick Up the Cake Knife" screen)
    const knife = createCakeKnife(loadingManager);
    // Positioned vertically above the pink dish
    const restingKnifePos = new THREE.Vector3(0.85, 0.58, 0.25);
    knife.position.copy(restingKnifePos);
    // Explicitly hide knife initially (only shown starting from "Pick Up the Cake Knife" screen)
    knife.visible =
      initialStage === 'BLOWN' ||
      initialStage === 'KNIFE_READY' ||
      initialStage === 'CUTTING' ||
      initialStage === 'CELEBRATION';
    scene.add(knife);

    // 5. Pointer Tracking & Knife State
    const pointer = new THREE.Vector2(0, 0);
    const targetKnifePos = new THREE.Vector3().copy(restingKnifePos);
    const reusableEuler = new THREE.Euler(0, 0, Math.PI / 2, 'YXZ');
    const targetKnifeQuat = new THREE.Quaternion().setFromEuler(reusableEuler);

    let isCuttingActive = false;
    let cutFinished = false;

    let containerRect = container.getBoundingClientRect();

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      const point = 'touches' in e ? e.touches[0] : e;
      if (!point) return;
      const clientX = point.clientX;
      const clientY = point.clientY;
      const rect = containerRect;

      pointer.x = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      pointer.y = -((clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;

      // Only allow knife cutting if stage is KNIFE_READY or CUTTING!
      if ((stageRef.current === 'KNIFE_READY' || stageRef.current === 'CUTTING') && isCuttingActive && !cutFinished) {
        // Dragging downward from top of cupcake (y=0.45) toward base (y=-0.35)
        const progress = THREE.MathUtils.clamp((0.45 - pointer.y) / 0.8, 0, 1);
        dragProgressRef.current = progress;
        cakeModel.setSliceProgress(progress);

        if (progress > 0.05 && progress < 0.95) {
          cakeAudio.playKnifeCutting().catch(() => {});
        }

        if (progress >= 0.95 && !cutFinished) {
          cutFinished = true;
          isCuttingActive = false;
          cakeModel.setSliceProgress(1.0);
          cakeAudio.playCelebration().catch(() => {});
          onCutCompleteRef.current?.();
        }
      }
    };

    const handlePointerDown = () => {
      containerRect = container.getBoundingClientRect();
      // If clicked on "Pick Up the Cake Knife" screen, trigger knife pickup
      if (stageRef.current === 'BLOWN') {
        onKnifePickedUpRef.current?.();
        return;
      }
      // Strictly gate knife: only active during KNIFE_READY or CUTTING!
      if ((stageRef.current === 'KNIFE_READY' || stageRef.current === 'CUTTING') && !cutFinished) {
        isCuttingActive = true;
      }
    };

    const handlePointerUp = () => {
      if (!cutFinished) {
        isCuttingActive = false;
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp);

    // 7. Resize Handler
    const handleResize = () => {
      if (!container) return;
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      containerRect = container.getBoundingClientRect();
      const asp = width / height;
      camera.aspect = asp;
      camera.position.z = getResponsiveCamZ(asp);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 640 || isLowPower ? 1.5 : 2));
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // 8. Animation Loop (pauses cleanly when browser tab is hidden)
    const clock = new THREE.Clock();
    let animationFrameId = 0;
    let isAnimating = false;

    const animate = () => {
      if (isDisposed || document.hidden) {
        isAnimating = false;
        return;
      }
      animationFrameId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const time = clock.getElapsedTime();

      // Update Cupcake & Sparkler fireworks
      cakeModel.update(delta, time);

      // Subtle ambient camera float (skipped when prefers-reduced-motion is enabled)
      if (reducedMotionRef.current) {
        camera.position.x = 0;
        camera.position.y = 1.10;
      } else {
        camera.position.x = Math.sin(time * 0.35) * 0.10;
        camera.position.y = 1.10 + Math.cos(time * 0.45) * 0.04;
      }
      camera.lookAt(0, 0.74, 0);

      const currentStage = stageRef.current;

      // Only show knife starting from the "Pick Up the Cake Knife" screen (BLOWN)
      const shouldShowKnife =
        currentStage === 'BLOWN' ||
        currentStage === 'KNIFE_READY' ||
        currentStage === 'CUTTING' ||
        currentStage === 'CELEBRATION';

      knife.visible = shouldShowKnife;

      // Knife behavior depending strictly on current stage (reuses pre-allocated Euler)
      if (currentStage === 'KNIFE_READY' || currentStage === 'CUTTING') {
        if (isCuttingActive) {
          const cutY = THREE.MathUtils.lerp(1.30, -0.16, dragProgressRef.current);
          const cutX = THREE.MathUtils.lerp(0.03, 0.24, dragProgressRef.current);
          const cutZ = THREE.MathUtils.lerp(0.28, 0.14, dragProgressRef.current);

          targetKnifePos.set(cutX, cutY, cutZ);
          reusableEuler.set(Math.PI * 0.35, Math.PI * 0.12, -Math.PI * 0.18, 'XYZ');
          targetKnifeQuat.setFromEuler(reusableEuler);
        } else {
          targetKnifePos.set(0.18, 1.34 + (reducedMotionRef.current ? 0 : Math.sin(time * 3) * 0.025), 0.30);
          reusableEuler.set(Math.PI * 0.30, Math.PI * 0.10, -Math.PI * 0.15, 'XYZ');
          targetKnifeQuat.setFromEuler(reusableEuler);
        }
      } else if (currentStage === 'CELEBRATION' || cutFinished) {
        targetKnifePos.set(0.96, 0.06, 0.28);
        reusableEuler.set(-Math.PI / 12, -Math.PI / 4, 0, 'XYZ');
        targetKnifeQuat.setFromEuler(reusableEuler);
      } else if (currentStage === 'BLOWN') {
        const hoverY = 0.58 + (reducedMotionRef.current ? 0 : Math.sin(time * 2.5) * 0.035);
        targetKnifePos.set(0.85, hoverY, 0.25);

        const spinAngle = reducedMotionRef.current ? 0.3 : time * 2.2;
        reusableEuler.set(0, spinAngle, Math.PI / 2, 'YXZ');
        targetKnifeQuat.setFromEuler(reusableEuler);
      } else {
        targetKnifePos.set(4.0, -10.0, 0);
        knife.position.copy(targetKnifePos);
      }

      knife.position.lerp(targetKnifePos, delta * 8);
      knife.quaternion.slerp(targetKnifeQuat, delta * 8);

      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (isDisposed || isAnimating || document.hidden) return;
      isAnimating = true;
      clock.getDelta();
      animationFrameId = requestAnimationFrame(animate);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(animationFrameId);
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
      cancelAnimationFrame(readyRafId);
      cancelAnimationFrame(animationFrameId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      if (cakeModel) cakeModel.dispose();
      const disposeKnife = knife.userData.dispose as (() => void) | undefined;
      disposeKnife?.();
      if (renderer) {
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
        renderer.dispose();
        renderer.forceContextLoss();
        if (container && renderer.domElement && container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  // Synchronize stage transitions with cakeModel sparkler & slice states
  useEffect(() => {
    if (!cakeModelRef.current) return;
    const model = cakeModelRef.current;

    if (stage === 'UNLIT') {
      model.setSparklerVisible(true);
      model.setCandlesLit(false);
    } else if (stage === 'LIT') {
      model.setSparklerVisible(true);
      model.setCandlesLit(true);
    } else if (stage === 'BLOWN' || stage === 'KNIFE_READY' || stage === 'CUTTING' || stage === 'CELEBRATION') {
      // User request: When arriving at the "Pick Up the Cake Knife" screen (BLOWN) and onwards, remove sparkler stick!
      model.setCandlesLit(false);
      model.setSparklerVisible(false);
    }

    if (stage === 'CELEBRATION') {
      model.setSliceProgress(1.0);
    }
  }, [stage]);

  if (hasWebGLError) {
    return (
      <Cupcake2DFallback
        stage={stage}
        onCutComplete={onCutComplete}
        onKnifePickedUp={onKnifePickedUp}
        onReady={onReady}
      />
    );
  }

  return (
    <div className="relative h-full w-full select-none overflow-hidden touch-none">
      <div
        ref={containerRef}
        className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
          isSceneReady ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
