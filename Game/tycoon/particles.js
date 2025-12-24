// Simple particle system

const particles = [];
let nextId = 1;

export function addParticle(x, y, color = '#888888') {
  particles.push({
    id: nextId++,
    x,
    y,
    vx: (Math.random() - 0.5) * 0.5,
    vy: -Math.random() * 1.5 - 0.5,
    life: 1.0,
    decay: 0.01 + Math.random() * 0.01,
    size: 2 + Math.random() * 2,
    color,
  });
}

export function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life -= p.decay;
    
    if (p.life <= 0) {
      particles.splice(i, 1);
    }
  }
}

export function drawParticles(ctx) {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function spawnParticlesForBuilding(x, y, tileSize, buildingType) {
  const centerX = x * tileSize + tileSize / 2;
  const centerY = y * tileSize + tileSize * 0.3;
  
  const colors = {
    lumberMill: '#8B4513',
    quarry: '#A9A9A9',
    farm: '#90EE90',
    bakery: '#FFD700',
    goldMine: '#FFD700',
  };
  
  const color = colors[buildingType] || '#888888';
  
  for (let i = 0; i < 2; i++) {
    addParticle(centerX + (Math.random() - 0.5) * 20, centerY, color);
  }
}
