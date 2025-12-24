function svgToDataUri(svg) {
  const cleaned = svg
    .replace(/\n+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(cleaned)}`;
}

function makeIconSvg(inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">${inner}</svg>`;
}

export const SPRITES = {
  tileGrass: svgToDataUri(
    makeIconSvg(
      `<rect fill="#7CB342" width="64" height="64"/>
       <rect x="2" y="50" width="3" height="6" fill="#558B2F" opacity="0.4"/>
       <rect x="8" y="48" width="2" height="5" fill="#558B2F" opacity="0.5"/>
       <rect x="15" y="52" width="3" height="7" fill="#558B2F" opacity="0.3"/>
       <rect x="25" y="49" width="2" height="6" fill="#558B2F" opacity="0.4"/>
       <rect x="32" y="51" width="3" height="5" fill="#558B2F" opacity="0.5"/>
       <rect x="45" y="50" width="2" height="7" fill="#558B2F" opacity="0.3"/>
       <rect x="52" y="48" width="3" height="6" fill="#558B2F" opacity="0.4"/>
       <rect x="58" y="52" width="2" height="5" fill="#558B2F" opacity="0.5"/>`
    )
  ),

  coin: svgToDataUri(
    makeIconSvg(
      `<circle cx="32" cy="32" r="20" fill="ButtonFace" stroke="GrayText" stroke-width="2"/>
       <circle cx="32" cy="32" r="14" fill="Canvas" stroke="GrayText" stroke-width="2"/>
       <path d="M29 22 h6 v4 h-2 v16 h2 v4 h-6 v-4 h2 V26 h-2 Z" fill="CanvasText"/>`
    )
  ),
  wood: svgToDataUri(
    makeIconSvg(
      `<rect x="10" y="28" width="44" height="14" rx="7" fill="ButtonFace" stroke="GrayText" stroke-width="2"/>
       <circle cx="18" cy="35" r="3" fill="Canvas"/>
       <circle cx="46" cy="35" r="3" fill="Canvas"/>
       <path d="M10 35 h44" stroke="GrayText" stroke-width="2" opacity="0.6"/>`
    )
  ),
  stone: svgToDataUri(
    makeIconSvg(
      `<path d="M20 46 L12 34 L20 18 L34 14 L50 24 L52 38 L40 50 Z" fill="ButtonFace" stroke="GrayText" stroke-width="2"/>
       <path d="M24 34 L30 26 L40 28" stroke="GrayText" stroke-width="2" opacity="0.6"/>`
    )
  ),
  food: svgToDataUri(
    makeIconSvg(
      `<path d="M32 50 C22 42, 18 32, 22 22 C26 12, 38 12, 42 22 C46 32, 42 42, 32 50 Z" fill="ButtonFace" stroke="GrayText" stroke-width="2"/>
       <path d="M32 18 C32 26, 30 32, 26 38" stroke="GrayText" stroke-width="2" opacity="0.6"/>`
    )
  ),

  lumberMill: svgToDataUri(
    makeIconSvg(
      `<rect x="12" y="26" width="40" height="26" rx="4" fill="ButtonFace" stroke="GrayText" stroke-width="2"/>
       <path d="M12 26 L32 12 L52 26" fill="Canvas" stroke="GrayText" stroke-width="2"/>
       <path d="M24 52 V34" stroke="GrayText" stroke-width="2"/>
       <path d="M32 52 V30" stroke="GrayText" stroke-width="2"/>
       <path d="M40 52 V36" stroke="GrayText" stroke-width="2"/>
       <rect x="20" y="36" width="10" height="10" fill="Canvas" stroke="GrayText" stroke-width="2"/>`
    )
  ),
  quarry: svgToDataUri(
    makeIconSvg(
      `<path d="M14 48 L10 34 L18 18 L34 14 L54 22 L56 40 L44 52 Z" fill="ButtonFace" stroke="GrayText" stroke-width="2"/>
       <rect x="20" y="28" width="10" height="8" fill="Canvas" stroke="GrayText" stroke-width="2"/>
       <path d="M34 22 L48 30" stroke="GrayText" stroke-width="2" opacity="0.6"/>`
    )
  ),
  farm: svgToDataUri(
    makeIconSvg(
      `<rect x="12" y="24" width="40" height="28" rx="4" fill="ButtonFace" stroke="GrayText" stroke-width="2"/>
       <path d="M18 52 C18 42, 26 40, 26 30" stroke="GrayText" stroke-width="2"/>
       <path d="M26 52 C26 40, 34 40, 34 26" stroke="GrayText" stroke-width="2"/>
       <path d="M34 52 C34 40, 42 42, 42 30" stroke="GrayText" stroke-width="2"/>
       <path d="M12 24 L32 14 L52 24" fill="Canvas" stroke="GrayText" stroke-width="2"/>`
    )
  ),
  house: svgToDataUri(
    makeIconSvg(
      `<path d="M14 30 L32 14 L50 30 V52 H14 Z" fill="ButtonFace" stroke="GrayText" stroke-width="2"/>
       <rect x="24" y="36" width="16" height="16" fill="Canvas" stroke="GrayText" stroke-width="2"/>
       <rect x="18" y="38" width="6" height="6" fill="Canvas" stroke="GrayText" stroke-width="2"/>`
    )
  ),
  market: svgToDataUri(
    makeIconSvg(
      `<rect x="12" y="26" width="40" height="26" rx="4" fill="ButtonFace" stroke="GrayText" stroke-width="2"/>
       <path d="M12 26 L52 26" stroke="GrayText" stroke-width="2"/>
       <path d="M12 26 L18 16 H46 L52 26" fill="Canvas" stroke="GrayText" stroke-width="2"/>
       <path d="M20 26 V52" stroke="GrayText" stroke-width="2"/>
       <path d="M32 26 V52" stroke="GrayText" stroke-width="2"/>
       <path d="M44 26 V52" stroke="GrayText" stroke-width="2"/>
       <path d="M18 16 H46" stroke="GrayText" stroke-width="2" opacity="0.6"/>
       <circle cx="32" cy="40" r="6" fill="Canvas" stroke="GrayText" stroke-width="2"/>
       <path d="M32 36 v8" stroke="GrayText" stroke-width="2"/>
       <path d="M29 38 h6" stroke="GrayText" stroke-width="2"/>
       <path d="M29 42 h6" stroke="GrayText" stroke-width="2"/>
     `
    )
  ),

  character: svgToDataUri(
    makeIconSvg(
      `<circle cx="32" cy="22" r="10" fill="ButtonFace" stroke="GrayText" stroke-width="2"/>
       <path d="M20 52 C20 40, 24 32, 32 32 C40 32, 44 40, 44 52" fill="ButtonFace" stroke="GrayText" stroke-width="2"/>
       <path d="M24 44 H40" stroke="GrayText" stroke-width="2"/>
       <path d="M28 18 h8" stroke="GrayText" stroke-width="2" opacity="0.6"/>
     `
    )
  ),

  ufo: svgToDataUri(
    makeIconSvg(
      `<ellipse cx="32" cy="36" rx="24" ry="8" fill="#888" stroke="GrayText" stroke-width="2"/>
       <ellipse cx="32" cy="28" rx="20" ry="14" fill="ButtonFace" stroke="GrayText" stroke-width="2"/>
       <ellipse cx="32" cy="22" rx="10" ry="8" fill="Canvas" stroke="GrayText" stroke-width="2"/>
       <circle cx="20" cy="28" r="3" fill="#00FF00" opacity="0.7"/>
       <circle cx="32" cy="30" r="3" fill="#00FF00" opacity="0.7"/>
       <circle cx="44" cy="28" r="3" fill="#00FF00" opacity="0.7"/>
       <path d="M16 38 L12 42 M48 38 L52 42 M22 40 L20 44 M42 40 L44 44" stroke="#FFD700" stroke-width="2" opacity="0.6"/>`
    )
  ),
};

export function createImage(src) {
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  return img;
}

export function getIconSrc(key) {
  // Check if it's a PNG asset (achievements, buildings)
  if (key && key.startsWith('ach_')) {
    // Try to get PNG from png-assets
    const pngPath = getPngPath(key);
    if (pngPath) return pngPath;
  }
  return SPRITES[key];
}

function getPngPath(key) {
  const pngPaths = {
    'ach_10_lumbermills': './Game/assets/Achiwments/Achiwment 10 tartaków.png',
    'ach_5m_money': './Game/assets/Achiwments/Achiwment 5milionów monet.png',
    'ach_aliens': './Game/assets/Achiwments/Ufo achiwments.png',
  };
  return pngPaths[key] || null;
}
