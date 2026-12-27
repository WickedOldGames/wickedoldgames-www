---
title: "The Libraries"
description: "Objectively, ObjectivelyGPU and ObjectivelyMVC: open source C libraries for objects, GPU graphics and game interfaces. Zlib licensed."
---

The Quetoo engine is written in C. C gives you structs, function pointers, and plenty of rope. It does not give you
objects, collections, a GPU, or a way to build a menu. So we wrote three libraries to fill the gaps, and
they've grown up enough to stand on their own.

They stack. Objectively is at the bottom, ObjectivelyGPU is built on it and SDL3, and ObjectivelyMVC is
built on both. Quetoo leans on all three. Each one builds for Android, iOS, macOS, Linux and
Windows, and each is Zlib licensed, so take them and make something.

| Library | What it is | Maturity |
|---|---|---|
| [Objectively](#objectively) | Object oriented framework for C | Stable |
| [ObjectivelyGPU](#objectivelygpu) | Object oriented graphics for SDL3 and C | Beta |
| [ObjectivelyMVC](#objectivelymvc) | Object oriented game UI for SDL3 and C | Stable |

## Objectively

Classes, single-parent inheritance, strongly typed methods and reference counting, in plain C. No C++,
and no code generation. Declare a type once, then use it like any other:

```c
Hello *hello = $(alloc(Hello), initWithGreeting, "Hello, World!");

$(hello, sayHello);

hello = release(hello);
```

`alloc` and `release` manage the lifecycle, and `$` dispatches through the type's interface. Overrides,
`super` and shared instances work the way you'd expect them to. On top of that you get Unicode strings,
collections (Array, Dictionary, List, Set and more), concurrency (Thread, ThreadPool, OperationQueue and
friends), and networking with URLSession, JSONContext and RESTClient. Quetoo threw out glib for it.

[GitHub](https://github.com/jdolan/Objectively) &middot;
[Installation](https://jdolan.github.io/Objectively/install.html) &middot;
[User Guide](https://jdolan.github.io/Objectively/guide.html) &middot;
[API docs](https://jdolan.github.io/Objectively/)

## ObjectivelyGPU

SDL3's GPU API puts Metal, Vulkan and Direct3D 12 behind one interface. ObjectivelyGPU makes it pleasant
to use. Buffers, textures, samplers, shaders and pipelines are reference-counted objects that set
themselves up and tear themselves down. Render, compute and copy passes are typed, and they catch your
mistakes before the GPU does. A Framebuffer handles multiple render targets, depth and MSAA, with the
resolve done for you, and shaders load by name in whatever format your platform wants. There's a math
library for vectors, matrices and quaternions, too.

Uploading an image to the GPU is one call. The staging buffer and the copy pass are handled for you:

```c
SDL_Surface *surface = IMG_Load("crate.png");
Texture *texture = $(device, createTextureFromSurface, surface, SDL_GPU_TEXTUREUSAGE_SAMPLER);
SDL_DestroySurface(surface);
```

And at the end of a frame, `endFrame` resolves the multisampled framebuffer and presents it. No resolve
targets to wire up, no store-op bookkeeping. It's what Quetoo's renderer was ported to when it left
OpenGL behind.

{{< placeholder type="image" id="objectivelygpu-examples" caption="The Hello and HelloCompute examples: a spinning, multisampled cube, and particles animated by a compute shader." >}}

[GitHub](https://github.com/jdolan/ObjectivelyGPU) &middot;
[Installation](https://jdolan.github.io/ObjectivelyGPU/install.html) &middot;
[User Guide](https://jdolan.github.io/ObjectivelyGPU/guide.html) &middot;
[API docs](https://jdolan.github.io/ObjectivelyGPU/)

## ObjectivelyMVC

A user interface framework for building modern game interfaces in C. It never hijacks your main loop.
Your game owns the window, the GPU device and the events; you hand ObjectivelyMVC each event and a frame
to draw into, and it tells you whether it used the event.

```c
$(windowController, respondToEvent, &event);
...
$(windowController, render);
```

There's a complete widget set (buttons, checkboxes, sliders, selects, text fields, tables, collections,
tabs, pages and more), high-DPI displays and TrueType fonts are handled, and an entire interface can be
described in JSON and inflated with one call. It's themed with selectors and stylesheets that look an
awful lot like CSS, because they are meant to.

Quetoo's menus and HUD are built with it. So are Aces's menus, and the doped linen on
[our Aces pages](/aces/) comes straight from their stylesheet.

{{< placeholder type="image" id="objectivelymvc-hello" caption="The Hello example: a themed menu over a 3D scene, laid out in JSON." >}}

[GitHub](https://github.com/jdolan/ObjectivelyMVC) &middot;
[Installation](https://jdolan.github.io/ObjectivelyMVC/install.html) &middot;
[User Guide](https://jdolan.github.io/ObjectivelyMVC/guide.html) &middot;
[API docs](https://jdolan.github.io/ObjectivelyMVC/)

## Using them

Start with Objectively's Installation guide and work up the stack. If you ship something with them, or
they bite you, come tell us on [Discord](https://discord.gg/unb9U4b).
