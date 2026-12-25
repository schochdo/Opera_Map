import * as THREE from 'three';

/**
 * Generates the smooth latitude-graded sapphire ocean texture.
 * Continents, lakes, borders, and crisp HiDPI ocean/country/city labels are
 * rendered separately as vector/screen-space layers so text stays razor-sharp at every zoom level.
 */
export function createGlobeTexture(onLoaded?: () => void): THREE.CanvasTexture {
  const width = 4096;
  const height = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  // DEEP SLATE-SAPPHIRE OCEAN (Smooth latitude-based gradient from pole to equator)
  // Using a vertical linear gradient guarantees identical polar color along the entire top/bottom edge,
  // completely eliminating sphere texture pole pinch artifacts.
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#13263d'); // Deep polar midnight navy at North Pole (y = 0)
  oceanGrad.addColorStop(0.24, '#19314c'); // High-latitude boreal slate
  oceanGrad.addColorStop(0.38, '#1f3b5b'); // Refined temperate sapphire
  oceanGrad.addColorStop(0.5, '#274970'); // Luminous slate-sapphire at Equator (y = height / 2)
  oceanGrad.addColorStop(0.62, '#1f3b5b'); // Refined temperate sapphire
  oceanGrad.addColorStop(0.76, '#19314c'); // High-latitude southern slate
  oceanGrad.addColorStop(1, '#13263d'); // Deep polar midnight navy at South Pole (y = height)
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 16;

  if (typeof window !== 'undefined') {
    (window as any).__GLOBE_TEXTURE_LOADED__ = true;
  }
  if (onLoaded) onLoaded();

  return texture;
}
