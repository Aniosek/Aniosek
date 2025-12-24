// Achievement notification popup system

const notifications = [];
let nextId = 0;

export function addAchievementNotification(achievement) {
  notifications.push({
    id: nextId++,
    achievement,
    createdAt: performance.now(),
    duration: 5000, // 5 seconds
  });
}

export function updateNotifications(currentTime) {
  // Remove expired notifications
  for (let i = notifications.length - 1; i >= 0; i--) {
    const notif = notifications[i];
    if (currentTime - notif.createdAt > notif.duration) {
      notifications.splice(i, 1);
    }
  }
}

export function drawNotifications(ctx, currentTime, getIconSrc) {
  const startY = 80; // Below topbar
  const spacing = 90;
  const width = 320;
  const height = 80;
  const padding = 12;

  notifications.forEach((notif, index) => {
    const age = currentTime - notif.createdAt;
    const progress = age / notif.duration;
    
    // Slide in animation (first 0.3s)
    let offsetX = 0;
    if (age < 300) {
      offsetX = (1 - age / 300) * (width + 20);
    }
    
    // Fade out animation (last 0.5s)
    let opacity = 1;
    if (progress > 0.9) {
      opacity = (1 - progress) / 0.1;
    }

    const x = ctx.canvas.width - width - 20 + offsetX;
    const y = startY + index * spacing;

    ctx.save();
    ctx.globalAlpha = opacity;

    // Background with shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    
    // Gold gradient background
    const gradient = ctx.createLinearGradient(x, y, x, y + height);
    gradient.addColorStop(0, '#FFD700');
    gradient.addColorStop(1, '#FFA500');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, width, height);
    
    // Border
    ctx.strokeStyle = '#FF8C00';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, width, height);

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Achievement title
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('🏆 Osiągnięcie!', x + padding, y + padding + 14);

    // Achievement name
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(notif.achievement.name, x + padding, y + padding + 38);

    // Achievement description
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#333333';
    ctx.fillText(notif.achievement.desc, x + padding, y + padding + 58);

    ctx.restore();
  });
}
