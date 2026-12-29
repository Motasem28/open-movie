# Development Notes

**Last updated: 29 December 2026**

## Development status

The macOS application is in active internal development. The latest reported installed build is r25.

This GitHub repository currently contains documentation, the GitHub Pages website, and the waitlist backend. The working macOS app source tree and local build artifacts are maintained separately and have not yet been mirrored here. This repository is not currently a complete source checkout of the app.

## Recent implementation notes

The latest internal build handoff records:
- r25 installed at `/Applications/Open movie.app`.
- r25 includes player work from r24.
- Torrent preview displays the actual torrent name.
- Subtitle tracks have clearer labels.
- Subtitle audio-alignment controls were added.
- The EXT.to integration was rebuilt after earlier automatic retrieval failures.
- Wikidata lookup was changed to run on explicit submission rather than every keystroke.

These notes describe reported internal work and do not replace a fresh r25 regression report.

## Test evidence

The latest explicit app test result available for this update is from r20:
- 125 automated tests passed.
- The two-minute 1080p torrent acceptance test passed.

A separate local waitlist-backend run previously passed 10/10 tests. Live waitlist operation still depends on external configuration and an end-to-end email test.

## Development priorities

1. Downloads and media-file reliability.
2. Subtitle provider configuration and playback synchronization.
3. Simplifying the macOS user experience.

## Storage and safety

Keep large media and temporary downloads on local or dedicated external storage selected by the user. Do not use iCloud Drive as the default location for large media. Preserve internal disk space and avoid broad cache-cleaning or unrelated system changes.

## Testing policy

- Probe media output rather than trusting provider labels.
- Verify downloaded files are complete and readable before marking them ready.
- Run relevant tests after changes.
- Test actual playback where media behavior is involved.
- Distinguish a successful build from a successful runtime test.
- Record the exact build and test suite for each result.

Never commit API keys, tokens, credentials, private media, or local machine secrets. Do not add release dates or delivery promises.
