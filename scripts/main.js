import { registerTheme, themeChoices } from "./registry.js";
import { hideScreen, isShowing, showScreen } from "./screen.js";
import { getContent, ID, registerSettings, setOpen } from "./settings.js";
import { SetupApp } from "./setup-app.js";
import { campfire } from "./themes/campfire.js";
import { dungeon } from "./themes/dungeon.js";
import { tavern } from "./themes/tavern.js";

const show = (content) => showScreen({ content, openSetup: SetupApp.open });

Hooks.once("init", () => {
  for (const theme of [tavern, campfire, dungeon]) registerTheme(theme);
  registerSettings({ SetupApp, onStateChange: (state) => (state.open ? show(state.content) : hideScreen()) });
  game.modules.get(ID).api = { show, hide: hideScreen, isShowing, registerTheme, getContent, themeChoices, setOpen };
});

Hooks.once("setup", () => Hooks.callAll("livingTitleScreens.registerThemes", registerTheme));

Hooks.once("ready", () => {
  const state = game.settings.get(ID, "state");
  if (state.open && !state.brief) show(state.content);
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
