import {
  createInitialState,
  loadState,
  saveState,
  clearSavedState,
  placeBuilding,
  tickEconomy,
  getTile,
  setAssignedWorkers,
  upgradeBuilding,
} from './state.js';
import { createRenderer } from './render.js';
import { createUi } from './ui.js';
import { clamp, nowMs } from './util.js';
import { buildAchievementDefinitions, unlockAchievements, ensureAchievementState } from './achievements.js';
import { createEventSystem } from './events.js';
import { unlockResearch } from './research.js';
import { preloadPngAssets } from './png-assets.js';
import { addAchievementNotification } from './achievementNotifications.js';
import { startUfoAnimation } from './ufoAnimation.js';
import { checkQuests, ensureQuestState, claimQuestReward } from './quests.js';
import {
  ensureEasterEggState,
  handleKonamiInput,
  checkSecretMapUnlock,
  rollForAlienEvent,
  getKonamiUnlocked,
} from './easterEggs.js';

export function createGame({ canvas, ui, onPause }) {
  const renderer = createRenderer(canvas);
  const achievementDefs = buildAchievementDefinitions();
  const eventSystem = createEventSystem();

  let state = loadState() ?? createInitialState();
  ensureAchievementState(state);
  ensureEasterEggState(state);
  ensureQuestState(state);

  let isPaused = false;

  const actions = {
    selectBuildType(typeId) {
      state.selection.placeBuildingType = typeId;
      render();
    },

    adjustWorkers(buildingInstanceId, delta) {
      const current = state.workers.assignedByBuildingId[buildingInstanceId] ?? 0;
      setAssignedWorkers(state, buildingInstanceId, current + delta);
      const newAchievements = unlockAchievements(state, achievementDefs);
      newAchievements.forEach(ach => addAchievementNotification(ach));
      render();
    },

    upgradeBuilding(buildingInstanceId) {
      upgradeBuilding(state, buildingInstanceId);
      unlockAchievements(state, achievementDefs);
      render();
    },

    save() {
      saveState(state);
    },

    reset() {
      clearSavedState();
      state = createInitialState();
      ensureAchievementState(state);
      unlockAchievements(state, achievementDefs);
      saveState(state);
      render();
    },

    doResearch(researchId) {
      const result = unlockResearch(state, researchId);
      if (result.ok) {
        render();
      }
    },
    
    claimQuest(questId) {
      const result = claimQuestReward(state, questId);
      if (result.ok) {
        addAchievementNotification({
          name: `✓ ${result.quest.name}`,
          desc: `Nagroda odebrana!`,
          icon: result.quest.icon,
        });
        render();
      }
      return result;
    },
  };

  const uiController = createUi({ ui, actions, eventSystem });

  function render() {
    renderer.draw(state, performance.now());
    uiController.renderAll(state);
  }

  let rafId = 0;
  function startCanvasAnimationLoop() {
    const step = (t) => {
      renderer.draw(state, t);
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
  }

  function onCanvasClick(evt) {
    const rect = canvas.getBoundingClientRect();
    const sx = (evt.clientX - rect.left) * (canvas.width / rect.width);
    const sy = (evt.clientY - rect.top) * (canvas.height / rect.height);

    const { x, y } = renderer.canvasToTile(sx, sy);

    const existing = renderer.pickBuildingAt(state, x, y);

    if (existing) {
      state.selection.selectedBuildingInstanceId = existing;
      render();
      return;
    }

    const typeId = state.selection.placeBuildingType;
    if (!typeId) return;

    const result = placeBuilding(state, x, y, typeId);
    if (result.ok) {
      state.selection.selectedBuildingInstanceId = result.instanceId;
      const newAchievements = unlockAchievements(state, achievementDefs);
      newAchievements.forEach(ach => addAchievementNotification(ach));
      render();
      return;
    }

    // Minimalny feedback: zaznacz brak
    state.selection.selectedBuildingInstanceId = null;
    render();
  }

  function onKeyDown(evt) {
    const key = evt.key;
    
    // Easter Egg: Secret Code
    if (handleKonamiInput(key, state, canvas, () => {
      // Find a random empty tile to place UFO building
      startUfoAnimation(canvas, () => {
        const emptyTiles = [];
        for (let y = 0; y < state.map.height; y++) {
          for (let x = 0; x < state.map.width; x++) {
            const tile = getTile(state, x, y);
            if (!tile.buildingInstanceId) {
              emptyTiles.push({ x, y });
            }
          }
        }
        
        if (emptyTiles.length > 0) {
          const randomTile = emptyTiles[Math.floor(Math.random() * emptyTiles.length)];
          const result = placeBuilding(state, randomTile.x, randomTile.y, 'ufo');
          if (result.ok) {
            state.selection.selectedBuildingInstanceId = result.instanceId;
            render();
          }
        }
      });
    })) {
      const newAchievements = unlockAchievements(state, achievementDefs);
      newAchievements.forEach(ach => addAchievementNotification(ach));
      render();
    }
    
    let dx = 0;
    let dy = 0;

    if (key === 'ArrowLeft') dx = -1;
    else if (key === 'ArrowRight') dx = 1;
    else if (key === 'ArrowUp') dy = -1;
    else if (key === 'ArrowDown') dy = 1;
    else return;

    evt.preventDefault();

    const nx = clamp(state.character.x + dx, 0, state.map.width - 1);
    const ny = clamp(state.character.y + dy, 0, state.map.height - 1);

    const tile = getTile(state, nx, ny);
    if (tile?.buildingId) {
      // prosto: nie wchodź na budynek
      return;
    }

    state.character.x = nx;
    state.character.y = ny;
    render();
  }

  let tickTimer = null;
  let autoSaveTimer = null;

  async function start() {
    // Preload PNG assets
    await preloadPngAssets();
    
    uiController.wireButtons();

    canvas.addEventListener('click', onCanvasClick);
    window.addEventListener('keydown', onKeyDown, { passive: false });

    render();

    // Unlock anything that's already true (e.g., starting population)
    const newAchievements = unlockAchievements(state, achievementDefs);
    newAchievements.forEach(ach => addAchievementNotification(ach));
    render();

    startCanvasAnimationLoop();

    tickTimer = window.setInterval(() => {
      if (isPaused) return; // Don't tick when paused
      const now = performance.now();
      
      // Easter Egg: Check for alien event
      const alienEvent = rollForAlienEvent(state);
      if (alienEvent) {
        eventSystem.addEvent(alienEvent);
      }
      
      // Easter Egg: Check secret map unlock
      if (checkSecretMapUnlock(state)) {
        const newAchievements = unlockAchievements(state, achievementDefs);
        newAchievements.forEach(ach => addAchievementNotification(ach));
      }
      
      eventSystem.update(now, state);
      tickEconomy(state, eventSystem.getActiveEffects());
      state.time.lastTickMs = nowMs();
      const newAchievements = unlockAchievements(state, achievementDefs);
      newAchievements.forEach(ach => addAchievementNotification(ach));
      
      // Check for completed quests
      const completedQuests = checkQuests(state);
      completedQuests.forEach(quest => {
        addAchievementNotification({
          name: `🎯 ${quest.name}`,
          desc: quest.desc + ' - Odbierz nagrodę!',
          icon: quest.icon,
        });
      });
      
      render();
    }, 1000);

    autoSaveTimer = window.setInterval(() => {
      saveState(state);
    }, 15000);
  }

  function stop() {
    if (tickTimer) window.clearInterval(tickTimer);
    if (autoSaveTimer) window.clearInterval(autoSaveTimer);
    if (rafId) window.cancelAnimationFrame(rafId);
    tickTimer = null;
    autoSaveTimer = null;
    rafId = 0;
  }

  function pause() {
    isPaused = true;
    if (onPause) onPause(state);
  }

  function resume() {
    isPaused = false;
    render();
  }

  function getState() {
    return { state, eventSystem };
  }

  return { start, stop, pause, resume, getState };
}
