# Open Movies
[![Support Open Movies](https://img.shields.io/badge/Support%20Open%20Movies-Ko--fi-FF5E5B?logo=ko-fi&logoColor=white)](https://ko-fi.com/openmovies)

**Open Movies is an in-development personal movie library and media-server app.** The current focus is the Mac app, with the Mac acting as the primary server and library host.

Website: [motasem28.github.io/open-movie](https://motasem28.github.io/open-movie/) · Instagram: [@openmovies0](https://www.instagram.com/openmovies0/) · [Support page](https://motasem28.github.io/open-movie/support.html)

## Current status — 29 December 2026

Open Movies is in active internal development. It is not a public release, and there is no promised release date.

- **macOS:** The latest reported internal build is r25, installed as `/Applications/Open movie.app` on the development Mac. The Mac is the current primary app and media-server platform.
- **Downloads:** Work focuses on reliable movie acquisition and conversion into playable local files. Torrent/magnet and manual torrent-file paths are part of the workflow. A two-minute 1080p torrent acceptance test passed in the r20 test cycle.
- **EXT.to:** Automatic retrieval previously encountered HTTP 403 responses. The integration has since been rebuilt; manual import remains an important fallback. External provider availability is not guaranteed.
- **Subtitles:** SubDL is the intended provider. Discovery, track labels, timing controls, and audio-alignment work are in progress. The SubDL credential was still missing in the latest recorded configuration, so provider readiness is not claimed.
- **Playback:** r25 includes the r24 player work, plus clearer subtitle-track labels and subtitle alignment controls.
- **Metadata:** A Wikidata search issue associated with requests firing while typing was addressed by moving lookup to explicit submission.
- **Interface:** The design direction is a true black background, red accents, the two-straight-red-bar logo, no gradients, and a simpler setup/navigation flow.
- **iPhone:** An iOS companion target exists, but physical-device signing and testing are not complete.

The most recent explicitly recorded automated app test result available for this update is from r20: 125 tests passed, including the two-minute 1080p torrent acceptance test. r25 was installed after later changes; a new full-suite result for r25 is not asserted here.

## What this GitHub repository contains

This repository currently contains the public website, waitlist backend, project documentation, and roadmap. The working macOS application source tree and local build artifacts are maintained separately and have **not yet been mirrored into this GitHub repository**. This repository is therefore not a complete source checkout of the r25 app.

## Product priorities

1. Movie downloads and reliable torrent/import workflows.
2. Subtitle discovery, selection, timing, and synchronization.
3. A simpler and clearer macOS user experience.

The intended experience is straightforward: find or import a movie, download it, obtain subtitles, and play it locally.

## Architecture and storage

The Mac is the current primary host. Movie files and temporary downloads should be stored on local server storage selected by the user, not in an iCloud-synchronized folder by default. Temporary download files should remain separate from the finished movie library. The iPhone app is a later companion client.

## Website, waitlist, and support

The project website is published with GitHub Pages. The waitlist uses Supabase and Brevo, but the live flow is not ready until sender credentials and endpoint configuration are complete and a real double-opt-in test succeeds.

The Patreon creator page has been configured for Open Movies with three inactive/unpublished tiers. The page and tiers have not been activated. Four post drafts were submitted in the creator interface, but their saved-draft status was not fully verified from the public posts view. See [Launch Status](docs/LAUNCH_STATUS.md).

## Documentation

| Document | Description |
| --- | --- |
| [Project status](docs/PROJECT_STATUS.md) | Current implementation status and known gaps |
| [Progress log](docs/PROGRESS_LOG.md) | Dated engineering and launch progress |
| [Launch status](docs/LAUNCH_STATUS.md) | Website, waitlist, Instagram, and Patreon |
| [Product vision](docs/PRODUCT_VISION.md) | The problem, goals, and intended experience |
| [Requirements](docs/PRODUCT_REQUIREMENTS.md) | Current functional priorities |
| [System overview](docs/SYSTEM_OVERVIEW.md) | Mac-first architecture direction |
| [Media library](docs/MEDIA_LIBRARY.md) | Storage, imports, and file handling |
| [Playback](docs/STREAMING.md) | Playback goals and verification boundaries |
| [UX and design](docs/UX_AND_DESIGN.md) | Black/red interface direction |
| [Platform support](docs/PLATFORM_SUPPORT.md) | Current platform state and limitations |
| [Development notes](docs/DEVELOPMENT_NOTES.md) | Build, testing, and repository boundaries |
| [Roadmap](ROADMAP.md) | Priority order without delivery dates |

## Project policy

- Do not describe an internal build as a public release.
- Do not claim a feature is complete without a repeatable test.
- Distinguish implementation from provider availability and configuration.
- Do not commit API keys, tokens, credentials, personal media, or private files.
- Do not promise a release date or delivery schedule.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or pull request.

## License

A project license has not been selected yet. Until a license is added, do not assume that the source or other project material is licensed for reuse, modification, or redistribution.
