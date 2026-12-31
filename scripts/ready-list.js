// Who is here and who is ready. Each user marks only themselves, with a flag on their own user.

import { ID } from "./settings.js";

const FLAG = "ready";

export const isReady = (user) => user.active && Boolean(user.getFlag(ID, FLAG));

/** A user who has just joined or reloaded has not said they are ready yet. */
export async function resetReady() {
  if (game.user.getFlag(ID, FLAG)) await game.user.setFlag(ID, FLAG, false);
}

/** Everyone connected, and players with a character who are still missing. */
function guests() {
  return game.users.filter((u) => u.active || (!u.isGM && u.character))
    .sort((a, b) => (b.active - a.active) || a.name.localeCompare(b.name, game.i18n.lang));
}

export class ReadyList {
  element = document.createElement("section");
  #list = document.createElement("ul");
  #count = document.createElement("p");
  #button = document.createElement("button");
  #hooks = [];

  constructor() {
    this.element.className = "lts-players";
    this.#count.className = "lts-ready-count";
    this.#button.type = "button";
    this.#button.className = "lts-ready";
    this.#button.addEventListener("click", () => game.user.setFlag(ID, FLAG, !isReady(game.user)));
    this.element.append(this.#list, this.#count, this.#button);
    for (const name of ["updateUser", "userConnected", "createUser", "deleteUser"]) this.#hooks.push([name, Hooks.on(name, () => this.paint())]);
    this.paint();
  }

  paint() {
    const users = guests();
    this.#list.replaceChildren(...users.map((user) => {
      const row = document.createElement("li");
      const state = !user.active ? "away" : isReady(user) ? "ready" : "here";
      row.className = `lts-is-${state}`;
      row.style.setProperty("--player", user.color?.css ?? "#ffffff");
      const icon = document.createElement("i");
      icon.className = { away: "fa-regular fa-circle", here: "fa-solid fa-circle", ready: "fa-solid fa-circle-check" }[state];
      icon.inert = true;
      const label = document.createElement("span");
      label.textContent = user.name;
      row.append(icon, label);
      row.title = game.i18n.localize(`LTS.Ready.${state}`);
      return row;
    }));
    this.#count.textContent = game.i18n.format("LTS.Ready.Count", { ready: users.filter(isReady).length, total: users.length });
    const mine = isReady(game.user);
    this.#button.textContent = game.i18n.localize(mine ? "LTS.Ready.NotReady" : "LTS.Ready.Button");
    this.#button.setAttribute("aria-pressed", mine);
  }

  destroy() { for (const [name, id] of this.#hooks) Hooks.off(name, id); }
}
