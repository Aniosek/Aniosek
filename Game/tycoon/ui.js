import {
  BUILDINGS,
  SELL_PRICES,
  computePopulation,
  computeAssignedWorkers,
  availableWorkers,
  getBuildingDef,
  effectiveMaxWorkers,
  getBuildingLevel,
  getUpgradeCost,
  canUpgradeBuilding,
  MAX_BUILDING_LEVEL,
} from './state.js';
import { formatInt, formatMoney } from './util.js';
import { getIconSrc } from './ui-icons.js';
import { buildAchievementDefinitions, countUnlocked } from './achievements.js';
import { RESEARCH_DEFINITIONS, canResearch } from './research.js';
import { QUEST_DEFINITIONS } from './quests.js';
import { getCurrentSeason } from './seasons.js';

function iconHtml(key) {
  const src = getIconSrc(key);
  return `<img class="icon" alt="" src="${src}" />`;
}

function costText(cost) {
  const parts = [];
  if (cost.money) parts.push(`$${cost.money}`);
  if (cost.wood) parts.push(`${cost.wood} drewno`);
  if (cost.stone) parts.push(`${cost.stone} kamień`);
  if (cost.food) parts.push(`${cost.food} jedzenie`);
  return parts.length ? parts.join(' · ') : '0';
}

function upgradeText(cost) {
  if (!cost) return '—';
  return costText(cost);
}

export function createUi({ ui, actions, eventSystem }) {
  const achievementDefs = buildAchievementDefinitions();
  function renderTopbar(state) {
    const season = getCurrentSeason(state.time.day);
    ui.elDay.textContent = `Dzień: ${state.time.day} | ${season.name}`;
    ui.elMoney.textContent = formatMoney(state.resources.money);
    
    // Render active events
    const elEvent = document.getElementById('stat-event');
    if (eventSystem) {
      const activeEvents = eventSystem.getActiveEvents();
      if (activeEvents.length > 0) {
        const event = activeEvents[0];
        elEvent.textContent = `⚡ ${event.name}`;
        elEvent.style.display = 'block';
      } else {
        elEvent.style.display = 'none';
      }
    }
  }

  function renderResources(state) {
    const rows = [
      { key: 'money', label: 'Pieniądze', icon: 'coin', value: formatMoney(state.resources.money) },
      { key: 'wood', label: 'Drewno', icon: 'wood', value: formatInt(state.resources.wood) },
      { key: 'stone', label: 'Kamień', icon: 'stone', value: formatInt(state.resources.stone) },
      { key: 'food', label: 'Jedzenie', icon: 'food', value: formatInt(state.resources.food) },
    ];

    ui.elResources.innerHTML = rows
      .map(
        (r) =>
          `<div class="row">
            <div class="kv">${iconHtml(r.icon)}<div class="kv__label">${r.label}</div></div>
            <div class="kv__value">${r.value}</div>
          </div>`
      )
      .join('');
  }

  function renderShop(state) {
    const selected = state.selection.placeBuildingType;
    
    // Check if UFO building already exists on map
    const ufoExists = state.map.tiles.some(tile => {
      if (!tile.buildingInstanceId) return false;
      const building = state.buildings.instances[tile.buildingInstanceId];
      return building && building.type === 'ufo';
    });
    
    // Filter buildings - hide UFO unless Konami unlocked AND not already placed
    const buildings = BUILDINGS.filter(b => {
      if (b.id === 'ufo' && (!state.easterEggs?.konamiUnlocked || ufoExists)) return false;
      return true;
    });
    
    ui.elShop.innerHTML = `
      <div class="shop__grid">
        ${buildings.map((b) => {
          const selectedClass = b.id === selected ? 'shopItem--selected' : '';
          return `
            <button type="button" class="shopItem ${selectedClass}" data-building="${b.id}">
              <div class="shopItem__left">
                <img class="icon" alt="" src="${getIconSrc(b.sprite)}" />
                <div style="min-width:0">
                  <div class="shopItem__name">${b.name}</div>
                  <div class="shopItem__desc">${b.desc}</div>
                  <div class="shopItem__desc">Koszt: ${costText(b.cost)}</div>
                </div>
              </div>
              <div class="pill">Wybierz</div>
            </button>
          `;
        }).join('')}
      </div>
      <div class="muted" style="margin-top:10px">Ceny sprzedaży (Rynek): drewno $${SELL_PRICES.wood}, kamień $${SELL_PRICES.stone}, jedzenie $${SELL_PRICES.food}</div>
    `;

    ui.elShop.querySelectorAll('[data-building]').forEach((btn) => {
      btn.addEventListener('click', () => {
        actions.selectBuildType(btn.getAttribute('data-building'));
      });
    });
  }

  function renderResearch(state) {
    ui.elResearch.innerHTML = `
      <div class="shop__grid">
        ${RESEARCH_DEFINITIONS.map((r) => {
          const unlocked = state.research?.unlocked?.[r.id] ?? false;
          const canBuy = !unlocked && canResearch(state, r.id);
          const disabledClass = unlocked ? 'shopItem--disabled' : '';
          return `
            <button type="button" class="shopItem ${disabledClass}" data-research="${r.id}" ${!canBuy ? 'disabled' : ''}>
              <div class="shopItem__left">
                <img class="icon" alt="" src="${getIconSrc('coin')}" />
                <div style="min-width:0">
                  <div class="shopItem__name">${r.name}</div>
                  <div class="shopItem__desc">${r.desc}</div>
                  <div class="shopItem__desc">Koszt: ${costText(r.cost)}</div>
                </div>
              </div>
              <div class="pill">${unlocked ? 'Odkryte' : 'Odkryj'}</div>
            </button>
          `;
        }).join('')}
      </div>
    `;

    ui.elResearch.querySelectorAll('[data-research]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const researchId = btn.getAttribute('data-research');
        actions.doResearch(researchId);
      });
    });
  }

  function renderWorkers(state) {
    const pop = computePopulation(state);
    const assigned = computeAssignedWorkers(state);
    const avail = availableWorkers(state);

    const buildingRows = state.buildings.ids
      .map((id) => {
        const inst = state.buildings.byId[id];
        const def = getBuildingDef(inst.type);
        const assignedHere = state.workers.assignedByBuildingId[id] ?? 0;
        const max = effectiveMaxWorkers(inst, def);
        const level = getBuildingLevel(state, id);

        const canMinus = assignedHere > 0;
        const canPlus = assignedHere < max && avail > 0;

        return `
          <div class="row">
            <div class="kv">
              <img class="icon" alt="" src="${getIconSrc(def.sprite)}" />
              <div class="kv__label">${def.name} <span class="muted">Lv ${level} · (${inst.x},${inst.y})</span></div>
            </div>
            <div class="controls">
              <button class="smallBtn" type="button" data-w="minus" data-id="${id}" ${canMinus ? '' : 'disabled'}>-</button>
              <div class="pill">${assignedHere}/${max}</div>
              <button class="smallBtn" type="button" data-w="plus" data-id="${id}" ${canPlus ? '' : 'disabled'}>+</button>
            </div>
          </div>
        `;
      })
      .join('');

    ui.elWorkers.innerHTML = `
      <div class="row">
        <div class="kv"><div class="kv__label">Populacja</div></div>
        <div class="kv__value">${pop}</div>
      </div>
      <div class="row">
        <div class="kv"><div class="kv__label">Przydzieleni</div></div>
        <div class="kv__value">${assigned}</div>
      </div>
      <div class="row">
        <div class="kv"><div class="kv__label">Wolni</div></div>
        <div class="kv__value">${avail}</div>
      </div>
      ${buildingRows || '<div class="muted">Postaw budynki, aby przydzielać pracowników.</div>'}
    `;

    ui.elWorkers.querySelectorAll('[data-w][data-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const dir = btn.getAttribute('data-w');
        actions.adjustWorkers(id, dir === 'plus' ? 1 : -1);
      });
    });
  }

  function renderSelectedBuilding(state) {
    const selectedId = state.selection.selectedBuildingInstanceId;
    if (!selectedId) {
      ui.elBuilding.innerHTML = '<div class="muted">Kliknij budynek na mapie, aby zobaczyć szczegóły.</div>';
      return;
    }

    const inst = state.buildings.byId[selectedId];
    if (!inst) {
      ui.elBuilding.innerHTML = '<div class="muted">Brak.</div>';
      return;
    }

    const def = getBuildingDef(inst.type);
    const workers = state.workers.assignedByBuildingId[selectedId] ?? 0;
    const level = getBuildingLevel(state, selectedId);
    const upgradeCost = getUpgradeCost(state, selectedId);
    const canUpgrade = canUpgradeBuilding(state, selectedId);
    const atMax = level >= MAX_BUILDING_LEVEL;

    ui.elBuilding.innerHTML = `
      <div class="row">
        <div class="kv">
          <img class="icon" alt="" src="${getIconSrc(def.sprite)}" />
          <div class="kv__label">${def.name}</div>
        </div>
        <div class="pill">Lv ${level} · (${inst.x},${inst.y})</div>
      </div>
      <div class="row">
        <div class="kv"><div class="kv__label">Opis</div></div>
        <div class="kv__value">${def.desc}</div>
      </div>
      <div class="row">
        <div class="kv"><div class="kv__label">Pracownicy</div></div>
        <div class="kv__value">${workers}/${effectiveMaxWorkers(inst, def)}</div>
      </div>
      <div class="row">
        <div class="kv"><div class="kv__label">Ulepszenie</div></div>
        <div class="kv__value">${atMax ? 'MAX' : upgradeText(upgradeCost)}</div>
      </div>
      <div class="row">
        <div class="kv"><div class="kv__label">Akcja</div></div>
        <div class="controls">
          <button class="btn" type="button" data-upgrade ${(!atMax && canUpgrade) ? '' : 'disabled'}>
            Ulepsz
          </button>
        </div>
      </div>
      <div class="muted">Wskazówka: pracowników ustawisz w panelu „Pracownicy”.</div>
    `;

    const btn = ui.elBuilding.querySelector('[data-upgrade]');
    if (btn) {
      btn.addEventListener('click', () => {
        actions.upgradeBuilding(selectedId);
      });
    }
  }

  function renderCharacter(state) {
    ui.elCharacter.innerHTML = `
      <div class="row">
        <div class="kv">
          <img class="icon" alt="" src="${getIconSrc('character')}" />
          <div class="kv__label">${state.character.name}</div>
        </div>
        <div class="pill">${state.character.x},${state.character.y}</div>
      </div>
      <div class="muted">Strzałki poruszają postacią po siatce.</div>
    `;
  }

  function renderAchievements(state) {
    const unlockedCount = countUnlocked(state);
    const total = achievementDefs.length;
    const lastIds = (state.achievements?.unlockedOrder ?? []).slice(-5).reverse();
    const byId = new Map(achievementDefs.map((d) => [d.id, d]));

    ui.elAchievements.innerHTML = `
      <div class="row">
        <div class="kv"><div class="kv__label">Postęp</div></div>
        <div class="pill">${unlockedCount}/${total}</div>
      </div>
      ${lastIds.length
        ? lastIds
            .map((id) => {
              const def = byId.get(id);
              if (!def) return '';
              const icon = def.icon ? `<img class="icon" alt="" src="${getIconSrc(def.icon)}" />` : '';
              return `<div class="row"><div class="kv">${icon}<div class="kv__label">${def.name}</div></div><div class="muted">OK</div></div>`;
            })
            .join('')
        : '<div class="muted">Graj, żeby odblokowywać osiągnięcia.</div>'}
    `;
  }

  function renderQuests(state) {
    const quests = state.quests || { completed: {}, claimed: {} };
    
    // Active quests (not completed)
    const active = QUEST_DEFINITIONS.filter(q => !quests.completed[q.id]);
    // Completed but not claimed
    const completedNotClaimed = QUEST_DEFINITIONS.filter(q => quests.completed[q.id] && !quests.claimed[q.id]);
    
    ui.elQuests.innerHTML = `
      ${completedNotClaimed.length > 0 ? `
        <div style="margin-bottom: 12px;">
          <div class="muted" style="margin-bottom: 8px; font-weight: bold; color: #4CAF50;">✓ Ukończone - Odbierz nagrody!</div>
          ${completedNotClaimed.map(q => `
            <button type="button" class="shopItem shopItem--completed" data-quest-claim="${q.id}">
              <div class="shopItem__left">
                <img class="icon" alt="" src="${getIconSrc(q.icon)}" />
                <div style="min-width:0">
                  <div class="shopItem__name">${q.name}</div>
                  <div class="shopItem__desc">${q.desc}</div>
                  <div class="shopItem__desc" style="color: #4CAF50;">Nagroda: ${costText(q.reward)}</div>
                </div>
              </div>
              <div class="pill" style="background: #4CAF50;">Odbierz</div>
            </button>
          `).join('')}
        </div>
      ` : ''}
      
      ${active.length > 0 ? `
        <div class="muted" style="margin-bottom: 8px;">Aktywne zadania:</div>
        ${active.slice(0, 5).map(q => {
          const progress = q.requirement(state);
          const percent = Math.min(100, (progress.current / progress.target) * 100);
          return `
            <div class="row" style="margin-bottom: 8px; padding: 8px; background: rgba(255,255,255,0.05); border-radius: 4px;">
              <div class="kv">
                <img class="icon" alt="" src="${getIconSrc(q.icon)}" />
                <div class="kv__label">${q.name}</div>
              </div>
              <div class="pill">${progress.current}/${progress.target}</div>
            </div>
            <div style="width: 100%; height: 4px; background: rgba(255,255,255,0.1); border-radius: 2px; margin-bottom: 12px;">
              <div style="width: ${percent}%; height: 100%; background: #2196F3; border-radius: 2px;"></div>
            </div>
          `;
        }).join('')}
      ` : '<div class="muted">Wszystkie zadania ukończone! 🎉</div>'}
    `;
    
    // Wire claim buttons
    ui.elQuests.querySelectorAll('[data-quest-claim]').forEach(btn => {
      btn.addEventListener('click', () => {
        actions.claimQuest(btn.getAttribute('data-quest-claim'));
      });
    });
  }

  function renderAll(state) {
    renderTopbar(state);
    renderResources(state);
    renderShop(state);
    renderResearch(state);
    renderQuests(state);
    renderWorkers(state);
    renderSelectedBuilding(state);
    renderCharacter(state);
    renderAchievements(state);
  }

  function wireButtons() {
    ui.btnSave.addEventListener('click', actions.save);
    ui.btnReset.addEventListener('click', actions.reset);
  }

  return {
    renderAll,
    wireButtons,
  };
}
