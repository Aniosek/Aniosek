// Floating text system for visual feedback

const floatingTexts = [];
let nextId = 1;

export function addFloatingText(x, y, text, color = 'CanvasText') {
  // Add random offset so texts don't overlap
  const offsetX = (Math.random() - 0.5) * 30;
  floatingTexts.push({
    id: nextId++,
    x: x + offsetX,
    y,
    startY: y,
    text,
    color,
    createdAt: performance.now(),
    duration: 2000, // 2 seconds
  });
}

export function updateFloatingTexts(currentTime) {
  // Remove expired texts
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    const age = currentTime - ft.createdAt;
    if (age >= ft.duration) {
      floatingTexts.splice(i, 1);
    }
  }
}

export function drawFloatingTexts(ctx, currentTime) {
  for (const ft of floatingTexts) {
    const age = currentTime - ft.createdAt;
    const progress = age / ft.duration;
    
    // Ease out: float up and fade
    const offsetY = -progress * 50; // Float up 50px
    const alpha = Math.max(0, 1 - progress); // Fade out
    
    const drawX = ft.x;
    const drawY = ft.y + offsetY;
    
    ctx.save();
    
    // Thick dark outline for readability
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.strokeText(ft.text, drawX, drawY);
    
    // Colored text
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, drawX, drawY);
    
    ctx.restore();
  }
}

export function clearAllFloatingTexts() {
  floatingTexts.length = 0;
}
