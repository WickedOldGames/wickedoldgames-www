---
title: "The Engine"
description: "The open source engine that powers Quetoo and Aces: Wind in the Wires."
---

The Quetoo engine powers [Quetoo](/quetoo/) and [Aces: Wind in the Wires](/aces/). It began as id Software's
Quake II engine, and we've been rebuilding it since January 2007. It's written in C, licensed under GPL v2, and
runs on macOS, Linux, BSD and Windows.

{{< trailer id="0b_6YGUfhn0" poster="/media/quetoo/autumn-update-poster.jpg" title="Quetoo: The Autumn 2026 Update" >}}

## Features

### Modern rendering

Real-time dynamic lighting with soft shadow mapping, parallax occlusion mapping, HDR, bloom, portals and
reflections. Quetoo renders with SDL3's GPU API and our own [ObjectivelyGPU](/libraries/#objectivelygpu), using
Metal on macOS and Vulkan on Linux and Windows. It will run just fine on a 10 year old rig.

{{< placeholder type="image" id="engine-lighting" caption="Soft shadows and parallax on a Quetoo map." >}}

### Level editing

First-class [TrenchBroom](https://trenchbroom.github.io/) support makes it easy to build your own maps, and a
typical map compiles in under ten seconds. The in-game editor lets you place lights, tweak entities and edit
materials in real time:

```sh
quetoo +set editor 1 +map mymap
```

All of our maps, textures and models are available in [quetoo-data](https://github.com/jdolan/quetoo-data) under
the Creative Commons license.

{{< placeholder type="video" id="in-game-editor" caption="Editing a map's lights and materials in the in-game editor." >}}

### Mods

Gameplay lives in two modules: `game`, which runs on the server, and `cgame`, which runs on the client. Mods
share their sources with the default game and use hooks to change it, so you only write what's different. Capture
the Flag, Lithium, Race and Aces are all built this way. If your mod is just maps and settings, you don't need
to write any code at all.

### Bots

Bots generate their own navigation when a map loads, so they can play any map or mod out of the box. They strafe
jump, dodge projectiles and spring traps.

### Multiplayer

Host public or private servers, with packages for Debian and Red Hat Linux. The engine includes a master server,
an in-game server browser and voice chat. Choose from five movement styles: Quetoo, Quetoo Race, Quake, Quake II
and Quake III Arena.

### Demos and HUD

Demos can be scrubbed like a video file, with several camera modes for content creators. The menus and the HUD
use JSON and CSS for layout and presentation, so you can customize them without touching code.

## Libraries

Quetoo is built on SDL3 and [three libraries of our own](/libraries/):

- **[Objectively](/libraries/#objectively)**: objects, strings, collections and threads
- **[ObjectivelyGPU](/libraries/#objectivelygpu)**: graphics
- **[ObjectivelyMVC](/libraries/#objectivelymvc)**: the menus and the HUD

It also uses OpenAL, Opus and libsndfile for sound, and PhysicsFS for its filesystem.

## Links

- **Source code:** [github.com/jdolan/quetoo](https://github.com/jdolan/quetoo)
- **Game data:** [github.com/jdolan/quetoo-data](https://github.com/jdolan/quetoo-data)
- **Guides:** [Compiling](/quetoo/docs/compiling/) · [Mapping](/quetoo/docs/mapping/) · [Modding](/quetoo/docs/modding/)
- **Discord:** [discord.gg/unb9U4b](https://discord.gg/unb9U4b)
