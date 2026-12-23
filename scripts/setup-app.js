import { themeChoices } from "./registry.js";
import { hideScreen, showScreen } from "./screen.js";
import { getContent, ID, setOpen } from "./settings.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

// One quiet line in the setup window. Empty hides it; it is never shown to Plus users.
const PLUS_URL = "";
const hasPlus = () => Boolean(game.modules.get(`${ID}-plus`)?.active);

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
    return { content: getContent(), themes: themeChoices(), plusUrl: hasPlus() ? "" : PLUS_URL };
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
    showScreen({ openSetup: SetupApp.open, onLeave: SetupApp.open });
  }

  static async #onShow() {
    const content = this.readForm();
    await this.close({ animate: false });
    await game.settings.set(ID, "content", content);
    hideScreen({ instant: true });
    await setOpen(true);
  }
}
