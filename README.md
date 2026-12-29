# Living Title Screens

![Tavern, campfire and dungeon title screens](assets/themes.gif)

Living Title Screens puts an animated title screen over the table before a session starts. The GM picks a theme, types a title and shows it to everyone. Each player clicks the button on the screen when they are ready to go in.

There are three themes: Tavern, Campfire Night and Dark Dungeon. You can also use your own background image, which replaces the animation.

## Install

In Foundry, open Add-on Modules and click Install Module.

Paste this manifest URL: https://github.com/NovaScriptsVTT/living-title-screens/releases/latest/download/module.json

Click Install, then enable Living Title Screens in your world.

## GM guide

### Your first title screen

1. Click Token Controls on the left side of Foundry, then click the masks button. The setup window opens. Players do not see this button.
2. Pick a theme: Tavern, Campfire Night or Dark Dungeon.
3. Type a title, such as the name of tonight's adventure. If you leave it empty, the world name is used.
4. Type a subtitle, such as "Chapter One", and change the text on the button if you like.
5. Click Preview. Only you see the screen. Press Enter or Escape to go back to the setup window.
6. Click Show to all players. The screen opens for everyone who is connected.

![Setup window](assets/setup.png)

### What players see

Players see the title over the animated scene, with one button. Clicking it closes the screen for that player only, so people can go in when they are ready.

### Closing the screen

Click Close for everyone in the top right corner. Until you do, anyone who joins late or reloads still gets the screen. The Setup button next to it takes you back to the setup window.

### When to use it

- Before the session: leave Show when a player joins turned on, and each player gets the screen as they load the world.
- At a new chapter: open the setup window, change the title and click Show to all players.
- During a break: put it up while people are away, then close it for everyone when you start again.

If you don't want the screen to come back when somebody reloads in the middle of a session, turn off Show when a player joins and click Save.

### Using your own art

Choose an image under Custom background and it replaces the animated scene. An image under Logo replaces the title text.

### Good to know

- The module keeps one saved screen. Preview and Show to all players save your changes too.
- It makes no sound.
- For anyone using Foundry's photosensitive mode or their system's reduced motion setting, the theme is a still picture.

![Demo of the title screen in Foundry](assets/demo.gif)

Videos: [demo](assets/demo.mp4), [all three themes](assets/themes.mp4)

## Compatibility

Living Title Screens needs Foundry VTT v14. It has been tested on v14.371 with D&D 5e 6.1.2, as GM and as a player. Other systems have not been tested yet.

If something breaks on your setup, please [open an issue](https://github.com/NovaScriptsVTT/living-title-screens/issues) and include your Foundry and system versions.

## For developers

Other modules can add a theme:

```js
Hooks.once("livingTitleScreens.registerThemes", (register) => {
  register({ id: "my-theme", label: "My Theme", accent: "#ffb35c", create: () => ({ draw(ctx, time, dt, simulateOnly) {} }) });
});
```

`draw` paints one frame in a 1920x1080 space. When `simulateOnly` is true, advance the animation without painting.

## Community and support

[Join the Discord](https://discord.gg/hVHTsyXhCC)

[Support me on Patreon](https://www.patreon.com/cw/novascripts)

## License

MIT
