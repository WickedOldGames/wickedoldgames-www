---
title: "How to play"
description: "Default controls, joystick and head tracking setup, and multiplayer for Aces: Wind in the Wires."
weight: 10
---

Aces takes a little practice. This page covers the basics of flying, the default controls, and how to set
up a joystick or head tracking. You can rebind anything you see here under **Controls** in the menus.

## Getting airborne

Choose an aerodrome on the chart, and then choose your aircraft. The aerodrome decides which team you're on.
You can take off from the runway, or choose an air start and begin in the sky above it.

1. Start your engine with <kbd>Shift</kbd>+<kbd>E</kbd>.
2. Open the throttle with <kbd>W</kbd>.
3. Steer with the rudder, <kbd>A</kbd> and <kbd>D</kbd>. The propeller will pull you to one side, so you'll
   need it for your entire take-off roll.

### Managing your engine

- **Rotary engines** have a blip switch, <kbd>B</kbd>, which cuts the engine for as long as you hold it. They
  also have a mixture lever, <kbd>=</kbd> and <kbd>-</kbd>.
- **Water-cooled engines** have a radiator, <kbd>Shift</kbd>+<kbd>=</kbd> and <kbd>Shift</kbd>+<kbd>-</kbd>.
  The Entente's have a mixture lever as well. Most of the Central Powers' set their own mixture.

Auto-mixture and auto-radiator will do this for you, if the server allows them.

## Default controls

<div class="table-scroll">

| Key | Action |
|---|---|
| Mouse 1 | Fire guns |
| Mouse 2 | Fire secondary guns |
| <kbd>X</kbd> | Drop bombs |
| <kbd>Shift</kbd>+<kbd>X</kbd> | Bombs per press: 1, 2, 4 or 8 |
| <kbd>Z</kbd> | Bomb sight (level bombers) |
| <kbd>F</kbd> | Fire a flare |
| <kbd>Shift</kbd>+<kbd>E</kbd> | Engine on / off |
| <kbd>B</kbd> (hold) | Blip switch |
| <kbd>=</kbd> and <kbd>-</kbd> | Mixture, richer and leaner |
| <kbd>Shift</kbd>+<kbd>=</kbd> and <kbd>Shift</kbd>+<kbd>-</kbd> | Radiator, open and close |
| <kbd>Shift</kbd>+<kbd>M</kbd> | Return to auto-mixture |
| <kbd>Shift</kbd>+<kbd>R</kbd> | Return to auto-radiator |
| <kbd>L</kbd> | Auto-level on / off |
| <kbd>]</kbd> and <kbd>[</kbd> | Speed up and slow down time, from 0.25x to 8x |
| <kbd>Page Up</kbd> and <kbd>Page Down</kbd> | Move your seat up and down |
| <kbd>Insert</kbd> and <kbd>Delete</kbd> | Move your seat forward and back |
| <kbd>Left Alt</kbd> (hold) | Zoom |
| <kbd>M</kbd> | Chart |
| Mouse wheel | Zoom the chart |
| <kbd>I</kbd> | Markers |
| <kbd>V</kbd> (hold) | Voice chat |
| <kbd>T</kbd> | Chat (all players) |
| <kbd>Y</kbd> | Team chat |
| <kbd>Tab</kbd> (hold) | Scoreboard |

</div>

Your seat position is saved for each aircraft.

## Mouse and keyboard

By default, the mouse is your stick. `cg_stickRange` sets how far you move it for full deflection, in degrees
(default `15`). `cg_stickCentering` sets how long it takes to return to center, in seconds (default `0.4`). Set
that to `0` and the stick stays where you leave it.

You can fly with just the keyboard, too:

<div class="table-scroll">

| Key | Action |
|---|---|
| <kbd>&larr;</kbd> and <kbd>&rarr;</kbd> | Roll left and right |
| <kbd>A</kbd> and <kbd>D</kbd> | Rudder left and right |
| <kbd>W</kbd> and <kbd>S</kbd> | Throttle up and down |

</div>

## Joysticks and gamepads

Open **Controls > Devices** to calibrate your joystick and bind its axes. Pitch, roll, yaw, throttle,
mixture, radiator and flaps can each have an axis of their own.

## Head tracking

Aces works with [OpenTrack](https://github.com/opentrack/opentrack). In OpenTrack, set the output to **UDP over
network**, on port 4242. In Aces, enable head tracking under **Controls > Devices**.

## Multiplayer

Find a match in the server browser, or on the [servers page](/aces/servers/). If you don't have the server's
scenario, the game will download it for you. You do need the same aircraft as the server, so keep your game up
to date.

The server decides which flight aids are allowed: auto-level, auto-mixture, auto-radiator, the chart and the
markers.

To host a match of your own, open **Create Server** and choose a map or a scenario. Bots will fill the empty
seats. These settings are worth knowing:

<div class="table-scroll">

| Setting | Description |
|---|---|
| `sv_minClients` | Bots fill the match up to this many players |
| `g_scoreLimit` | The score that ends a match. The default is 100, and `0` is no limit |
| `g_objectiveLimit` | The objective points that end a match, on levels with objectives |
| `g_allowAutoLevel`, `g_allowAutoMixture`, `g_allowAutoRadiator`, `g_allowChart`, `g_allowIcons` | Allow each flight aid, `0` or `1` |

</div>

A kill is worth 5 points, a balloon or an artillery piece is worth 3, and an assist is worth 1.

If you want a server that's always up, see [Hosting a server](/aces/docs/server-admin/).
