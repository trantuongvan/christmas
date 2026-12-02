import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export interface TreeScreenAnchors {
  orbs: Array<{
    year: number;
    x: number;
    y: number;
    visible: boolean;
    depthOpacity: number;
  }>;
  santaStop: { x: number; y: number };
  giftDrop: { x: number; y: number };
  floorY: number;
  scalePx: number;
}

export interface LuxuryChristmasTree3DProps {
  lit2026: boolean;
  boxPlaced: boolean;
  giftHovered?: boolean;
  giftReady?: boolean;
  deliveryActive?: boolean;
  staticMode?: boolean;
  compact?: boolean;
  onAnchorsUpdate?: (anchors: TreeScreenAnchors) => void;
  onGiftClick?: () => void;
  onGiftHoverChange?: (hovered: boolean) => void;
}

const ORB_WORLD_SPECS = [
  { year: 2023, pos: new THREE.Vector3(-0.14, 4.56, 0.78), radius: 0.22 },
  { year: 2024, pos: new THREE.Vector3(-0.92, 3.46, 1.12), radius: 0.24 },
  { year: 2025, pos: new THREE.Vector3(0.95, 2.72, 1.32), radius: 0.24 },
  { year: 2026, pos: new THREE.Vector3(-0.18, 1.88, 1.56), radius: 0.3 },
];

// Santa walks beside the trunk & places the gift onto the crimson velvet tree skirt
const SANTA_STOP_WORLD = new THREE.Vector3(-0.68, 0.03, 1.15);
const GIFT_DROP_WORLD = new THREE.Vector3(0.36, 0.08, 1.04);
const FLOOR_REF_WORLD = new THREE.Vector3(0, 0.02, 1.12);
const FLOOR_TOP_REF_WORLD = new THREE.Vector3(
  FLOOR_REF_WORLD.x,
  FLOOR_REF_WORLD.y + 1,
  FLOOR_REF_WORLD.z
);

// Hoisted color constants so the 60fps loop allocates zero objects per frame
const ORB_COOL_COLOR = new THREE.Color('#4C749E');
const ORB_GOLD_COLOR = new THREE.Color('#F4D08A');
const ORB_COOL_EMISSIVE = new THREE.Color('#1D3E63');
const ORB_GOLD_EMISSIVE = new THREE.Color('#E09F38');
const ORB_COOL_HALO = new THREE.Color('#8AB4F8');
const ORB_GOLD_HALO = new THREE.Color('#FFE4A3');

function createPineSprigGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  let vOffset = 0;

  const pushQuad = (
    p0: [number, number, number],
    p1: [number, number, number],
    p2: [number, number, number],
    p3: [number, number, number],
    cBase: THREE.Color,
    cTip: THREE.Color
  ) => {
    positions.push(...p0, ...p1, ...p2, ...p3);
    colors.push(
      cBase.r,
      cBase.g,
      cBase.b,
      cBase.r,
      cBase.g,
      cBase.b,
      cTip.r,
      cTip.g,
      cTip.b,
      cTip.r,
      cTip.g,
      cTip.b
    );
    indices.push(
      vOffset,
      vOffset + 1,
      vOffset + 2,
      vOffset,
      vOffset + 2,
      vOffset + 3
    );
    vOffset += 4;
  };

  const cDark = new THREE.Color('#07291F');
  const cMid = new THREE.Color('#134E3C');
  const cTip = new THREE.Color('#2E7D60');

  pushQuad(
    [-0.14, 0.03, 0.0],
    [0.14, 0.03, 0.0],
    [0.09, -0.05, 0.92],
    [-0.09, -0.05, 0.92],
    cDark,
    cTip
  );

  const pairs = [
    { z: 0.16, span: 0.34, len: 0.32, drop: -0.02, tilt: 0.08 },
    { z: 0.36, span: 0.38, len: 0.34, drop: -0.04, tilt: 0.06 },
    { z: 0.56, span: 0.32, len: 0.3, drop: -0.06, tilt: 0.05 },
    { z: 0.74, span: 0.24, len: 0.26, drop: -0.08, tilt: 0.04 },
  ];

  for (const p of pairs) {
    pushQuad(
      [-0.02, 0.02, p.z],
      [-0.02, -0.01, p.z + 0.12],
      [-p.span, p.drop - p.tilt, p.z + p.len],
      [-p.span * 0.86, p.drop + p.tilt, p.z + p.len - 0.14],
      cMid,
      cTip
    );
    pushQuad(
      [0.02, -0.01, p.z + 0.12],
      [0.02, 0.02, p.z],
      [p.span * 0.86, p.drop + p.tilt, p.z + p.len - 0.14],
      [p.span, p.drop - p.tilt, p.z + p.len],
      cMid,
      cTip
    );
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createWoodBarkTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#3C2217';
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 48; i++) {
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(22, 11, 7, 0.55)' : 'rgba(92, 58, 40, 0.32)';
      const x = (i * 17) % 128;
      ctx.fillRect(x, 0, 3 + (i % 4), 128);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createRadialGlowTexture(
  innerHex: string,
  midHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 2, 128, 128, 126);
    grad.addColorStop(0, innerHex);
    grad.addColorStop(0.35, midHex);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(canvas);
}

export const LuxuryChristmasTree3D: React.FC<LuxuryChristmasTree3DProps> = ({
  lit2026,
  boxPlaced,
  giftHovered = false,
  giftReady = false,
  deliveryActive = false,
  staticMode = false,
  compact = false,
  onAnchorsUpdate,
  onGiftClick,
  onGiftHoverChange,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [staticFallbackImg, setStaticFallbackImg] = useState<string | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [localGiftHover, setLocalGiftHover] = useState(false);

  const stateRef = useRef({
    lit2026,
    boxPlaced,
    giftHovered,
    giftReady,
    deliveryActive,
    compact,
  });
  stateRef.current = {
    lit2026,
    boxPlaced,
    giftHovered,
    giftReady,
    deliveryActive,
    compact,
  };

  const onAnchorsRef = useRef(onAnchorsUpdate);
  onAnchorsRef.current = onAnchorsUpdate;
  const onGiftClickRef = useRef(onGiftClick);
  onGiftClickRef.current = onGiftClick;
  const onGiftHoverRef = useRef(onGiftHoverChange);
  onGiftHoverRef.current = onGiftHoverChange;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: staticMode,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, staticMode ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    if (!staticMode) {
      container.innerHTML = '';
      container.appendChild(renderer.domElement);
    }

    const scene = new THREE.Scene();

    const width = Math.max(container.clientWidth || (compact ? 320 : 620), 220);
    const height = Math.max(container.clientHeight || (compact ? 320 : 480), 220);
    renderer.setSize(width, height, false);

    const lookTarget = new THREE.Vector3(0, 2.75, 0);
    const baseDist = compact ? 11.8 : 11.1;
    const camera = new THREE.PerspectiveCamera(
      compact ? 37 : 34,
      width / height,
      0.1,
      45
    );
    camera.position.set(0, 3.05, baseDist);
    camera.lookAt(lookTarget);

    // ── LIGHTING ──────────────────────────────────────────────────────────────
    const hemiLight = new THREE.HemisphereLight('#B8DCFF', '#0C241E', 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFE4B5', 1.65);
    keyLight.position.set(4.5, 7.8, 6.4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#6AD1C2', 0.9);
    rimLight.position.set(-5.5, 4.2, -3.8);
    scene.add(rimLight);

    const treeCoreWarmLight = new THREE.PointLight(
      '#FFBE5C',
      lit2026 ? 4.8 : 1.7,
      9.5,
      1.5
    );
    treeCoreWarmLight.position.set(0, 3.1, 0.9);
    scene.add(treeCoreWarmLight);

    const skirtGiftLight = new THREE.PointLight(
      '#FFD782',
      lit2026 ? 3.0 : 1.0,
      5.4,
      1.6
    );
    skirtGiftLight.position.set(0.36, 1.05, 1.85);
    scene.add(skirtGiftLight);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const treeRoot = new THREE.Group();
    scene.add(treeRoot);

    // ── 1. GROUNDED VELVET TREE SKIRT + WARM FLOOR HALO + CEDAR TRUNK ─────────
    const floorGlowTex = track(
      createRadialGlowTexture(
        'rgba(248, 206, 118, 0.62)',
        'rgba(220, 148, 56, 0.18)'
      )
    );
    const floorGlowGeo = track(new THREE.PlaneGeometry(6.8, 6.8));
    const floorGlowMat = track(
      new THREE.MeshBasicMaterial({
        map: floorGlowTex,
        transparent: true,
        opacity: lit2026 ? 0.78 : 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const floorGlowDisc = new THREE.Mesh(floorGlowGeo, floorGlowMat);
    floorGlowDisc.rotation.x = -Math.PI / 2;
    floorGlowDisc.position.y = 0.005;
    treeRoot.add(floorGlowDisc);

    const skirtGeo = track(
      new THREE.CylinderGeometry(0.44, 1.88, 0.11, 56, 4, false)
    );
    const skirtPos = skirtGeo.attributes.position;
    for (let i = 0; i < skirtPos.count; i++) {
      const vx = skirtPos.getX(i);
      const vy = skirtPos.getY(i);
      const vz = skirtPos.getZ(i);
      const r = Math.hypot(vx, vz);
      if (r > 0.5) {
        const angle = Math.atan2(vz, vx);
        const wave = Math.sin(angle * 10) * 0.025 * (r / 1.88);
        skirtPos.setY(i, vy + wave);
      }
    }
    skirtGeo.computeVertexNormals();
    const skirtMat = track(
      new THREE.MeshStandardMaterial({
        color: '#6C1022',
        roughness: 0.78,
        metalness: 0.08,
      })
    );
    const skirtMesh = new THREE.Mesh(skirtGeo, skirtMat);
    skirtMesh.position.y = 0.055;
    treeRoot.add(skirtMesh);

    const skirtRimGeo = track(new THREE.TorusGeometry(1.87, 0.042, 12, 64));
    const goldMat = track(
      new THREE.MeshStandardMaterial({
        color: '#F2CF7D',
        metalness: 0.82,
        roughness: 0.22,
        emissive: '#8A5B12',
        emissiveIntensity: 0.22,
      })
    );
    const skirtRim = new THREE.Mesh(skirtRimGeo, goldMat);
    skirtRim.rotation.x = Math.PI / 2;
    skirtRim.position.y = 0.025;
    treeRoot.add(skirtRim);

    const barkTex = track(createWoodBarkTexture());
    const trunkGeo = track(new THREE.CylinderGeometry(0.17, 0.27, 1.25, 20));
    const trunkMat = track(
      new THREE.MeshStandardMaterial({
        map: barkTex,
        roughness: 0.9,
        metalness: 0.04,
      })
    );
    const trunkMesh = new THREE.Mesh(trunkGeo, trunkMat);
    trunkMesh.position.y = 0.62;
    treeRoot.add(trunkMesh);

    const addBgParcel = (
      x: number,
      z: number,
      w: number,
      h: number,
      d: number,
      rotY: number,
      boxHex: string,
      ribbonHex: string
    ) => {
      const grp = new THREE.Group();
      grp.position.set(x, 0.08 + h * 0.5, z);
      grp.rotation.y = rotY;
      const bGeo = track(new THREE.BoxGeometry(w, h, d));
      const bMat = track(
        new THREE.MeshStandardMaterial({
          color: boxHex,
          roughness: 0.55,
          metalness: 0.12,
        })
      );
      grp.add(new THREE.Mesh(bGeo, bMat));

      const rMat = track(
        new THREE.MeshStandardMaterial({
          color: ribbonHex,
          roughness: 0.25,
          metalness: 0.72,
        })
      );
      const r1 = new THREE.Mesh(
        track(new THREE.BoxGeometry(w + 0.02, h + 0.02, 0.06)),
        rMat
      );
      const r2 = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.06, h + 0.02, d + 0.02)),
        rMat
      );
      grp.add(r1, r2);
      treeRoot.add(grp);
    };
    addBgParcel(-0.98, -0.35, 0.44, 0.34, 0.42, 0.42, '#134A3A', '#E8C56E');
    addBgParcel(1.02, -0.42, 0.48, 0.3, 0.44, -0.36, '#C8B08A', '#8E1C32');

    // ── 2. BOTANICAL MULTI-LAYER EVERGREEN FOLIAGE ────────────────────────────
    const coreGeo = track(new THREE.ConeGeometry(1.75, 4.9, 24));
    const coreMat = track(
      new THREE.MeshStandardMaterial({
        color: '#061F18',
        roughness: 0.92,
      })
    );
    const coreCone = new THREE.Mesh(coreGeo, coreMat);
    coreCone.position.y = 3.35;
    treeRoot.add(coreCone);

    const sprigGeo = track(createPineSprigGeometry());
    const sprigMat = track(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.68,
        metalness: 0.05,
        side: THREE.DoubleSide,
      })
    );

    const dummy = new THREE.Object3D();
    const sprigTransforms: THREE.Matrix4[] = [];
    const snowTransforms: THREE.Matrix4[] = [];

    let seed = 20261224;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    const TIERS = 13;
    for (let tier = 0; tier < TIERS; tier++) {
      const tNorm = tier / (TIERS - 1);
      const tierY = 1.02 + tNorm * 4.78;
      const baseR = (1 - tNorm * 0.88) * 1.98 + 0.14;
      const subRings = tier < 8 ? 3 : 2;

      for (let ring = 0; ring < subRings; ring++) {
        const ringFrac = ring / subRings;
        const rRadius = baseR * (0.58 + ringFrac * 0.44);
        const count = Math.max(8, Math.round(rRadius * 28));
        const yOff = tierY + (1 - ringFrac) * 0.18;

        for (let i = 0; i < count; i++) {
          const angle =
            (i / count) * Math.PI * 2 +
            tier * 0.45 +
            ring * 0.27 +
            (rand() - 0.5) * 0.14;
          const rJitter = rRadius * (0.9 + rand() * 0.2);
          const x = Math.cos(angle) * rJitter;
          const z = Math.sin(angle) * rJitter;

          dummy.position.set(x * 0.56, yOff, z * 0.56);
          dummy.lookAt(x * 2.1, yOff - 0.42 - (1 - tNorm) * 0.25, z * 2.1);
          dummy.rotateZ((rand() - 0.5) * 0.48);
          dummy.rotateX((rand() - 0.5) * 0.18);
          const sLen =
            (0.56 + (1 - tNorm) * 0.62) * (0.85 + rand() * 0.3);
          dummy.scale.set(sLen * 0.95, sLen, sLen * 1.15);
          dummy.updateMatrix();
          sprigTransforms.push(dummy.matrix.clone());

          if (ring === subRings - 1 && rand() > 0.58) {
            dummy.position.set(x * 0.94, yOff - 0.08, z * 0.94);
            dummy.rotation.set(0.18, angle, 0);
            const snowS = 0.09 + rand() * 0.08;
            dummy.scale.set(snowS * 1.4, snowS * 0.55, snowS * 1.2);
            dummy.updateMatrix();
            snowTransforms.push(dummy.matrix.clone());
          }
        }
      }
    }

    const sprigInst = new THREE.InstancedMesh(
      sprigGeo,
      sprigMat,
      sprigTransforms.length
    );
    sprigTransforms.forEach((m, idx) => sprigInst.setMatrixAt(idx, m));
    sprigInst.instanceMatrix.needsUpdate = true;
    treeRoot.add(sprigInst);

    const snowTuftGeo = track(new THREE.DodecahedronGeometry(1, 1));
    const snowTuftMat = track(
      new THREE.MeshStandardMaterial({
        color: '#EDF6FF',
        roughness: 0.72,
        metalness: 0.04,
      })
    );
    const snowInst = new THREE.InstancedMesh(
      snowTuftGeo,
      snowTuftMat,
      snowTransforms.length
    );
    snowTransforms.forEach((m, idx) => snowInst.setMatrixAt(idx, m));
    snowInst.instanceMatrix.needsUpdate = true;
    treeRoot.add(snowInst);

    // ── 3. FLOWING 3D CHAMPAGNE-GOLD GARLAND RIBBON ───────────────────────────
    const garlandPts: THREE.Vector3[] = [];
    const garlandSteps = 160;
    const garlandTurns = 5.4;
    for (let i = 0; i <= garlandSteps; i++) {
      const u = i / garlandSteps;
      const angle = u * Math.PI * 2 * garlandTurns;
      const yBase = 5.55 - u * 4.42;
      const drape = Math.sin(angle * 4) * 0.055;
      const radius = 0.24 + u * 1.66;
      garlandPts.push(
        new THREE.Vector3(
          Math.cos(angle) * radius,
          yBase - drape,
          Math.sin(angle) * radius
        )
      );
    }
    const garlandCurve = new THREE.CatmullRomCurve3(garlandPts);
    const garlandGeo = track(
      new THREE.TubeGeometry(garlandCurve, 180, 0.036, 8, false)
    );
    const garlandMesh = new THREE.Mesh(garlandGeo, goldMat);
    treeRoot.add(garlandMesh);

    // ── 4. 38 GLOSSY GLASS BAUBLES ────────────────────────────────────────────
    const baubleGeo = track(new THREE.SphereGeometry(0.11, 20, 16));
    const baubleMat = track(
      new THREE.MeshStandardMaterial({
        roughness: 0.14,
        metalness: 0.72,
      })
    );
    const baubleColors = [
      new THREE.Color('#F2CF7D'),
      new THREE.Color('#B81E38'),
      new THREE.Color('#FFF1D6'),
      new THREE.Color('#D99E44'),
    ];
    const BAUBLE_COUNT = 38;
    const baubleInst = new THREE.InstancedMesh(
      baubleGeo,
      baubleMat,
      BAUBLE_COUNT
    );
    for (let i = 0; i < BAUBLE_COUNT; i++) {
      const u = 0.1 + (i / BAUBLE_COUNT) * 0.85;
      const y = 5.5 - u * 4.25;
      const r = 0.26 + u * 1.68;
      const ang = i * 2.39996;
      dummy.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      const s = 0.72 + (i % 3) * 0.2;
      dummy.scale.set(s, s, s);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      baubleInst.setMatrixAt(i, dummy.matrix);
      baubleInst.setColorAt(i, baubleColors[i % baubleColors.length]);
    }
    baubleInst.instanceMatrix.needsUpdate = true;
    if (baubleInst.instanceColor) baubleInst.instanceColor.needsUpdate = true;
    treeRoot.add(baubleInst);

    // ── 5. 220 VOLUMETRIC BOKEH FAIRY LIGHTS ──────────────────────────────────
    const LIGHT_COUNT = 220;
    const lightPositions = new Float32Array(LIGHT_COUNT * 3);
    const lightColors = new Float32Array(LIGHT_COUNT * 3);
    const lightPhases = new Float32Array(LIGHT_COUNT);
    const lightSpeeds = new Float32Array(LIGHT_COUNT);
    const lightSizes = new Float32Array(LIGHT_COUNT);
    const lightHeights = new Float32Array(LIGHT_COUNT);

    const palette = [
      new THREE.Color('#FFE8A3'),
      new THREE.Color('#FFF7E0'),
      new THREE.Color('#FFBD59'),
      new THREE.Color('#FF8093'),
    ];

    for (let i = 0; i < LIGHT_COUNT; i++) {
      const u = i / LIGHT_COUNT;
      const y = 1.05 + u * 4.78;
      const maxR = (1 - u * 0.88) * 1.98 + 0.16;
      const r = maxR * (0.76 + rand() * 0.28);
      const ang = i * 2.39996 + rand() * 0.4;
      lightPositions[i * 3] = Math.cos(ang) * r;
      lightPositions[i * 3 + 1] = y;
      lightPositions[i * 3 + 2] = Math.sin(ang) * r;

      const c = i % 9 === 0 ? palette[3] : palette[i % 3];
      lightColors[i * 3] = c.r;
      lightColors[i * 3 + 1] = c.g;
      lightColors[i * 3 + 2] = c.b;

      lightPhases[i] = rand() * Math.PI * 2;
      lightSpeeds[i] = 1.8 + rand() * 2.8;
      lightSizes[i] = (compact ? 22 : 28) + rand() * 18;
      lightHeights[i] = u;
    }

    const fairyGeo = track(new THREE.BufferGeometry());
    fairyGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(lightPositions, 3)
    );
    fairyGeo.setAttribute('aColor', new THREE.BufferAttribute(lightColors, 3));
    fairyGeo.setAttribute('aPhase', new THREE.BufferAttribute(lightPhases, 1));
    fairyGeo.setAttribute('aSpeed', new THREE.BufferAttribute(lightSpeeds, 1));
    fairyGeo.setAttribute('aSize', new THREE.BufferAttribute(lightSizes, 1));
    fairyGeo.setAttribute(
      'aHeightNorm',
      new THREE.BufferAttribute(lightHeights, 1)
    );

    const fairyUniforms = {
      uTime: { value: 0 },
      uIgnite: { value: lit2026 ? 1.0 : 0.0 },
      uPixelRatio: { value: dpr },
    };

    const fairyMat = track(
      new THREE.ShaderMaterial({
        uniforms: fairyUniforms,
        vertexShader: `
          attribute vec3 aColor;
          attribute float aPhase;
          attribute float aSpeed;
          attribute float aSize;
          attribute float aHeightNorm;
          uniform float uTime;
          uniform float uIgnite;
          uniform float uPixelRatio;
          varying vec3 vColor;
          varying float vAlpha;

          void main() {
            vColor = aColor;
            float wave = smoothstep(aHeightNorm - 0.16, aHeightNorm + 0.05, uIgnite * 1.15);
            float twinkle = 0.55 + 0.45 * sin(uTime * aSpeed + aPhase);
            float baseGlow = mix(0.28, 1.0, wave);
            vAlpha = baseGlow * twinkle;

            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = aSize * uPixelRatio * (0.75 + 0.55 * wave) * (8.5 / max(-mvPosition.z, 1.0));
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vAlpha;

          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            if (d > 0.5) discard;
            float core = exp(-d * d * 42.0);
            float halo = exp(-d * d * 9.5) * 0.65;
            vec3 col = mix(vColor, vec3(1.0, 0.99, 0.92), core * 0.75);
            gl_FragColor = vec4(col, (core + halo) * vAlpha);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const fairyPoints = new THREE.Points(fairyGeo, fairyMat);
    treeRoot.add(fairyPoints);

    // ── 6. SCULPTED 3D CRYSTAL STAR TOPPER + VOLUMETRIC CORONA ────────────────
    const starGroup = new THREE.Group();
    starGroup.position.set(0, 6.08, 0);
    treeRoot.add(starGroup);

    const starShape = new THREE.Shape();
    const outerR = 0.44;
    const innerR = 0.17;
    for (let i = 0; i < 8; i++) {
      const a1 = (i / 8) * Math.PI * 2;
      const a2 = ((i + 0.5) / 8) * Math.PI * 2;
      const r1 = i % 2 === 0 ? outerR : outerR * 0.74;
      if (i === 0) starShape.moveTo(Math.cos(a1) * r1, Math.sin(a1) * r1);
      else starShape.lineTo(Math.cos(a1) * r1, Math.sin(a1) * r1);
      starShape.lineTo(Math.cos(a2) * innerR, Math.sin(a2) * innerR);
    }
    starShape.closePath();

    const starGeo = track(
      new THREE.ExtrudeGeometry(starShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.03,
        bevelSegments: 2,
      })
    );
    starGeo.center();
    const starMat = track(
      new THREE.MeshStandardMaterial({
        color: '#FFF4CE',
        metalness: 0.78,
        roughness: 0.14,
        emissive: '#F5C452',
        emissiveIntensity: lit2026 ? 1.1 : 0.38,
      })
    );
    const starMesh = new THREE.Mesh(starGeo, starMat);
    starGroup.add(starMesh);

    const starCoronaGeo = track(new THREE.PlaneGeometry(2.1, 2.1));
    const starCoronaMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: fairyUniforms.uTime,
          uIgnite: fairyUniforms.uIgnite,
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          uniform float uTime;
          uniform float uIgnite;
          void main() {
            vec2 p = (vUv - 0.5) * 2.0;
            float r = length(p);
            float halo = exp(-r * r * 5.2);
            float rayH = exp(-abs(p.y) * 16.0) * exp(-abs(p.x) * 2.4);
            float rayV = exp(-abs(p.x) * 16.0) * exp(-abs(p.y) * 2.4);
            float pulse = 0.85 + 0.15 * sin(uTime * 2.4);
            float strength = (halo * 0.6 + (rayH + rayV) * 0.7) * mix(0.32, 1.0, uIgnite) * pulse;
            vec3 col = mix(vec3(0.95, 0.82, 0.48), vec3(1.0, 0.97, 0.88), halo);
            gl_FragColor = vec4(col, strength);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const starCorona = new THREE.Mesh(starCoronaGeo, starCoronaMat);
    starGroup.add(starCorona);

    // ── 7. 4 GLOWING CRYSTAL MEMORY ORBS (2023..2026) ─────────────────────────
    const orbCoreMats: THREE.MeshStandardMaterial[] = [];
    const orbHaloMats: THREE.MeshBasicMaterial[] = [];
    const orbGlowTex = track(
      createRadialGlowTexture(
        'rgba(255, 240, 185, 0.85)',
        'rgba(244, 208, 138, 0.15)'
      )
    );

    ORB_WORLD_SPECS.forEach((spec) => {
      const grp = new THREE.Group();
      grp.position.copy(spec.pos);
      treeRoot.add(grp);

      const is2026 = spec.year === 2026;
      const cap = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.055, 0.065, 0.06, 14)),
        goldMat
      );
      cap.position.y = spec.radius + 0.02;
      grp.add(cap);

      const orbMat = track(
        new THREE.MeshStandardMaterial({
          color: is2026 && !lit2026 ? '#4C749E' : '#F4D08A',
          roughness: 0.12,
          metalness: 0.35,
          emissive: is2026 && !lit2026 ? '#1D3E63' : '#E09F38',
          emissiveIntensity: is2026 && !lit2026 ? 0.45 : 0.72,
          transparent: true,
          opacity: 0.92,
        })
      );
      orbCoreMats.push(orbMat);
      grp.add(
        new THREE.Mesh(
          track(new THREE.SphereGeometry(spec.radius, 24, 20)),
          orbMat
        )
      );

      const haloMat = track(
        new THREE.MeshBasicMaterial({
          map: orbGlowTex,
          color: is2026 && !lit2026 ? '#8AB4F8' : '#FFE4A3',
          transparent: true,
          opacity: is2026 && !lit2026 ? 0.38 : 0.65,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      orbHaloMats.push(haloMat);
      const haloSprite = new THREE.Mesh(
        track(new THREE.PlaneGeometry(spec.radius * 3.8, spec.radius * 3.8)),
        haloMat
      );
      haloSprite.position.z = 0.04;
      grp.add(haloSprite);
    });

    // ── 8. HERO CLICKABLE 3D VELVET GIFT BOX DIRECTLY AT TREE TRUNK ROOT ───────
    const heroGiftGroup = new THREE.Group();
    heroGiftGroup.position.set(GIFT_DROP_WORLD.x, 0.08, GIFT_DROP_WORLD.z);
    heroGiftGroup.rotation.y = -0.26;
    heroGiftGroup.scale.setScalar(boxPlaced ? 1 : 0.0001);
    heroGiftGroup.visible = boxPlaced;
    treeRoot.add(heroGiftGroup);

    const shadowTex = track(
      createRadialGlowTexture('rgba(4, 8, 7, 0.85)', 'rgba(4, 8, 7, 0.25)')
    );
    const giftShadow = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.26, 1.26)),
      track(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
        })
      )
    );
    giftShadow.rotation.x = -Math.PI / 2;
    giftShadow.position.y = 0.004;
    heroGiftGroup.add(giftShadow);

    // Subtle pulsing golden ring around the placed gift box inviting direct click
    const inviteRingMat = track(
      new THREE.MeshBasicMaterial({
        color: '#FFE599',
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const inviteRing = new THREE.Mesh(
      track(new THREE.RingGeometry(0.46, 0.56, 42)),
      inviteRingMat
    );
    inviteRing.rotation.x = -Math.PI / 2;
    inviteRing.position.y = 0.015;
    heroGiftGroup.add(inviteRing);

    const crimsonVelvetMat = track(
      new THREE.MeshStandardMaterial({
        color: '#A1162E',
        roughness: 0.58,
        metalness: 0.14,
        emissive: '#3B0510',
        emissiveIntensity: 0.35,
      })
    );
    const crimsonLidMat = track(
      new THREE.MeshStandardMaterial({
        color: '#C21D3A',
        roughness: 0.5,
        metalness: 0.18,
        emissive: '#4A0814',
        emissiveIntensity: 0.32,
      })
    );

    const boxW = 0.72;
    const boxH = 0.48;
    const boxD = 0.72;
    const giftBaseMesh = new THREE.Mesh(
      track(new THREE.BoxGeometry(boxW, boxH, boxD)),
      crimsonVelvetMat
    );
    giftBaseMesh.position.y = boxH * 0.5;
    heroGiftGroup.add(giftBaseMesh);

    const wrap1 = new THREE.Mesh(
      track(new THREE.BoxGeometry(boxW + 0.02, boxH + 0.01, 0.1)),
      goldMat
    );
    wrap1.position.y = boxH * 0.5;
    const wrap2 = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.1, boxH + 0.01, boxD + 0.02)),
      goldMat
    );
    wrap2.position.y = boxH * 0.5;
    heroGiftGroup.add(wrap1, wrap2);

    const giftLidGroup = new THREE.Group();
    giftLidGroup.position.set(0, boxH + 0.04, 0);
    heroGiftGroup.add(giftLidGroup);

    const lidMesh = new THREE.Mesh(
      track(new THREE.BoxGeometry(boxW + 0.07, 0.13, boxD + 0.07)),
      crimsonLidMat
    );
    giftLidGroup.add(lidMesh);

    const lidRib1 = new THREE.Mesh(
      track(new THREE.BoxGeometry(boxW + 0.09, 0.14, 0.11)),
      goldMat
    );
    const lidRib2 = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.11, 0.14, boxD + 0.09)),
      goldMat
    );
    giftLidGroup.add(lidRib1, lidRib2);

    const bowCenter = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.07, 16, 12)),
      goldMat
    );
    bowCenter.position.y = 0.11;
    giftLidGroup.add(bowCenter);

    const loopGeo = track(new THREE.TorusGeometry(0.12, 0.035, 10, 24));
    [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].forEach((rot) => {
      const loop = new THREE.Mesh(loopGeo, goldMat);
      loop.position.set(Math.cos(rot) * 0.12, 0.14, Math.sin(rot) * 0.12);
      loop.rotation.set(0.45, rot, 0.35);
      loop.scale.set(1.1, 0.85, 0.7);
      giftLidGroup.add(loop);
    });

    // Generous invisible raycast hit-collider covering the entire gift box + bow
    const giftCollider = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.98, 0.92, 0.98)),
      track(
        new THREE.MeshBasicMaterial({
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      )
    );
    giftCollider.position.y = 0.42;
    heroGiftGroup.add(giftCollider);

    const giftRaycastTargets = [
      giftCollider,
      giftBaseMesh,
      lidMesh,
      bowCenter,
    ];

    const giftAuraMat = track(
      new THREE.MeshBasicMaterial({
        map: orbGlowTex,
        color: '#F4D08A',
        transparent: true,
        opacity: boxPlaced ? 0.55 : 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const giftAura = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.9, 1.9)),
      giftAuraMat
    );
    giftAura.position.set(0, 0.36, 0.28);
    heroGiftGroup.add(giftAura);

    // ── 9. GOLDEN DROP SPARKLE BURST + 3D SNOWFALL ────────────────────────────
    const BURST_COUNT = 32;
    const burstPos = new Float32Array(BURST_COUNT * 3);
    const burstVel: THREE.Vector3[] = [];
    for (let i = 0; i < BURST_COUNT; i++) {
      const a = (i / BURST_COUNT) * Math.PI * 2;
      const spd = 0.65 + (i % 4) * 0.32;
      burstVel.push(
        new THREE.Vector3(
          Math.cos(a) * spd,
          0.55 + (i % 5) * 0.26,
          Math.sin(a) * spd
        )
      );
      burstPos[i * 3] = GIFT_DROP_WORLD.x;
      burstPos[i * 3 + 1] = 0.34;
      burstPos[i * 3 + 2] = GIFT_DROP_WORLD.z;
    }
    const burstGeo = track(new THREE.BufferGeometry());
    burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
    const burstMat = track(
      new THREE.PointsMaterial({
        color: '#FFE9A3',
        size: 0.16,
        map: orbGlowTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const burstPoints = new THREE.Points(burstGeo, burstMat);
    treeRoot.add(burstPoints);

    const SNOW_COUNT = 120;
    const snowPos = new Float32Array(SNOW_COUNT * 3);
    const snowSpeeds = new Float32Array(SNOW_COUNT);
    for (let i = 0; i < SNOW_COUNT; i++) {
      snowPos[i * 3] = (rand() - 0.5) * 11;
      snowPos[i * 3 + 1] = rand() * 7.2;
      snowPos[i * 3 + 2] = (rand() - 0.4) * 7.5;
      snowSpeeds[i] = 0.38 + rand() * 0.55;
    }
    const snowGeo = track(new THREE.BufferGeometry());
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snowMat = track(
      new THREE.PointsMaterial({
        color: '#DCEFFF',
        size: 0.11,
        map: orbGlowTex,
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const snowPoints = new THREE.Points(snowGeo, snowMat);
    scene.add(snowPoints);

    // ── FREE 360° DRAG-TO-ROTATE WITH MOMENTUM + DIRECT RAYCASTED GIFT CLICK ──
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let rotY = 0;
    let rotVelocity = 0;
    let targetTilt = 0.04;
    let currentTilt = 0.04;
    let activePointerId: number | null = null;
    let lastClientX = 0;
    let lastClientY = 0;
    let downClientX = 0;
    let downClientY = 0;
    let dragMoved = false;
    let hoveredByRaycast = false;

    const testGiftRaycast = (clientX: number, clientY: number) => {
      if (!stateRef.current.boxPlaced || !stateRef.current.giftReady) return false;
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(giftRaycastTargets, false);
      return hits.length > 0;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (staticMode) return;
      activePointerId = e.pointerId;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      downClientX = e.clientX;
      downClientY = e.clientY;
      dragMoved = false;
      rotVelocity = 0;
      setIsDragging(true);
      try {
        container.setPointerCapture(e.pointerId);
      } catch {
        // ignore capture issues
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (staticMode) return;
      if (activePointerId === e.pointerId) {
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        lastClientX = e.clientX;
        lastClientY = e.clientY;

        if (Math.hypot(e.clientX - downClientX, e.clientY - downClientY) > 6) {
          dragMoved = true;
        }
        const deltaRot = dx * 0.0095;
        rotY += deltaRot;
        rotVelocity = deltaRot * 46;
        targetTilt = THREE.MathUtils.clamp(
          targetTilt + dy * 0.0032,
          -0.16,
          0.3
        );
      } else {
        const hit = testGiftRaycast(e.clientX, e.clientY);
        if (hit !== hoveredByRaycast) {
          hoveredByRaycast = hit;
          setLocalGiftHover(hit);
          onGiftHoverRef.current?.(hit);
        }
      }
    };

    const finishPointer = (e: PointerEvent, allowClick: boolean) => {
      if (activePointerId !== e.pointerId) return;
      activePointerId = null;
      setIsDragging(false);
      try {
        if (container.hasPointerCapture(e.pointerId)) {
          container.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }
      if (allowClick && !dragMoved && testGiftRaycast(e.clientX, e.clientY)) {
        onGiftClickRef.current?.();
      }
    };

    const handlePointerUp = (e: PointerEvent) => finishPointer(e, true);
    const handlePointerCancel = (e: PointerEvent) => finishPointer(e, false);
    const handlePointerLeave = () => {
      if (hoveredByRaycast) {
        hoveredByRaycast = false;
        setLocalGiftHover(false);
        onGiftHoverRef.current?.(false);
      }
    };

    if (!staticMode) {
      container.addEventListener('pointerdown', handlePointerDown);
      container.addEventListener('pointermove', handlePointerMove, {
        passive: true,
      });
      container.addEventListener('pointerup', handlePointerUp);
      container.addEventListener('pointercancel', handlePointerCancel);
      container.addEventListener('pointerleave', handlePointerLeave);
    }

    // ── PROJECTED 2D ANCHOR EMITTER (WITH 360° BACK-SIDE DEPTH OCCLUSION) ────
    const tmpVec = new THREE.Vector3();
    const camSpaceVec = new THREE.Vector3();
    let lastAnchorKey = '';

    const projectAnchors = (w: number, h: number, force = false) => {
      if (!onAnchorsRef.current) return;
      const project = (worldPt: THREE.Vector3) => {
        tmpVec.copy(worldPt).applyMatrix4(treeRoot.matrixWorld);
        camSpaceVec.copy(tmpVec).applyMatrix4(camera.matrixWorldInverse);
        const depth = -camSpaceVec.z; // >0 in front of camera
        tmpVec.project(camera);
        return {
          x: (tmpVec.x * 0.5 + 0.5) * w,
          y: (-tmpVec.y * 0.5 + 0.5) * h,
          camDist: depth,
        };
      };

      // Distance to tree center in camera space
      const centerCamDist = -tmpVec
        .set(0, 2.75, 0)
        .applyMatrix4(treeRoot.matrixWorld)
        .applyMatrix4(camera.matrixWorldInverse).z;

      const orbs = ORB_WORLD_SPECS.map((s) => {
        const p = project(s.pos);
        // Orbs nearer camera than tree center stay crisp; orbs spun behind fade smoothly!
        const relFront = centerCamDist - p.camDist;
        const depthOpacity = THREE.MathUtils.clamp(
          THREE.MathUtils.smoothstep(relFront, -0.22, 0.35),
          0.18,
          1.0
        );
        return {
          year: s.year,
          x: p.x,
          y: p.y,
          visible: depthOpacity > 0.35,
          depthOpacity,
        };
      });

      const santaStop = project(SANTA_STOP_WORLD);
      const giftDrop = project(GIFT_DROP_WORLD);
      const floorRef = project(FLOOR_REF_WORLD);
      const floorTopRef = project(FLOOR_TOP_REF_WORLD);
      const scalePx = Math.abs(floorRef.y - floorTopRef.y);

      const sig = `${Math.round(rotY * 100)}_${Math.round(currentTilt * 100)}_${Math.round(
        giftDrop.x
      )}_${Math.round(orbs[0].x)}_${Math.round(scalePx)}_${w}_${h}`;
      if (!force && sig === lastAnchorKey) return;
      lastAnchorKey = sig;

      onAnchorsRef.current({
        orbs,
        santaStop: { x: santaStop.x, y: santaStop.y },
        giftDrop: { x: giftDrop.x, y: giftDrop.y },
        floorY: floorRef.y,
        scalePx,
      });
    };

    // ── STATIC MODE SNAPSHOT ──────────────────────────────────────────────────
    if (staticMode) {
      starCorona.lookAt(camera.position);
      treeRoot.updateMatrixWorld(true);
      projectAnchors(width, height, true);
      renderer.render(scene, camera);
      const dataUrl = renderer.domElement.toDataURL('image/png');
      setStaticFallbackImg(dataUrl);
      renderer.dispose();
      disposables.forEach((d) => d.dispose());
      return;
    }

    // ── LIVE 60FPS ANIMATION LOOP ─────────────────────────────────────────────
    let rafId = 0;
    let curW = width;
    let curH = height;
    let igniteVal = stateRef.current.lit2026 ? 1.0 : 0.0;
    let giftBounceClock = stateRef.current.boxPlaced ? 1.0 : 0.0;
    let prevBoxPlaced = stateRef.current.boxPlaced;
    let burstAge = -1;
    let prevTime = performance.now();
    let isPageHidden = typeof document !== 'undefined' && document.hidden;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const handleVisibilityChange = () => {
      isPageHidden = document.hidden;
      if (!isPageHidden) {
        prevTime = performance.now();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nw = Math.max(Math.round(entry.contentRect.width), 200);
        const nh = Math.max(Math.round(entry.contentRect.height), 200);
        if (nw !== curW || nh !== curH) {
          curW = nw;
          curH = nh;
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh, false);
          projectAnchors(nw, nh, true);
        }
      }
    });
    resizeObserver.observe(container);

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      if (isPageHidden) {
        prevTime = now;
        return;
      }
      const dt = Math.min(0.05, (now - prevTime) * 0.001);
      prevTime = now;
      const elapsed = now * 0.001;

      const s = stateRef.current;

      const targetIgnite = s.lit2026 ? 1.0 : 0.0;
      igniteVal = THREE.MathUtils.lerp(
        igniteVal,
        targetIgnite,
        Math.min(1, dt * 3.1)
      );
      fairyUniforms.uTime.value = prefersReducedMotion ? elapsed * 0.15 : elapsed;
      fairyUniforms.uIgnite.value = igniteVal;

      treeCoreWarmLight.intensity = THREE.MathUtils.lerp(1.6, 5.2, igniteVal);
      skirtGiftLight.intensity = THREE.MathUtils.lerp(1.0, 3.2, igniteVal);
      floorGlowMat.opacity = THREE.MathUtils.lerp(0.35, 0.82, igniteVal);
      starMat.emissiveIntensity = THREE.MathUtils.lerp(0.38, 1.25, igniteVal);

      const orb2026Mat = orbCoreMats[3];
      const orb2026Halo = orbHaloMats[3];
      if (orb2026Mat && orb2026Halo) {
        orb2026Mat.color.lerpColors(ORB_COOL_COLOR, ORB_GOLD_COLOR, igniteVal);
        orb2026Mat.emissive.lerpColors(ORB_COOL_EMISSIVE, ORB_GOLD_EMISSIVE, igniteVal);
        orb2026Halo.color.lerpColors(ORB_COOL_HALO, ORB_GOLD_HALO, igniteVal);
        orb2026Halo.opacity = THREE.MathUtils.lerp(0.38, 0.78, igniteVal);
      }

      if (s.boxPlaced && !prevBoxPlaced) {
        giftBounceClock = 0;
        burstAge = 0;
      }
      prevBoxPlaced = s.boxPlaced;

      const effectiveHover = s.giftHovered || hoveredByRaycast;

      if (s.boxPlaced) {
        heroGiftGroup.visible = true;
        giftBounceClock = Math.min(1, giftBounceClock + dt * 1.9);
        const t = giftBounceClock;
        const spring =
          t < 1 ? 1 - Math.exp(-6.2 * t) * Math.cos(t * 11.5) : 1;
        const hoverScale = effectiveHover ? 1.07 : 1.0;
        const finalScale = THREE.MathUtils.clamp(spring, 0.001, 1.18) * hoverScale;
        heroGiftGroup.scale.setScalar(finalScale);
        heroGiftGroup.position.y =
          0.08 + (t < 0.35 ? (1 - t / 0.35) * 0.32 : 0);

        // Lid invitation wiggle + hover lift
        const idleNudge = s.giftReady ? Math.max(0, Math.sin(elapsed * 2.8)) * 0.02 : 0;
        const targetLidY =
          boxH + 0.04 + (effectiveHover ? 0.085 : idleNudge);
        const targetLidRot = effectiveHover
          ? -0.12
          : s.giftReady
            ? Math.sin(elapsed * 2.8) * 0.025
            : 0;
        giftLidGroup.position.y = THREE.MathUtils.lerp(
          giftLidGroup.position.y,
          targetLidY,
          Math.min(1, dt * 10)
        );
        giftLidGroup.rotation.z = THREE.MathUtils.lerp(
          giftLidGroup.rotation.z,
          targetLidRot,
          Math.min(1, dt * 10)
        );
        giftAuraMat.opacity = effectiveHover
          ? 0.92
          : s.giftReady
            ? 0.52 + 0.18 * Math.sin(elapsed * 3.0)
            : 0.42;

        if (s.giftReady) {
          const ringPulse = (elapsed * 0.9) % 1;
          inviteRing.scale.setScalar(0.95 + ringPulse * 0.45);
          inviteRingMat.opacity = (effectiveHover ? 0.78 : 0.48) * (1 - ringPulse);
        } else {
          inviteRingMat.opacity = 0;
        }
      } else {
        heroGiftGroup.visible = false;
        giftAuraMat.opacity = 0;
        inviteRingMat.opacity = 0;
      }

      if (burstAge >= 0) {
        burstAge += dt;
        const posAttr = burstGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < BURST_COUNT; i++) {
          const v = burstVel[i];
          posAttr.setXYZ(
            i,
            GIFT_DROP_WORLD.x + v.x * burstAge,
            0.3 + v.y * burstAge - 0.9 * burstAge * burstAge,
            GIFT_DROP_WORLD.z + v.z * burstAge
          );
        }
        posAttr.needsUpdate = true;
        burstMat.opacity = Math.max(0, 1 - burstAge * 1.15);
        if (burstAge > 1.0) burstAge = -1;
      } else {
        burstMat.opacity = 0;
      }

      if (!prefersReducedMotion) {
        const snowAttr = snowGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < SNOW_COUNT; i++) {
          let ny = snowAttr.getY(i) - snowSpeeds[i] * dt;
          const nx = snowAttr.getX(i) + Math.sin(elapsed * 0.7 + i) * 0.003;
          if (ny < 0) ny = 7.2;
          snowAttr.setXY(i, nx, ny);
        }
        snowAttr.needsUpdate = true;
      }

      // Free 360 inertia when not dragging; smooth front alignment only during Santa delivery choreography!
      if (activePointerId === null) {
        if (s.deliveryActive) {
          const nearestFront =
            Math.round(rotY / (Math.PI * 2)) * (Math.PI * 2);
          rotY = THREE.MathUtils.lerp(rotY, nearestFront, Math.min(1, dt * 4.2));
          rotVelocity *= 0.8;
          targetTilt = THREE.MathUtils.lerp(targetTilt, 0.04, Math.min(1, dt * 4));
        } else if (Math.abs(rotVelocity) > 0.001) {
          rotY += rotVelocity * dt;
          rotVelocity *= Math.pow(0.045, dt);
        }
      }

      currentTilt = THREE.MathUtils.lerp(
        currentTilt,
        targetTilt,
        Math.min(1, dt * 8)
      );
      camera.position.set(
        0,
        3.05 + currentTilt * 3.8,
        baseDist - Math.abs(currentTilt) * 0.8
      );
      camera.lookAt(lookTarget);

      treeRoot.rotation.y = rotY;
      starMesh.rotation.y = prefersReducedMotion ? 0.35 : elapsed * 0.45;
      starCorona.lookAt(camera.position);
      giftAura.lookAt(camera.position);

      treeRoot.updateMatrixWorld(true);
      projectAnchors(curW, curH);

      renderer.render(scene, camera);
    };

    treeRoot.updateMatrixWorld(true);
    projectAnchors(width, height, true);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resizeObserver.disconnect();
      if (!staticMode) {
        container.removeEventListener('pointerdown', handlePointerDown);
        container.removeEventListener('pointermove', handlePointerMove);
        container.removeEventListener('pointerup', handlePointerUp);
        container.removeEventListener('pointercancel', handlePointerCancel);
        container.removeEventListener('pointerleave', handlePointerLeave);
      }
      renderer.dispose();
      disposables.forEach((d) => d.dispose());
    };
  }, [staticMode, compact]);

  if (webglFailed) {
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center select-none">
        <svg
          viewBox="0 0 260 320"
          className="w-full h-full max-h-[340px]"
          fill="none"
          aria-label="Cây thông Giáng Sinh"
        >
          <ellipse cx="130" cy="278" rx="82" ry="18" fill="#6F1020" stroke="#D9A44E" strokeWidth="1.5" />
          <rect x="119" y="236" width="22" height="42" rx="4" fill="#462518" />
          <path d="M130 92L52 246H208L130 92Z" fill="#0B3328" stroke="#1E604B" strokeWidth="1.5" />
          <path d="M130 58L66 190H194L130 58Z" fill="#0F4637" stroke="#25735B" strokeWidth="1.5" />
          <path d="M130 30L84 134H176L130 30Z" fill="#145845" stroke="#2D8569" strokeWidth="1.5" />
          <path
            d="M130 10L135 22L148 22L138 30L142 42L130 34L118 42L122 30L112 22L125 22Z"
            fill={lit2026 ? '#FFF2C7' : '#D9A44E'}
          />
          {boxPlaced && (
            <g
              role={giftReady ? 'button' : undefined}
              tabIndex={giftReady ? 0 : undefined}
              aria-label={giftReady ? 'Mở hộp quà dưới gốc cây' : undefined}
              onClick={() => giftReady && onGiftClick?.()}
              onKeyDown={(e) => {
                if (giftReady && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onGiftClick?.();
                }
              }}
              className={giftReady ? 'cursor-pointer' : undefined}
            >
              <rect x="136" y="240" width="38" height="32" rx="4" fill="#9E1F34" stroke="#F4D08A" strokeWidth="1.8" />
              <rect x="133" y="233" width="44" height="9" rx="2.5" fill="#B8263F" stroke="#F4D08A" strokeWidth="1.6" />
              <path d="M155 233V272M136 254H174" stroke="#F4D08A" strokeWidth="3" />
            </g>
          )}
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        touchAction: staticMode ? 'auto' : 'pan-y',
        cursor: staticMode
          ? 'default'
          : localGiftHover && giftReady
            ? 'pointer'
            : isDragging
              ? 'grabbing'
              : 'grab',
      }}
      className="relative w-full h-full select-none"
    >
      {staticMode && staticFallbackImg && (
        <img
          src={staticFallbackImg}
          alt="Cây thông Noel 3D pha lê"
          className="w-full h-full object-contain pointer-events-none"
        />
      )}
    </div>
  );
};
