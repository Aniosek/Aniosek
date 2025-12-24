import { clamp } from './util.js';
import { SPRITES, createImage } from './ui-icons.js';
import { getBuildingDef, getTile } from './state.js';
import { updateFloatingTexts, drawFloatingTexts } from './floatingText.js';
import { updateParticles, drawParticles, spawnParticlesForBuilding } from './particles.js';
import { getPngAsset } from './png-assets.js';
import { updateNotifications, drawNotifications } from './achievementNotifications.js';
import { updateUfoAnimation, drawUfoAnimation } from './ufoAnimation.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  const tileSize = 64;

  const images = {
    tileGrass: createImage(SPRITES.tileGrass),
    coin: createImage(SPRITES.coin),
    wood: createImage(SPRITES.wood),
    stone: createImage(SPRITES.stone),
    food: createImage(SPRITES.food),
    lumberMill: createImage(SPRITES.lumberMill),
    quarry: createImage(SPRITES.quarry),
    farm: createImage(SPRITES.farm),
    house: createImage(SPRITES.house),
    market: createImage(SPRITES.market),
    character: createImage(SPRITES.character),
    ufo: createImage(SPRITES.ufo), // Fallback SVG
  };

  function canvasToTile(canvasX, canvasY) {
    const x = Math.floor(canvasX / tileSize);
    const y = Math.floor(canvasY / tileSize);
    return { x, y };
  }

  function drawGrid(state) {
    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'GrayText';
    ctx.globalAlpha = 0.4;

    for (let x = 0; x <= state.map.width; x++) {
      ctx.beginPath();
      ctx.moveTo(x * tileSize + 0.5, 0);
      ctx.lineTo(x * tileSize + 0.5, state.map.height * tileSize);
      ctx.stroke();
    }

    for (let y = 0; y <= state.map.height; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * tileSize + 0.5);
      ctx.lineTo(state.map.width * tileSize, y * tileSize + 0.5);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawBuildingAnim(inst, def, timeMs) {
    const x0 = inst.x * tileSize;
    const y0 = inst.y * tileSize;
    const phase = (timeMs / 1000) + inst.x * 0.13 + inst.y * 0.17;

    ctx.save();
    ctx.translate(x0, y0);

    // Use system colors; opacity controls subtlety.
    const stroke = 'CanvasText';
    const muted = 'GrayText';

    if (def.id === 'lumberMill') {
      // Spinning saw blade
      const cx = tileSize * 0.76;
      const cy = tileSize * 0.32;
      const r = tileSize * 0.11;
      const a = phase * 6;
      ctx.globalAlpha = 0.75;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.globalAlpha = 0.9;
      for (let i = 0; i < 6; i++) {
        ctx.rotate((Math.PI * 2) / 6);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
      }
      ctx.restore();
    } else if (def.id === 'quarry') {
      // Dust puffs
      const t = (phase % 1);
      ctx.fillStyle = muted;
      for (let i = 0; i < 3; i++) {
        const p = (t + i * 0.33) % 1;
        const px = tileSize * (0.30 + p * 0.35);
        const py = tileSize * (0.55 - p * 0.18);
        const rr = tileSize * (0.03 + p * 0.05);
        ctx.globalAlpha = 0.18 * (1 - p);
        ctx.beginPath();
        ctx.arc(px, py, rr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (def.id === 'farm') {
      // Swaying sprout
      const sway = Math.sin(phase * 3) * 0.18;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.55;
      const bx = tileSize * 0.52;
      const by = tileSize * 0.62;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + tileSize * 0.06 * sway, by - tileSize * 0.14, bx + tileSize * 0.10 * sway, by - tileSize * 0.24);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bx + tileSize * 0.10 * sway, by - tileSize * 0.26, tileSize * 0.04, 0, Math.PI * 2);
      ctx.stroke();
    } else if (def.id === 'house') {
      // Chimney smoke
      const t = (phase % 1);
      ctx.fillStyle = muted;
      for (let i = 0; i < 2; i++) {
        const p = (t + i * 0.5) % 1;
        const px = tileSize * (0.62 + Math.sin((phase + i) * 2) * 0.02);
        const py = tileSize * (0.24 - p * 0.18);
        const rr = tileSize * (0.035 + p * 0.045);
        ctx.globalAlpha = 0.16 * (1 - p);
        ctx.beginPath();
        ctx.arc(px, py, rr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (def.id === 'market') {
      // Waving flag
      const wave = Math.sin(phase * 4) * 0.12;
      ctx.strokeStyle = stroke;
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 2;
      const px = tileSize * 0.20;
      const py = tileSize * 0.18;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, py + tileSize * 0.30);
      ctx.stroke();
      ctx.fillStyle = 'Highlight';
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(px + tileSize * 0.18, py + tileSize * 0.06 * wave, px + tileSize * 0.26, py + tileSize * 0.08);
      ctx.quadraticCurveTo(px + tileSize * 0.18, py + tileSize * 0.12 * wave, px, py + tileSize * 0.16);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  function draw(state, timeMs = 0) {
    const w = state.map.width * tileSize;
    const h = state.map.height * tileSize;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update floating texts
    updateFloatingTexts(timeMs);
    updateParticles();
    updateNotifications(timeMs);
    updateUfoAnimation(timeMs);

    for (let y = 0; y < state.map.height; y++) {
      for (let x = 0; x < state.map.width; x++) {
        ctx.drawImage(images.tileGrass, x * tileSize, y * tileSize, tileSize, tileSize);
      }
    }

    for (const id of state.buildings.ids) {
      const inst = state.buildings.byId[id];
      const def = getBuildingDef(inst.type);
      
      // Try PNG first, fallback to SVG
      const pngImg = getPngAsset(def.sprite);
      const img = pngImg || images[def.sprite];
      if (!img) continue;
      ctx.drawImage(img, inst.x * tileSize, inst.y * tileSize, tileSize, tileSize);

      const workers = state.workers?.assignedByBuildingId?.[id] ?? 0;
      if (workers > 0) {
        drawBuildingAnim(inst, def, timeMs);
        
        // Spawn particles occasionally
        if (Math.random() < 0.15) {
          spawnParticlesForBuilding(inst.x, inst.y, tileSize, def.id);
        }
      }

      if (state.selection.selectedBuildingInstanceId === id) {
        ctx.save();
        ctx.strokeStyle = 'Highlight';
        ctx.lineWidth = 3;
        ctx.strokeRect(inst.x * tileSize + 2, inst.y * tileSize + 2, tileSize - 4, tileSize - 4);
        ctx.restore();
      }
    }

    const cx = clamp(state.character.x, 0, state.map.width - 1);
    const cy = clamp(state.character.y, 0, state.map.height - 1);

    ctx.save();
    ctx.globalAlpha = 0.95;
    ctx.drawImage(images.character, cx * tileSize, cy * tileSize, tileSize, tileSize);
    ctx.restore();

    drawGrid(state);

    // Draw particles
    drawParticles(ctx);

    // Draw floating texts last (on top)
    drawFloatingTexts(ctx, timeMs);
    
    // Draw achievement notifications
    drawNotifications(ctx, timeMs);
    
    // Draw flying UFO animation
    drawUfoAnimation(ctx);
  }

  function pickBuildingAt(state, x, y) {
    const tile = getTile(state, x, y);
    if (!tile || !tile.buildingId) return null;
    return tile.buildingId;
  }

  return {
    tileSize,
    draw,
    canvasToTile,
    pickBuildingAt,
  };
}

// Export tileSize as constant for use in other modules
export const TILE_SIZE = 64;
