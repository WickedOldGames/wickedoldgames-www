---
title: "The Libraries"
description: "Objectively, ObjectivelyGPU and ObjectivelyMVC: open source C libraries for games."
---

We've written three open source C libraries for the [Quetoo engine](/engine/), and you can use them in your own
projects. They run on Android, iOS, macOS, Linux and Windows, and they're Zlib licensed.

| Library | Description | Maturity |
|---|---|---|
| [Objectively](#objectively) | Object oriented framework for C | Stable |
| [ObjectivelyGPU](#objectivelygpu) | Object oriented graphics for SDL3 and C | Beta |
| [ObjectivelyMVC](#objectivelymvc) | Object oriented game UI for SDL3 and C | Stable |

ObjectivelyGPU requires Objectively, and ObjectivelyMVC requires them both.

## Objectively

Objectively is an ultra-lightweight object oriented framework for C. It provides classes, single inheritance,
strongly typed methods and reference counting, without C++ or code generation:

```c
Hello *hello = $(alloc(Hello), initWithGreeting, "Hello, World!");

$(hello, sayHello);

hello = release(hello);
```

It also includes:

- Unicode strings
- Collections such as Array, Dictionary, List and Set
- Concurrency with Thread, ThreadPool and OperationQueue
- Networking and JSON with URLSession, RESTClient and JSONContext

[GitHub](https://github.com/jdolan/Objectively) &middot;
[Installation](https://jdolan.github.io/Objectively/install.html) &middot;
[User Guide](https://jdolan.github.io/Objectively/guide.html) &middot;
[API docs](https://jdolan.github.io/Objectively/)

## ObjectivelyGPU

ObjectivelyGPU wraps SDL3's GPU API, which supports Metal, Vulkan and Direct3D 12. Buffers, textures, samplers,
shaders and pipelines are all reference-counted objects. It handles the tedious parts for you, such as staging
buffers, multisample resolves and loading shaders in the right format for each platform. A math library for
vectors, matrices and quaternions is included.

For example, this uploads an image to the GPU:

```c
SDL_Surface *surface = IMG_Load("crate.png");
Texture *texture = $(device, createTextureFromSurface, surface, SDL_GPU_TEXTUREUSAGE_SAMPLER);
SDL_DestroySurface(surface);
```

{{< picture small="true" video="/media/libraries/gpu-hello" caption="The Hello example: a spinning, multisampled cube." >}}

{{< picture small="true" video="/media/libraries/gpu-compute" caption="The HelloCompute example: particles animated by a compute shader." >}}

[GitHub](https://github.com/jdolan/ObjectivelyGPU) &middot;
[Installation](https://jdolan.github.io/ObjectivelyGPU/install.html) &middot;
[User Guide](https://jdolan.github.io/ObjectivelyGPU/guide.html) &middot;
[API docs](https://jdolan.github.io/ObjectivelyGPU/)

## ObjectivelyMVC

ObjectivelyMVC is a user interface framework for games. It includes all of the widgets you'd expect: buttons,
checkboxes, sliders, selects, text fields, tables, tabs and more. You can lay out your views in JSON, and style
them with a stylesheet language that's based on CSS. High-DPI displays and TrueType fonts are supported.

It doesn't take over your main loop. Your game sends it events, and tells it when to draw:

```c
$(windowController, respondToEvent, &event);
...
$(windowController, render);
```

The menus and HUDs in both Quetoo and Aces are built with ObjectivelyMVC.

{{< picture small="true" video="/media/libraries/mvc-hello" caption="The Hello example: a themed menu over a 3D scene, laid out in JSON." >}}

[GitHub](https://github.com/jdolan/ObjectivelyMVC) &middot;
[Installation](https://jdolan.github.io/ObjectivelyMVC/install.html) &middot;
[User Guide](https://jdolan.github.io/ObjectivelyMVC/guide.html) &middot;
[API docs](https://jdolan.github.io/ObjectivelyMVC/)

## Getting help

If you have questions, or if you build something with these, let us know on [Discord](https://discord.gg/unb9U4b).
