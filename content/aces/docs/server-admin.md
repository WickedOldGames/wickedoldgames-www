---
title: "Server administration"
description: "How to install, configure and update a dedicated server for Aces: Wind in the Wires on Linux."
weight: 20
aliases: ["/aces/host/"]
---

You can host a match from the **Create Server** menu, and your friends can join you. If you want a server that's
always up, you'll need a dedicated server. We provide packages for Debian, Ubuntu and Fedora, on `x86-64` and
`aarch64`. You'll need about 5 GB of disk space.

## Installing

Download the `aces-server` package from the
[latest Aces release](https://github.com/jdolan/quetoo/releases?q=First+World+War&expanded=true) and install it. Then run
`aces-update` to download the game data, which is about 2.3 GB:

```sh
# Debian / Ubuntu
sudo apt install ./aces-server-x86_64-pc-linux.deb
sudo aces-update

# Fedora
sudo dnf install ./aces-server-x86_64-pc-linux.rpm
sudo aces-update
```

You can run Aces and Quetoo servers on the same machine, but they both default to port 1998, so you'll need to
change one of them. You can't install `aces-server` alongside `aces-client`, which includes a server of its own.

## Configuring

Each `.cfg` file in `/etc/aces-dedicated/` is a server. Start with `default.cfg`:

```
// /etc/aces-dedicated/default.cfg
set net_port 1998
set sv_hostname "Escadrille of the Damned"
set sv_public 1
set sv_minClients 12
set rconPassword "secret"
```

Then enable and start it:

```sh
sudo systemctl enable --now aces-dedicated@default
```

To run a second server, copy the file, change `net_port`, and enable it by name. For `night.cfg`, that's
`aces-dedicated@night`.

Be sure to open the port in your firewall for both **UDP and TCP**. The game uses UDP, and players download
scenarios from your server over TCP.

If `sv_public` is `1`, your server will appear on the [servers page](/aces/servers/) and in the game's server
browser, and its matches will count towards [stats](/aces/stats/).

### Settings

<div class="table-scroll">

| Setting | Description |
|---|---|
| `sv_hostname` | The server's name in the browser |
| `sv_public` | `1` lists the server, and reports its matches to stats |
| `sv_maxClients` | The maximum number of players and bots. The default is 64 |
| `sv_minClients` | Bots fill the match up to this many, and leave as players join. The default is set by each scenario, usually 16 |
| `sv_mapList` | The map list. The default is `maps.lst` |
| `rconPassword` | Lets you administer the server from the game with `rcon` |
| `g_scoreLimit` | The score that ends a match. The default is 100, and `0` is no limit |
| `g_timeLimit` | The time limit, in minutes |
| `g_allowAutoLevel`, `g_allowAutoMixture`, `g_allowAutoRadiator`, `g_allowChart`, `g_allowIcons` | Allow each flight aid, `0` or `1` |

</div>

Limits and flight aids that you set here apply to every match. Otherwise, each scenario uses its own.

## Managing your server

```sh
# Show the current map and players
aces-status

# Attach to the server console. Press Ctrl-A D to detach
aces-attach

sudo systemctl restart aces-dedicated@default
```

Logs are written to `/var/lib/aces/.local/share/WickedOldGames/Aces/logs/default.log`. If your server crashes,
systemd will restart it. Please send us the `default-crash.log` from the same directory.

To update the server and its data, run `sudo aces-update`. To update automatically whenever the server is empty,
add this to root's crontab:

```
*/15 * * * * /usr/bin/aces-update --wait-for-empty >> /var/log/aces-update.log 2>&1
```

## Map rotation

The server plays each match in `maps.lst`, in order. To make your own rotation, copy the one that ships with
the game:

```sh
sudo -u aces mkdir -p /var/lib/aces/.local/share/WickedOldGames/Aces/aces
sudo -u aces cp /usr/lib/aces/share/quetoo/aces/maps.lst \
    /var/lib/aces/.local/share/WickedOldGames/Aces/aces/mine.lst
```

Then add it to your server's `.cfg`:

```
set sv_mapList mine.lst
```

Each entry has a map, a scenario, and any settings you'd like to change for that match:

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

If you need a hand, ask on [Discord](https://discord.gg/unb9U4b).
