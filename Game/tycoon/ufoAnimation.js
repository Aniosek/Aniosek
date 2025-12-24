// Flying UFO animation when secret code is triggered

let ufoAnimation = null;

export function startUfoAnimation(canvas, onComplete) {
  const ufoImg = new Image();
  ufoImg.src = './Game/assets/Ufo.png';
  
  ufoAnimation = {
    x: canvas.width + 100, // Start off-screen right
    y: 100,
    targetX: canvas.width / 2,
    targetY: canvas.height / 2,
    startTime: performance.now(),
    duration: 3000, // 3 seconds
    img: ufoImg,
    onComplete,
  };
}

export function updateUfoAnimation(currentTime) {
  if (!ufoAnimation) return false;
  
  const elapsed = currentTime - ufoAnimation.startTime;
  const progress = Math.min(elapsed / ufoAnimation.duration, 1);
  
  // Ease-in-out movement
  const eased = progress < 0.5
    ? 2 * progress * progress
    : 1 - Math.pow(-2 * progress + 2, 2) / 2;
  
  ufoAnimation.x = ufoAnimation.x + (ufoAnimation.targetX - ufoAnimation.x) * 0.05;
  ufoAnimation.y = ufoAnimation.y + (ufoAnimation.targetY - ufoAnimation.y) * 0.05 + Math.sin(currentTime / 200) * 2;
  
  if (progress >= 1) {
    if (ufoAnimation.onComplete) {
      ufoAnimation.onComplete();
    }
    ufoAnimation = null;
    return false;
  }
  
  return true;
}

export function drawUfoAnimation(ctx) {
  if (!ufoAnimation) return;
  
  ctx.save();
  
  // Shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 10;
  
  // Draw UFO with slight rotation wobble
  const wobble = Math.sin(performance.now() / 100) * 0.1;
  ctx.translate(ufoAnimation.x, ufoAnimation.y);
  ctx.rotate(wobble);
  ctx.drawImage(ufoAnimation.img, -32, -32, 64, 64);
  
  // Laser beam effect
  ctx.shadowColor = 'transparent';
  const gradient = ctx.createLinearGradient(0, 0, 0, 200);
  gradient.addColorStop(0, 'rgba(0, 255, 0, 0.5)');
  gradient.addColorStop(1, 'rgba(0, 255, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(-20, 20, 40, 200);
  
  ctx.restore();
}

export function isUfoAnimationActive() {
  return ufoAnimation !== null;
}
