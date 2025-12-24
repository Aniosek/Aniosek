const ASSET_PATHS = {
  // From Eragoth's farming sprites
  character: './Eragoth\'s farming sprites/Characters/worker_1.png',
  
  // From with_Background (using a few as samples for ground tiles)
  ground1: './with_Background/1.png',
  ground2: './with_Background/2.png',
  ground3: './with_Background/3.png',
  ground4: './with_Background/4.png',
  ground5: './with_Background/5.png',

  // Building sprites from Eragoth's (using available files)
  lumberMill: './Eragoth\'s farming sprites/Misc/fence.png',
  quarry: './Eragoth\'s farming sprites/Ground/soil_unwatered.png',
  farm: './Eragoth\'s farming sprites/Plants/carrot.png',
  house: './Eragoth\'s farming sprites/Misc/market_stand_red.png',
  market: './Eragoth\'s farming sprites/Misc/market_stand_blue.png',
};

// Add more ground tiles automatically
for (let i = 6; i <= 105; i++) {
  ASSET_PATHS[`ground${i}`] = `./with_Background/${i}.png`;
}

const assetPromises = {};
const assets = {};

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function loadAllAssets() {
  for (const [key, path] of Object.entries(ASSET_PATHS)) {
    assetPromises[key] = loadImage(path)
      .then(img => {
        assets[key] = img;
      })
      .catch(err => {
        console.error(`Failed to load asset: ${key} at ${path}`, err);
      });
  }
  return Promise.all(Object.values(assetPromises));
}

export function getAsset(key) {
  return assets[key] || null;
}

export function getAllGroundAssets() {
    const groundAssets = [];
    for (const key in assets) {
        if (key.startsWith('ground')) {
            groundAssets.push(assets[key]);
        }
    }
    return groundAssets;
}
