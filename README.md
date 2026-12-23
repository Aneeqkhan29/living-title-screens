# Living Title Screens

![Tavern, campfire and dungeon title screens](assets/themes.gif)

Living Title Screens puts an animated title screen over the table before a session starts. The GM picks a theme, types a title and shows it to everyone. Each player clicks the button on the screen when they are ready to go in.

There are three themes: Tavern, Campfire Night and Dark Dungeon. You can also use your own background image, which replaces the animation.

## Install

In Foundry, open Add-on Modules and click Install Module.

Paste this manifest URL: https://github.com/Aneeqkhan29/living-title-screens/releases/latest/download/module.json

Click Install, then enable Living Title Screens in your world.

## How to use

As GM, open the Token controls and click the masks button. The setup window opens.

![Setup window](assets/setup.png)

Choose a theme and fill in the title, subtitle and button text. If you leave the title empty, the world name is used. A logo image replaces the title.

Click Preview for me to check the screen on your own, or Show to everyone to put it up for the whole table. Close for everyone, at the top of the screen, takes it down again.

With Show when someone joins turned on, each person sees the screen when they load the world. It is on by default.

The module makes no sound. For anyone using Foundry's photosensitive mode or their system's reduced motion setting, the theme is a still picture.

![Demo of the title screen in Foundry](assets/demo.gif)

Videos: [demo](assets/demo.mp4), [all three themes](assets/themes.mp4)

## Compatibility

Living Title Screens needs Foundry VTT v14. It has been tested on v14.371 with D&D 5e 6.1.2, as GM and as a player. Other systems have not been tested yet.

If something breaks on your setup, please [open an issue](https://github.com/Aneeqkhan29/living-title-screens/issues) and include your Foundry and system versions.

## For developers

Other modules can add a theme:

```js
Hooks.once("livingTitleScreens.registerThemes", (register) => {
  register({ id: "my-theme", label: "My Theme", accent: "#ffb35c", create: () => ({ draw(ctx, time, dt, simulateOnly) {} }) });
});
```

`draw` paints one frame in a 1920x1080 space. When `simulateOnly` is true, advance the animation without painting.

## Community and support

[Join the Discord](https://discord.gg/RD55Rwga9)

[Support me on Patreon](https://www.patreon.com/cw/novascripts)

## License

MIT
