// Easter Eggs System

// Secret code tracker
const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let konamiProgress = 0;
let konamiUnlocked = false;

// Logo click counter
let logoClicks = 0;
let lastLogoClickTime = 0;

// Secret map
let secretMapUnlocked = false;

export function createEasterEggState() {
  return {
    konamiUnlocked: false,
    logoClicks: 0,
    secretMapUnlocked: false,
    alienEventTriggered: false,
  };
}

export function ensureEasterEggState(state) {
  if (!state.easterEggs) {
    state.easterEggs = createEasterEggState();
  }
}

// Konami Code listener
export function handleKonamiInput(key, state, canvas, onUfoLanded) {
  if (konamiUnlocked) return false;
  
  if (key === konamiSequence[konamiProgress]) {
    konamiProgress++;
    if (konamiProgress === konamiSequence.length) {
      konamiUnlocked = true;
      state.easterEggs.konamiUnlocked = true;
      // Give rewards
      state.resources.money += 1000000;
      state.resources.wood += 10000;
      state.resources.stone += 10000;
      state.resources.food += 10000;
      // Start UFO animation
      if (onUfoLanded) {
        onUfoLanded();
      }
      return true; // Signal achievement
    }
  } else {
    konamiProgress = 0;
  }
  return false;
}

// Logo click handler
export function handleLogoClick(state) {
  const now = Date.now();
  if (now - lastLogoClickTime < 500) {
    logoClicks++;
    state.easterEggs.logoClicks = logoClicks;
  } else {
    logoClicks = 1;
    state.easterEggs.logoClicks = 1;
  }
  lastLogoClickTime = now;
  
  return logoClicks >= 100; // Achievement at 100 clicks
}

// Secret map unlock condition
export function checkSecretMapUnlock(state) {
  if (secretMapUnlocked || state.easterEggs?.secretMapUnlocked) return false;
  
  // Unlock after day 100 with all building types maxed
  if ((state.time?.day ?? 0) >= 100) {
    const types = ['lumberMill', 'quarry', 'farm', 'house', 'market'];
    const allMaxed = types.every(type => {
      const count = state.stats?.builtByType?.[type] ?? 0;
      return count >= 20;
    });
    
    if (allMaxed) {
      secretMapUnlocked = true;
      state.easterEggs.secretMapUnlocked = true;
      return true;
    }
  }
  return false;
}

// Alien invasion event (super rare)
export function rollForAlienEvent(state) {
  if (state.easterEggs?.alienEventTriggered) return null;
  
  // 0.1% chance per tick
  if (Math.random() < 0.001) {
    state.easterEggs.alienEventTriggered = true;
    return {
      name: '👽 Inwazja Kosmitów!',
      desc: 'UFO ląduje w Twojej wiosce i zostawia zaawansowaną technologię!',
      duration: 60000, // 60 seconds
      effect: {
        productionMult: 5,
        moneyMult: 10,
      },
    };
  }
  return null;
}

export function getKonamiUnlocked() {
  return konamiUnlocked;
}

export function getDevModeActive() {
  return devModeActive;
}

export function getSecretMapUnlocked() {
  return secretMapUnlocked;
}
