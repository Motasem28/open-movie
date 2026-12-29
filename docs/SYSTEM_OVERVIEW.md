# System Overview

**Last updated: 29 December 2026**

## Current architecture

Open Movies is currently Mac-first. The Mac is the primary application and media host. It manages the local movie library, temporary downloads, movie acquisition/import, subtitle handling, and playback.

The iPhone app is a companion development target. Windows and Linux are not the current primary host targets.

## Main components

### Mac application and media host

The Mac app is the center of the current product. Its responsibilities include:
- Managing the user's selected movie-library folder.
- Managing a separate temporary-download folder.
- Searching for movie information.
- Accepting torrent files, magnet links, and local video imports.
- Managing download progress and local media output.
- Discovering and selecting subtitle files.
- Providing playback controls and subtitle timing tools.

The latest reported internal Mac build is r25. The working application source tree is not yet stored in this GitHub repository.

### Local media storage

The Mac host stores movie files on local storage selected by the user. Temporary download data is separate from the finished library. Large media files should not default to an iCloud-synchronized folder.

### iPhone companion

The recorded iOS target uses scheme `OpenMoviePhone`, bundle identifier `org.openmovie.phone`, and iOS 16 deployment target. Signing and physical-device verification remain incomplete.

## Current media workflow

1. Search for a title or import a torrent/magnet/local video.
2. Select an appropriate source and quality.
3. Download or import media into temporary storage.
4. Verify the resulting file and its actual properties.
5. Move or register the finished file in the selected library.
6. Find subtitles, select a track, and adjust timing if needed.
7. Play the movie locally.

External provider access is not guaranteed. Manual import is an important fallback.

## Metadata and providers

Wikidata lookup was changed to run on explicit search submission rather than every keystroke, addressing repeated requests and HTTP 429 behavior.

EXT.to automatic retrieval previously encountered HTTP 403. Its integration has since been rebuilt, but provider availability must be tested independently. SubDL is the intended subtitle provider; its credential was still missing in the latest recorded configuration.

## Boundaries

This document does not define a public remote-streaming architecture or claim support for every codec, container, subtitle format, or device. No release date is promised.

## Repository boundary

This GitHub repository currently contains the website, waitlist backend, and project documentation. The local macOS app source and build outputs remain outside this repository at the time of this update.
