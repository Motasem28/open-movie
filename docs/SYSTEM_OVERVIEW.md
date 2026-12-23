# System Overview

## Conceptual architecture

The current concept has three logical parts.

### 1. Windows host
Runs on the Windows computer and is responsible for:
- Making selected media folders available to paired clients.
- Scanning or indexing the library.
- Providing metadata and available artwork.
- Serving media data to a client.
- Reporting host and playback-related status.

The exact process model, service behavior, and installation method have not been selected.

### 2. Apple clients
Planned clients for macOS and iOS are responsible for:
- Pairing with a host.
- Discovering or reconnecting to a known host.
- Browsing the library.
- Displaying posters and title information.
- Requesting and controlling playback.
- Showing connection and playback state.

Whether the two clients share a codebase or use separate implementations is undecided.

### 3. Local connection
The host and client need a reliable communication path. Wi-Fi and wired networking are intended options. A direct USB-C path is under investigation and must not be assumed to behave like an ordinary network connection.

## Conceptual data flow

1. The user selects one or more media folders on the host.
2. The host indexes files and gathers available metadata.
3. A client pairs with the host.
4. The client requests library information.
5. The client displays the resulting titles and artwork.
6. The user selects a title.
7. The client requests playback.
8. The host provides the media data and the client plays it.

This is a logical flow, not a finalized protocol or implementation.

## Architecture constraints

- The host may have limited memory and CPU capacity.
- Large media files should not need to be copied to a client just to browse the library.
- The initial target is 1080p, but actual compatibility depends on file format, bitrate, network conditions, and client playback support.
- iCloud-synchronized files may be online-only or temporarily unavailable.
- The host should not require public internet access for basic local use, if practical.

## Technology selection

No programming language, UI framework, database, network protocol, media server library, or playback engine has been finalized.

Technology decisions should be made after small prototypes that measure compatibility, resource use, maintainability, and reliability.

## Design boundaries

The host should own access to the selected media folders. Clients should receive only the information and media streams needed for the user-requested experience. The exact security boundary and protocol are open design tasks.
