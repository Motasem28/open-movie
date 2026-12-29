# Product Requirements

This document records current product direction and acceptance expectations. A requirement is not complete merely because it is documented.

## Product goal and priorities

Open Movies should make a personal movie collection easy to find, download or import, subtitle, organize, and play. The current development target is the Mac app, with the Mac acting as the primary host.

Priority order:
1. Dependable movie downloads and imports.
2. Subtitle discovery, selection, timing, and synchronization.
3. A simpler UI and UX.

## Mac application

- The Mac app should run as the primary local media host and library manager.
- Setup should clearly explain server role, library storage, temporary download storage, download preferences, subtitles, and playback.
- Main navigation should make Home, Library, Downloads, Subtitles, and Settings easy to find.
- The app should make download and media-file status clear.
- Keep the main workflow uncluttered.

## Movie discovery and downloads

- Support title search and import of media the user already has.
- Provide torrent-file and magnet-link import paths.
- Convert or select downloaded media into a playable local video file where required.
- Prefer 1080p releases when an appropriate 1080p option is available; do not mislabel resolution.
- Verify actual output with media probing rather than trusting provider titles or quality labels.
- Provide progress, pause/resume, completion, and error states.
- Preserve manual import when an external provider is unavailable.
- Treat HTTP 403 from an external provider as a provider-access limitation, not proof that local import is broken.

## Metadata

- Avoid expensive metadata requests on every keystroke.
- Run a lookup when the user explicitly submits the query.
- A missing metadata result must not prevent access to a valid local file.
- Handle provider rate limits and errors without freezing the workflow.

## Subtitles

- SubDL is the intended subtitle discovery provider.
- Prefer subtitle files matched to the selected media release where possible.
- Show clear language and track labels.
- Allow subtitle selection during playback.
- Provide timing adjustment and an understandable way to align subtitles to audio.
- Do not report SubDL as ready until its credential is configured and a real provider request succeeds.
- Missing subtitles must not prevent movie playback.

## Playback and storage

- Play locally available media files and prefer direct playback when supported.
- Show the selected subtitle track clearly.
- Provide useful controls and recoverable error states.
- Treat 1080p as a target, not a guarantee for every file.
- Store finished movies and temporary downloads in separate, user-selected local folders on the Mac host.
- Do not use an iCloud-synchronized folder as the default location for large movie files.
- Verify a file is complete and readable before marking it ready.

## iPhone companion

An iPhone companion target exists, but signing, physical installation, and real-device playback must be verified before claiming iPhone support.

## Acceptance

A feature is complete only after its normal workflow succeeds, failures are handled, output is verified, relevant tests pass, and target-device behavior is checked where necessary.

## Not promised

Public-internet streaming, transcoding every format, unlimited simultaneous streams, universal codec compatibility, and a specific launch date are not promised.
