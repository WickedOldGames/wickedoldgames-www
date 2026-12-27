---
title: "Download"
description: "Download Aces: Wind in the Wires for Windows, macOS and Linux. Free and open source, and in beta."
layout: download
---

## First launch

The download is only the engine and the game. The first time you start it, Aces fetches its aircraft, maps
and sounds, about 2.3 GB, so give it a few minutes on your home connection and then you're set. After that it
only fetches what has changed.

**Windows.** Extract the archive somewhere you can write to, rather than `Program Files`, and run
`bin\aces.exe`. _SmartScreen_ may warn you about it the first time. Click **More info**, then **Run anyway**.
If Windows says that `VCRUNTIME140.dll` or `MSVCP140.dll` is missing, install Microsoft's
[Visual C++ runtime](https://aka.ms/vs/17/release/vc_redist.x64.exe) and try again.

**macOS.** Drag **Aces** to a folder you can write to, such as `Applications` in your home folder, and open it.

**Linux.** Extract the archive where you like, and run `./aces/bin/aces`. It wants a graphics card and driver
with Vulkan.

## Updates

Aces updates itself. It offers a new version when you launch it, and installs it when you quit. New aircraft
and maps come down at launch. Everybody in a match needs the same version, so take the update.

## Fly it

Read [How to play](/aces/play/) first. It'll save you a few crashes. Then find a match on the
[servers page](/aces/servers/) or in the game's own browser, or start one of your own with bots.

It's a beta, so things will break. Tell us about it on [Discord](https://discord.gg/unb9U4b), or open an
[issue on GitHub](https://github.com/jdolan/quetoo/issues).

## Run a server

There are `.deb` and `.rpm` packages for Debian, Ubuntu and Fedora, on `x86-64` and `aarch64`.
[Hosting a server](/aces/host/) has the lot.
