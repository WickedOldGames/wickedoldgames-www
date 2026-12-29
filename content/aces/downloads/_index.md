---
title: "Downloads"
description: "Download Aces: Wind in the Wires for Linux, macOS, and Windows. Free to download, play, and modify."
---

<div class="download-grid">
  <div class="download-card">
    <div class="platform-icon"><img src="/quetoo/icons/apple.svg" class="brand-icon" alt="macOS"></div>
    <h3>macOS</h3>
    <p>Apple Silicon <tt>.app</tt> for macOS Sequoia or later.</p>
    <a data-asset="aces-arm64-apple-darwin.dmg" href="https://github.com/jdolan/quetoo/releases?q=First+World+War&amp;expanded=true" class="btn btn-primary">Download for macOS</a>
  </div>
  <div class="download-card">
    <div class="platform-icon"><img src="/quetoo/icons/windows.svg" class="brand-icon" alt="Windows"></div>
    <h3>Windows</h3>
    <p>64-bit installer for Windows 10 or later.</p>
    <a data-asset="aces-x86_64-pc-windows-setup.exe" href="https://github.com/jdolan/quetoo/releases?q=First+World+War&amp;expanded=true" class="btn btn-primary">Download for Windows</a>
  </div>
  <div class="download-card">
    <div class="platform-icon"><img src="/quetoo/icons/linux.svg" class="brand-icon" alt="Linux"></div>
    <h3>x64 Linux Client</h3>
    <p>64-bit <tt>.tgz</tt> for modern <tt>x86-64</tt> distros.</p>
    <a data-asset="aces-x86_64-pc-linux.tar.gz" href="https://github.com/jdolan/quetoo/releases?q=First+World+War&amp;expanded=true" class="btn btn-primary">Download for Linux</a>
  </div>
  <div class="download-card">
    <div class="platform-icon"><img src="/quetoo/icons/linux.svg" class="brand-icon" alt="Linux"></div>
    <h3>arm64 Linux Client</h3>
    <p>64-bit <tt>.tgz</tt> for modern <tt>aarch64</tt> distros.</p>
    <a data-asset="aces-aarch64-pc-linux.tar.gz" href="https://github.com/jdolan/quetoo/releases?q=First+World+War&amp;expanded=true" class="btn btn-primary">Download for Linux</a>
  </div>
  <div class="download-card">
    <div class="platform-icon"><img src="/quetoo/icons/linux.svg" class="brand-icon" alt="x86-64 Linux Server"></div>
    <h3>x64 Linux Server</h3>
    <p>Prebuilt packages for <tt>x86-64</tt> servers.</p>
    <a href="https://github.com/jdolan/quetoo/releases?q=First+World+War&amp;expanded=true" class="btn btn-primary">Linux Server Packages</a>
  </div>
  <div class="download-card">
    <div class="platform-icon"><img src="/quetoo/icons/linux.svg" class="brand-icon" alt="aarch64 Linux Server"></div>
    <h3>arm64 Linux Server</h3>
    <p>Prebuilt packages for <tt>aarch64</tt> servers.</p>
    <a href="https://github.com/jdolan/quetoo/releases?q=First+World+War&amp;expanded=true" class="btn btn-primary">Linux Server Packages</a>
  </div>
</div>

Every download is on our GitHub releases page, with the newest release at the top. Aces is still in beta, so
expect some bugs. Please report them on [Discord](https://discord.gg/unb9U4b) or
[GitHub](https://github.com/jdolan/quetoo/issues).

## Updates

Aces updates itself. Game data is downloaded the first time you run it. That's about 2.3 GB, so give it a few
minutes. After that, it only downloads what's changed. New releases are offered when you launch, and installed
with a restart, or when you quit if you'd rather fly first.

Dedicated servers update through `aces-update`.

## Platform Notes

### macOS — `.app` Bundle

Drag `Aces.app` to a folder you can write to, such as `~/Applications`, and launch it to play.

### Windows — Installer

Run the installer. Windows _SmartScreen_ may warn you about it. Click **More info**, then **Run anyway** to
proceed.

If you'd rather not install anything, there is a `.zip` too. Extract it to a folder you can write to, and run
`bin\aces.exe`.

### Linux Client — `.tgz` Bundle

Extract it to a location of your liking and run `./aces/bin/aces`. You'll need a graphics card that supports
Vulkan.

### Linux Server — `.deb` / `.rpm` Packages

For dedicated server operators on Debian/Ubuntu or Fedora/RHEL, install the `aces-server` package using your
package manager, and then download the game data with `aces-update`:

```sh
# Debian / Ubuntu
sudo apt install ./aces-server-*.deb

# Fedora / RHEL
sudo dnf install ./aces-server-*.rpm

sudo aces-update
```

See [Hosting a server](/aces/docs/server-admin/) to set one up.

### Building from Source

Aces is built on the [Quetoo engine](/engine/), and lives in the same
[repository](https://github.com/jdolan/quetoo). For details, see Quetoo's
[Documentation](/quetoo/docs/) page.

{{< support-dialog text="Aces is free, and it stays free. If you can spare $5 or $10, it pays for the servers and keeps us building." leaves="GitHub" >}}
