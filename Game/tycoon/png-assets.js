// PNG assets loader
const pngAssets = {
  lumberMill: './Game/assets/Gemini_Generated_Image_s0yogus0yogus0yo.png',
  quarry: './Game/assets/kamieniołom.png',
  house: './Game/assets/domek.png',
  market: './Game/assets/rynek.png',
  warehouse: './Game/assets/magazyn.png',
  ufo: './Game/assets/Budynek ufo.png',
  // Achievement icons
  ach_10_lumbermills: './Game/assets/Achiwments/Achiwment 10 tartaków.png',
  ach_5m_money: './Game/assets/Achiwments/Achiwment 5milionów monet.png',
  ach_aliens: './Game/assets/Achiwments/Ufo achiwments.png',
};

const loadedImages = {};

export function loadPngAsset(key) {
  if (loadedImages[key]) return Promise.resolve(loadedImages[key]);
  
  const path = pngAssets[key];
  if (!path) return Promise.resolve(null);
  
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      loadedImages[key] = img;
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = path;
  });
}

export function getPngAsset(key) {
  return loadedImages[key] || null;
}

export async function preloadPngAssets() {
  const keys = Object.keys(pngAssets);
  await Promise.all(keys.map(key => loadPngAsset(key)));
}
