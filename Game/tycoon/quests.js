// Quest system

export const QUEST_DEFINITIONS = [
  // Early game
  {
    id: 'quest_build_5_houses',
    name: 'Pierwszy Osiedlak',
    desc: 'Zbuduj 5 domków',
    icon: 'house',
    requirement: (state) => {
      const instances = state.buildings?.instances || state.buildings?.byId || {};
      const houses = Object.values(instances).filter(b => b && b.type === 'house').length;
      return { current: houses, target: 5, met: houses >= 5 };
    },
    reward: { money: 500, wood: 50 },
  },
  {
    id: 'quest_build_3_farms',
    name: 'Zacznij Uprawiać',
    desc: 'Zbuduj 3 farmy',
    icon: 'farm',
    requirement: (state) => {
      const instances = state.buildings?.instances || state.buildings?.byId || {};
      const farms = Object.values(instances).filter(b => b && b.type === 'farm').length;
      return { current: farms, target: 3, met: farms >= 3 };
    },
    reward: { money: 300, food: 100 },
  },
  {
    id: 'quest_reach_day_30',
    name: 'Pierwszy Miesiąc',
    desc: 'Dotrzyj do dnia 30',
    icon: 'coin',
    requirement: (state) => {
      const day = state.time?.day || 1;
      return { current: day, target: 30, met: day >= 30 };
    },
    reward: { money: 1000, wood: 100, stone: 100 },
  },
  // Mid game
  {
    id: 'quest_upgrade_5_buildings',
    name: 'Mistrz Ulepszeń',
    desc: 'Ulepsz 5 budynków do poziomu 5+',
    icon: 'goldMine',
    requirement: (state) => {
      const instances = state.buildings?.instances || state.buildings?.byId || {};
      const upgraded = Object.values(instances).filter(b => b && b.level >= 5).length;
      return { current: upgraded, target: 5, met: upgraded >= 5 };
    },
    reward: { money: 2000, wood: 200, stone: 200 },
  },
  {
    id: 'quest_50_workers',
    name: 'Wielki Pracodawca',
    desc: 'Zatrudnij 50 pracowników łącznie',
    icon: 'house',
    requirement: (state) => {
      const assigned = state.workers?.assignedByBuildingId || {};
      const total = Object.values(assigned).reduce((sum, w) => sum + w, 0);
      return { current: total, target: 50, met: total >= 50 };
    },
    reward: { money: 3000, food: 500 },
  },
  {
    id: 'quest_10_research',
    name: 'Naukowiec',
    desc: 'Odkryj 10 badań',
    icon: 'warehouse',
    requirement: (state) => {
      const researched = Object.keys(state.research?.unlocked || {}).filter(r => state.research.unlocked[r]).length;
      return { current: researched, target: 10, met: researched >= 10 };
    },
    reward: { money: 5000 },
  },
  // Late game
  {
    id: 'quest_reach_day_100',
    name: 'Stulecie',
    desc: 'Dotrzyj do dnia 100',
    icon: 'coin',
    requirement: (state) => {
      const day = state.time?.day || 1;
      return { current: day, target: 100, met: day >= 100 };
    },
    reward: { money: 10000, wood: 1000, stone: 1000, food: 1000 },
  },
  {
    id: 'quest_level_20',
    name: 'Maksymalna Moc',
    desc: 'Ulepsz dowolny budynek do poziomu 20',
    icon: 'goldMine',
    requirement: (state) => {
      const instances = state.buildings?.instances || state.buildings?.byId || {};
      const levels = Object.values(instances).map(b => b?.level || 0);
      const maxLevel = levels.length > 0 ? Math.max(...levels) : 0;
      return { current: maxLevel, target: 20, met: maxLevel >= 20 };
    },
    reward: { money: 20000 },
  },
  {
    id: 'quest_100_buildings',
    name: 'Imperium',
    desc: 'Posiadaj 100 budynków',
    icon: 'market',
    requirement: (state) => {
      const instances = state.buildings?.instances || state.buildings?.byId || {};
      const count = Object.keys(instances).length;
      return { current: count, target: 100, met: count >= 100 };
    },
    reward: { money: 50000 },
  },
];

export function createQuestState() {
  return {
    completed: {}, // questId -> true
    claimed: {}, // questId -> true (reward claimed)
  };
}

export function ensureQuestState(state) {
  if (!state.quests) {
    state.quests = createQuestState();
  }
}

export function checkQuests(state) {
  ensureQuestState(state);
  
  const newlyCompleted = [];
  
  for (const quest of QUEST_DEFINITIONS) {
    if (state.quests.completed[quest.id]) continue; // Already done
    
    const result = quest.requirement(state);
    if (result.met) {
      state.quests.completed[quest.id] = true;
      newlyCompleted.push(quest);
    }
  }
  
  return newlyCompleted;
}

export function claimQuestReward(state, questId) {
  ensureQuestState(state);
  
  const quest = QUEST_DEFINITIONS.find(q => q.id === questId);
  if (!quest) return { ok: false, reason: 'Quest not found' };
  
  if (!state.quests.completed[questId]) {
    return { ok: false, reason: 'Quest not completed' };
  }
  
  if (state.quests.claimed[questId]) {
    return { ok: false, reason: 'Already claimed' };
  }
  
  // Give rewards
  if (quest.reward.money) state.resources.money += quest.reward.money;
  if (quest.reward.wood) state.resources.wood += quest.reward.wood;
  if (quest.reward.stone) state.resources.stone += quest.reward.stone;
  if (quest.reward.food) state.resources.food += quest.reward.food;
  
  state.quests.claimed[questId] = true;
  
  return { ok: true, quest };
}

export function getActiveQuests(state) {
  ensureQuestState(state);
  return QUEST_DEFINITIONS.filter(q => !state.quests.completed[q.id]);
}

export function getCompletedQuests(state) {
  ensureQuestState(state);
  return QUEST_DEFINITIONS.filter(q => state.quests.completed[q.id]);
}
