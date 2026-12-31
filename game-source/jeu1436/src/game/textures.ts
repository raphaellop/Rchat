import * as THREE from 'three';
import { BubbleRole } from './palette';

/**
 * Generates a subtle matte ceramic micro-grain roughness map (linear space)
 * so 3D speech bubbles feel soft and tactile rather than flat plastic.
 */
export function createCeramicRoughnessMap(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const image = ctx.createImageData(size, size);
    const data = image.data;
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < data.length; i += 4) {
      const n = 98 + Math.floor(rand() * 24);
      data[i] = n;
      data[i + 1] = n;
      data[i + 2] = n;
      data[i + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Draws crisp double-check read receipt marks onto canvas.
 */
function drawReadTicks(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  scale = 1
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4.5 * scale;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // First check
  ctx.beginPath();
  ctx.moveTo(x - 18 * scale, y);
  ctx.lineTo(x - 10 * scale, y + 8 * scale);
  ctx.lineTo(x + 4 * scale, y - 9 * scale);
  ctx.stroke();

  // Second check
  ctx.beginPath();
  ctx.moveTo(x - 6 * scale, y);
  ctx.lineTo(x + 2 * scale, y + 8 * scale);
  ctx.lineTo(x + 16 * scale, y - 9 * scale);
  ctx.stroke();

  ctx.restore();
}

/**
 * Generates a crisp top-face decal texture tailored for Rchat speech bubbles:
 * bold readable French chat message, subtle chat inner border, and double-check marks on sent bubbles.
 */
export function createTopBubbleTexture(
  message: string,
  role: BubbleRole,
  maxAnisotropy: number,
  isBase = false
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);

    const isLight = role === 'received' && !isBase;
    const strokeCol = isBase
      ? 'rgba(125, 211, 252, 0.36)'
      : isLight
      ? 'rgba(15, 23, 42, 0.08)'
      : 'rgba(255, 255, 255, 0.28)';

    // Clean rounded inner chat-bubble frame
    const pad = 42;
    const r = 74;
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(pad + r, pad);
    ctx.lineTo(size - pad - r, pad);
    ctx.quadraticCurveTo(size - pad, pad, size - pad, pad + r);
    ctx.lineTo(size - pad, size - pad - r);
    ctx.quadraticCurveTo(size - pad, size - pad, size - pad - r, size - pad);
    ctx.lineTo(pad + r, size - pad);
    ctx.quadraticCurveTo(pad, size - pad, pad, size - pad - r);
    ctx.lineTo(pad, pad + r);
    ctx.quadraticCurveTo(pad, pad, pad + r, pad);
    ctx.closePath();
    ctx.stroke();

    if (isBase) {
      // Base Rchat emblem
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '700 94px "Bricolage Grotesque", "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Rchat', size / 2, size / 2 - 22);

      // Iconic three typing indicator dots under the Rchat logo
      const dotY = size / 2 + 54;
      [-32, 0, 32].forEach((dx, idx) => {
        ctx.fillStyle = idx === 1 ? '#38BDF8' : 'rgba(125, 211, 252, 0.65)';
        ctx.beginPath();
        ctx.arc(size / 2 + dx, dotY, 10, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (message) {
      // Crisp high-contrast chat message
      ctx.fillStyle = isLight ? '#0F172A' : '#FFFFFF';
      if (!isLight) {
        ctx.shadowColor = 'rgba(2, 6, 23, 0.24)';
        ctx.shadowBlur = 10;
      }
      ctx.font = '700 76px "Bricolage Grotesque", "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(message, size / 2, size / 2 - 10);
      ctx.shadowBlur = 0;

      // Subtle chat status indicator below message
      if (role === 'sent') {
        drawReadTicks(ctx, size - 118, size - 96, 'rgba(255, 255, 255, 0.85)', 1.15);
      } else if (role === 'milestone') {
        drawReadTicks(ctx, size - 118, size - 96, 'rgba(255, 255, 255, 0.92)', 1.15);
      } else {
        // Subtle "en ligne" style mini typing dots for received bubbles
        const dotY = size - 94;
        [-18, 0, 18].forEach((dx) => {
          ctx.fillStyle = 'rgba(14, 165, 233, 0.62)';
          ctx.beginPath();
          ctx.arc(size / 2 + dx, dotY, 6, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a subtle horizontal chat-bubble accent line texture for the side walls
 * (giving crisp message-card lines on the visible vertical isometric edges).
 */
export function createBubbleSideAccentTexture(
  role: BubbleRole,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 256;
  const h = 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    const isLight = role === 'received';
    // Subtle minimalist message bar indicator on the side edge
    ctx.fillStyle = isLight ? 'rgba(14, 165, 233, 0.25)' : 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.roundRect(28, 22, 118, 10, 5);
    ctx.fill();

    ctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.roundRect(28, 38, 66, 8, 4);
    ctx.fill();

    // Small check mark or dot on the right side
    if (role === 'sent' || role === 'milestone') {
      drawReadTicks(ctx, w - 42, 34, 'rgba(255, 255, 255, 0.65)', 0.72);
    } else {
      ctx.fillStyle = 'rgba(14, 165, 233, 0.55)';
      ctx.beginPath();
      ctx.arc(w - 38, 34, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a soft radial contact shadow texture placed beneath the floating pedestal.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(2, 6, 23, 0.68)');
    grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.24)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}
