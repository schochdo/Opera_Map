import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { GLOBE_RADIUS, Globe } from './components/Globe';
import { CartographicLabelsRenderer } from './components/CartographicLabels';
import { OperaUIOverlay } from './components/OperaUIOverlay';
import { useOperaStore } from './store/useOperaStore';
import { latLongToVector3 } from './components/GlobeLandmark';

const CameraRig: React.FC<{ controlsRef: React.RefObject<OrbitControlsImpl> }> = ({ controlsRef }) => {
  const cameraTarget = useOperaStore((state) => state.cameraTarget);
  const isAnimating = useOperaStore((state) => state.isAnimatingCamera);
  const stopCameraAnimation = useOperaStore((state) => state.stopCameraAnimation);
  const selectedHouseId = useOperaStore((state) => state.selectedHouseId);
  const headlightRef = useRef<THREE.DirectionalLight>(null);
  const currentOffsetRef = useRef(0);
  const isInitializedRef = useRef(false);

  useFrame(({ camera, scene, size }) => {
    if (typeof window !== 'undefined') {
      (window as any).__threeCamera = camera;
      (window as any).__threeScene = scene;
      (window as any).__controls = controlsRef.current;
      (window as any).__useOperaStore = useOperaStore;
    }
    // Keep headlight strictly locked to camera position pointing at the globe center:
    // Guarantees whatever country or hemisphere the user is viewing is ALWAYS in 100% full, radiant daylight
    // Completely eliminates any dark side or "night mode" on the Earth
    if (headlightRef.current) {
      headlightRef.current.position.copy(camera.position);
    }

    // Centering the Globe in Available Visible Viewport:
    // When the right dossier panel is open, both panels flank the screen, so the globe centers in the middle of the screen (offset = 0).
    // When the dossier is closed, the globe centers in the right ~2/3 of the screen.
    const isMobile = size.width < 1024;
    const isRightPanelOpen = Boolean(selectedHouseId);
    const leftPanelWidth = Math.min(size.width * 0.28, 420);
    const targetOffset = isMobile ? 0 : (isRightPanelOpen ? 0 : -Math.round(leftPanelWidth * 0.5));

    if (!isInitializedRef.current) {
      // Immediately set the offset on initial page load (prevents the globe from flying in / swooping across the screen)
      currentOffsetRef.current = targetOffset;
      isInitializedRef.current = true;
    } else {
      // Smoothly glide only when opening or closing the dossier
      currentOffsetRef.current = THREE.MathUtils.lerp(currentOffsetRef.current, targetOffset, 0.08);
    }

    if (camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(currentOffsetRef.current) > 0.5) {
        camera.setViewOffset(
          size.width,
          size.height,
          currentOffsetRef.current,
          0,
          size.width,
          size.height
        );
      } else if (camera.view !== null && camera.view.enabled) {
        camera.clearViewOffset();
      }
    }

    // Dynamically scale rotation/pan speed based on zoom distance to prevent high speed when zoomed in
    if (controlsRef.current) {
      // Ensure controls target is strictly locked to center of the globe (0, 0, 0)
      controlsRef.current.target.set(0, 0, 0);

      const dist = camera.position.length();
      // Near surface (dist ~3.45–4.5): gentle controlled rotation speed
      // Far surface (dist ~8.5): full orbit speed
      const factor = THREE.MathUtils.clamp((dist - 3.2) / 5.5, 0.09, 1.0);
      controlsRef.current.rotateSpeed = 0.38 * factor;
    }

    if (isAnimating) {
      if (controlsRef.current) {
        controlsRef.current.enableDamping = false;
      }

      // Exact unit direction vector pointing to the selected landmark
      const targetDir = latLongToVector3(
        cameraTarget.lat,
        cameraTarget.lng,
        1.0
      ).normalize();

      const currPos = camera.position;
      const currDist = currPos.length();
      const currDir = currPos.clone().normalize();

      const angle = currDir.angleTo(targetDir);
      // Maintain comfortable close inspection viewing zoom between 4.2 and 5.1
      const targetDist = THREE.MathUtils.clamp(currDist, 4.2, 5.1);
      const distDiff = Math.abs(currDist - targetDist);

      if (angle < 0.003 && distDiff < 0.02) {
        camera.position.copy(targetDir.multiplyScalar(targetDist));
        camera.lookAt(0, 0, 0);
        if (controlsRef.current) {
          controlsRef.current.enableDamping = true;
          controlsRef.current.update();
        }
        stopCameraAnimation();
      } else {
        // Spherical great-circle arc rotation around globe (prevents passing through center)
        const q = new THREE.Quaternion().setFromUnitVectors(currDir, targetDir);
        const stepQ = new THREE.Quaternion().slerp(q, 0.075);
        const nextDir = currDir.applyQuaternion(stepQ).normalize();
        const nextDist = THREE.MathUtils.lerp(currDist, targetDist, 0.075);

        camera.position.copy(nextDir.multiplyScalar(nextDist));
        camera.lookAt(0, 0, 0);

        if (controlsRef.current) {
          controlsRef.current.update();
        }
      }
    }
  });

  return (
    <directionalLight
      ref={headlightRef}
      intensity={0.95}
      color="#f8f9fc"
    />
  );
};

export const App: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const labelCanvasRef = useRef<HTMLCanvasElement>(null);
  const livePinPositionsRef = useRef<Map<string, THREE.Vector3>>(new Map());
  const stopCameraAnimation = useOperaStore((state) => state.stopCameraAnimation);
  const stopAutoRotate = useOperaStore((state) => state.stopAutoRotate);
  const isAutoRotating = useOperaStore((state) => state.isAutoRotating);
  const setSelectedHouse = useOperaStore((state) => state.setSelectedHouse);
  const isLandLoaded = useOperaStore((state) => state.isLandLoaded);

  if (typeof window !== 'undefined') {
    (window as any).__operaStore = useOperaStore;
  }

  return (
    <div className="relative h-screen h-[100dvh] w-screen overflow-hidden bg-[#090f18] font-serif select-none">
      {/* INITIAL ATLAS MATERIALIZATION INDICATOR */}
      {!isLandLoaded && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center transition-opacity duration-500">
          <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-[#0a121e]/90 border border-amber-500/50 shadow-2xl backdrop-blur-md">
            <span className="inline-block w-3.5 h-3.5 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
            <span className="font-cinzel text-xs tracking-wider text-amber-200 uppercase font-semibold">
              Illuminating Global Theatres & Cartography...
            </span>
          </div>
        </div>
      )}
      {/* LUMINOUS, REFINED THEATRICAL GALLERY BACKDROP (Darker Celestial Midnight Sky) */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 80% at 50% 45%, rgba(18, 32, 54, 0.96) 0%, rgba(9, 16, 28, 0.98) 65%, rgba(4, 7, 13, 1) 100%)',
        }}
      />

      {/* 3D WEBGL CANVASCENE */}
      <div className="absolute inset-0 z-0">
        <Canvas
          camera={{ position: [4.54, 5.20, -1.13], fov: 42 }}
          gl={{
            antialias: true,
            alpha: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 0.96,
          }}
          onPointerMissed={() => {
            setSelectedHouse(null);
          }}
        >
          {/* Subtle distant starlight in deep space */}
          <Stars radius={55} depth={45} count={1400} factor={2.5} saturation={0} fade speed={0.4} />

          {/* GALLERY-NEUTRAL CARTOGRAPHIC LIGHTING RIG — Matte alabaster clarity without white glare or warm brown cast */}
          <ambientLight intensity={0.7} color="#eef2f8" />

          {/* Neutral Top Key Light */}
          <directionalLight
            position={[0, 16, 4]}
            intensity={0.45}
            color="#fffdf9"
          />

          {/* Subtle Cool Bottom Fill Light */}
          <directionalLight
            position={[0, -16, 4]}
            intensity={0.35}
            color="#c8d8ec"
          />

          {/* Balanced East/West Cross-Lights (Soft edge illumination when spinning) */}
          <directionalLight
            position={[16, 0, -6]}
            intensity={0.35}
            color="#e4ecf6"
          />
          <directionalLight
            position={[-16, 0, -6]}
            intensity={0.35}
            color="#e4ecf6"
          />

          {/* 3D Globe */}
          <Globe livePinPositionsRef={livePinPositionsRef} />

          {/* Orbit Controls (Smooth inertia, distance-scaled speed) */}
          <OrbitControls
            ref={controlsRef}
            enablePan={false}
            enableDamping={true}
            dampingFactor={0.06}
            minDistance={3.45}
            maxDistance={12}
            rotateSpeed={0.42}
            zoomSpeed={0.55}
            autoRotate={isAutoRotating}
            autoRotateSpeed={0.35}
            onStart={() => {
              stopCameraAnimation();
              stopAutoRotate();
            }}
          />

          <CameraRig controlsRef={controlsRef} />

          {/* Frame-locked HiDPI Cartographic Typography Layer */}
          <CartographicLabelsRenderer
            canvasRef={labelCanvasRef}
            livePinPositionsRef={livePinPositionsRef}
            globeRadius={GLOBE_RADIUS}
          />
        </Canvas>

        {/* Crisp Retina 2D Cartographic Labels Overlay (Oceans, Countries, US/CA States, Cities) */}
        <canvas
          ref={labelCanvasRef}
          className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
        />
      </div>

      {/* THEATRICAL UI OVERLAY */}
      <OperaUIOverlay />
    </div>
  );
};

export default App;
