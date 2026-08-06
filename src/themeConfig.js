import themeDefinitions from './themeConfig.json';

export const themes = themeDefinitions;
export const defaultThemeId = 'original';

export const getThemeById = (themeId) =>
  themes.find((theme) => theme.id === themeId) || themes[0];

export const getThemeProfileImage = (themeId) => {
  const activeTheme = getThemeById(themeId);
  return `/images/profile-themes/${activeTheme.id}.webp`;
};
