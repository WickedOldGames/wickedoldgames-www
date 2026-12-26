---
title: "The Engine"
description: "The open source engine under Quetoo and Aces: Wind in the Wires. Written in C, descended from Quake II, and rebuilt for modern GPUs."
---

Quetoo isn't just a game. It's the engine under it, too, and the engine under
[Aces: Wind in the Wires](/aces/). It started life as id Software's Quake II, and we've been rebuilding
it, one piece at a time, for nearly twenty years: the renderer, the bots, the HUD, the demos, the mod
system. It's written in C, licensed under the GPL, and builds for macOS, Linux, BSD and Windows.

{{< trailer id="0b_6YGUfhn0" poster="/media/quetoo/autumn-update-poster.jpg" title="Quetoo: The Autumn 2026 Update" >}}

## What's under the hood

### A renderer for modern GPUs

Quetoo draws through SDL3's GPU API and our own [ObjectivelyGPU](/libraries/#objectivelygpu): Metal on
macOS, Vulkan on Linux and Windows. You get real-time dynamic lighting with soft shadows (if it moves, it
casts a shadow), parallax occlusion mapping with self-shadowing, HDR and bloom. Portals and reflections
draw other parts of the world onto the surfaces in it, so you can see through a teleporter before you
step into it. And you don't need a raytracing GPU for any of it. It runs just fine on a ten year old rig.

{{< placeholder type="image" id="engine-lighting" caption="Soft shadows and parallax on a Quetoo map." >}}

### Built for mappers

[TrenchBroom](https://trenchbroom.github.io/) support is first class. Valve 220 is the preferred map
format, curved patches tessellate into the BSP, and `quemap` compiles the lot with no VIS step. A typical
map compiles in under ten seconds.

Then there's the in-game editor:

```sh
quetoo +set editor 1 +map mymap
```

Place and tweak entities, author all of a map's lighting in real time, and edit its material stages
live. Save, recompile, done. No more guessing at a light's color and radius, then recompiling to find
out you guessed wrong. Every map, texture and model Quetoo ships is in
[quetoo-data](https://github.com/jdolan/quetoo-data), under Creative Commons, so there's plenty to learn
from.

{{< placeholder type="video" id="in-game-editor" caption="Editing a map's lights and material stages live in the in-game editor." >}}

### Mods, not forks

Gameplay lives in two modules: `game`, which runs on the server, and `cgame`, which runs on the client.
A mod is composed from shared sources and a set of chainable hooks, rather than forked from the default
game, so it stays small and keeps up as the engine moves. If you don't need code, you don't need a build:
a shallow mod is a `.cfg` and some maps.

Five modules ship: the default game, Capture the Flag, Lithium, Race, and Aces. Aces is the one that
proves the point. It's a total conversion that trades the rocket launcher for a Sopwith Camel, on the
same engine.

### Bots that find their own way

Navigation is generated at map load, for any map, any mod, and any movement type. The bots hold long
term goals through short term distractions, strafe jump, dodge your rockets, and spring a map's traps
on you when you stand in the wrong place. Nobody scripts that for them. And in Aces, they fly.

### Multiplayer, the way it used to be

Client and server, a master server and an in-game browser, and dedicated server packages for Debian and
Red Hat that don't pull in a single graphics library. Make it public or put a password on it. Nobody has
to approve your server. Voice chat is built in, push-to-talk or voice activation, and movement is
selectable per server or per level: Quetoo, Quetoo Race, Quake, Quake II or Quake III Arena.

### And the rest

Demos seek like video, with a free-flying camera for lining up the shot. The menus and the HUD are
[ObjectivelyMVC](/libraries/#objectivelymvc), laid out in JSON and styled in CSS, so you can rebuild the
HUD without touching C. And a box of Python tools covers the content side: converting models, building
tintmaps for player skins, and the terrain, scenery and aircraft pipelines Aces is made with.

## The stack

Quetoo is C on top of SDL3 (a fork, for now, that adds the SDL_gpu query API) and
[three libraries of our own](/libraries/):

- **[Objectively](/libraries/#objectively)** for objects, strings, collections and threads. It replaced
  glib.
- **[ObjectivelyGPU](/libraries/#objectivelygpu)** under the renderer.
- **[ObjectivelyMVC](/libraries/#objectivelymvc)** for the menus and the HUD.

Sound goes through OpenAL, Opus and libsndfile, and the filesystem through PhysicsFS.

## Get the source

- **Engine and games:** [github.com/jdolan/quetoo](https://github.com/jdolan/quetoo), GPL v2
- **Game data:** [github.com/jdolan/quetoo-data](https://github.com/jdolan/quetoo-data), Creative Commons
- **Compiling:** [quetoo.org/docs/compiling](https://quetoo.org/docs/compiling/)
- **Mapping:** [quetoo.org/docs/mapping](https://quetoo.org/docs/mapping/)
- **Modding:** [quetoo.org/docs/modding](https://quetoo.org/docs/modding/)
- **Discord:** [discord.gg/unb9U4b](https://discord.gg/unb9U4b)

Fork it. We'll wait.
