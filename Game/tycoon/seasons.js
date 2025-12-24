// Seasons system

export const SEASONS = {
  SPRING: { id: 'spring', name: 'Wiosna 🌸', color: '#8BC34A', foodMult: 1.2, buildCostMult: 0.9 },
  SUMMER: { id: 'summer', name: 'Lato ☀️', color: '#FFD54F', productionMult: 1.2, foodConsumptionMult: 0.8 },
  AUTUMN: { id: 'autumn', name: 'Jesień 🍂', color: '#FF9800', foodMult: 1.5, moneyMult: 1.1 },
  WINTER: { id: 'winter', name: 'Zima ❄️', color: '#81D4FA', foodConsumptionMult: 1.5, productionMult: 0.9 },
};

export function getCurrentSeason(day) {
  const cycle = Math.floor(day / 30) % 4;
  const seasons = [SEASONS.SPRING, SEASONS.SUMMER, SEASONS.AUTUMN, SEASONS.WINTER];
  return seasons[cycle];
}

export function getSeasonEffects(season) {
  return {
    productionMult: season.productionMult || 1,
    foodMult: season.foodMult || 1,
    moneyMult: season.moneyMult || 1,
    foodConsumptionMult: season.foodConsumptionMult || 1,
    buildCostMult: season.buildCostMult || 1,
  };
}
