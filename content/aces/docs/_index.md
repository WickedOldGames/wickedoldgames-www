---
title: "How to play"
description: "Flying Aces: Wind in the Wires: getting airborne, the default controls, joysticks and head tracking, and joining or hosting a server."
---

Aces is a flight simulator, so a few minutes with this page will save you a few crashes. The controls
below are the defaults. You can change any of them under **Controls** in the menus, or with the `bind`
command.

## Getting airborne

Open the game and choose a field on the spawn menu's chart. The field you choose is your team's, and so is
the aircraft you may pick. Spawn on an aerodrome to take off, or choose an air start to begin in the sky above it.

Start the engine with <kbd>Shift</kbd>+<kbd>E</kbd>, which switches the magnetos on and off. Open the
throttle with <kbd>W</kbd>, and steer on the ground with the rudder, <kbd>A</kbd> and <kbd>D</kbd>. The turf
is bumpy, and an aircraft rides over it on its gear, so do not be alarmed when it rocks.

A few things the aircraft will not do for you. A rotary engine wants its blip switch (<kbd>B</kbd>), and
rotaries and the Entente's engines want a mixture lever (<kbd>=</kbd> and <kbd>-</kbd>) and the water-cooled ones a radiator (<kbd>Shift</kbd>+<kbd>=</kbd>
and <kbd>Shift</kbd>+<kbd>-</kbd>). The Central Powers' Mercedes inlines set their own mixture, so their
pilots work the radiator only. The server decides whether auto-mixture and auto-radiator are allowed.

## The controls

<div class="table-scroll">

| Does | Key |
|---|---|
| Fire the guns | Mouse 1 |
| Fire the second guns, if you have any | Mouse 2 |
| Drop a bomb, one each press | <kbd>X</kbd> |
| Set how many bombs a press drops: 1, 2, 4 or 8 | <kbd>Shift</kbd>+<kbd>X</kbd> |
| Look through a level bomber's bomb sight, and away again | <kbd>Z</kbd> |
| Fire a flare, one each press | <kbd>F</kbd> |
| Engine magnetos on and off | <kbd>Shift</kbd>+<kbd>E</kbd> |
| Hold a rotary's blip switch | <kbd>B</kbd> |
| Mixture, richer and leaner | <kbd>=</kbd> and <kbd>-</kbd> |
| Radiator, open and close | <kbd>Shift</kbd>+<kbd>=</kbd> and <kbd>Shift</kbd>+<kbd>-</kbd> |
| Give a lever back to its automatic setting | <kbd>Shift</kbd>+<kbd>M</kbd> (mixture), <kbd>Shift</kbd>+<kbd>R</kbd> (radiator) |
| Engage or release the auto-level | <kbd>L</kbd> |
| Double and halve the time scale, 0.25 to 8 | <kbd>]</kbd> and <kbd>[</kbd> |
| Raise and lower the pilot's seat | <kbd>Page Up</kbd> and <kbd>Page Down</kbd> |
| Move the seat forward and back | <kbd>Insert</kbd> and <kbd>Delete</kbd> |
| Look closer, while you hold it | <kbd>Left Alt</kbd> |
| Show or hide the chart | <kbd>M</kbd> |
| Zoom the chart | Mouse wheel |
| Show or hide the markers | <kbd>I</kbd> |
| Talk, while you hold it | <kbd>V</kbd> |
| Chat with everybody, or your team | <kbd>T</kbd>, or <kbd>Y</kbd> |
| See the scoreboard, while you hold it | <kbd>Tab</kbd> |

</div>

The auto-level is only ever engaged by you. The game will not do it for you, and pulling a mixture or
radiator lever takes that lever from its automatic setting for the rest of the flight.

## Mouse, keys, joystick

**Mouse stick.** By default the mouse is the stick: moving it deflects pitch and roll. `cg_stickRange` is
how far you move it, in degrees of looking around, to deflect the stick fully (default `15`), and
`cg_stickCentering` is how long, in seconds, it takes to ease back to the middle (default `0.4`; `0`
holds it where you leave it).

**Keys.** The stick, rudder and throttle can all be keys, too.

<div class="table-scroll">

| Does | Key |
|---|---|
| Roll left and right | <kbd>&larr;</kbd> and <kbd>&rarr;</kbd> |
| Rudder left and right | <kbd>A</kbd> and <kbd>D</kbd> |
| Throttle up and down | <kbd>W</kbd> and <kbd>S</kbd> |

</div>

**Joysticks and gamepads.** Under **Controls > Joysticks** you can bind an axis to each of pitch, roll,
yaw, throttle, mixture, radiator and flaps, and calibrate them. A joystick with a twist rudder is the
way this game wants to be flown.

**Head tracking.** Aces reads OpenTrack's "UDP over network" output, on port 4242 by default. Turn it on
with `cl_headTracking 1`; the Controls menu's View tab sets the rest.

**Your seat.** Each aircraft remembers its own seat position, so you can sit up higher in the Camel and
lower in the SPAD.

## Aids

The server decides which aids its pilots may use: auto-level, auto-mixture, auto-radiator, the icons that
mark aerodromes, and the chart in flight. A server can switch any of them off, and your client will
withhold them whatever you press.

## Joining a server

Find a match in the game's server browser, or on the [servers page](/aces/servers/). It shows each server's map, and the scenario beside it, as
`cappy multiplayer-autumn-1917`. If you do not have the server's scenario, the game downloads it. You must have the
same aircraft as the server, so keep the game up to date.

## Hosting a server

The **Create Server** menu starts a match: choose a map or one of its scenarios, the bots to fly with
you, and the time, the season, the wind and the sky. `sv_minClients` fills a match with bots up to that
many players, so a server is never an empty sky. Some settings a host will want:

<div class="table-scroll">

| Setting | What it does |
|---|---|
| `g_scoreLimit` | The score that ends a match. `default` is 100; `0` is no limit. A kill scores 5, a balloon burned or an artillery piece destroyed 3, and an assist 1 |
| `g_objectiveLimit` | The objective points that end a match, where the level plays for objectives |
| `g_allowAutoLevel`, `g_allowAutoMixture`, `g_allowAutoRadiator`, `g_allowChart`, `g_allowIcons` | Which aids pilots may use, each `0` or `1` |

</div>

A dedicated server, for a machine that is only ever a server, takes the same settings. [Hosting a server](/aces/host/)
tells you how to set one up.
