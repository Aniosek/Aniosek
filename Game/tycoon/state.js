import { safeParseJson, nowMs, clamp } from './util.js';
import { addFloatingText } from './floatingText.js';
import { getResearchEffects } from './research.js';
import { getCurrentSeason, getSeasonEffects } from './seasons.js';

const TILE_SIZE = 64;

const STORAGE_KEY = 'tycoon_save_v1';

export const RESOURCE_KEYS = ['money', 'wood', 'stone', 'food'];

export const MAX_BUILDING_LEVEL = 20;

function ensureStats(state) {
  if (!state.stats || typeof state.stats !== 'object') state.stats = {};
  if (!state.stats.produced || typeof state.stats.produced !== 'object') {
    state.stats.produced = { wood: 0, stone: 0, food: 0 };
  }
  if (!state.stats.builtByType || typeof state.stats.builtByType !== 'object') {
    state.stats.builtByType = { lumberMill: 0, quarry: 0, farm: 0, house: 0, market: 0, bakery: 0, goldMine: 0, warehouse: 0 };
  }

  state.stats.moneySpentTotal = Number(state.stats.moneySpentTotal ?? 0) || 0;
  state.stats.moneyEarnedTotal = Number(state.stats.moneyEarnedTotal ?? 0) || 0;
  state.stats.marketProfitTotal = Number(state.stats.marketProfitTotal ?? 0) || 0;
  state.stats.buildingsPlacedTotal = Number(state.stats.buildingsPlacedTotal ?? 0) || 0;
  state.stats.upgradesTotal = Number(state.stats.upgradesTotal ?? 0) || 0;

  for (const k of ['wood', 'stone', 'food']) {
    state.stats.produced[k] = Number(state.stats.produced[k] ?? 0) || 0;
  }
  for (const k of ['lumberMill', 'quarry', 'farm', 'house', 'market', 'bakery', 'goldMine', 'warehouse']) {
    state.stats.builtByType[k] = Number(state.stats.builtByType[k] ?? 0) || 0;
  }
}

export const BUILDINGS = [
  {
    id: 'lumberMill',
    name: 'Tartak',
    desc: '+ drewno (z pracownikami)',
    sprite: 'lumberMill', // Now uses asset key
    maxWorkers: 3,
    cost: { money: 30, wood: 0, stone: 0, food: 0 },
    producePerWorker: { wood: 1 },
    upgradeBaseCost: { money: 20, wood: 6, stone: 0, food: 0 },
  },
  {
    id: 'quarry',
    name: 'Kamieniołom',
    desc: '+ kamień (z pracownikami)',
    sprite: 'quarry', // Now uses asset key
    maxWorkers: 3,
    cost: { money: 35, wood: 0, stone: 0, food: 0 },
    producePerWorker: { stone: 1 },
    upgradeBaseCost: { money: 24, wood: 0, stone: 6, food: 0 },
  },
  {
    id: 'farm',
    name: 'Farma',
    desc: '+ jedzenie (z pracownikami)',
    sprite: 'farm', // Now uses asset key
    maxWorkers: 3,
    cost: { money: 25, wood: 0, stone: 0, food: 0 },
    producePerWorker: { food: 1 },
    upgradeBaseCost: { money: 16, wood: 4, stone: 0, food: 0 },
  },
  {
    id: 'house',
    name: 'Dom',
    desc: '+ populacja (pracownicy)',
    sprite: 'house', // Now uses asset key
    maxWorkers: 0,
    cost: { money: 20, wood: 5, stone: 0, food: 0 },
    housing: 2,
    upgradeBaseCost: { money: 14, wood: 8, stone: 2, food: 0 },
  },
  {
    id: 'market',
    name: 'Rynek',
    desc: 'Sprzedaje zasoby → $ (z pracownikami)',
    sprite: 'market', // Now uses asset key
    maxWorkers: 2,
    cost: { money: 45, wood: 5, stone: 5, food: 0 },
    sell: true,
    upgradeBaseCost: { money: 28, wood: 6, stone: 6, food: 0 },
  },
  {
    id: 'bakery',
    name: 'Piekarnia',
    desc: 'Jedzenie → $$$ (wymaga jedzenia)',
    sprite: 'market',
    maxWorkers: 2,
    cost: { money: 80, wood: 10, stone: 8, food: 0 },
    consumePerWorker: { food: 1 },
    producePerWorker: { money: 3 },
    upgradeBaseCost: { money: 40, wood: 8, stone: 8, food: 0 },
  },
  {
    id: 'goldMine',
    name: 'Kopalnia Złota',
    desc: '$$$ (z pracownikami)',
    sprite: 'quarry',
    maxWorkers: 4,
    cost: { money: 150, wood: 15, stone: 20, food: 0 },
    producePerWorker: { money: 2 },
    upgradeBaseCost: { money: 60, wood: 10, stone: 15, food: 0 },
  },
  {
    id: 'warehouse',
    name: 'Magazyn',
    desc: '+100 limit zasobów',
    sprite: 'house',
    maxWorkers: 0,
    cost: { money: 100, wood: 20, stone: 15, food: 0 },
    storage: 100,
    upgradeBaseCost: { money: 50, wood: 15, stone: 10, food: 0 },
  },
  {
    id: 'ufo',
    name: '🛸 UFO',
    desc: 'Sekretna technologia kosmiczna! (Easter Egg)',
    sprite: 'ufo',
    cost: { money: 0, wood: 0, stone: 0, food: 0 },
    maxWorkers: 3,
    producePerWorker: { money: 1000 },
    upgradeBaseCost: { money: 10000, wood: 1000, stone: 1000, food: 0 },
  },
];

export const SELL_PRICES = {
  wood: 2,
  stone: 3,
  food: 1,
};

export function getBuildingDef(id) {
  return BUILDINGS.find((b) => b.id === id) ?? null;
}

function getInstanceLevel(inst) {
  const level = Number(inst?.level);
  if (!Number.isFinite(level) || level < 1) return 1;
  return Math.min(MAX_BUILDING_LEVEL, Math.floor(level));
}

export function getBuildingLevel(state, buildingInstanceId) {
  const inst = state.buildings.byId[buildingInstanceId];
  if (!inst) return 1;
  return getInstanceLevel(inst);
}

export function effectiveMaxWorkers(inst, def) {
  const base = def?.maxWorkers ?? 0;
  if (base <= 0) return 0;
  const level = getInstanceLevel(inst);
  return base + (level - 1);
}

export function effectiveHousing(inst, def, state) {
  const base = def?.housing ?? 0;
  if (base <= 0) return 0;
  const level = getInstanceLevel(inst);
  const researchEffects = state ? getResearchEffects(state) : { housingBonus: 0 };
  return (base + researchEffects.housingBonus) * level;
}

export function getUpgradeCost(state, buildingInstanceId) {
  const inst = state.buildings.byId[buildingInstanceId];
  if (!inst) return null;
  const def = getBuildingDef(inst.type);
  if (!def?.upgradeBaseCost) return null;

  const level = getInstanceLevel(inst);
  const nextLevel = level + 1;
  if (nextLevel > MAX_BUILDING_LEVEL) return null;

  // Quadratic scaling makes late-game upgrades a real goal
  const factor = (nextLevel - 1) * (nextLevel - 1);
  const base = def.upgradeBaseCost;
  return {
    money: (base.money ?? 0) * factor,
    wood: (base.wood ?? 0) * factor,
    stone: (base.stone ?? 0) * factor,
    food: (base.food ?? 0) * factor,
  };
}

export function canUpgradeBuilding(state, buildingInstanceId) {
  const cost = getUpgradeCost(state, buildingInstanceId);
  if (!cost) return false;
  return canAfford(state, cost);
}

export function upgradeBuilding(state, buildingInstanceId) {
  const inst = state.buildings.byId[buildingInstanceId];
  if (!inst) return { ok: false, reason: 'missing' };

  const level = getInstanceLevel(inst);
  if (level >= MAX_BUILDING_LEVEL) return { ok: false, reason: 'max_level' };

  const cost = getUpgradeCost(state, buildingInstanceId);
  if (!cost) return { ok: false, reason: 'no_cost' };
  if (!canAfford(state, cost)) return { ok: false, reason: 'cannot_afford' };

  payCost(state, cost);
  inst.level = level + 1;

  ensureStats(state);
  state.stats.upgradesTotal += 1;

  // Clamp assigned workers if definitions change in the future
  const def = getBuildingDef(inst.type);
  const maxW = effectiveMaxWorkers(inst, def);
  const current = state.workers.assignedByBuildingId[buildingInstanceId] ?? 0;
  if (current > maxW) state.workers.assignedByBuildingId[buildingInstanceId] = maxW;

  return { ok: true, level: inst.level };
}

function initialGrid(width, height) {
  const tiles = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      tiles.push({ x, y, buildingId: null });
    }
  }
  return tiles;
}

export function createInitialState() {
  const state = {
    version: 1,
    time: {
      startedAtMs: nowMs(),
      lastTickMs: nowMs(),
      ticks: 0,
      day: 1,
    },
    map: {
      width: 12,
      height: 8,
      tiles: initialGrid(12, 8),
    },
    resources: {
      money: 120,
      wood: 10,
      stone: 5,
      food: 20,
    },
    population: {
      base: 2,
    },
    buildings: {
      nextId: 1,
      byId: {},
      ids: [],
    },
    workers: {
      assignedByBuildingId: {},
    },
    selection: {
      placeBuildingType: 'farm',
      selectedBuildingInstanceId: null,
    },
    character: {
      name: 'Kierownik',
      x: 1,
      y: 1,
    },
    stats: {
      moneySpentTotal: 0,
      moneyEarnedTotal: 0,
      marketProfitTotal: 0,
      buildingsPlacedTotal: 0,
      upgradesTotal: 0,
      produced: { wood: 0, stone: 0, food: 0 },
      builtByType: { lumberMill: 0, quarry: 0, farm: 0, house: 0, market: 0, bakery: 0, goldMine: 0, warehouse: 0 },
    },
    achievements: {
      unlocked: {},
      unlockedOrder: [],
    },
  };

  ensureStats(state);
  return state;
}

export function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  const parsed = safeParseJson(raw);
  if (!parsed || typeof parsed !== 'object') return null;
  if (parsed.version !== 1) return null;

  // Backward compatible defaults
  if (!parsed.population || typeof parsed.population !== 'object') {
    parsed.population = { base: 2 };
  }
  if (typeof parsed.population.base !== 'number') {
    parsed.population.base = 2;
  }

  // Backward compatible defaults: building levels
  if (parsed.buildings?.byId && typeof parsed.buildings.byId === 'object') {
    for (const inst of Object.values(parsed.buildings.byId)) {
      if (!inst || typeof inst !== 'object') continue;
      if (inst.level == null) inst.level = 1;
    }
  }

  // Backward compatible defaults: stats + achievements
  ensureStats(parsed);
  if (!parsed.achievements || typeof parsed.achievements !== 'object') {
    parsed.achievements = { unlocked: {}, unlockedOrder: [] };
  }
  if (!parsed.achievements.unlocked || typeof parsed.achievements.unlocked !== 'object') {
    parsed.achievements.unlocked = {};
  }
  if (!Array.isArray(parsed.achievements.unlockedOrder)) {
    parsed.achievements.unlockedOrder = [];
  }

  // Calculate offline progress (max 12 hours)
  if (parsed.time?.lastSaveTime) {
    const now = Date.now();
    const elapsed = now - parsed.time.lastSaveTime;
    const maxOfflineMs = 12 * 60 * 60 * 1000; // 12 hours
    const offlineMs = Math.min(elapsed, maxOfflineMs);
    const offlineTicks = Math.floor(offlineMs / 1000); // 1 tick per second
    
    if (offlineTicks > 30) { // Only if more than 30 seconds
      // Simplified offline production - 50% efficiency
      const efficiency = 0.5;
      for (let i = 0; i < Math.min(offlineTicks, 3600); i++) { // Max 1 hour simulation
        for (const id of parsed.buildings?.ids || []) {
          const inst = parsed.buildings.byId[id];
          const def = getBuildingDef(inst.type);
          if (def?.producePerWorker) {
            const workers = parsed.workers?.assignedByBuildingId?.[id] || 0;
            for (const [res, amt] of Object.entries(def.producePerWorker)) {
              if (res === 'money') {
                parsed.resources.money += amt * workers * efficiency;
              } else {
                parsed.resources[res] = (parsed.resources[res] || 0) + amt * workers * efficiency;
              }
            }
          }
        }
      }
      
      console.log(`Offline progress: ${Math.floor(offlineMs / 60000)} minutes`);
    }
  }

  return parsed;
}

export function saveState(state) {
  state.time.lastSaveTime = Date.now();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearSavedState() {
  localStorage.removeItem(STORAGE_KEY);
}

export function getTile(state, x, y) {
  if (x < 0 || y < 0 || x >= state.map.width || y >= state.map.height) return null;
  return state.map.tiles[y * state.map.width + x];
}

export function computePopulation(state) {
  let housing = 0;
  for (const id of state.buildings.ids) {
    const inst = state.buildings.byId[id];
    const def = getBuildingDef(inst.type);
    housing += effectiveHousing(inst, def, state);
  }
  const base = state.population?.base ?? 0;
  return base + housing;
}

export function computeAssignedWorkers(state) {
  let assigned = 0;
  for (const id of state.buildings.ids) {
    assigned += state.workers.assignedByBuildingId[id] ?? 0;
  }
  return assigned;
}

export function availableWorkers(state) {
  const pop = computePopulation(state);
  const assigned = computeAssignedWorkers(state);
  return Math.max(0, pop - assigned);
}

export function canAfford(state, cost) {
  for (const key of RESOURCE_KEYS) {
    const need = cost[key] ?? 0;
    if ((state.resources[key] ?? 0) < need) return false;
  }
  return true;
}

export function payCost(state, cost) {
  ensureStats(state);
  for (const key of RESOURCE_KEYS) {
    const need = cost[key] ?? 0;
    state.resources[key] -= need;
  }

  state.stats.moneySpentTotal += cost.money ?? 0;
}

export function placeBuilding(state, x, y, buildingTypeId) {
  const tile = getTile(state, x, y);
  if (!tile || tile.buildingId) return { ok: false, reason: 'tile_occupied' };

  const def = getBuildingDef(buildingTypeId);
  if (!def) return { ok: false, reason: 'unknown_building' };
  if (!canAfford(state, def.cost)) return { ok: false, reason: 'cannot_afford' };

  payCost(state, def.cost);

  const instanceId = String(state.buildings.nextId++);
  const instance = {
    id: instanceId,
    type: def.id,
    x,
    y,
    level: 1,
  };

  state.buildings.byId[instanceId] = instance;
  state.buildings.ids.push(instanceId);
  state.workers.assignedByBuildingId[instanceId] = 0;
  tile.buildingId = instanceId;

  ensureStats(state);
  state.stats.buildingsPlacedTotal += 1;
  state.stats.builtByType[def.id] = (state.stats.builtByType[def.id] ?? 0) + 1;

  // Convenience: auto-assign 1 worker if this building can use workers
  if ((def.maxWorkers ?? 0) > 0) {
    setAssignedWorkers(state, instanceId, 1);
  }

  return { ok: true, instanceId };
}

export function setAssignedWorkers(state, buildingInstanceId, desired) {
  const inst = state.buildings.byId[buildingInstanceId];
  if (!inst) return;
  const def = getBuildingDef(inst.type);
  const maxWorkers = effectiveMaxWorkers(inst, def);

  const current = state.workers.assignedByBuildingId[buildingInstanceId] ?? 0;
  const desiredClamped = clamp(desired, 0, maxWorkers);

  const delta = desiredClamped - current;
  if (delta === 0) return;

  if (delta > 0) {
    const avail = availableWorkers(state);
    const add = Math.min(avail, delta);
    state.workers.assignedByBuildingId[buildingInstanceId] = current + add;
    return;
  }

  state.workers.assignedByBuildingId[buildingInstanceId] = desiredClamped;
}

export function tickEconomy(state, effects = { productionMult: 1, moneyMult: 1 }) {
  ensureStats(state);
  state.time.ticks += 1;
  if (state.time.ticks % 30 === 0) state.time.day += 1;

  // Get season effects
  const season = getCurrentSeason(state.time.day);
  const seasonEffects = getSeasonEffects(season);

  // Get research effects
  const researchEffects = getResearchEffects(state);

  // Calculate storage limit
  let storageLimit = 500; // base
  for (const id of state.buildings.ids) {
    const inst = state.buildings.byId[id];
    const def = getBuildingDef(inst.type);
    if (def?.storage) {
      const level = getInstanceLevel(inst);
      storageLimit += def.storage * level;
    }
  }

  // Upkeep: assigned workers consume food periodically.
  // Every 10 ticks: need = assigned workers. If missing food, efficiency drops.
  let efficiency = 1;
  if (state.time.ticks % 10 === 0) {
    const assigned = computeAssignedWorkers(state);
    const needFood = assigned * (1 - researchEffects.workerFoodReduction) * seasonEffects.foodConsumptionMult;
    const haveFood = state.resources.food ?? 0;
    if (needFood > 0) {
      const used = Math.min(haveFood, needFood);
      state.resources.food = haveFood - used;
      efficiency = (used / needFood) * effects.productionMult * seasonEffects.productionMult;
    } else {
      efficiency = effects.productionMult * seasonEffects.productionMult;
    }
  } else {
    efficiency = effects.productionMult * seasonEffects.productionMult;
  }

  for (const id of state.buildings.ids) {
    const inst = state.buildings.byId[id];
    const def = getBuildingDef(inst.type);
    const workers = state.workers.assignedByBuildingId[id] ?? 0;
    const level = getInstanceLevel(inst);

    // Check if building consumes resources
    let canProduce = true;
    if (def?.consumePerWorker && workers > 0) {
      for (const [resource, perWorker] of Object.entries(def.consumePerWorker)) {
        const needed = perWorker * workers * level * efficiency;
        const have = state.resources[resource] ?? 0;
        if (have < needed) {
          canProduce = false;
          break;
        }
      }
      if (canProduce) {
        for (const [resource, perWorker] of Object.entries(def.consumePerWorker)) {
          const consumed = perWorker * workers * level * efficiency;
          state.resources[resource] -= consumed;
        }
      }
    }

    if (def?.producePerWorker && workers > 0 && canProduce) {
      for (const [resource, perWorker] of Object.entries(def.producePerWorker)) {
        let produced = perWorker * workers * level * efficiency * (1 + researchEffects.productionBonus);
        if (resource === 'money') {
          produced *= effects.moneyMult;
        }
        const current = state.resources[resource] ?? 0;
        const newAmount = Math.min(current + produced, resource === 'money' ? 999999 : storageLimit);
        state.resources[resource] = newAmount;
        
        if (resource === 'wood' || resource === 'stone' || resource === 'food') {
          state.stats.produced[resource] += produced;
        }
        
        // Floating text feedback
        const centerX = inst.x * TILE_SIZE + TILE_SIZE / 2;
        const centerY = inst.y * TILE_SIZE + TILE_SIZE / 2;
        const resourceName = resource === 'wood' ? 'Drewno' : resource === 'stone' ? 'Kamień' : resource === 'food' ? 'Jedzenie' : '';
        const text = resource === 'money' ? `+$${Math.floor(produced)}` : `+${Math.floor(produced)} ${resourceName}`;
        const color = resource === 'money' ? '#FFD700' : '#4CAF50';
        addFloatingText(centerX, centerY, text, color);
      }
    }

    if (def?.sell && workers > 0) {
      const capacity = workers * 2 * level * efficiency;
      let remaining = capacity;
      let totalGained = 0;
      for (const resource of ['wood', 'stone', 'food']) {
        if (remaining <= 0) break;
        const have = state.resources[resource] ?? 0;
        if (have <= 0) continue;
        const sell = Math.min(have, remaining);
        state.resources[resource] -= sell;
        const gained = sell * (SELL_PRICES[resource] ?? 1) * level * (1 + researchEffects.marketBonus);
        state.resources.money += gained;
        state.stats.moneyEarnedTotal += gained;
        state.stats.marketProfitTotal += gained;
        totalGained += gained;
        remaining -= sell;
      }
      
      // Floating text for money gained
      if (totalGained > 0) {
        const centerX = inst.x * TILE_SIZE + TILE_SIZE / 2;
        const centerY = inst.y * TILE_SIZE + TILE_SIZE / 2;
        addFloatingText(centerX, centerY, `+$${Math.floor(totalGained)}`, '#FFD700');
      }
    }
  }
}
