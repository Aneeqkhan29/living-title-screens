import { themeChoices } from "./registry.js";
import { hideScreen, showScreen } from "./screen.js";
import { countdownEnd, getContent, ID, setOpen } from "./settings.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export class SetupApp extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "living-title-screens-setup",
    tag: "form",
    window: { title: "LTS.Setup.Title", icon: "fa-solid fa-masks-theater", contentClasses: ["standard-form"] },
    position: { width: 560 },
    form: { handler: SetupApp.#onSubmit, closeOnSubmit: false },
    actions: { preview: SetupApp.#onPreview, show: SetupApp.#onShow }
  };

  static PARTS = { form: { template: `modules/${ID}/templates/setup.hbs` } };

  static open() {
    return new SetupApp().render({ force: true });
  }

  async _prepareContext() {
    const choices = (group, names) => Object.fromEntries(names.map((n) => [n, `LTS.${group}.${n}`]));
    return {
      content: getContent(),
      themes: themeChoices(),
      positions: choices("Position", ["top", "middle", "bottom"]),
      sizes: choices("Size", ["small", "normal", "large"])
    };
  }

  /** The form as entered, on top of what is saved. Companion modules may add their own fields. */
  readForm() {
    const form = foundry.utils.expandObject(new foundry.applications.ux.FormDataExtended(this.element).object);
    return foundry.utils.mergeObject(game.settings.get(ID, "content"), form, { inplace: false });
  }

  static async #onSubmit() {
    await game.settings.set(ID, "content", this.readForm());
    ui.notifications.info("LTS.Setup.Saved", { localize: true });
  }

  // Both buttons remove the window first, so it does not show through the fade.
  static async #onPreview() {
    const content = this.readForm();
    await this.close({ animate: false });
    await game.settings.set(ID, "content", content);
    showScreen({ endsAt: countdownEnd(getContent()), openSetup: SetupApp.open, onLeave: SetupApp.open });
  }

  static async #onShow() {
    const content = this.readForm();
    await this.close({ animate: false });
    await game.settings.set(ID, "content", content);
    hideScreen({ instant: true });
    await setOpen(true);
  }
}
