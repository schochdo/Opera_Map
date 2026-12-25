import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useOperaStore } from '../store/useOperaStore';
import {
  CartographicDatasets,
  CountryLabelData,
  MergedCityLabel,
  buildCountryOperaScores,
  buildMergedCityLabels,
  fetchCartographicDatasets,
} from '../utils/cartographicDataLoader';

interface CartographicLabelsRendererProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  livePinPositionsRef: React.MutableRefObject<Map<string, THREE.Vector3>>;
  globeRadius: number;
}

interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Draws text with manual character tracking (works identically across Safari, Chrome, and Firefox).
 */
function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  centerY: number,
  tracking: number,
  strokeStyle: string | null,
  lineWidth: number,
  fillStyle: string
) {
  if (tracking <= 0.05) {
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      ctx.strokeText(text, centerX, centerY);
    }
    ctx.fillStyle = fillStyle;
    ctx.fillText(text, centerX, centerY);
    return;
  }

  const chars = Array.from(text);
  const widths = new Array<number>(chars.length);
  let totalW = 0;
  for (let i = 0; i < chars.length; i++) {
    const w = ctx.measureText(chars[i]).width;
    widths[i] = w;
    totalW += w + (i < chars.length - 1 ? tracking : 0);
  }

  let cursorX = centerX - totalW * 0.5;
  ctx.textAlign = 'left';

  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    let sx = cursorX;
    for (let i = 0; i < chars.length; i++) {
      ctx.strokeText(chars[i], sx, centerY);
      sx += widths[i] + tracking;
    }
  }

  ctx.fillStyle = fillStyle;
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursorX, centerY);
    cursorX += widths[i] + tracking;
  }

  ctx.textAlign = 'center';
}

function measureTrackedWidth(ctx: CanvasRenderingContext2D, text: string, tracking: number): number {
  const base = ctx.measureText(text).width;
  if (tracking <= 0.05) return base;
  return base + Math.max(0, Array.from(text).length - 1) * tracking;
}

function boxesOverlap(a: Box, b: Box): boolean {
  return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
}

/**
 * R3F frame-locked HiDPI 2D cartographic typography engine.
 * Projects ocean, sea, country, US/CA state/province, and 3-tier city labels directly
 * from the active Three.js camera every frame (only redrawing when camera/state changes)
 * with strict pin-obstacle protection and priority-based collision culling.
 */
export const CartographicLabelsRenderer: React.FC<CartographicLabelsRendererProps> = ({
  canvasRef,
  livePinPositionsRef,
  globeRadius,
}) => {
  const houses = useOperaStore((state) => state.houses);
  const selectedTiers = useOperaStore((state) => state.selectedTiers);
  const selectedEra = useOperaStore((state) => state.selectedEra);
  const selectedStyle = useOperaStore((state) => state.selectedStyle);
  const selectedArchitect = useOperaStore((state) => state.selectedArchitect);
  const selectedComposer = useOperaStore((state) => state.selectedComposer);
  const selectedPatronage = useOperaStore((state) => state.selectedPatronage);
  const searchQuery = useOperaStore((state) => state.searchQuery);
  const selectedHouseId = useOperaStore((state) => state.selectedHouseId);
  const hoveredHouseId = useOperaStore((state) => state.hoveredHouseId);
  const isLandLoaded = useOperaStore((state) => state.isLandLoaded);
  const getFilteredHouses = useOperaStore((state) => state.getFilteredHouses);

  const [datasets, setDatasets] = useState<CartographicDatasets | null>(null);
  const fontsReadyRef = useRef(false);

  useEffect(() => {
    let active = true;
    fetchCartographicDatasets(globeRadius).then((data) => {
      if (active) setDatasets(data);
    });
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(() => {
        fontsReadyRef.current = true;
        dirtyFlagRef.current = true;
      });
    }
    return () => {
      active = false;
    };
  }, [globeRadius]);

  const filteredHouses = useMemo(
    () => getFilteredHouses(),
    [
      getFilteredHouses,
      selectedTiers,
      selectedEra,
      selectedStyle,
      selectedArchitect,
      selectedComposer,
      selectedPatronage,
      searchQuery,
      houses,
    ]
  );

  const visibleHouseIdSet = useMemo(() => {
    const s = new Set<string>();
    for (const h of filteredHouses) s.add(h.id);
    return s;
  }, [filteredHouses]);

  const mergedCities = useMemo<MergedCityLabel[]>(() => {
    if (!datasets) return [];
    return buildMergedCityLabels(datasets.worldCities, houses, globeRadius);
  }, [datasets, houses, globeRadius]);

  // Order countries by opera cultural weight first so heartlands (Italy, Germany, Austria, France, Czechia, Switzerland) lead
  const orderedCountries = useMemo<Array<CountryLabelData & { operaScore: number }>>(() => {
    if (!datasets) return [];
    const scoreMap = buildCountryOperaScores(houses);
    return datasets.countries
      .map((c) => ({
        ...c,
        operaScore: scoreMap.get(c.name.trim().toLowerCase()) || 0,
      }))
      .sort((a, b) => {
        const aMajorOpera = a.operaScore >= 120 ? 1 : 0;
        const bMajorOpera = b.operaScore >= 120 ? 1 : 0;
        if (aMajorOpera !== bMajorOpera) return bMajorOpera - aMajorOpera;
        if (a.operaScore !== b.operaScore) return b.operaScore - a.operaScore;
        return a.labelRank - b.labelRank || b.area - a.area;
      });
  }, [datasets, houses]);

  // Dirty-tracking state to avoid redrawing when camera and UI are stationary
  const lastSignatureRef = useRef('');
  const dirtyFlagRef = useRef(true);
  const scratchVecRef = useRef(new THREE.Vector3());
  const scratchCamDirRef = useRef(new THREE.Vector3());
  const scratchToCamRef = useRef(new THREE.Vector3());

  useEffect(() => {
    dirtyFlagRef.current = true;
  }, [datasets, mergedCities, filteredHouses, selectedHouseId, hoveredHouseId, isLandLoaded]);

  useFrame(({ camera, size }) => {
    const canvas = canvasRef.current;
    if (!canvas || !datasets || !isLandLoaded) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const targetW = Math.round(size.width * dpr);
    const targetH = Math.round(size.height * dpr);
    let resized = false;
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      resized = true;
    }

    // Build compact camera + projection signature (captures full 3D rotation, zoom, AND camera.setViewOffset)
    const pm = camera.projectionMatrix.elements;
    const wm = camera.matrixWorldInverse.elements;
    const sig = `${targetW}|${targetH}|${wm[0].toFixed(4)},${wm[1].toFixed(4)},${wm[2].toFixed(4)},${wm[5].toFixed(4)},${wm[6].toFixed(4)},${wm[8].toFixed(4)},${wm[10].toFixed(4)},${wm[12].toFixed(4)},${wm[13].toFixed(4)},${wm[14].toFixed(4)}|${pm[0].toFixed(4)},${pm[8].toFixed(4)}`;

    if (!resized && !dirtyFlagRef.current && sig === lastSignatureRef.current) {
      return;
    }
    lastSignatureRef.current = sig;
    dirtyFlagRef.current = false;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size.width, size.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const camPos = camera.position;
    const camDist = camPos.length();
    const camDir = scratchCamDirRef.current.copy(camPos).normalize();
    const scratch = scratchVecRef.current;
    const toCam = scratchToCamRef.current;
    const halfW = size.width * 0.5;
    const halfH = size.height * 0.5;

    // Helper: projects a 3D surface point to CSS screen pixels and computes limb fade [0..1]
    const projectSurface = (
      pos: THREE.Vector3,
      normal: THREE.Vector3,
      minDot = 0.16,
      fullDot = 0.34
    ): { x: number; y: number; limbAlpha: number } | null => {
      // Exact horizon test from perspective camera position (not just parallel normal dot)
      toCam.subVectors(camPos, pos).normalize();
      const dot = normal.dot(toCam);
      if (dot < minDot) return null;

      scratch.copy(pos).project(camera);
      if (scratch.z < -1 || scratch.z > 1) return null;

      const x = (scratch.x + 1) * halfW;
      const y = (-scratch.y + 1) * halfH;
      if (x < -120 || x > size.width + 120 || y < -60 || y > size.height + 60) return null;

      const limbAlpha = smoothstep(minDot, fullDot, dot);
      return { x, y, limbAlpha };
    };

    // ── COLLISION GRID (Pin obstacles + placed text labels) ──
    const pinBoxes: Box[] = [];
    const labelBoxes: Box[] = [];

    const collidesAny = (box: Box, checkPins: boolean): boolean => {
      for (let i = 0; i < labelBoxes.length; i++) {
        if (boxesOverlap(box, labelBoxes[i])) return true;
      }
      if (checkPins) {
        for (let i = 0; i < pinBoxes.length; i++) {
          if (boxesOverlap(box, pinBoxes[i])) return true;
        }
      }
      return false;
    };

    // ── 0. RESERVE VISIBLE OPERA PIN SCREEN BOXES AS HARD OBSTACLES ──
    // Also record screen positions of visible pins so opera city labels can anchor right beside them
    const pinScreenMap = new Map<string, { x: number; y: number; r: number }>();
    const liveMap = livePinPositionsRef.current;
    const isMobile = size.width < 1024;
    const leftSafeX = isMobile ? 10 : 415; // Avoid labeling hidden behind desktop directory panel
    const rightSafeX = !isMobile && selectedHouseId ? size.width - 435 : size.width - 8;

    for (let i = 0; i < filteredHouses.length; i++) {
      const h = filteredHouses[i];
      const pos = liveMap.get(h.id);
      if (!pos) continue;

      toCam.subVectors(camPos, pos);
      const distToPin = toCam.length();
      toCam.divideScalar(distToPin);
      const normX = pos.x / globeRadius;
      const normY = pos.y / globeRadius;
      const normZ = pos.z / globeRadius;
      if (normX * toCam.x + normY * toCam.y + normZ * toCam.z < 0.08) continue;

      scratch.copy(pos).project(camera);
      if (scratch.z < -1 || scratch.z > 1) continue;
      const sx = (scratch.x + 1) * halfW;
      const sy = (-scratch.y + 1) * halfH;
      if (sx < -30 || sx > size.width + 30 || sy < -30 || sy > size.height + 30) continue;

      // Approximate screen-space pin head radius (in CSS px)
      const pinR = h.tier === 1 ? 9.5 : h.tier === 2 ? 8 : 7;
      pinScreenMap.set(h.id, { x: sx, y: sy, r: pinR });
      // Slight upward bias because the 3D pin needle rises outward from surface
      pinBoxes.push({
        x0: sx - pinR,
        y0: sy - pinR * 1.25,
        x1: sx + pinR,
        y1: sy + pinR * 0.85,
      });
    }

    // Reserve a clear halo above the hovered pin where the <Html> hover card renders
    if (hoveredHouseId) {
      const hp = pinScreenMap.get(hoveredHouseId);
      if (hp) {
        labelBoxes.push({
          x0: hp.x - 115,
          y0: hp.y - 78,
          x1: hp.x + 115,
          y1: hp.y - 4,
        });
      }
    }

    // Viewport margin helper so we don't waste collision slots under the sidebars or top header
    const isInVisibleCanvas = (x: number, y: number, halfBoxW: number) => {
      if (y < 62 || y > size.height - 20) return false;
      if (!isMobile && x + halfBoxW < leftSafeX) return false;
      if (x - halfBoxW < 8 || x + halfBoxW > rightSafeX) return false;
      return true;
    };

    // ── HELPER PASSES ──

    // A. OCEANS & MAJOR SEAS
    const drawWaterPass = (kind: 'ocean' | 'sea') => {
      const isOcean = kind === 'ocean';
      // Oceans: always crisp from global view down to regional zoom; soften slightly at extreme close-up
      // Seas: fade in smoothly below dist 6.5
      const zoomAlpha = isOcean
        ? 0.35 + 0.65 * smoothstep(3.55, 4.4, camDist)
        : smoothstep(6.5, 5.2, camDist);

      if (zoomAlpha < 0.04) return;

      const fontSize = isOcean
        ? Math.round(THREE.MathUtils.clamp(12 + (8 - camDist) * 0.65, 11.5, 14.5))
        : Math.round(THREE.MathUtils.clamp(9.8 + (6 - camDist) * 0.45, 9.5, 11.5));
      const tracking = isOcean ? 3.2 : 1.5;
      ctx.font = isOcean
        ? `italic 600 ${fontSize}px "Cinzel", "Lora", Georgia, serif`
        : `italic 500 ${fontSize}px "Lora", Georgia, serif`;

      for (let i = 0; i < datasets.waters.length; i++) {
        const w = datasets.waters[i];
        if (w.kind !== kind) continue;

        const proj = projectSurface(w.pos, w.normal, 0.22, 0.44);
        if (!proj) continue;

        const text = isOcean ? w.name.toUpperCase() : w.name;
        const tw = measureTrackedWidth(ctx, text, tracking);
        const th = fontSize + 4;
        if (!isInVisibleCanvas(proj.x, proj.y, tw * 0.5)) continue;

        const padX = isOcean ? 12 : 8;
        const padY = 6;
        const box: Box = {
          x0: proj.x - tw * 0.5 - padX,
          y0: proj.y - th * 0.5 - padY,
          x1: proj.x + tw * 0.5 + padX,
          y1: proj.y + th * 0.5 + padY,
        };
        if (collidesAny(box, true)) continue;

        const alpha = proj.limbAlpha * zoomAlpha * (isOcean ? 0.58 : 0.48);
        if (alpha < 0.04) continue;

        labelBoxes.push(box);
        drawTrackedText(
          ctx,
          text,
          proj.x,
          proj.y,
          tracking,
          `rgba(12, 26, 44, ${(alpha * 0.72).toFixed(3)})`,
          2.6,
          `rgba(208, 226, 246, ${alpha.toFixed(3)})`
        );
      }
    };

    // B. COUNTRIES (Subtle, zoom-gated, weighted by opera cultural stature)
    const drawCountriesPass = () => {
      if (camDist > 6.55) return; // Clean global globe when zoomed all the way out

      const nudges: ReadonlyArray<[number, number]> = [
        [0, 0],
        [0, -14],
        [0, 14],
        [-18, 0],
        [18, 0],
      ];

      for (let i = 0; i < orderedCountries.length; i++) {
        const c = orderedCountries[i];

        // Progressive zoom gating weighted by opera heritage first, then geographic scale
        let enterDist: number;
        let fullDist: number;
        if (c.operaScore >= 150 || c.labelRank <= 2) {
          enterDist = 6.55;
          fullDist = 5.35;
        } else if (c.operaScore >= 40 || c.labelRank <= 4) {
          enterDist = 5.6;
          fullDist = 4.6;
        } else {
          enterDist = 4.75;
          fullDist = 4.0;
        }

        if (camDist > enterDist) continue;
        let zoomAlpha = smoothstep(enterDist, fullDist, camDist);

        // Soften huge federal countries at deep zoom so states & cities take visual foreground
        if (c.area > 180) {
          const deepFade = 0.42 + 0.58 * smoothstep(3.6, 4.45, camDist);
          zoomAlpha *= deepFade;
        }
        if (zoomAlpha < 0.05) continue;

        const proj = projectSurface(c.pos, c.normal, 0.2, 0.4);
        if (!proj) continue;

        const isMajor = c.operaScore >= 250 || (c.labelRank <= 2 && c.area > 35);
        const isMedium = c.operaScore >= 60 || c.labelRank <= 3 || c.area > 12;
        const fontSize = isMajor ? 11.5 : isMedium ? 10.2 : 9.2;
        const tracking = isMajor ? 2.4 : isMedium ? 1.6 : 1.0;
        const text = c.name.toUpperCase();

        ctx.font = `600 ${fontSize}px "Cinzel", Georgia, serif`;
        const tw = measureTrackedWidth(ctx, text, tracking);
        const th = fontSize + 4;
        if (!isInVisibleCanvas(proj.x, proj.y, tw * 0.5)) continue;

        const padX = 8;
        const padY = 5;

        // Try center first, then slight nudges to gracefully clear opera pin clusters
        let placedX = 0;
        let placedY = 0;
        let placedBox: Box | null = null;
        for (let n = 0; n < nudges.length; n++) {
          const cx = proj.x + nudges[n][0];
          const cy = proj.y + nudges[n][1];
          const box: Box = {
            x0: cx - tw * 0.5 - padX,
            y0: cy - th * 0.5 - padY,
            x1: cx + tw * 0.5 + padX,
            y1: cy + th * 0.5 + padY,
          };
          if (!collidesAny(box, true)) {
            placedX = cx;
            placedY = cy;
            placedBox = box;
            break;
          }
        }

        if (!placedBox) continue;

        const alpha = proj.limbAlpha * zoomAlpha * 0.72;
        if (alpha < 0.05) continue;

        labelBoxes.push(placedBox);
        drawTrackedText(
          ctx,
          text,
          placedX,
          placedY,
          tracking,
          `rgba(222, 219, 213, ${(alpha * 1.15 > 0.9 ? 0.9 : alpha * 1.15).toFixed(3)})`,
          3.4,
          `rgba(44, 39, 34, ${alpha.toFixed(3)})`
        );
      }
    };

    // C. US STATES & CANADIAN PROVINCES (Matches existing drawn Admin-1 borders)
    const drawAdmin1Pass = () => {
      if (camDist > 4.9) return;
      const zoomAlpha = smoothstep(4.9, 4.1, camDist);
      if (zoomAlpha < 0.05) return;

      const fontSize = camDist < 3.8 ? 9.8 : 9.0;
      const tracking = 1.25;
      ctx.font = `600 ${fontSize}px "Cinzel", Georgia, serif`;

      for (let i = 0; i < datasets.admin1.length; i++) {
        const a = datasets.admin1[i];
        const proj = projectSurface(a.pos, a.normal, 0.22, 0.42);
        if (!proj) continue;

        // Compact Northeast/Atlantic states use postal codes until zoomed very close
        const usePostal = a.inscribedRadius < 0.95 && camDist > 3.72;
        const text = (usePostal ? a.postal : a.name).toUpperCase();
        const tw = measureTrackedWidth(ctx, text, tracking);
        const th = fontSize + 3;
        if (!isInVisibleCanvas(proj.x, proj.y, tw * 0.5)) continue;

        const padX = 6;
        const padY = 4;
        const box: Box = {
          x0: proj.x - tw * 0.5 - padX,
          y0: proj.y - th * 0.5 - padY,
          x1: proj.x + tw * 0.5 + padX,
          y1: proj.y + th * 0.5 + padY,
        };
        if (collidesAny(box, true)) continue;

        const alpha = proj.limbAlpha * zoomAlpha * 0.58;
        if (alpha < 0.05) continue;

        labelBoxes.push(box);
        drawTrackedText(
          ctx,
          text,
          proj.x,
          proj.y,
          tracking,
          `rgba(222, 219, 213, ${(alpha * 1.2 > 0.85 ? 0.85 : alpha * 1.2).toFixed(3)})`,
          2.8,
          `rgba(72, 66, 58, ${alpha.toFixed(3)})`
        );
      }
    };

    // D. CITIES (Strictly opera-first 4-tier hierarchy:
    //    Tier 1: Premier operatic capitals (Paris, Vienna, Milan, Florence, Bayreuth, etc.)
    //    Tier 2: Major metropolitan & historic opera cities
    //    Tier 3: Regional & festival opera towns
    //    Tier 4: Quiet non-opera continental anchors — always smallest & placed last)
    const drawCitiesPass = (targetTier: 1 | 2 | 3 | 4, onlySelectedCity = false) => {
      const enterDist =
        targetTier === 1 ? 5.6 : targetTier === 2 ? 4.75 : targetTier === 3 ? 4.25 : 4.65;
      const fullDist =
        targetTier === 1 ? 4.65 : targetTier === 2 ? 4.0 : targetTier === 3 ? 3.65 : 3.95;
      if (!onlySelectedCity && camDist > enterDist) return;

      const baseZoomAlpha = onlySelectedCity
        ? smoothstep(6.2, 4.9, camDist)
        : smoothstep(enterDist, fullDist, camDist);
      if (baseZoomAlpha < 0.05) return;

      const fontSize =
        targetTier === 1 ? 12.0 : targetTier === 2 ? 10.8 : targetTier === 3 ? 10.0 : 9.2;
      const fontWeight = targetTier === 1 ? 600 : targetTier === 2 ? 500 : 400;
      const isAnchorTier = targetTier === 4;
      ctx.font = `${isAnchorTier ? 'italic ' : ''}${fontWeight} ${fontSize}px "Lora", Georgia, serif`;

      for (let i = 0; i < mergedCities.length; i++) {
        const city = mergedCities[i];

        const isSelectedCity =
          Boolean(selectedHouseId) && city.houseIds.includes(selectedHouseId as string);

        if (onlySelectedCity) {
          if (!isSelectedCity) continue;
        } else {
          if (city.tier !== targetTier) continue;
          if (isSelectedCity) continue; // Already placed in selected-city pass
        }

        // Check if this city currently has at least one visible opera pin
        let activePinId: string | null = null;
        if (city.houseIds.length > 0) {
          if (isSelectedCity && selectedHouseId && visibleHouseIdSet.has(selectedHouseId)) {
            activePinId = selectedHouseId;
          } else {
            for (let k = 0; k < city.houseIds.length; k++) {
              if (visibleHouseIdSet.has(city.houseIds[k])) {
                activePinId = city.houseIds[k];
                break;
              }
            }
          }
          // For Tier 3 regional festival towns (non-world cities), hide label when its venue is filtered out
          if (!activePinId && city.tier === 3) continue;
        }

        // Determine screen anchor: use live pin screen position if an opera pin is visible there
        let anchorX: number;
        let anchorY: number;
        let limbAlpha: number;
        let pinOffsetR = 0;

        if (activePinId && pinScreenMap.has(activePinId)) {
          const ps = pinScreenMap.get(activePinId)!;
          anchorX = ps.x;
          anchorY = ps.y;
          pinOffsetR = ps.r;
          // Limb fade using city normal
          toCam.subVectors(camPos, city.pos).normalize();
          limbAlpha = smoothstep(0.18, 0.36, city.normal.dot(toCam));
        } else {
          const proj = projectSurface(city.pos, city.normal, 0.2, 0.38);
          if (!proj) continue;
          anchorX = proj.x;
          anchorY = proj.y;
          limbAlpha = proj.limbAlpha;
        }

        if (limbAlpha < 0.05) continue;

        const isOperaCity = city.houseIds.length > 0;
        const text = city.name;
        const tw = ctx.measureText(text).width;
        const th = fontSize + 3;
        const gap = activePinId ? pinOffsetR + 4.5 : city.isCapital ? 5.8 : 4.8;

        // 6 clean cartographic anchor candidates around the city point / pin
        const candidates: Array<{ x: number; y: number }> = [
          { x: anchorX + gap + tw * 0.5, y: anchorY + 1 }, // Right
          { x: anchorX, y: anchorY + gap + th * 0.5 }, // Below
          { x: anchorX - gap - tw * 0.5, y: anchorY + 1 }, // Left
          { x: anchorX + gap * 0.8 + tw * 0.5, y: anchorY + gap * 0.75 + th * 0.35 }, // Bottom-right
          { x: anchorX - gap * 0.8 - tw * 0.5, y: anchorY + gap * 0.75 + th * 0.35 }, // Bottom-left
          { x: anchorX, y: anchorY - gap - th * 0.55 }, // Above
        ];

        const padX = isAnchorTier ? 8 : 5;
        const padY = isAnchorTier ? 5 : 3.5;
        let placed: { x: number; y: number; box: Box } | null = null;

        for (let cIdx = 0; cIdx < candidates.length; cIdx++) {
          const cand = candidates[cIdx];
          if (!isInVisibleCanvas(cand.x, cand.y, tw * 0.5)) continue;
          const box: Box = {
            x0: cand.x - tw * 0.5 - padX,
            y0: cand.y - th * 0.5 - padY,
            x1: cand.x + tw * 0.5 + padX,
            y1: cand.y + th * 0.5 + padY,
          };
          if (!collidesAny(box, true)) {
            placed = { x: cand.x, y: cand.y, box };
            break;
          }
        }

        if (!placed) continue;

        const maxInkAlpha = isSelectedCity
          ? 0.96
          : isAnchorTier
          ? 0.50
          : targetTier === 1
          ? 0.90
          : targetTier === 2
          ? 0.82
          : 0.75;
        const alpha = limbAlpha * baseZoomAlpha * maxInkAlpha;
        if (alpha < 0.05) continue;

        labelBoxes.push(placed.box);

        // Draw subtle cartographic dot ONLY for cities without a visible 3D opera pin
        if (!activePinId) {
          const dotBox: Box = {
            x0: anchorX - 4,
            y0: anchorY - 4,
            x1: anchorX + 4,
            y1: anchorY + 4,
          };
          if (!collidesAny(dotBox, true)) {
            labelBoxes.push(dotBox);
            ctx.beginPath();
            ctx.arc(anchorX, anchorY, isAnchorTier ? 1.6 : city.isCapital ? 2.2 : 1.7, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(54, 49, 44, ${(alpha * 0.85).toFixed(3)})`;
            ctx.fill();
            if (!isAnchorTier && city.isCapital) {
              ctx.beginPath();
              ctx.arc(anchorX, anchorY, 0.9, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(226, 223, 217, ${alpha.toFixed(3)})`;
              ctx.fill();
            }
          }
        }

        // Draw crisp city text with subtle alabaster halo
        ctx.strokeStyle = `rgba(224, 221, 215, ${(alpha * 1.05 > 0.92 ? 0.92 : alpha * 1.05).toFixed(3)})`;
        ctx.lineWidth = (isOperaCity && targetTier === 1) || isSelectedCity ? 3.2 : 2.5;
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
        ctx.strokeText(text, placed.x, placed.y);

        ctx.fillStyle = isSelectedCity
          ? `rgba(18, 16, 14, ${alpha.toFixed(3)})`
          : isAnchorTier
          ? `rgba(74, 68, 61, ${alpha.toFixed(3)})`
          : targetTier === 1
          ? `rgba(24, 21, 18, ${alpha.toFixed(3)})`
          : `rgba(44, 40, 35, ${alpha.toFixed(3)})`;
        ctx.fillText(text, placed.x, placed.y);
      }
    };

    // ── EXECUTE PRIORITY-ORDERED LABEL PASSES ──
    // Opera cities ALWAYS take precedence over non-opera geographic anchor cities (Tier 4 runs strictly last)
    if (camDist >= 4.45) {
      drawWaterPass('ocean');
      drawCitiesPass(1, true);
      drawCountriesPass();
      drawCitiesPass(1, false);
      drawWaterPass('sea');
      drawAdmin1Pass();
      drawCitiesPass(2, false);
      drawCitiesPass(4, false);
    } else {
      drawCitiesPass(1, true);
      drawWaterPass('ocean');
      drawCitiesPass(1, false);
      drawCountriesPass();
      drawCitiesPass(2, false);
      drawAdmin1Pass();
      drawWaterPass('sea');
      drawCitiesPass(3, false);
      drawCitiesPass(4, false);
    }

    // Keep camDir referenced so TypeScript unused-var check stays happy if needed
    void camDir;
  });

  return null;
};
