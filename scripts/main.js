import { registerTheme, themeChoices } from "./registry.js";
import { resetReady } from "./ready-list.js";
import { hideScreen, isShowing, showScreen, updateScreen } from "./screen.js";
import { getContent, ID, registerSettings, setOpen } from "./settings.js";
import { SetupApp } from "./setup-app.js";
import { registerShortcut } from "./shortcut.js";
import { campfire } from "./themes/campfire.js";
import { dungeon } from "./themes/dungeon.js";
import { tavern } from "./themes/tavern.js";
import { village } from "./themes/village.js";

const show = (content, options) => showScreen({ ...options, content, openSetup: SetupApp.open });
let shownAt = null;

function onStateChange(state) {
  if (!state.open) return hideScreen();
  // More time was added: only people still looking at the screen need to know.
  if (state.at === shownAt) return updateScreen(state);
  shownAt = state.at;
  show(state.content, state);
}

Hooks.once("init", () => {
  for (const theme of [tavern, campfire, dungeon, village]) registerTheme(theme);
  registerSettings({ SetupApp, onStateChange });
  registerShortcut();
  game.modules.get(ID).api = { show, hide: hideScreen, isShowing, registerTheme, getContent, themeChoices, setOpen };
});

Hooks.once("setup", () => Hooks.callAll("livingTitleScreens.registerThemes", registerTheme));

Hooks.once("ready", () => {
  const state = game.settings.get(ID, "state");
  shownAt = state.at ?? null;
  resetReady();
  if (state.open && !state.brief) show(state.content, state);
  else if (getContent().showOnJoin) show();
});

Hooks.on("getSceneControlButtons", (controls) => {
  const tools = controls.tokens?.tools;
  if (!tools || !game.user.isGM) return;
  tools.livingTitleScreens = {
    name: "livingTitleScreens",
    title: "LTS.Control",
    icon: "fa-solid fa-masks-theater",
    order: Object.keys(tools).length,
    button: true,
    visible: true,
    onChange: () => SetupApp.open()
  };
});
