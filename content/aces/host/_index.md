---
title: "Hosting a server"
description: "Running a dedicated server for Aces: Wind in the Wires on Linux: the packages, the settings, the map rotation, bots and updates."
---

Anyone can host a match from the game's **Create Server** menu, and your friends can join you. This page is
about the other kind of server: a machine that's up all day, with nobody sitting at it. That's a Debian,
Ubuntu or Fedora box, on `x86-64` or `aarch64`, with about 5 GB of disk to spare.

## Install it

Download the `aces-server` package for your machine from the
[newest Aces release](https://github.com/jdolan/quetoo/releases?q=aces-v&expanded=true), install it, and have
it fetch the game's data, about 2.3 GB:

```sh
# Debian and Ubuntu
sudo apt install ./aces-server-x86_64-pc-linux.deb
sudo aces-update

# Fedora
sudo dnf install ./aces-server-x86_64-pc-linux.rpm
sudo aces-update
```

It lives happily beside a Quetoo server on the same machine, but both start out on port 1998, so give one of them
another (`net_port`, below). It can't be installed beside
`aces-client`, the package for players, which has a server of its own.

## Start it

Each `.cfg` file in `/etc/aces-dedicated/` is one server. There's a `default.cfg` to start from:

```
// /etc/aces-dedicated/default.cfg
set net_port 1998
set sv_hostname "Escadrille of the Damned"
set sv_public 1
set sv_minClients 12
set rconPassword "secret"
```

Each line is a console command. Anything after `//` is a comment. Then switch it on:

```sh
sudo systemctl enable --now aces-dedicated@default
```

For a second server, copy the file, give it another `net_port`, and enable it by its own name:
`aces-dedicated@night` for `night.cfg`.

Open the port in your firewall, **UDP and TCP** 1998. The game is UDP. TCP is how a pilot who hasn't got your
scenario downloads it from you. With `sv_public 1`, your server is on the [servers page](/aces/servers/) and in
the game's browser, and its matches count for the [stats](/aces/stats/).

## Look after it

```sh
# The map, and who's flying
aces-status

# The server's console. Ctrl-A D leaves it running
aces-attach

sudo systemctl restart aces-dedicated@default
```

The log is `/var/lib/aces/.local/share/WickedOldGames/Aces/logs/default.log`. If the server crashes, it writes
a report to `default-crash.log` beside it, and systemd starts it again in five seconds. Send us that report.

`sudo aces-update` installs the newest version, and only the parts of the data that have changed, and
restarts your servers. To have it done for you, whenever nobody's flying, add this to root's crontab:

```
*/15 * * * * /usr/bin/aces-update --wait-for-empty >> /var/log/aces-update.log 2>&1
```

## Settings

<div class="table-scroll">

| Setting | What it does |
|---|---|
| `sv_hostname` | The server's name in the browser |
| `sv_public` | `1` lists the server, and posts its matches to the stats |
| `sv_maxClients` | The most pilots and bots, 64 at first |
| `sv_minClients` | Bots fill a match up to this many, and give up their seats as players join. `default` leaves it to each scenario, which asks for 16 |
| `sv_mapList` | The rotation, `maps.lst` at first |
| `rconPassword` | Lets you run the server from the game, with `rcon` |
| `g_scoreLimit` | The score that ends a match, 100 at first; `0` is no limit |
| `g_timeLimit` | The minutes that end one |
| `g_allowAutoLevel`, `g_allowAutoMixture`, `g_allowAutoRadiator`, `g_allowChart`, `g_allowIcons` | The aids pilots may use, each `0` or `1` |

</div>

Set a limit or an aid and it holds for every match. Leave it out, and each scenario decides.

## The rotation

The server plays the matches in `maps.lst` in order, then starts over. The rotation that comes with the game is
at `/usr/lib/aces/share/quetoo/aces/maps.lst`. To make your own, copy it, edit the copy, and point the server
at it:

```sh
sudo -u aces mkdir -p /var/lib/aces/.local/share/WickedOldGames/Aces/aces
sudo -u aces cp /usr/lib/aces/share/quetoo/aces/maps.lst \
    /var/lib/aces/.local/share/WickedOldGames/Aces/aces/mine.lst
```

```
set sv_mapList mine.lst
```

Each match is a map and one of its scenarios, and any setting that's only for that match:

```
{
    name cappy
    scenario multiplayer-night-1918
}
{
    name flanders
    scenario multiplayer-spring-1918
    min_clients 16
    time_limit 30
}
```

Stuck? Come and ask on [Discord](https://discord.gg/unb9U4b).
