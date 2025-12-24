import { computeAssignedWorkers, computePopulation, MAX_BUILDING_LEVEL } from './state.js';

function fmt(n) {
  return Math.floor(n).toLocaleString('pl-PL');
}

function money(n) {
  return `$${fmt(n)}`;
}

function countBuildingsByType(state, type) {
  let c = 0;
  for (const id of state.buildings.ids) {
    if (state.buildings.byId[id]?.type === type) c++;
  }
  return c;
}

function hasAnyMaxLevel(state, type) {
  for (const id of state.buildings.ids) {
    const inst = state.buildings.byId[id];
    if (inst?.type === type && (inst.level ?? 1) >= MAX_BUILDING_LEVEL) return true;
  }
  return false;
}

export function buildAchievementDefinitions() {
  // 20 hard achievements designed for long play.
  return [
    {
      id: 'hard_earned_1m',
      name: 'Milioner',
      desc: 'Zarób łącznie $1 000 000 z handlu.',
      icon: 'coin',
      isUnlocked: (s) => (s.stats?.moneyEarnedTotal ?? 0) >= 1_000_000,
    },
    {
      id: 'hard_earned_10m',
      name: 'Dekamilioner',
      desc: 'Zarób łącznie $10 000 000 z handlu.',
      icon: 'coin',
      isUnlocked: (s) => (s.stats?.moneyEarnedTotal ?? 0) >= 10_000_000,
    },
    {
      id: 'hard_wallet_1m',
      name: 'Góra złota',
      desc: 'Miej jednocześnie $1 000 000 na koncie.',
      icon: 'coin',
      isUnlocked: (s) => (s.resources?.money ?? 0) >= 1_000_000,
    },
    {
      id: 'ultra_wallet_5m',
      name: 'Multimilioner',
      desc: 'Miej jednocześnie $5 000 000 na koncie.',
      icon: 'ach_5m_money',
      isUnlocked: (s) => (s.resources?.money ?? 0) >= 5_000_000,
    },
    {
      id: 'hard_market_profit_5m',
      name: 'Król Handlu',
      desc: 'Uzyskaj $5 000 000 zysku ze sprzedaży na Rynku.',
      icon: 'market',
      isUnlocked: (s) => (s.stats?.marketProfitTotal ?? 0) >= 5_000_000,
    },
    {
      id: 'hard_all_max_types',
      name: 'Wszystko na MAX',
      desc: `Podnieś co najmniej po 1 budynku każdego typu do Lv ${MAX_BUILDING_LEVEL}.`,
      icon: 'market',
      isUnlocked: (s) =>
        hasAnyMaxLevel(s, 'lumberMill') &&
        hasAnyMaxLevel(s, 'quarry') &&
        hasAnyMaxLevel(s, 'farm') &&
        hasAnyMaxLevel(s, 'house') &&
        hasAnyMaxLevel(s, 'market'),
    },
    {
      id: 'hard_upgrades_150',
      name: 'Fundusz Rozwoju',
      desc: 'Wykonaj 150 ulepszeń budynków.',
      icon: 'stone',
      isUnlocked: (s) => (s.stats?.upgradesTotal ?? 0) >= 150,
    },
    {
      id: 'hard_buildings_60',
      name: 'Megamiasto',
      desc: 'Postaw 60 budynków łącznie.',
      icon: 'house',
      isUnlocked: (s) => (s.stats?.buildingsPlacedTotal ?? 0) >= 60,
    },
    {
      id: 'hard_houses_25',
      name: 'Dzielnica mieszkaniowa',
      desc: 'Postaw 25 Domów.',
      icon: 'house',
      isUnlocked: (s) => (s.stats?.builtByType?.house ?? countBuildingsByType(s, 'house')) >= 25,
    },
    {
      id: 'hard_population_80',
      name: 'Miasto tętni życiem',
      desc: 'Osiągnij populację 80.',
      icon: 'character',
      isUnlocked: (s) => computePopulation(s) >= 80,
    },
    {
      id: 'hard_assigned_60',
      name: 'Pełne zatrudnienie',
      desc: 'Miej 60 przydzielonych pracowników jednocześnie.',
      icon: 'character',
      isUnlocked: (s) => computeAssignedWorkers(s) >= 60,
    },
    {
      id: 'hard_prod_wood_200k',
      name: 'Leśny potentat',
      desc: 'Wyprodukuj łącznie 200 000 drewna.',
      icon: 'wood',
      isUnlocked: (s) => (s.stats?.produced?.wood ?? 0) >= 200_000,
    },
    {
      id: 'hard_prod_stone_150k',
      name: 'Kamienne imperium',
      desc: 'Wydobądź łącznie 150 000 kamienia.',
      icon: 'stone',
      isUnlocked: (s) => (s.stats?.produced?.stone ?? 0) >= 150_000,
    },
    {
      id: 'hard_prod_food_300k',
      name: 'Agro-biznes',
      desc: 'Wyhoduj łącznie 300 000 jedzenia.',
      icon: 'food',
      isUnlocked: (s) => (s.stats?.produced?.food ?? 0) >= 300_000,
    },
    {
      id: 'hard_day_365',
      name: 'Rok pracy',
      desc: 'Dotrwaj do dnia 365.',
      icon: 'tileGrass',
      isUnlocked: (s) => (s.time?.day ?? 1) >= 365,
    },
    {
      id: 'hard_markets_12',
      name: 'Sieć rynków',
      desc: 'Postaw 12 Rynków.',
      icon: 'market',
      isUnlocked: (s) => (s.stats?.builtByType?.market ?? countBuildingsByType(s, 'market')) >= 12,
    },
    {
      id: 'hard_farms_20',
      name: 'Rolnicza potęga',
      desc: 'Postaw 20 Farm.',
      icon: 'farm',
      isUnlocked: (s) => (s.stats?.builtByType?.farm ?? countBuildingsByType(s, 'farm')) >= 20,
    },
    {
      id: 'medium_lumbermills_10',
      name: 'Baron tartaków',
      desc: 'Postaw 10 Tartaków.',
      icon: 'ach_10_lumbermills',
      isUnlocked: (s) => (s.stats?.builtByType?.lumberMill ?? countBuildingsByType(s, 'lumberMill')) >= 10,
    },
    {
      id: 'hard_lumbermills_20',
      name: 'Przemysł drzewny',
      desc: 'Postaw 20 Tartaków.',
      icon: 'lumberMill',
      isUnlocked: (s) => (s.stats?.builtByType?.lumberMill ?? countBuildingsByType(s, 'lumberMill')) >= 20,
    },
    {
      id: 'hard_quarries_20',
      name: 'Przemysł kamienny',
      desc: 'Postaw 20 Kamieniołomów.',
      icon: 'quarry',
      isUnlocked: (s) => (s.stats?.builtByType?.quarry ?? countBuildingsByType(s, 'quarry')) >= 20,
    },
    {
      id: 'hard_money_spent_5m',
      name: 'Wielkie inwestycje',
      desc: 'Wydaj łącznie $5 000 000 na budowę i ulepszenia.',
      icon: 'coin',
      isUnlocked: (s) => (s.stats?.moneySpentTotal ?? 0) >= 5_000_000,
    },
    {
      id: 'hard_full_map',
      name: 'Zabudowa kompletna',
      desc: 'Zapełnij wszystkie pola mapy budynkami.',
      icon: 'tileGrass',
      isUnlocked: (s) => {
        const total = (s.map?.width ?? 0) * (s.map?.height ?? 0);
        const built = s.buildings?.ids?.length ?? 0;
        return total > 0 && built >= total;
      },
    },

    // Easter Egg Achievements
    {
      id: 'secret_konami',
      name: '↑↑↓↓←→←→BA',
      desc: 'Odkryłeś sekretny kod! Witaj w klubie.',
      icon: 'coin',
      isUnlocked: (s) => s.easterEggs?.konamiUnlocked ?? false,
    },
    {
      id: 'secret_clicker',
      name: 'Maniak Klikania',
      desc: 'Kliknąłeś logo 100 razy. Po co?',
      icon: 'character',
      isUnlocked: (s) => (s.easterEggs?.logoClicks ?? 0) >= 100,
    },
    {
      id: 'secret_map',
      name: 'Odkrywca Światów',
      desc: 'Odblokowałeś sekretną mapę!',
      icon: 'house',
      isUnlocked: (s) => s.easterEggs?.secretMapUnlocked ?? false,
    },
    {
      id: 'secret_aliens',
      name: '👽 Kontakt Trzeciego Stopnia',
      desc: 'Spotkałeś kosmitów! To było... niesamowite.',
      icon: 'ach_aliens',
      isUnlocked: (s) => s.easterEggs?.alienEventTriggered ?? false,
    },
    // Quest achievements
    {
      id: 'quest_master_bronze',
      name: 'Zleceniobiorca',
      desc: 'Ukończ 3 zadania',
      icon: 'coin',
      isUnlocked: (s) => {
        const completed = Object.keys(s.quests?.completed || {}).filter(k => s.quests.completed[k]).length;
        return completed >= 3;
      },
    },
    {
      id: 'quest_master_silver',
      name: 'Mistrz Zadań',
      desc: 'Ukończ 6 zadań',
      icon: 'goldMine',
      isUnlocked: (s) => {
        const completed = Object.keys(s.quests?.completed || {}).filter(k => s.quests.completed[k]).length;
        return completed >= 6;
      },
    },
    {
      id: 'quest_master_gold',
      name: 'Legenda Questów',
      desc: 'Ukończ wszystkie zadania!',
      icon: 'goldMine',
      isUnlocked: (s) => {
        const completed = Object.keys(s.quests?.completed || {}).filter(k => s.quests.completed[k]).length;
        return completed >= 9;
      },
    },
    {
      id: 'seasonal_survivor',
      name: 'Mistrz Czterech Pór',
      desc: 'Przetrwaj 120 dni (pełny cykl sezonów)',
      icon: 'house',
      isUnlocked: (s) => s.time?.day >= 120,
    },
  ];
}

export function ensureAchievementState(state) {
  if (!state.achievements || typeof state.achievements !== 'object') {
    state.achievements = { unlocked: {}, unlockedOrder: [] };
  }
  if (!state.achievements.unlocked || typeof state.achievements.unlocked !== 'object') {
    state.achievements.unlocked = {};
  }
  if (!Array.isArray(state.achievements.unlockedOrder)) {
    state.achievements.unlockedOrder = [];
  }
}

export function unlockAchievements(state, defs) {
  ensureAchievementState(state);

  const newlyUnlocked = [];
  for (const def of defs) {
    if (state.achievements.unlocked[def.id]) continue;
    if (!def.isUnlocked(state)) continue;

    const stamp = state.time?.ticks ?? Date.now();
    state.achievements.unlocked[def.id] = stamp;
    state.achievements.unlockedOrder.push(def.id);
    newlyUnlocked.push(def);
  }

  return newlyUnlocked;
}

export function countUnlocked(state) {
  ensureAchievementState(state);
  return Object.keys(state.achievements.unlocked).length;
}
