// Random events system

const EVENT_DEFINITIONS = [
  {
    id: 'goodHarvest',
    name: 'Dobry sezon!',
    desc: '+50% produkcji przez 30s',
    icon: 'food',
    duration: 30000,
    effect: { productionMultiplier: 1.5 },
  },
  {
    id: 'goldRush',
    name: 'Gorączka złota!',
    desc: '+100% $ z produkcji przez 20s',
    icon: 'coin',
    duration: 20000,
    effect: { moneyMultiplier: 2.0 },
  },
  {
    id: 'pests',
    name: 'Szkodniki!',
    desc: '-30% produkcji przez 25s',
    icon: 'food',
    duration: 25000,
    effect: { productionMultiplier: 0.7 },
  },
  {
    id: 'bonus',
    name: 'Bonus!',
    desc: '+$100 natychmiast',
    icon: 'coin',
    duration: 0,
    effect: { instantMoney: 100 },
  },
  {
    id: 'donation',
    name: 'Darowizna!',
    desc: '+20 drewna, +10 kamienia',
    icon: 'wood',
    duration: 0,
    effect: { instantResources: { wood: 20, stone: 10 } },
  },
  // New special events
  {
    id: 'bountifulHarvest',
    name: 'Urodzaj!',
    desc: '+200% produkcji jedzenia przez 40s',
    icon: 'food',
    duration: 40000,
    effect: { productionMultiplier: 3.0 },
  },
  {
    id: 'drought',
    name: 'Susza!',
    desc: '-50% produkcji jedzenia przez 30s',
    icon: 'food',
    duration: 30000,
    effect: { productionMultiplier: 0.5 },
  },
  {
    id: 'bandits',
    name: 'Bandyci!',
    desc: 'Strata 20% zasobów!',
    icon: 'stone',
    duration: 0,
    effect: { loseResourcesPercent: 0.2 },
  },
  {
    id: 'treasure',
    name: 'Skarb!',
    desc: '+500$ i +50 wszystkich zasobów',
    icon: 'coin',
    duration: 0,
    effect: { instantMoney: 500, instantResources: { wood: 50, stone: 50, food: 50 } },
  },
  {
    id: 'festival',
    name: 'Festiwal!',
    desc: 'Pracownicy zadowoleni: +75% produkcji przez 50s',
    icon: 'house',
    duration: 50000,
    effect: { productionMultiplier: 1.75 },
  },
];

export function createEventSystem() {
  let activeEvents = [];
  let lastEventTime = 0;
  const MIN_EVENT_INTERVAL = 45000; // 45s between events
  const MAX_EVENT_INTERVAL = 90000; // 90s between events
  let nextEventTime = Date.now() + MIN_EVENT_INTERVAL + Math.random() * (MAX_EVENT_INTERVAL - MIN_EVENT_INTERVAL);

  function update(currentTime, state) {
    // Remove expired events
    activeEvents = activeEvents.filter(e => currentTime < e.expiresAt);

    // Try to trigger new event
    if (currentTime >= nextEventTime && activeEvents.length === 0) {
      const event = EVENT_DEFINITIONS[Math.floor(Math.random() * EVENT_DEFINITIONS.length)];
      triggerEvent(event, currentTime, state);
      nextEventTime = currentTime + MIN_EVENT_INTERVAL + Math.random() * (MAX_EVENT_INTERVAL - MIN_EVENT_INTERVAL);
    }
  }

  function triggerEvent(eventDef, currentTime, state) {
    const event = {
      ...eventDef,
      triggeredAt: currentTime,
      expiresAt: currentTime + eventDef.duration,
    };

    if (eventDef.duration > 0) {
      activeEvents.push(event);
    }

    // Apply instant effects
    if (eventDef.effect.instantMoney) {
      state.resources.money += eventDef.effect.instantMoney;
    }
    if (eventDef.effect.instantResources) {
      for (const [res, amount] of Object.entries(eventDef.effect.instantResources)) {
        state.resources[res] = (state.resources[res] ?? 0) + amount;
      }
    }
    if (eventDef.effect.loseResourcesPercent) {
      const percent = eventDef.effect.loseResourcesPercent;
      state.resources.wood = Math.floor(state.resources.wood * (1 - percent));
      state.resources.stone = Math.floor(state.resources.stone * (1 - percent));
      state.resources.food = Math.floor(state.resources.food * (1 - percent));
    }

    return event;
  }

  function getActiveEffects() {
    let productionMult = 1;
    let moneyMult = 1;

    for (const event of activeEvents) {
      if (event.effect.productionMultiplier) {
        productionMult *= event.effect.productionMultiplier;
      }
      if (event.effect.moneyMultiplier) {
        moneyMult *= event.effect.moneyMultiplier;
      }
    }

    return { productionMult, moneyMult };
  }

  function getActiveEvents() {
    return [...activeEvents];
  }

  function addEvent(customEvent) {
    const expiresAt = Date.now() + customEvent.duration;
    activeEvents.push({
      ...customEvent,
      expiresAt,
    });
  }

  return {
    update,
    getActiveEffects,
    getActiveEvents,
    addEvent,
  };
}
