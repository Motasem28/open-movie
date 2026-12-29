# Open Movies Progress Log

## 29 December 2026

### macOS application
- Latest reported internal build: **r25**, installed at `/Applications/Open movie.app` on the development Mac.
- r25 includes the player work from r24.
- The latest handoff records a real torrent preview name, clearer subtitle-track labels, and subtitle audio-alignment controls.
- The EXT.to integration was rebuilt after earlier automatic retrieval attempts returned HTTP 403. Manual import remains an important fallback; external provider availability is not guaranteed.
- The working macOS application source tree and local build artifacts are not yet mirrored in this GitHub repository.

### Downloads and tests
- Downloads remain the highest engineering priority.
- The workflow includes torrent/magnet and manual torrent-file paths, with the goal of producing a complete, playable local video.
- Latest explicit app test record available for this update: **125 automated tests passed** in the r20 cycle, including a **two-minute 1080p torrent acceptance test**.
- r25 was installed after subsequent changes, but a new complete r25 regression-test count was not available. The r20 result is not presented as an r25 test result.

### Subtitles and metadata
- SubDL is the intended subtitle provider.
- Subtitle labels, track selection, timing, and audio alignment are active development areas.
- The SubDL credential was still missing in the latest recorded configuration; live provider readiness is not claimed.
- Wikidata lookup was changed to run on explicit submission rather than every keystroke, addressing the repeated-request pattern associated with HTTP 429 responses.

### UX
- Current direction: true black background, red accent, two straight red bars for the logo, and no gradients.
- Redesign work focuses on simpler setup, clear Home/Library/Downloads/Subtitles/Settings navigation, and a shorter path from finding a title to playing it.
- The redesign remains a priority; not every planned screen is asserted as complete.

### Website and launch work
- GitHub Pages website is published.
- The waitlist backend's previous local run passed 10/10 tests, but the live flow still needs Brevo sender/API configuration, the public function URL, and end-to-end verification.
- Instagram account: `@openmovies0`. Four Reels, five carousel cards, and four cover assets were prepared locally; no launch posts had been published at the last recorded check.
- Patreon creator setup was prepared for Open Movies. Three tiers ($3, $7, and $15 per month) appeared in the membership view but remain unpublished/inactive.
- Four Patreon post drafts were submitted in the creator interface, but public draft visibility was not fully verified. Nothing was published or activated.

## 27 December 2026
- GitHub Pages website, waitlist backend, and launch links were added to the repository.
- README and site links were updated for the `@openmovies0` Instagram account and support page.
- Documentation was added for local Keychain storage of the waitlist admin secret. Credentials must not be committed.

## Earlier direction

The project began as a personal movie-library and local-streaming concept. The current implementation direction has shifted to Mac-first development, local media storage, and a workflow centered on downloads, subtitles, and playback.
