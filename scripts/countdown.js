// The countdown under the subtitle. It follows the server's clock, so every player sees the same time.

export function clock(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const pad = (n) => String(n).padStart(2, "0");
  return hours ? `${hours}:${pad(minutes)}:${pad(total % 60)}` : `${minutes}:${pad(total % 60)}`;
}

export class Countdown {
  element = document.createElement("p");
  #endsAt = null;
  #timer = 0;

  constructor(endsAt) {
    this.element.className = "lts-countdown";
    this.element.setAttribute("role", "timer");
    this.set(endsAt);
  }

  /** @param {number|null} endsAt  Server time in milliseconds, or null for no countdown. */
  set(endsAt) {
    this.#endsAt = endsAt;
    clearInterval(this.#timer);
    this.element.hidden = !endsAt;
    if (!endsAt) return;
    this.#timer = setInterval(() => this.#paint(), 250);
    this.#paint();
  }

  #paint() {
    const left = this.#endsAt - game.time.serverTime;
    const text = left > 0
      ? game.i18n.format("LTS.Screen.StartsIn", { time: clock(left) })
      : game.i18n.localize("LTS.Screen.StartsNow");
    if (this.element.textContent !== text) this.element.textContent = text;
    if (left <= 0) clearInterval(this.#timer);
  }

  destroy() { clearInterval(this.#timer); }
}
