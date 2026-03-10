const STORAGE_KEY = 'shatterbloom_save';

function getStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setStore(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch { /* quota exceeded, silently fail */ }
}

function defaults() {
  return {
    levelStars: {},     // { "0": 3, "1": 2, ... }
    highestUnlocked: 0,
    garden: [],         // array of saved plant data
    totalShards: 0,
    totalPlants: 0,
  };
}

export function loadProgress() {
  return { ...defaults(), ...getStore() };
}

export function saveProgress(data) {
  const current = loadProgress();
  setStore({ ...current, ...data });
}

export function saveLevelStars(levelIndex, stars) {
  const prog = loadProgress();
  const prev = prog.levelStars[levelIndex] || 0;
  if (stars > prev) {
    prog.levelStars[levelIndex] = stars;
  }
  // Unlock next level
  const totalStars = Object.values(prog.levelStars).reduce((a, b) => a + b, 0);
  prog.highestUnlocked = Math.max(prog.highestUnlocked, levelIndex + 1);
  saveProgress(prog);
  return totalStars;
}

export function addGardenPlants(plants) {
  const prog = loadProgress();
  prog.garden = [...prog.garden, ...plants].slice(-200); // cap at 200 plants
  prog.totalPlants += plants.length;
  saveProgress(prog);
}

export function getGarden() {
  return loadProgress().garden;
}

export function clearSave() {
  localStorage.removeItem(STORAGE_KEY);
}
