// Global upgrades / Research system

export const RESEARCH_DEFINITIONS = [
  {
    id: 'efficiency1',
    name: 'Efektywność I',
    desc: '+10% produkcji wszystkich budynków',
    cost: { money: 500, wood: 50, stone: 30 },
    effect: { productionBonus: 0.1 },
  },
  {
    id: 'efficiency2',
    name: 'Efektywność II',
    desc: '+20% produkcji wszystkich budynków',
    cost: { money: 1500, wood: 150, stone: 100 },
    requires: ['efficiency1'],
    effect: { productionBonus: 0.2 },
  },
  {
    id: 'housing',
    name: 'Lepsze Domy',
    desc: '+1 populacja na dom',
    cost: { money: 800, wood: 100, stone: 50 },
    effect: { housingBonus: 1 },
  },
  {
    id: 'market',
    name: 'Lepsze Targowiska',
    desc: '+50% $ ze sprzedaży',
    cost: { money: 1000, wood: 80, stone: 80 },
    effect: { marketBonus: 0.5 },
  },
  {
    id: 'workers',
    name: 'Szkolenie Pracowników',
    desc: '-50% konsumpcja jedzenia przez pracowników',
    cost: { money: 1200, wood: 60, stone: 40, food: 100 },
    effect: { workerFoodReduction: 0.5 },
  },
];

export function createResearchState() {
  return {
    unlocked: {},
  };
}

export function canResearch(state, researchId) {
  const def = RESEARCH_DEFINITIONS.find(r => r.id === researchId);
  if (!def) return false;
  
  if (state.research?.unlocked?.[researchId]) return false;
  
  if (def.requires) {
    for (const reqId of def.requires) {
      if (!state.research?.unlocked?.[reqId]) return false;
    }
  }
  
  for (const [key, amount] of Object.entries(def.cost)) {
    if ((state.resources[key] ?? 0) < amount) return false;
  }
  
  return true;
}

export function unlockResearch(state, researchId) {
  const def = RESEARCH_DEFINITIONS.find(r => r.id === researchId);
  if (!def || !canResearch(state, researchId)) return { ok: false };
  
  for (const [key, amount] of Object.entries(def.cost)) {
    state.resources[key] -= amount;
  }
  
  if (!state.research) state.research = { unlocked: {} };
  if (!state.research.unlocked) state.research.unlocked = {};
  state.research.unlocked[researchId] = true;
  
  return { ok: true };
}

export function getResearchEffects(state) {
  const effects = {
    productionBonus: 0,
    housingBonus: 0,
    marketBonus: 0,
    workerFoodReduction: 0,
  };
  
  if (!state.research?.unlocked) return effects;
  
  for (const researchId of Object.keys(state.research.unlocked)) {
    const def = RESEARCH_DEFINITIONS.find(r => r.id === researchId);
    if (def?.effect) {
      for (const [key, value] of Object.entries(def.effect)) {
        effects[key] += value;
      }
    }
  }
  
  return effects;
}
