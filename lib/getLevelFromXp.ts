export function getLevelFromXP(totalXP: number) {
  const baseXP = 150;

  const level = Math.floor(Math.sqrt(totalXP / baseXP)) + 1;

  const xpForCurrentLevel = baseXP * Math.pow(level - 1, 2);
  const xpForNextLevel = baseXP * Math.pow(level, 2);

  const currentLevelXP = totalXP - xpForCurrentLevel;
  const requiredXP = xpForNextLevel - xpForCurrentLevel;

  return {
    level,
    currentLevelXP,
    nextLevelXP: requiredXP,
    progressPercent: Math.floor((currentLevelXP / requiredXP) * 100),
  };
}