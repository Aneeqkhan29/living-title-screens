import { Countdown } from "./countdown.js";
import { ReadyList } from "./ready-list.js";
import { getTheme } from "./registry.js";
import { addMinute, getContent, setOpen } from "./settings.js";
import { isShortcut, toggleForAll } from "./shortcut.js";
import { Stage } from "./stage.js";

let current = null;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function button(className, text, onClick) {
  const node = el("button", className, text);
  node.type = "button";
  node.addEventListener("click", onClick);
  return node;
}

function wantsStillImage() {
  return game.settings.get("core", "photosensitiveMode")
    || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Show the title screen on this client.
 * @param {object} [options]
 * @param {object} [options.content]     Shown instead of the saved screen; missing fields fall back to it.
 * @param {number} [options.endsAt]      When the countdown is over, in server time.
 * @param {boolean} [options.brief]      A short title during play: no player list.
 * @param {number} [options.at]          Which showing this is, so that later changes to it can be followed.
 * @param {Function} [options.openSetup] Opens the setup window from the GM's button.
 * @param {Function} [options.onLeave]   Runs when this user leaves the screen.
 */
export function showScreen({ content: override, endsAt = null, brief = false, at = null, openSetup, onLeave } = {}) {
  hideScreen({ instant: true });
  const content = { ...getContent(), ...override };
  const theme = getTheme(content.theme);

  const root = el("section");
  root.id = "living-title-screens";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", content.title);
  root.style.setProperty("--lts-accent", theme.accent ?? "#ffb35c");
  root.dataset.position = content.position;
  root.dataset.size = content.size;

  const canvas = el("canvas");
  canvas.setAttribute("aria-hidden", "true");

  const panel = el("div", "lts-panel");
  if (content.logo) {
    const logo = el("img", "lts-logo");
    logo.alt = content.title;
    logo.src = content.logo;
    logo.addEventListener("error", () => logo.replaceWith(el("h1", "lts-title", content.title)), { once: true });
    panel.append(logo);
  } else panel.append(el("h1", "lts-title", content.title));
  if (content.subtitle) panel.append(el("p", "lts-subtitle", content.subtitle));
  const countdown = new Countdown(endsAt);
  panel.append(countdown.element);
  const enter = button("lts-enter", content.button, () => hideScreen());
  panel.append(enter);
  root.append(canvas, panel);
  const players = content.showPlayers && !brief ? new ReadyList() : null;
  if (players) root.append(players.element);

  let art = null;
  if (content.background) {
    art = el("img", "lts-background");
    art.alt = "";
    // If the picture cannot be loaded, the animated theme behind it stays visible.
    art.addEventListener("error", () => art.remove(), { once: true });
    art.src = content.background;
    canvas.after(art);
  }

  if (game.user.isGM) {
    const bar = el("div", "lts-gm");
    if (at && endsAt) bar.append(button("", game.i18n.localize("LTS.Screen.AddMinute"), addMinute));
    bar.append(
      button("", game.i18n.localize("LTS.Screen.CloseAll"), async () => { await setOpen(false); hideScreen(); }),
      button("", game.i18n.localize("LTS.Screen.Setup"), () => { hideScreen({ silent: true }); openSetup?.(); })
    );
    root.append(bar);
  }

  // Keep Foundry's shortcuts from acting on the table behind the screen.
  const onKey = (event) => {
    if (isShortcut(event)) { event.preventDefault(); toggleForAll(); }
    if (event.key === "Escape") { event.preventDefault(); hideScreen(); }
    if (event.key === "Tab") trapFocus(event, root);
    event.stopPropagation();
  };
  window.addEventListener("keydown", onKey, true);

  document.body.append(root);
  const still = wantsStillImage();
  const stage = new Stage(canvas, theme, { still });
  // Extra clean-up for companion modules, run when the screen is gone.
  const cleanups = [() => countdown.destroy(), () => players?.destroy()];
  current = { at, countdown, root, stage, onKey, onLeave, cleanups, returnFocus: document.activeElement };
  Hooks.callAll("livingTitleScreens.show", {
    root, panel, canvas, background: art, content, theme, still, onRemove: (fn) => cleanups.push(fn)
  });
  enter.focus({ preventScroll: true });
  requestAnimationFrame(() => root.classList.add("open"));
}

function trapFocus(event, root) {
  const items = [...root.querySelectorAll("button")].filter((b) => b.checkVisibility());
  const index = items.indexOf(document.activeElement);
  event.preventDefault();
  items.at((index + (event.shiftKey ? -1 : 1)) % items.length).focus();
}

export function hideScreen({ instant = false, silent = instant } = {}) {
  if (!current) return;
  const { root, stage, onKey, onLeave, cleanups, returnFocus } = current;
  current = null;
  window.removeEventListener("keydown", onKey, true);
  returnFocus?.focus?.({ preventScroll: true });
  const remove = () => { stage.destroy(); root.remove(); };
  Hooks.callAll("livingTitleScreens.hide", root);
  if (!silent) onLeave?.();
  for (const fn of cleanups) fn({ instant });
  if (instant) return remove();
  root.classList.remove("open");
  root.inert = true;
  setTimeout(remove, 900);
}

export const isShowing = () => Boolean(current);

/** The showing this client is looking at has changed. False if it is looking at something else. */
export function updateScreen({ at, endsAt }) {
  if (!at || current?.at !== at) return false;
  current.countdown.set(endsAt);
  return true;
}
