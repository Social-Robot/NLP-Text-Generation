import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  THEMES: '@sc_themes',
  IDEAS: '@sc_ideas',
  SETTINGS: '@sc_settings',
};

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// ---------- Themes ----------

export async function getThemes() {
  const raw = await AsyncStorage.getItem(KEYS.THEMES);
  return raw ? JSON.parse(raw) : [];
}

export async function saveTheme(theme) {
  const themes = await getThemes();
  const now = new Date().toISOString();
  const idx = themes.findIndex(t => t.id === theme.id);
  if (idx >= 0) {
    themes[idx] = { ...theme, updatedAt: now };
  } else {
    themes.push({ ...theme, id: uid(), createdAt: now, updatedAt: now });
  }
  await AsyncStorage.setItem(KEYS.THEMES, JSON.stringify(themes));
}

export async function deleteTheme(themeId) {
  const themes = await getThemes();
  await AsyncStorage.setItem(KEYS.THEMES, JSON.stringify(themes.filter(t => t.id !== themeId)));
  const ideas = await getIdeas();
  await AsyncStorage.setItem(KEYS.IDEAS, JSON.stringify(ideas.filter(i => i.themeId !== themeId)));
}

// ---------- Ideas ----------

export async function getIdeas(themeId = null) {
  const raw = await AsyncStorage.getItem(KEYS.IDEAS);
  const ideas = raw ? JSON.parse(raw) : [];
  return themeId ? ideas.filter(i => i.themeId === themeId) : ideas;
}

export async function saveIdea(idea) {
  const ideas = await getIdeas();
  const now = new Date().toISOString();
  const idx = ideas.findIndex(i => i.id === idea.id);
  let saved;
  if (idx >= 0) {
    saved = { ...idea, updatedAt: now };
    ideas[idx] = saved;
  } else {
    saved = { ...idea, id: uid(), createdAt: now, updatedAt: now };
    ideas.push(saved);
  }
  await AsyncStorage.setItem(KEYS.IDEAS, JSON.stringify(ideas));
  return saved;
}

export async function deleteIdea(ideaId) {
  const ideas = await getIdeas();
  await AsyncStorage.setItem(KEYS.IDEAS, JSON.stringify(ideas.filter(i => i.id !== ideaId)));
}

// ---------- Settings ----------

export async function getSettings() {
  const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
  return raw ? JSON.parse(raw) : { anthropicApiKey: '' };
}

export async function saveSettings(settings) {
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}
