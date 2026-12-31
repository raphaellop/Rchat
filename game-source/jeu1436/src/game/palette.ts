import * as THREE from 'three';

export type BubbleRole = 'sent' | 'received' | 'milestone';

interface SkyStop {
  top: string;
  bottom: string;
}

const SKY_STOPS: readonly SkyStop[] = [
  { top: '#0B1324', bottom: '#172540' }, // Rchat midnight chat lounge
  { top: '#0D1E33', bottom: '#1C3957' }, // Cerulean night
  { top: '#142038', bottom: '#2B3E5E' }, // Deep denim dusk
  { top: '#211D38', bottom: '#432F4D' }, // Warm twilight chat
  { top: '#12263A', bottom: '#234C60' }, // Horizon teal
];

const _colorA = new THREE.Color();
const _colorB = new THREE.Color();

export function getBubbleRole(level: number): BubbleRole {
  if (level > 0 && level % 10 === 0) return 'milestone';
  return level % 2 === 1 ? 'sent' : 'received';
}

export function getBubbleColor(role: BubbleRole, level: number, target: THREE.Color): THREE.Color {
  if (role === 'milestone') {
    return target.set('#F59E0B'); // Warm gold milestone message
  }
  if (role === 'sent') {
    // Subtle Rchat sky-blue shift as you climb higher
    const shift = Math.sin(level * 0.25) * 0.5 + 0.5;
    _colorA.set('#0284C7'); // Crisp Rchat azure
    _colorB.set('#0EA5E9'); // Bright Rchat sky blue
    return target.copy(_colorA).lerp(_colorB, shift);
  }
  // Crisp porcelain cloud white for received chat bubbles
  return target.set('#F1F5F9');
}

export function getSkyColors(
  altitudeLevel: number,
  outTop: THREE.Color,
  outBottom: THREE.Color
): void {
  const scaled = Math.max(0, altitudeLevel) / 14;
  const maxIdx = SKY_STOPS.length - 1;
  const idx = Math.min(maxIdx - 1, Math.floor(scaled));
  const frac = Math.min(1, Math.max(0, scaled - idx));

  _colorA.set(SKY_STOPS[idx].top);
  _colorB.set(SKY_STOPS[idx + 1].top);
  outTop.copy(_colorA).lerp(_colorB, frac);

  _colorA.set(SKY_STOPS[idx].bottom);
  _colorB.set(SKY_STOPS[idx + 1].bottom);
  outBottom.copy(_colorA).lerp(_colorB, frac);
}
