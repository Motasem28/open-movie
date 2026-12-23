# Product Vision

## Purpose

Open Movie is intended to make a personal media collection easy to browse and watch from an iPhone or Mac, while keeping the media library on a computer the owner controls.

The intended setup uses a Windows computer as a home media host and Apple devices as viewing clients.

## Problem to solve

A personal collection can be difficult to browse and play across devices. Files may live in folders, storage may be limited on mobile devices, and moving large media files between devices can be inconvenient.

Open Movie aims to separate storage from viewing:
- The host makes the collection available.
- The client presents the collection in a useful visual interface.
- Playback streams from the host rather than requiring every title to be copied to each client.

## Intended audience

The initial intended user is someone with:
- A personal collection of video files.
- A Windows computer that can remain available as a host when needed.
- An iPhone and/or Mac for browsing and playback.
- A preference for a straightforward local-network setup.

This is an initial use case, not a restriction on future audiences.

## Product principles

### Simple setup
Pairing should be understandable and, where practical, performed once per client-host relationship.

### Clear browsing
A visual poster-based library should make it easy to find a title without navigating file-system folders.

### Local-first behavior
The first design focus is a home or local connection. Public-internet access is not a baseline assumption.

### Lightweight host
The host should be practical on modest Windows hardware. Resource use must be measured rather than assumed.

### Honest status
The app should explain whether the host is reachable, whether the library is available, and whether playback is active or has failed.

### Privacy-conscious design
Media access should be limited to explicitly selected locations. Pairing and network communication should be designed to avoid exposing the library unnecessarily.

## Initial product goals

- A Windows media-host component.
- Mac and iPhone client apps.
- One-time pairing where feasible.
- Library browsing with posters and title information.
- Local streaming with an initial target of 1080p.
- Support for a media folder that may be stored in or synchronized through iCloud.
- Wi-Fi and wired local connectivity, subject to technical validation.
- Investigation of direct USB-C connectivity as an alternative connection path.

## Non-goals for the initial concept

The project is not currently defined as:
- A public streaming service.
- A subscription platform.
- A replacement for commercial streaming services.
- A cloud transcoding service.
- A guaranteed remote-access solution.
- A media acquisition or download service.

## Success criteria

The concept becomes useful when a user can reliably pair a client with the host, browse a real library, select a compatible file, and play it without confusing setup or unnecessary file copying.

Specific performance thresholds and supported media formats still need to be defined through testing.
