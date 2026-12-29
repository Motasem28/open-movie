# Decisions and Assumptions

**Last updated: 29 December 2026**

## Current direction

| Topic | Current direction | Confidence / status |
| --- | --- | --- |
| Project name | Open Movies | Current name |
| Product | Personal movie library and media-server app | Active development |
| Primary platform | macOS | Internal r25 build installed |
| Primary host | Mac | Current architecture |
| Companion client | iPhone | Development target; device verification incomplete |
| Engineering priority | Downloads, then subtitles, then UX | Explicit priority |
| Torrent workflow | Torrent-file and magnet-link paths | In development; r20 acceptance test passed |
| EXT.to | Optional external provider | Previously returned HTTP 403; availability uncertain |
| Subtitle provider | SubDL | Intended provider; credential missing in latest recorded configuration |
| Subtitle handling | Track labels, timing, audio alignment | In development |
| Media storage | Local Mac storage | Current direction |
| Temporary downloads | Separate from finished library | Current direction |
| iCloud | Not default for large movie files | Current direction |
| Quality target | 1080p when a suitable source is available | Target, not guarantee |
| Interface | Black background, red accent, two red bars, no gradients | Current design direction |
| Release timing | No promised date | Policy |

## Not verified or not decided

- Exact supported containers, codecs, and subtitle formats.
- Whether and when Windows, Linux, tvOS, or Android will be supported.
- Remote-access architecture, if any.
- Maximum simultaneous streams.
- Final distribution and signing arrangements.
- Licensing model.
- Full r25 regression-test coverage.
- Physical iPhone installation and playback.

## Change history

The project direction has shifted from an initial Windows-host concept to Mac-first development. The Mac is now the primary host, local media storage is preferred over an iCloud-synchronized movie folder, and the engineering priority is downloads, subtitles, then UX.
