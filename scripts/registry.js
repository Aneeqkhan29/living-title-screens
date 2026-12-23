// Theme registry. Other modules (such as a members' theme pack) add themes with
//   Hooks.once("livingTitleScreens.registerThemes", (register) => register({...}))
//
// A theme is { id, label, accent, create() } and create() returns an object with
//   draw(ctx, time, dt) - paints one frame in a 1920x1080 coordinate space.

const themes = new Map();

export function registerTheme(theme) {
  if (!theme?.id || typeof theme.create !== "function") {
    throw new Error("Living Title Screens | a theme needs an id and a create() function");
  }
  if (themes.has(theme.id)) throw new Error(`Living Title Screens | theme "${theme.id}" already exists`);
  themes.set(theme.id, theme);
}

/** The requested theme, or the first one if its pack is no longer installed. */
export function getTheme(id) {
  return themes.get(id) ?? themes.values().next().value;
}

export function themeChoices() {
  return Object.fromEntries([...themes.values()].map((t) => [t.id, game.i18n.localize(t.label)]));
}
