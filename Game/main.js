import { createGame } from './tycoon/game.js';
import { buildAchievementDefinitions, countUnlocked } from './tycoon/achievements.js';
import { createInitialState, loadState, clearSavedState, saveState } from './tycoon/state.js';
import { getIconSrc } from './tycoon/ui-icons.js';
import { handleLogoClick } from './tycoon/easterEggs.js';

function installErrorOverlay() {
  const overlay = document.createElement('div');
  overlay.id = 'fatal';
  overlay.style.position = 'fixed';
  overlay.style.inset = '12px';
  overlay.style.padding = '12px';
  overlay.style.border = '1px solid GrayText';
  overlay.style.borderRadius = '12px';
  overlay.style.background = 'Canvas';
  overlay.style.color = 'CanvasText';
  overlay.style.fontFamily = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  overlay.style.fontSize = '12px';
  overlay.style.whiteSpace = 'pre-wrap';
  overlay.style.display = 'none';
  overlay.style.zIndex = '9999';
  document.body.appendChild(overlay);

  const show = (title, err) => {
    const message = err?.stack || err?.message || String(err ?? 'Unknown error');
    overlay.textContent = `${title}\n\n${message}`;
    overlay.style.display = 'block';
  };

  window.addEventListener('error', (e) => {
    show('Błąd JavaScript (window.error)', e?.error || e?.message);
  });

  window.addEventListener('unhandledrejection', (e) => {
    show('Nieobsłużona obietnica (unhandledrejection)', e?.reason);
  });
}

installErrorOverlay();

const canvas = document.getElementById('game');
const elDay = document.getElementById('stat-day');
const elMoney = document.getElementById('stat-money');

const elResources = document.getElementById('resources');
const elShop = document.getElementById('shop');
const elResearch = document.getElementById('research');
const elQuests = document.getElementById('quests');
const elWorkers = document.getElementById('workers');
const elBuilding = document.getElementById('building');
const elCharacter = document.getElementById('character');
const elAchievements = document.getElementById('achievements');

const btnSave = document.getElementById('btn-save');
const btnReset = document.getElementById('btn-reset');

const startMenu = document.getElementById('startMenu');
const btnNew = document.getElementById('btn-new');
const btnContinue = document.getElementById('btn-continue');
const btnMenuAch = document.getElementById('btn-menu-ach');
const menuAch = document.getElementById('menuAch');
const menuAchCount = document.getElementById('menuAchCount');
const menuAchList = document.getElementById('menuAchList');

const inGameMenu = document.getElementById('inGameMenu');
const inGameAchCount = document.getElementById('inGameAchCount');
const inGameAchList = document.getElementById('inGameAchList');
const btnMenu = document.getElementById('btn-menu');
const btnResume = document.getElementById('btn-resume');
const btnMenuSave = document.getElementById('btn-menu-save');
const btnMenuExit = document.getElementById('btn-menu-exit');

const STORAGE_KEY = 'tycoon_save_v1';

function renderMenuAchievements(state) {
  const defs = buildAchievementDefinitions();
  const unlocked = countUnlocked(state);
  menuAchCount.textContent = `${unlocked}/${defs.length}`;

  menuAchList.innerHTML = defs
    .map((def) => {
      const isUnlocked = !!state.achievements?.unlocked?.[def.id] || def.isUnlocked(state);
      const cls = isUnlocked ? 'achCard achCard--unlocked' : 'achCard';
      const iconKey = def.icon || 'coin';
      const icon = `<img class="icon" alt="" src="${getIconSrc(iconKey)}" />`;
      const right = isUnlocked ? '<div class="pill">OK</div>' : '<div class="pill">LOCK</div>';
      return `
        <div class="${cls}">
          ${icon}
          <div>
            <div class="achName">${def.name}</div>
            <div class="achDesc">${def.desc}</div>
          </div>
          <div class="achRight">${right}</div>
        </div>
      `;
    })
    .join('');
}

function renderInGameAchievements(state) {
  const defs = buildAchievementDefinitions();
  const unlocked = countUnlocked(state);
  inGameAchCount.textContent = `${unlocked}/${defs.length}`;

  inGameAchList.innerHTML = defs
    .map((def) => {
      const isUnlocked = !!state.achievements?.unlocked?.[def.id] || def.isUnlocked(state);
      const cls = isUnlocked ? 'achCard achCard--unlocked' : 'achCard';
      const iconKey = def.icon || 'coin';
      const icon = `<img class="icon" alt="" src="${getIconSrc(iconKey)}" />`;
      const right = isUnlocked ? '<div class="pill">OK</div>' : '<div class="pill">LOCK</div>';
      return `
        <div class="${cls}">
          ${icon}
          <div>
            <div class="achName">${def.name}</div>
            <div class="achDesc">${def.desc}</div>
          </div>
          <div class="achRight">${right}</div>
        </div>
      `;
    })
    .join('');
}

function getMenuStatePreview() {
  const loaded = loadState();
  return loaded ?? createInitialState();
}

function wireMenu() {
  const hasSave = !!localStorage.getItem(STORAGE_KEY);
  btnContinue.disabled = !hasSave;

  const previewState = getMenuStatePreview();
  renderMenuAchievements(previewState);

  let currentGame = null;

  btnMenuAch.addEventListener('click', () => {
    const next = menuAch.hidden;
    menuAch.hidden = !next;
    if (next) renderMenuAchievements(getMenuStatePreview());
  });

  const startGame = () => {
    if (currentGame) {
      currentGame.stop();
    }
    
    currentGame = createGame({
      canvas,
      ui: {
        elDay,
        elMoney,
        elResources,
        elShop,
        elResearch,
        elQuests,
        elWorkers,
        elBuilding,
        elCharacter,
        elAchievements,
        btnSave,
        btnReset,
      },
      onPause: (state) => {
        renderInGameAchievements(state);
        inGameMenu.style.display = 'flex';
      },
    });

    startMenu.style.display = 'none';
    currentGame.start();
  };

  btnNew.addEventListener('click', (e) => {
    e.preventDefault();
    console.log('New game clicked');
    clearSavedState();
    startGame();
  });

  btnContinue.addEventListener('click', (e) => {
    e.preventDefault();
    console.log('Continue clicked');
    startGame();
  });

  // Easter Egg: Logo clicking
  const brandElement = document.querySelector('.brand');
  if (brandElement) {
    brandElement.style.cursor = 'pointer';
    brandElement.addEventListener('click', () => {
      if (currentGame) {
        const { state } = currentGame.getState();
        if (handleLogoClick(state)) {
          console.log('Logo clicked 100 times! Achievement unlocked!');
        }
      }
    });
  }

  btnMenu.addEventListener('click', () => {
    if (currentGame) {
      currentGame.pause();
    }
  });

  btnResume.addEventListener('click', () => {
    inGameMenu.style.display = 'none';
    if (currentGame) {
      currentGame.resume();
    }
  });

  btnMenuSave.addEventListener('click', () => {
    if (currentGame) {
      const { state } = currentGame.getState();
      saveState(state);
    }
  });

  btnMenuExit.addEventListener('click', () => {
    if (currentGame) {
      const { state } = currentGame.getState();
      saveState(state);
      currentGame.stop();
      currentGame = null;
    }
    inGameMenu.style.display = 'none';
    startMenu.style.display = 'flex';
    
    // Refresh preview
    const previewState = getMenuStatePreview();
    renderMenuAchievements(previewState);
    const hasSave = !!localStorage.getItem(STORAGE_KEY);
    btnContinue.disabled = !hasSave;
  });
}

wireMenu();
