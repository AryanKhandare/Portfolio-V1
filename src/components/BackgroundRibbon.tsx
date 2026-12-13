import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useViewportPresence } from '../lib/useNearViewport';

interface BackgroundRibbonProps {
  pathType?: 'hero' | 'about' | 'projects' | 'techstack' | 'experience';
  className?: string;
}

const RIBBON_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aSpinePos;

  uniform float uTime;
  uniform float uProgress;
  uniform vec2 uPointerWorld;
  uniform float uPointerStrength;

  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec2 vUv;
  varying float vTipGlow;

  void main() {
    vUv = uv;

    // 1. Progressive scroll reveal with crisp hemispherical dome cap at growing tip
    float tipSpan = 0.018;
    float tipFactor = clamp((uProgress - uv.x) / tipSpan, 0.0, 1.0);
    float tipDome = sqrt(smoothstep(0.0, 1.0, tipFactor));

    float startFactor = clamp(uv.x / 0.014, 0.0, 1.0);
    float startDome = sqrt(smoothstep(0.0, 1.0, startFactor));

    float capScale = tipDome * startDome;

    // 2. Smooth idle organic wave travelling along the spline centerline
    vec3 displacedSpine = aSpinePos;
    float wavePhase = uv.x * 7.5 - uTime * 1.1;
    displacedSpine.y += sin(wavePhase) * 0.14;
    displacedSpine.z += cos(wavePhase * 0.85) * 0.18;

    // 3. Interactive cursor field: gently flexes nearby spline segments in 3D
    vec2 toSpine = displacedSpine.xy - uPointerWorld;
    float distSq = dot(toSpine, toSpine);
    float influence = exp(-distSq * 0.18) * uPointerStrength;
    vec2 pushDir = distSq > 0.0001 ? normalize(toSpine) : vec2(0.0, 1.0);
    displacedSpine.xy += pushDir * influence * 0.9;
    displacedSpine.z += influence * 0.8;

    // Preserve circular cross-section by scaling radial vector from spline centerline
    vec3 radialOffset = (position - aSpinePos) * capScale;
    vec3 finalPos = displacedSpine + radialOffset;

    // Leading-tip energy highlight while drawing on scroll
    vTipGlow = smoothstep(max(0.0, uProgress - 0.10), uProgress, uv.x) * step(0.02, uProgress);

    vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
    vViewPos = -mvPosition.xyz;
    vNormalView = normalize(normalMatrix * normal);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const RIBBON_FRAGMENT_SHADER = /* glsl */ `
  uniform float uProgress;
  uniform float uOpacity;

  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec2 vUv;
  varying float vTipGlow;

  void main() {
    if (uProgress <= 0.004 || vUv.x > uProgress) {
      discard;
    }

    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPos);

    // Sculptural studio key, fill, and Fresnel rim lighting (Lusion cobalt blue palette)
    vec3 keyDir = normalize(vec3(0.45, 0.85, 0.75));
    vec3 fillDir = normalize(vec3(-0.7, -0.35, 0.5));

    float keyDiff = max(dot(N, keyDir), 0.0);
    float wrapDiff = clamp(dot(N, keyDir) * 0.5 + 0.5, 0.0, 1.0);
    float fillDiff = max(dot(N, fillDir), 0.0);

    vec3 deepShadow = vec3(0.032, 0.072, 0.44);
    vec3 baseCobalt = vec3(0.102, 0.184, 0.984);
    vec3 litCobalt  = vec3(0.30, 0.49, 1.0);
    vec3 rimGlow    = vec3(0.45, 0.70, 1.0);

    vec3 color = mix(deepShadow, baseCobalt, smoothstep(0.05, 0.72, wrapDiff));
    color = mix(color, litCobalt, pow(keyDiff, 1.55) * 0.62);
    color += baseCobalt * fillDiff * 0.24;

    // Crisp Fresnel rim separation so self-crossing 3D loops pop against #070709
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.65);
    color += rimGlow * fresnel * 0.45;

    // Subtle specular crest along rounded bends
    vec3 H = normalize(keyDir + V);
    float spec = pow(max(dot(N, H), 0.0), 26.0);
    color += vec3(0.68, 0.82, 1.0) * spec * 0.28;

    // Subtle leading-tip luminance during scroll draw
    color += rimGlow * vTipGlow * 0.30;

    gl_FragColor = vec4(color, uOpacity);
  }
`;

function buildSplineTubeGeometry(): THREE.TubeGeometry {
  const controlPoints = [
    new THREE.Vector3(-8.4, 7.0, -1.6),
    new THREE.Vector3(-4.8, 3.8, -0.9),
    new THREE.Vector3(-3.0, -2.4, -1.35), // descends cleanly behind front crossover
    new THREE.Vector3(-6.2, -2.0, 0.05),
    new THREE.Vector3(-6.3, 0.75, 0.95),
    new THREE.Vector3(-2.6, 1.95, 1.45),  // crosses smoothly in front in 3D space (Lusion loop)
    new THREE.Vector3(2.0, 0.15, 0.35),
    new THREE.Vector3(5.8, -2.35, 0.85),
    new THREE.Vector3(9.6, -6.5, 0.25),
  ];

  const curve = new THREE.CatmullRomCurve3(controlPoints, false, 'centripetal', 0.5);
  const tubularSegments = 380;
  const radialSegments = 28;
  const radius = 0.40;

  const tubeGeo = new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);

  // Store exact centerline spine point per vertex for radial dome-taper & centerline bending
  const posAttr = tubeGeo.attributes.position;
  const uvAttr = tubeGeo.attributes.uv;
  const spinePositions = new Float32Array(posAttr.count * 3);
  const tempPoint = new THREE.Vector3();

  for (let i = 0; i < posAttr.count; i++) {
    const u = THREE.MathUtils.clamp(uvAttr.getX(i), 0, 1);
    curve.getPointAt(u, tempPoint);
    spinePositions[i * 3] = tempPoint.x;
    spinePositions[i * 3 + 1] = tempPoint.y;
    spinePositions[i * 3 + 2] = tempPoint.z;
  }

  tubeGeo.setAttribute('aSpinePos', new THREE.BufferAttribute(spinePositions, 3));
  return tubeGeo;
}

interface TubularSplineMeshProps {
  sectionRef: React.RefObject<HTMLDivElement | null>;
  pointerNdcRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
}

const TubularSplineMesh: React.FC<TubularSplineMeshProps> = ({
  sectionRef,
  pointerNdcRef,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { viewport } = useThree();
  const [geometry, setGeometry] = useState<THREE.TubeGeometry | null>(null);

  const smoothedProgress = useRef(0);
  const smoothedScrollY = useRef(0);
  const pointerWorld = useRef(new THREE.Vector2(0, 0));
  const pointerStrength = useRef(0);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uOpacity: { value: 0 },
      uPointerWorld: { value: new THREE.Vector2(0, 0) },
      uPointerStrength: { value: 0 },
    }),
    []
  );

  // StrictMode-safe geometry lifecycle
  useEffect(() => {
    const geo = buildSplineTubeGeometry();
    setGeometry(geo);
    return () => {
      geo.dispose();
    };
  }, []);

  const responsiveScale = useMemo(() => {
    const scaleByWidth = viewport.width / 13.5;
    const scaleByHeight = viewport.height / 11.5;
    return THREE.MathUtils.clamp(Math.min(scaleByWidth, scaleByHeight), 0.48, 1.15);
  }, [viewport.width, viewport.height]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    // Measure live section scroll progress directly from layout bounds (syncs cleanly with Lenis)
    let sProgress = smoothedScrollY.current;
    const el = sectionRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      sProgress = THREE.MathUtils.clamp((vh - rect.top) / (vh + rect.height), 0, 1);
    }

    // Reveal smoothly from section entry (0.06) through deep scroll (0.58)
    const rawDraw = THREE.MathUtils.clamp((sProgress - 0.05) / 0.50, 0, 1);
    const easedDraw = rawDraw * rawDraw * (3 - 2 * rawDraw);

    const dampFactor = 1 - Math.exp(-dt * 6.0);
    smoothedProgress.current = THREE.MathUtils.lerp(smoothedProgress.current, easedDraw, dampFactor);
    smoothedScrollY.current = THREE.MathUtils.lerp(smoothedScrollY.current, sProgress, dampFactor);

    // Map cursor NDC (-1..1) into scaled spline space
    const targetWorldX = (pointerNdcRef.current.x * viewport.width * 0.5) / responsiveScale;
    const targetWorldY = (pointerNdcRef.current.y * viewport.height * 0.5) / responsiveScale;
    const pointerLerp = 1 - Math.exp(-dt * 6.5);

    pointerWorld.current.x = THREE.MathUtils.lerp(pointerWorld.current.x, targetWorldX, pointerLerp);
    pointerWorld.current.y = THREE.MathUtils.lerp(pointerWorld.current.y, targetWorldY, pointerLerp);
    pointerStrength.current = THREE.MathUtils.lerp(
      pointerStrength.current,
      pointerNdcRef.current.active ? 1.0 : 0.0,
      1 - Math.exp(-dt * 4.5)
    );

    const u = materialRef.current ? materialRef.current.uniforms : uniforms;
    u.uTime.value = state.clock.getElapsedTime();
    u.uProgress.value = smoothedProgress.current;
    u.uOpacity.value = THREE.MathUtils.smoothstep(smoothedProgress.current, 0.01, 0.07);
    u.uPointerWorld.value.copy(pointerWorld.current);
    u.uPointerStrength.value = pointerStrength.current;

    if (el) {
      el.dataset.progress = smoothedProgress.current.toFixed(3);
    }

    if (groupRef.current) {
      const scrollTilt = (smoothedScrollY.current - 0.5) * 0.22;
      const targetRotX = scrollTilt + pointerNdcRef.current.y * 0.08 * pointerStrength.current;
      const targetRotY =
        -pointerNdcRef.current.x * 0.1 * pointerStrength.current + (smoothedScrollY.current - 0.5) * 0.14;
      const targetPosY = (0.5 - smoothedScrollY.current) * 0.9;

      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, pointerLerp);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, pointerLerp);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetPosY, dampFactor);
    }
  });

  if (!geometry) return null;

  return (
    <group ref={groupRef} scale={responsiveScale}>
      <mesh geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={materialRef}
          vertexShader={RIBBON_VERTEX_SHADER}
          fragmentShader={RIBBON_FRAGMENT_SHADER}
          uniforms={uniforms}
          transparent
          depthWrite
          depthTest
        />
      </mesh>
    </group>
  );
};

export const BackgroundRibbon: React.FC<BackgroundRibbonProps> = ({
  className = 'absolute inset-0 w-full h-full pointer-events-none overflow-hidden z-0',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { isNear, isVisible } = useViewportPresence(containerRef, '600px 0px');
  const pointerNdcRef = useRef({ x: 0, y: 0, active: false });

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;

      if (!inside) {
        pointerNdcRef.current.active = false;
        return;
      }

      const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointerNdcRef.current = { x: ndcX, y: ndcY, active: true };
    };

    const handlePointerLeave = () => {
      pointerNdcRef.current.active = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={className}
      data-near={String(isNear)}
      data-visible={String(isVisible)}
      aria-hidden="true"
    >
      {/* Subtle cobalt ambient wash behind the 3D tubular spline */}
      <div
        className="absolute inset-0 pointer-events-none opacity-45"
        style={{
          background:
            'radial-gradient(ellipse 65% 45% at 32% 48%, rgba(26, 47, 251, 0.16), transparent 70%)',
        }}
      />

      {isNear && (
        <Canvas
          camera={{ position: [0, 0, 13], fov: 42, near: 0.1, far: 100 }}
          dpr={[1, 1.75]}
          frameloop={isVisible ? 'always' : 'demand'}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
        >
          <TubularSplineMesh
            sectionRef={containerRef}
            pointerNdcRef={pointerNdcRef}
          />
        </Canvas>
      )}
    </div>
  );
};

export default BackgroundRibbon;
