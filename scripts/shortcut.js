// The GM's key for opening and closing the title screen for everyone.

import { hideScreen, isShowing } from "./screen.js";
import { ID, setOpen } from "./settings.js";

const ACTION = "toggle";

export function registerShortcut() {
  game.keybindings.register(ID, ACTION, {
    name: "LTS.Key.Name",
    hint: "LTS.Key.Hint",
    editable: [{ key: "KeyL", modifiers: ["Shift"] }],
    restricted: true,
    onDown: () => { toggleForAll(); return true; }
  });
}

export async function toggleForAll() {
  if (!game.user.isGM) return;
  const open = isShowing() || game.settings.get(ID, "state").open;
  await setOpen(!open);
  if (open) hideScreen();
}

/** The screen keeps keys away from Foundry, so it has to recognise this one itself. */
export function isShortcut(event) {
  if (!game.user.isGM || event.repeat) return false;
  const held = { Shift: event.shiftKey, Control: event.ctrlKey || event.metaKey, Alt: event.altKey };
  return game.keybindings.get(ID, ACTION).some(({ key, modifiers }) =>
    key === event.code && Object.entries(held).every(([name, down]) => down === modifiers.some((m) => m.toLowerCase() === name.toLowerCase())));
}
