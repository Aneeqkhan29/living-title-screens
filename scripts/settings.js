export const ID = "living-title-screens";

export function registerSettings({ onStateChange, SetupApp }) {
  // Text and theme chosen by the GM.
  game.settings.register(ID, "content", { scope: "world", config: false, type: Object, default: {} });

  // Shared open/closed state. Only a GM can write a world setting, so players
  // cannot open or close the screen for others, and late joiners still see it.
  game.settings.register(ID, "state", {
    scope: "world", config: false, type: Object, default: { open: false }, onChange: onStateChange
  });

  game.settings.registerMenu(ID, "setup", {
    name: "LTS.Setup.Title",
    label: "LTS.Setup.Menu",
    hint: "LTS.Setup.MenuHint",
    icon: "fa-solid fa-masks-theater",
    type: SetupApp,
    restricted: true
  });
}

export function getContent() {
  const saved = game.settings.get(ID, "content");
  return {
    ...saved, // keeps fields added by companion modules
    title: saved.title || game.world.title,
    subtitle: saved.subtitle ?? game.i18n.localize("LTS.Default.Subtitle"),
    button: saved.button || game.i18n.localize("LTS.Default.Button"),
    theme: saved.theme || "tavern",
    logo: saved.logo || "",
    background: saved.background || "",
    showOnJoin: saved.showOnJoin ?? true,
    countdown: Number(saved.countdown) || 0,
    showPlayers: saved.showPlayers ?? false,
    position: saved.position || "middle",
    size: saved.size || "normal"
  };
}

/**
 * Open or close the screen for everyone.
 * @param {boolean} open
 * @param {object} [content]         Shows something other than the saved screen.
 * @param {object} [options]
 * @param {boolean} [options.brief]  Only for those present now, not for people who join or reload later.
 */
export const setOpen = (open, content = null, { brief = false } = {}) =>
  game.settings.set(ID, "state", { open, content, brief, at: Date.now(), endsAt: open && !brief ? countdownEnd({ ...getContent(), ...content }) : null });

/** When a countdown that starts now will be over, or null if this screen has none. */
export const countdownEnd = ({ countdown }) => (countdown > 0 ? game.time.serverTime + countdown * 60000 : null);

/** Give everyone more time without starting the screen again. */
export async function addMinute() {
  const state = game.settings.get(ID, "state");
  if (!state.open || !state.endsAt) return;
  await game.settings.set(ID, "state", { ...state, endsAt: Math.max(state.endsAt, game.time.serverTime) + 60000 });
}
