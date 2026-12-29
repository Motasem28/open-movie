# Project Status

**Last updated: 29 December 2026**

## Overall

**Status: active internal development; not publicly released.**

Open Movies has moved beyond the original planning-only stage. The latest reported macOS build is r25. The Mac is the primary app and media-server platform. There is no promised release date.

This GitHub repository currently contains documentation, the website, and the waitlist backend. The working macOS application source tree and local build artifacts have not yet been committed here. The r25 installation is a local development state, not a public release.

## Component status

| Area | Current state | Evidence / limitation |
| --- | --- | --- |
| macOS app | Internal build r25 installed | Installed at `/Applications/Open movie.app`; not a public release |
| Mac media host | Primary architecture | Mac is the active server platform |
| Movie downloads | Highest engineering priority | Torrent/magnet and manual import workflows are in development |
| Torrent acceptance | Previously passed | Two-minute 1080p torrent acceptance test passed in r20 cycle |
| EXT.to | Reworked; provider availability uncertain | Automatic access previously returned HTTP 403; keep manual import fallback |
| Subtitles | High engineering priority | SubDL intended; credential was still missing in latest recorded configuration |
| Subtitle timing | In progress | r25 includes clearer track labels and audio-alignment controls |
| Player | Internal implementation | r25 includes r24 player work; no universal compatibility claim |
| Metadata search | Targeted fix implemented | Wikidata lookup moved to explicit submit rather than every keystroke |
| macOS UX | Redesign in progress | Black background, red accent, two-bar logo, no gradients |
| iPhone app | Development target exists | `OpenMoviePhone`, bundle `org.openmovie.phone`, iOS 16 target; signing and device tests incomplete |
| Website | Published | GitHub Pages site is live |
| Waitlist | Backend prepared; launch configuration incomplete | Local backend tests previously passed 10/10; live sender and endpoint verification remain |
| Patreon | Configured but inactive | Three tiers visible in membership view; unpublished/inactive |
| Instagram | Account established | `@openmovies0`; launch assets prepared, but no content published at last check |

## Test record

The latest explicitly recorded app test result available for this update is from the r20 cycle:
- 125 automated tests passed.
- A two-minute 1080p torrent acceptance test passed.

The r25 build was installed after later changes. A new full r25 regression-test result was not available in the latest handoff, so the r20 result is not attributed to r25.

The waitlist backend had a separate local test result of 10/10. This does not mean the live email flow is operational.

## Engineering priorities

1. Make movie downloads dependable, including torrent/magnet import and playable output.
2. Complete subtitle discovery and handling, including SubDL configuration, track selection, timing, and synchronization.
3. Simplify the Mac app UX.

## Known blockers and gaps

- EXT.to previously returned HTTP 403 during automatic retrieval. Manual import must remain available.
- The SubDL credential was not present in the latest recorded configuration.
- A fresh full r25 regression-test result has not been recorded.
- The iOS target has not completed physical-device signing and testing.
- The waitlist still needs Brevo sender/API configuration, the public function URL, and a real double-opt-in test.
- Patreon memberships remain inactive and unpublished. Draft-post verification was incomplete.
- The application source code and r25 build artifacts are not yet mirrored in this GitHub repository.

## Storage direction

Use local storage on the Mac server for the movie library and temporary downloads. Keep temporary downloads separate from finished library files. Do not rely on iCloud Drive as the default location for large media files.

## Release policy

No release date, delivery date, or development timeline is promised. Internal builds and passed test cases do not constitute a public release or a guarantee of compatibility with every device or media file.
