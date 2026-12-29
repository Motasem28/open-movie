# Roadmap

This roadmap describes the current order of work. It contains no dates, deadlines, delivery estimates, or release promises. Priorities may change as testing reveals constraints.

## 1. Make downloads dependable

- Stabilize torrent-file and magnet-link imports.
- Ensure downloaded media becomes a complete, readable, playable local file.
- Verify actual codec, container, resolution, and file integrity.
- Keep manual import available when external providers are blocked or unavailable.
- Improve progress, pause/resume, recovery, and error handling.
- Retest EXT.to without assuming the external service will always permit automated access.

## 2. Complete subtitle workflows

- Configure and verify the SubDL credential.
- Improve subtitle discovery and matching.
- Prefer subtitles matched to the selected release where possible.
- Make language and track labels clear in the player.
- Finish timing adjustment and audio-alignment behavior.
- Test selection and synchronization during real playback.

## 3. Simplify the macOS experience

- Continue the black-background and red-accent design.
- Preserve the two-straight-red-bar logo and avoid gradients.
- Make setup decisions clear and centralized.
- Simplify Home, Library, Downloads, Subtitles, and Settings.
- Reduce unnecessary steps and clarify failure states.

## 4. Verify the end-to-end Mac workflow

- Run a complete current-build regression suite.
- Test search → source selection → download/import → file verification → subtitle selection → playback.
- Test representative 1080p media and common file formats.
- Verify local storage and temporary-file handling.
- Record actual performance and compatibility limitations.

## 5. Prepare the iPhone companion

- Complete signing configuration.
- Install on a physical iPhone.
- Verify connection, library browsing, playback, and subtitles.
- Do not label iPhone support complete until these tests pass.

## 6. Complete website and launch configuration

- Finish Brevo sender verification and waitlist endpoint configuration.
- Run a real double-opt-in and unsubscribe test.
- Verify support-page links and Patreon status before publishing.
- Publish launch content only when links and features are ready.

A roadmap stage is complete only after the relevant behavior exists and has been tested. No stage has a promised completion date.
