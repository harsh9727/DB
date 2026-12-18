'use client';

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { GiftStage } from '../constants/giftContent';
import { createGiftBoxTextures } from './giftBoxTextures';

export interface GiftBox3DRefs {
  rootGroup: THREE.Group;
  setStage: (stage: GiftStage, reducedMotion: boolean) => void;
  update: (delta: number, elapsedTime: number) => void;
  dispose: () => void;
}

interface BowLoopSpec {
  yaw: number;
  pitch: number;
  length: number;
  width: number;
  arch: number;
}

/**
 * Generates a realistic curved satin bow-petal ribbon mesh that pinches cleanly at the central knot
 * and swells gracefully outward with soft curvature.
 */
function createSatinBowLoopGeometry(
  length: number,
  width: number,
  archHeight: number
): THREE.BufferGeometry {
  const segU = 26;
  const segV = 8;
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segU; i++) {
    const u = i / segU; // 0 -> 1 along loop (0 = knot top, 0.5 = outer petal tip, 1 = knot bottom)
    const theta = u * Math.PI * 2;

    // Teardrop center-line curve in X-Y plane (bottom fold rests cleanly above lid surface)
    const centerX = Math.sin(theta * 0.5) * length;
    const centerY =
      Math.sin(u * Math.PI) * archHeight * 0.52 +
      Math.sin(theta) * archHeight * 0.34;

    // Pinch width at the center knot (u near 0 or 1), flare generously at outer loop (u ~ 0.5)
    const pinch = 0.22 + 0.78 * Math.sin(u * Math.PI);
    const halfW = (width * pinch) / 2;

    for (let j = 0; j <= segV; j++) {
      const v = j / segV;
      const zOffset = (v - 0.5) * 2 * halfW;
      // Subtle pillowed cross-section cup
      const cup = Math.cos((v - 0.5) * Math.PI) * 0.025 * pinch;

      positions.push(centerX, centerY + cup, zOffset);
      normals.push(0, 1, 0);
      uvs.push(u, v);
    }
  }

  for (let i = 0; i < segU; i++) {
    for (let j = 0; j < segV; j++) {
      const a = i * (segV + 1) + j;
      const b = a + segV + 1;
      const c = b + 1;
      const d = a + 1;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates a realistic curved satin ribbon tail with a crisp V-notched end draping off the lid.
 */
function createNotchedRibbonTailGeometry(
  length: number,
  width: number,
  drop: number
): THREE.BufferGeometry {
  const segU = 18;
  const segV = 8;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segU; i++) {
    const u = i / segU; // 0 (knot) -> 1 (V-notch tip)
    const flare = 0.55 + 0.55 * u;
    const halfW = (width * flare) / 2;

    for (let j = 0; j <= segV; j++) {
      const v = j / segV; // 0 -> 1 across width
      const edgeDist = Math.abs(v - 0.5) * 2; // 0 at center, 1 at outer corners

      // Smooth drape over lid edge + diagonal V-notch cut at tip
      const notchFactor = u > 0.72 ? (1 - edgeDist) * ((u - 0.72) / 0.28) * 0.14 : 0;
      const effectiveU = Math.max(0, u - notchFactor);

      const x = (v - 0.5) * 2 * halfW;
      // Gentle drape curving downward onto and past the front lid edge
      const y = -Math.pow(effectiveU, 1.55) * drop + Math.sin(effectiveU * Math.PI) * 0.035;
      const z = effectiveU * length;

      positions.push(x, y, z);
      uvs.push(v, u);
    }
  }

  for (let i = 0; i < segU; i++) {
    for (let j = 0; j < segV; j++) {
      const a = i * (segV + 1) + j;
      const b = a + segV + 1;
      const c = b + 1;
      const d = a + 1;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

/**
 * Builds the Photorealistic 3D Blush-Pink Linen Gift Box with Silky Satin Ribbon,
 * Sculpted Multi-Loop Bow, Independent Hinged Lid, Golden Interior Glow,
 * and 5-Phase Volumetric Keepsake Emergence + 360-Degree Y Rotation.
 */
export function createRealisticGiftBoxModel(
  photoUrl: string,
  loadingManager?: THREE.LoadingManager
): GiftBox3DRefs {
  const textures = createGiftBoxTextures();
  const rootGroup = new THREE.Group();
  rootGroup.name = 'RealisticGiftBoxRoot';

  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const materialsToDispose: THREE.Material[] = [];

  const trackGeom = <T extends THREE.BufferGeometry>(g: T): T => {
    geometriesToDispose.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materialsToDispose.push(m);
    return m;
  };

  // --- Materials ---
  const linenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4c4d0,
      map: textures.linenColorMap,
      bumpMap: textures.linenBumpMap,
      bumpScale: 0.028,
      roughness: 0.82,
      metalness: 0.02,
    })
  );

  const innerCreamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff5f7,
      roughness: 0.65,
      metalness: 0.02,
    })
  );

  const innerGoldenFloorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: new THREE.Color(0xfbbf24),
      emissiveIntensity: 0,
      roughness: 0.35,
      metalness: 0.2,
    })
  );

  const ribbonMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfbe5ec,
      map: textures.satinColorMap,
      bumpMap: textures.satinBumpMap,
      bumpScale: 0.008,
      roughness: 0.24,
      metalness: 0.04,
      sheen: 1.0,
      sheenRoughness: 0.25,
      sheenColor: new THREE.Color(0xffffff),
      clearcoat: 0.28,
      clearcoatRoughness: 0.22,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 1,
    })
  );

  const bowMat = trackMat(ribbonMat.clone());

  // --- Box Dimensions (Wide, Sleek Boutique Gift Proportions matching Reference Image) ---
  const boxW = 2.36;
  const boxH = 0.92;
  const boxD = 2.36;
  const wallT = 0.08;

  const lidW = 2.48;
  const lidH = 0.50;
  const lidD = 2.48;
  const lidWallT = 0.07;

  // --- 1. Hollow Gift Box Base (4 Beveled Linen Walls + Cream Liner + Golden Floor) ---
  const baseGroup = new THREE.Group();
  rootGroup.add(baseGroup);

  const addBaseWall = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const geom = trackGeom(new RoundedBoxGeometry(w, h, d, 3, 0.025));
    const mesh = new THREE.Mesh(geom, linenMat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    baseGroup.add(mesh);
  };

  // Front, Back, Left, Right outer linen walls
  addBaseWall(boxW, boxH, wallT, 0, boxH / 2, boxD / 2 - wallT / 2);
  addBaseWall(boxW, boxH, wallT, 0, boxH / 2, -boxD / 2 + wallT / 2);
  addBaseWall(wallT, boxH, boxD - wallT * 2, -boxW / 2 + wallT / 2, boxH / 2, 0);
  addBaseWall(wallT, boxH, boxD - wallT * 2, boxW / 2 - wallT / 2, boxH / 2, 0);

  // Solid floor + inner cream satin liner walls
  const floorGeom = trackGeom(new RoundedBoxGeometry(boxW - 0.04, 0.08, boxD - 0.04, 2, 0.02));
  const floorMesh = new THREE.Mesh(floorGeom, linenMat);
  floorMesh.position.set(0, 0.04, 0);
  floorMesh.receiveShadow = true;
  baseGroup.add(floorMesh);

  const innerFloorGeom = trackGeom(new THREE.PlaneGeometry(boxW - wallT * 2.1, boxD - wallT * 2.1));
  const innerFloorMesh = new THREE.Mesh(innerFloorGeom, innerGoldenFloorMat);
  innerFloorMesh.rotation.x = -Math.PI / 2;
  innerFloorMesh.position.set(0, 0.09, 0);
  baseGroup.add(innerFloorMesh);

  const innerLinerHeight = boxH - 0.1;
  const addLinerWall = (w: number, d: number, x: number, z: number) => {
    const geom = trackGeom(new THREE.BoxGeometry(w, innerLinerHeight, d));
    const mesh = new THREE.Mesh(geom, innerCreamMat);
    mesh.position.set(x, innerLinerHeight / 2 + 0.08, z);
    baseGroup.add(mesh);
  };
  addLinerWall(boxW - wallT * 2.05, 0.015, 0, boxD / 2 - wallT - 0.008);
  addLinerWall(boxW - wallT * 2.05, 0.015, 0, -boxD / 2 + wallT + 0.008);
  addLinerWall(0.015, boxD - wallT * 2.05, -boxW / 2 + wallT + 0.008, 0);
  addLinerWall(0.015, boxD - wallT * 2.05, boxW / 2 - wallT - 0.008, 0);

  // Warm golden interior PointLight (strictly off while box is closed!)
  const innerGoldLight = new THREE.PointLight(0xffdf7a, 0, 6.5, 1.5);
  innerGoldLight.position.set(0, 0.65, 0);
  baseGroup.add(innerGoldLight);

  // --- 2. Independent Overhanging Hinged 3D Lid ---
  const lidHingeZ = -lidD / 2;
  const lidClosedY = boxH + 0.03; // Top of lid sits cleanly above box base
  const lidPivotGroup = new THREE.Group();
  lidPivotGroup.position.set(0, lidClosedY, lidHingeZ);
  rootGroup.add(lidPivotGroup);

  const lidBodyGroup = new THREE.Group();
  // Offset forward from rear hinge so box center aligns at world (0, lidClosedY, 0)
  lidBodyGroup.position.set(0, 0, -lidHingeZ);
  lidPivotGroup.add(lidBodyGroup);

  // Top cap of lid
  const lidCapGeom = trackGeom(new RoundedBoxGeometry(lidW, 0.09, lidD, 4, 0.03));
  const lidCapMesh = new THREE.Mesh(lidCapGeom, linenMat);
  lidCapMesh.position.set(0, -0.045, 0);
  lidCapMesh.castShadow = true;
  lidCapMesh.receiveShadow = true;
  lidBodyGroup.add(lidCapMesh);

  // Under-cap cream liner
  const lidUnderGeom = trackGeom(new THREE.PlaneGeometry(lidW - lidWallT * 2.1, lidD - lidWallT * 2.1));
  const lidUnderMesh = new THREE.Mesh(lidUnderGeom, innerCreamMat);
  lidUnderMesh.rotation.x = Math.PI / 2;
  lidUnderMesh.position.set(0, -0.092, 0);
  lidBodyGroup.add(lidUnderMesh);

  // 4 Overhanging Lid Skirt Walls
  const addLidSkirt = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const geom = trackGeom(new RoundedBoxGeometry(w, h, d, 3, 0.022));
    const mesh = new THREE.Mesh(geom, linenMat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    lidBodyGroup.add(mesh);
  };
  const skirtY = -lidH / 2 - 0.02;
  addLidSkirt(lidW, lidH, lidWallT, 0, skirtY, lidD / 2 - lidWallT / 2);
  addLidSkirt(lidW, lidH, lidWallT, 0, skirtY, -lidD / 2 + lidWallT / 2);
  addLidSkirt(lidWallT, lidH, lidD - lidWallT * 2, -lidW / 2 + lidWallT / 2, skirtY, 0);
  addLidSkirt(lidWallT, lidH, lidD - lidWallT * 2, lidW / 2 - lidWallT / 2, skirtY, 0);

  // --- 3. Independent Satin Ribbons (wrapping base & lid separately so they untie cleanly) ---
  const ribbonGroup = new THREE.Group();
  rootGroup.add(ribbonGroup);

  const ribbonWidth = 0.44;
  const ribbonThickness = 0.022;

  interface AnimatedStrap {
    mesh: THREE.Mesh;
    basePos: THREE.Vector3;
    outDir: THREE.Vector3;
  }
  const animatedStraps: AnimatedStrap[] = [];

  const addRibbonStrap = (
    parent: THREE.Group,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    outDir: THREE.Vector3
  ) => {
    const geom = trackGeom(new RoundedBoxGeometry(w, h, d, 2, 0.009));
    const mesh = new THREE.Mesh(geom, ribbonMat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    animatedStraps.push({
      mesh,
      basePos: new THREE.Vector3(x, y, z),
      outDir,
    });
  };

  // Base vertical straps (lower half visible beneath overhanging lid)
  const lowerRibbonH = boxH - 0.02;
  addRibbonStrap(
    ribbonGroup,
    ribbonWidth,
    lowerRibbonH,
    ribbonThickness,
    0,
    lowerRibbonH / 2 + 0.01,
    boxD / 2 + ribbonThickness / 2,
    new THREE.Vector3(0, -0.4, 0.85)
  );
  addRibbonStrap(
    ribbonGroup,
    ribbonWidth,
    lowerRibbonH,
    ribbonThickness,
    0,
    lowerRibbonH / 2 + 0.01,
    -boxD / 2 - ribbonThickness / 2,
    new THREE.Vector3(0, -0.4, -0.85)
  );
  addRibbonStrap(
    ribbonGroup,
    ribbonThickness,
    lowerRibbonH,
    ribbonWidth,
    -boxW / 2 - ribbonThickness / 2,
    lowerRibbonH / 2 + 0.01,
    0,
    new THREE.Vector3(-0.85, -0.4, 0)
  );
  addRibbonStrap(
    ribbonGroup,
    ribbonThickness,
    lowerRibbonH,
    ribbonWidth,
    boxW / 2 + ribbonThickness / 2,
    lowerRibbonH / 2 + 0.01,
    0,
    new THREE.Vector3(0.85, -0.4, 0)
  );

  // Lid top cross satin straps + lid skirt straps
  const lidRibbonY = lidClosedY + 0.008;
  addRibbonStrap(
    ribbonGroup,
    ribbonWidth,
    ribbonThickness,
    lidD + 0.03,
    0,
    lidRibbonY,
    0,
    new THREE.Vector3(0, 0.6, 0)
  );
  addRibbonStrap(
    ribbonGroup,
    lidW + 0.03,
    ribbonThickness,
    ribbonWidth,
    0,
    lidRibbonY + 0.004,
    0,
    new THREE.Vector3(0, 0.65, 0)
  );

  const lidSkirtRibbonH = lidH + 0.02;
  const lidSkirtRibbonY = lidClosedY + skirtY;
  addRibbonStrap(
    ribbonGroup,
    ribbonWidth,
    lidSkirtRibbonH,
    ribbonThickness,
    0,
    lidSkirtRibbonY,
    lidD / 2 + ribbonThickness / 2,
    new THREE.Vector3(0, 0.15, 0.9)
  );
  addRibbonStrap(
    ribbonGroup,
    ribbonWidth,
    lidSkirtRibbonH,
    ribbonThickness,
    0,
    lidSkirtRibbonY,
    -lidD / 2 - ribbonThickness / 2,
    new THREE.Vector3(0, 0.15, -0.9)
  );
  addRibbonStrap(
    ribbonGroup,
    ribbonThickness,
    lidSkirtRibbonH,
    ribbonWidth,
    -lidW / 2 - ribbonThickness / 2,
    lidSkirtRibbonY,
    0,
    new THREE.Vector3(-0.9, 0.15, 0)
  );
  addRibbonStrap(
    ribbonGroup,
    ribbonThickness,
    lidSkirtRibbonH,
    ribbonWidth,
    lidW / 2 + ribbonThickness / 2,
    lidSkirtRibbonY,
    0,
    new THREE.Vector3(0.9, 0.15, 0)
  );

  // --- 4. Sculpted Multi-Folded 3D Satin Bow with V-Notched Draping Tails ---
  const bowClosedY = lidClosedY + 0.05;
  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, bowClosedY, 0);
  rootGroup.add(bowGroup);

  // Outer + inner curved satin bow loops
  const loopSpecs: BowLoopSpec[] = [
    { yaw: Math.PI * 0.18, pitch: 0.14, length: 0.88, width: 0.44, arch: 0.34 },
    { yaw: Math.PI * 0.82, pitch: 0.14, length: 0.88, width: 0.44, arch: 0.34 },
    { yaw: -Math.PI * 0.18, pitch: 0.14, length: 0.88, width: 0.44, arch: 0.34 },
    { yaw: -Math.PI * 0.82, pitch: 0.14, length: 0.88, width: 0.44, arch: 0.34 },
    { yaw: Math.PI * 0.48, pitch: 0.24, length: 0.66, width: 0.34, arch: 0.36 },
    { yaw: -Math.PI * 0.52, pitch: 0.24, length: 0.66, width: 0.34, arch: 0.36 },
  ];

  loopSpecs.forEach((spec) => {
    const loopGeom = trackGeom(
      createSatinBowLoopGeometry(spec.length, spec.width, spec.arch)
    );
    const loopMesh = new THREE.Mesh(loopGeom, bowMat);
    loopMesh.rotation.y = spec.yaw;
    loopMesh.rotation.z = spec.pitch;
    loopMesh.castShadow = true;
    loopMesh.receiveShadow = true;
    bowGroup.add(loopMesh);
  });

  // Central pleated velvet-satin knot wrap
  const knotGeom = trackGeom(new RoundedBoxGeometry(0.24, 0.18, 0.28, 4, 0.06));
  const knotMesh = new THREE.Mesh(knotGeom, bowMat);
  knotMesh.position.set(0, 0.09, 0);
  knotMesh.castShadow = true;
  bowGroup.add(knotMesh);

  // Two wide V-notched satin ribbon tails draping toward the front edge (matching reference image)
  const tailGeom = trackGeom(createNotchedRibbonTailGeometry(1.18, 0.42, 0.24));
  const leftTail = new THREE.Mesh(tailGeom, bowMat);
  leftTail.position.set(-0.08, 0.03, 0.04);
  leftTail.rotation.y = -0.28;
  leftTail.castShadow = true;
  bowGroup.add(leftTail);

  const rightTail = new THREE.Mesh(tailGeom, bowMat);
  rightTail.position.set(0.08, 0.03, 0.04);
  rightTail.rotation.y = 0.28;
  rightTail.castShadow = true;
  bowGroup.add(rightTail);

  // --- 5. Volumetric 3D Keepsake Plaque inside Box (for 5-Phase Emergence & 360° Y-Rotation) ---
  const keepsakeGroup = new THREE.Group();
  keepsakeGroup.position.set(0, 0.32, 0);
  keepsakeGroup.scale.setScalar(0.62);
  keepsakeGroup.visible = false;
  rootGroup.add(keepsakeGroup);

  const keepsakeW = 1.62;
  const keepsakeH = 1.22;
  const keepsakeD = 0.12;

  const goldTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe6c687,
      metalness: 0.78,
      roughness: 0.24,
    })
  );

  const keepsakeBodyGeom = trackGeom(
    new RoundedBoxGeometry(keepsakeW, keepsakeH, keepsakeD, 3, 0.03)
  );
  const keepsakeBodyMesh = new THREE.Mesh(keepsakeBodyGeom, goldTrimMat);
  keepsakeBodyMesh.castShadow = true;
  keepsakeGroup.add(keepsakeBodyMesh);

  // Front keepsake photo + ivory border mat
  const frontMatBorderGeom = trackGeom(new THREE.PlaneGeometry(keepsakeW - 0.08, keepsakeH - 0.08));
  const frontBorderMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfffaf5,
      roughness: 0.45,
      metalness: 0.04,
    })
  );
  const frontBorderMesh = new THREE.Mesh(frontMatBorderGeom, frontBorderMat);
  frontBorderMesh.position.z = keepsakeD / 2 + 0.002;
  keepsakeGroup.add(frontBorderMesh);

  const textureLoader = new THREE.TextureLoader(loadingManager);
  const keepsakePhotoTex = textureLoader.load(photoUrl);
  keepsakePhotoTex.colorSpace = THREE.SRGBColorSpace;

  const frontPhotoGeom = trackGeom(new THREE.PlaneGeometry(keepsakeW - 0.22, keepsakeH - 0.22));
  const frontPhotoMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: keepsakePhotoTex,
      roughness: 0.35,
      metalness: 0.02,
    })
  );
  const frontPhotoMesh = new THREE.Mesh(frontPhotoGeom, frontPhotoMat);
  frontPhotoMesh.position.z = keepsakeD / 2 + 0.005;
  keepsakeGroup.add(frontPhotoMesh);

  // Back engraved velvet & gold face (clearly visible at 180deg of 360° Y-rotation)
  const backPlaqueGeom = trackGeom(new THREE.PlaneGeometry(keepsakeW - 0.1, keepsakeH - 0.1));
  const backPlaqueMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.velvetBackMap,
      roughness: 0.48,
      metalness: 0.12,
    })
  );
  const backPlaqueMesh = new THREE.Mesh(backPlaqueGeom, backPlaqueMat);
  backPlaqueMesh.rotation.y = Math.PI;
  backPlaqueMesh.position.z = -keepsakeD / 2 - 0.004;
  keepsakeGroup.add(backPlaqueMesh);

  // Subtle warm PointLight illuminating the keepsake face cleanly during rotation & settle
  const keepsakeGlowLight = new THREE.PointLight(0xffeaa7, 0, 5.0);
  keepsakeGlowLight.position.set(0, 0.2, 1.3);
  keepsakeGroup.add(keepsakeGlowLight);

  // --- 6. Rising Golden Spark Particles inside Open Box ---
  const sparkCount = 48;
  const sparkPositions = new Float32Array(sparkCount * 3);
  const sparkVelocities: { x: number; y: number; z: number; phase: number }[] = [];
  for (let i = 0; i < sparkCount; i++) {
    sparkPositions[i * 3] = (Math.random() - 0.5) * 1.6;
    sparkPositions[i * 3 + 1] = 0.2 + Math.random() * 1.8;
    sparkPositions[i * 3 + 2] = (Math.random() - 0.5) * 1.6;
    sparkVelocities.push({
      x: (Math.random() - 0.5) * 0.18,
      y: 0.45 + Math.random() * 0.55,
      z: (Math.random() - 0.5) * 0.18,
      phase: Math.random() * Math.PI * 2,
    });
  }
  const sparkGeom = trackGeom(new THREE.BufferGeometry());
  sparkGeom.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
  const sparkMat = trackMat(
    new THREE.PointsMaterial({
      size: 0.16,
      map: textures.sparkParticleMap,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const sparkPoints = new THREE.Points(sparkGeom, sparkMat);
  sparkPoints.visible = false;
  rootGroup.add(sparkPoints);

  // --- Animation State Machine ---
  let currentStage: GiftStage = 'intro';
  let stageElapsed = 0;
  let isReducedMotion = false;

  // Base isometric box orientation facing viewer cleanly
  const boxIdleYaw = -Math.PI * 0.16;

  return {
    rootGroup,

    setStage: (nextStage: GiftStage, reducedMotion: boolean) => {
      if (nextStage === currentStage) return;
      currentStage = nextStage;
      stageElapsed = 0;
      isReducedMotion = reducedMotion;

      if (nextStage === 'lid-opening') {
        keepsakeGroup.visible = true;
        keepsakeGroup.position.set(0, 0.34, 0);
        keepsakeGroup.scale.setScalar(0.62);
        keepsakeGroup.rotation.set(0, 0, 0);
        sparkPoints.visible = true;
      }
    },

    update: (delta: number, elapsedTime: number) => {
      const dt = Math.min(delta, 0.05);
      stageElapsed += dt;

      // Subtle idle rotation on closed/opening box
      if (currentStage === 'intro') {
        rootGroup.position.y = isReducedMotion ? 0 : Math.sin(elapsedTime * 1.7) * 0.055;
        rootGroup.rotation.y = boxIdleYaw + (isReducedMotion ? 0 : Math.sin(elapsedTime * 0.7) * 0.045);
        rootGroup.rotation.z = 0;
      }

      // 1. RIBBON & BOW UNTYING
      if (currentStage === 'ribbon-untying') {
        const dur = isReducedMotion ? 0.25 : 0.95;
        const p = Math.min(1, stageElapsed / dur);
        const e = easeOutCubic(p);

        // Gentle excited tremor
        rootGroup.rotation.z = isReducedMotion ? 0 : Math.sin(stageElapsed * 22) * 0.015 * (1 - p);

        // Bow loosens, lifts upward, rotates, and dissolves
        bowGroup.position.y = bowClosedY + e * 1.15;
        bowGroup.position.x = e * 0.35;
        bowGroup.rotation.y = e * 0.85;
        bowGroup.rotation.z = -e * 0.35;
        bowGroup.scale.setScalar(Math.max(0.01, 1 - e * 0.35));
        bowMat.opacity = Math.max(0, 1 - Math.pow(p, 1.3));

        // Ribbons loosen outward and fade
        animatedStraps.forEach((strap) => {
          strap.mesh.position.copy(strap.basePos).addScaledVector(strap.outDir, e * 0.65);
        });
        ribbonMat.opacity = Math.max(0, 1 - Math.pow(p, 1.2));
      } else if (currentStage !== 'intro') {
        bowGroup.visible = false;
        ribbonGroup.visible = false;
      }

      // 2. LID OPENING & GOLDEN INTERIOR GLOW
      const isPostRibbon = currentStage !== 'intro' && currentStage !== 'ribbon-untying';
      if (currentStage === 'lid-opening') {
        const dur = isReducedMotion ? 0.35 : 1.15;
        const p = Math.min(1, stageElapsed / dur);

        // Brief shake before lift
        const shakeAmp = p < 0.25 && !isReducedMotion ? Math.sin(stageElapsed * 32) * 0.028 : 0;
        rootGroup.rotation.z = shakeAmp;

        // First lift lid slightly to clear base (0 -> 0.28), then hinge backward (0.28 -> 1)
        const liftP = Math.min(1, p / 0.28);
        const hingeP = p <= 0.28 ? 0 : easeOutCubic((p - 0.28) / 0.72);

        lidPivotGroup.position.y = lidClosedY + easeOutCubic(liftP) * 0.26;
        lidPivotGroup.rotation.x = -hingeP * Math.PI * 0.64;

        // Golden light radiates smoothly from inside the opened box
        const glowE = easeOutCubic(p);
        innerGoldenFloorMat.emissiveIntensity = glowE * 1.5;
        innerGoldLight.intensity = glowE * 5.2;
        sparkMat.opacity = glowE * 0.9;

        // Subtle shift down once lid is mostly open for emergence headroom
        rootGroup.position.y = -hingeP * 0.28;
      } else if (isPostRibbon) {
        rootGroup.rotation.z = 0;
        lidPivotGroup.position.y = lidClosedY + 0.26;
        lidPivotGroup.rotation.x = -Math.PI * 0.64;
        innerGoldenFloorMat.emissiveIntensity = 1.5;
        innerGoldLight.intensity = 4.6 + Math.sin(elapsedTime * 3) * 0.5;
        sparkMat.opacity = 0.85;
        rootGroup.position.y = -0.32;
      }

      // Update floating golden particles rising from inside the opened box
      if (sparkPoints.visible) {
        const posAttr = sparkGeom.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < sparkCount; i++) {
          const sv = sparkVelocities[i];
          let py = posAttr.getY(i) + sv.y * dt;
          let px = posAttr.getX(i) + Math.sin(elapsedTime * 2 + sv.phase) * 0.14 * dt;
          let pz = posAttr.getZ(i) + Math.cos(elapsedTime * 1.8 + sv.phase) * 0.14 * dt;
          if (py > 2.95) {
            py = 0.25;
            px = (Math.random() - 0.5) * 1.4;
            pz = (Math.random() - 0.5) * 1.4;
          }
          posAttr.setXYZ(i, px, py, pz);
        }
        posAttr.needsUpdate = true;
      }

      // 3. 5-PHASE VOLUMETRIC KEEPSAKE EMERGENCE & 360-DEGREE Y-ROTATION
      // Target Y clearly high above the box, counter-rotating rootGroup.rotation.y to face camera squarely
      const targetRestY = 2.08;
      const counterFacingYaw = -rootGroup.rotation.y;

      if (currentStage === 'gift-emerging') {
        const dur = isReducedMotion ? 0.35 : 2.0;
        const p = Math.min(1, stageElapsed / dur);
        const e = easeOutCubic(p);

        keepsakeGroup.position.y = THREE.MathUtils.lerp(0.34, targetRestY, e);
        keepsakeGroup.position.z = THREE.MathUtils.lerp(0, 0.22, e);
        keepsakeGroup.scale.setScalar(THREE.MathUtils.lerp(0.62, 1.06, e));
        keepsakeGroup.rotation.y = THREE.MathUtils.lerp(0, counterFacingYaw, e);
        keepsakeGlowLight.intensity = THREE.MathUtils.lerp(0.4, 1.4, e);
      } else if (currentStage === 'gift-pausing') {
        const hover = isReducedMotion ? 0 : Math.sin(stageElapsed * Math.PI * 2) * 0.045;
        keepsakeGroup.position.y = targetRestY + hover;
        keepsakeGroup.position.z = 0.22;
        keepsakeGroup.scale.setScalar(1.06);
        keepsakeGroup.rotation.y = counterFacingYaw;
        keepsakeGlowLight.intensity = 1.5;
      } else if (currentStage === 'gift-rotating') {
        const dur = isReducedMotion ? 0.25 : 3.4;
        const p = Math.min(1, stageElapsed / dur);
        const e = isReducedMotion ? 1 : easeInOutSine(p);

        keepsakeGroup.position.y = targetRestY + (isReducedMotion ? 0 : Math.sin(p * Math.PI) * 0.05);
        keepsakeGroup.position.z = 0.22;
        keepsakeGroup.scale.setScalar(1.06);
        keepsakeGroup.rotation.y = counterFacingYaw + e * Math.PI * 2;
        keepsakeGlowLight.intensity = 1.8;
      } else if (currentStage === 'gift-settling') {
        const dur = isReducedMotion ? 0.2 : 0.65;
        const p = Math.min(1, stageElapsed / dur);
        const e = easeOutCubic(p);

        keepsakeGroup.position.y = THREE.MathUtils.lerp(targetRestY, targetRestY + 0.08, e);
        keepsakeGroup.position.z = 0.22;
        keepsakeGroup.scale.setScalar(THREE.MathUtils.lerp(1.06, 1.12, e));
        keepsakeGroup.rotation.y = counterFacingYaw + Math.PI * 2;
        keepsakeGlowLight.intensity = THREE.MathUtils.lerp(1.8, 2.8, e);
      }
    },

    dispose: () => {
      textures.dispose();
      keepsakePhotoTex.dispose();
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
    },
  };
}
