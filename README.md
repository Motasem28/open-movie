# Open Movies

**[JOIN THE OPEN MOVIES WAITLIST](https://motasem28.github.io/open-movie/#waitlist)**

**[SUPPORT OPEN MOVIES ON PATREON](https://motasem28.github.io/open-movie/support.html)** — the Patreon page is not published yet. Until it is live, this link opens the support page.

**An upcoming personal media library and streaming project.**

Website: **[motasem28.github.io/open-movie](https://motasem28.github.io/open-movie/)** · Instagram: **[@openmovies0](https://www.instagram.com/openmovies0/)** · [How to support development](#support-open-movies)

Open Movie is a planned app for browsing and streaming a personal media collection across Apple devices, with a Windows computer acting as the home media host.

The goal is a simple, clean experience: open the app, browse a poster-based library, choose something to watch, and stream it on the local connection.

> **Project status:** Planning and documentation. This repository does not yet contain a working application.
>
> **Schedule:** There is no promised release date, delivery date, or development timeline. Work will progress as time and resources allow. Roadmap stages are planning references, not commitments.

## Website and waitlist

The project website is a static site in `site/`, published with GitHub Pages from [motasem28.github.io/open-movie](https://motasem28.github.io/open-movie/). It explains the project and collects waitlist sign-ups.

The waitlist uses double opt-in: you enter your email, confirm it from the email we send, and only then are you added. Emails are stored in a private database (Supabase), delivered with Brevo, and never placed in this repository or in page code. Every email includes an unsubscribe link. See the [Privacy Policy](https://motasem28.github.io/open-movie/privacy.html) and the [waitlist backend guide](backend/README.md) for the setup and security details.

When Open Movies is ready, confirmed subscribers who agreed to updates receive one launch announcement. The announcement is always reviewed and approved by the owner before it is sent.

## Support Open Movies

Open Movies is an independent project. If you find it useful, you can support development:

- **Support page:** [motasem28.github.io/open-movie/support.html](https://motasem28.github.io/open-movie/support.html). It shows the current support options, including the Patreon page when it is active.
- **Follow and share:** follow [@openmovies0](https://www.instagram.com/openmovies0/) on Instagram, and share the waitlist with people who keep their own movie library.

Support is optional. It does not buy a feature, a release date, or any movie content.

## The idea

The current concept has three parts:

- **Windows media host:** A Windows 10 computer, potentially modest hardware, stores or provides access to the media collection.
- **Apple clients:** Apps for Mac and iPhone provide the browsing and playback experience.
- **Local connection:** Devices pair once, then reconnect over an available local connection such as Wi-Fi or a wired connection. A direct USB-C connection between devices is also being considered.

The initial performance target is 1080p streaming. The library is expected to use an iCloud folder for much of its media storage, subject to testing and compatibility work.

These are project goals and ideas, not implemented or guaranteed features.

## Design direction

- A clean, uncluttered interface.
- A poster-focused browsing layout inspired by familiar streaming-library experiences.
- No gradients.
- Clear connection and playback status messages.
- Pairing should be a one-time setup where practical.
- Avoid unnecessary complexity on the host computer.

## What this project is not promising

Open Movie currently has no fixed release date or promised delivery schedule. Feature scope, technical architecture, supported formats, and platform requirements may change as the project is researched and tested.

There are no current guarantees for:
- Remote streaming over the public internet.
- Transcoding or support for every media codec.
- Subtitles, multiple audio tracks, downloads, user accounts, or simultaneous streams.
- A specific USB-C networking method.
- A specific framework, language, or server implementation.
- Compatibility with every Windows or Apple device.

See [Project status](docs/PROJECT_STATUS.md), [Requirements](docs/PRODUCT_REQUIREMENTS.md), and [Open questions](docs/OPEN_QUESTIONS.md).

## Documentation

| Document | Description |
| --- | --- |
| [Product vision](docs/PRODUCT_VISION.md) | The problem, goals, and intended experience |
| [Requirements](docs/PRODUCT_REQUIREMENTS.md) | Functional goals and quality expectations |
| [System overview](docs/SYSTEM_OVERVIEW.md) | Planned components and data flow |
| [Pairing and connections](docs/PAIRING_AND_CONNECTIONS.md) | Device discovery, pairing, and connectivity |
| [Media library](docs/MEDIA_LIBRARY.md) | Folders, metadata, posters, and iCloud considerations |
| [Streaming](docs/STREAMING.md) | Playback goals and performance considerations |
| [UX and design](docs/UX_AND_DESIGN.md) | Interface principles and screen concepts |
| [Security and privacy](docs/SECURITY_AND_PRIVACY.md) | Security goals and privacy considerations |
| [Platform support](docs/PLATFORM_SUPPORT.md) | Intended platforms and constraints |
| [Development notes](docs/DEVELOPMENT_NOTES.md) | Practical engineering considerations |
| [Decisions](docs/DECISIONS.md) | Current assumptions and unresolved choices |
| [Open questions](docs/OPEN_QUESTIONS.md) | Topics that need investigation |
| [Project status](docs/PROJECT_STATUS.md) | What is planned versus implemented |
| [Roadmap](ROADMAP.md) | Possible work stages, without dates |

## Current status

The repository currently contains planning documentation only. No server, client, installer, streaming engine, or pairing implementation is being claimed as complete.

## Contributing

Ideas, corrections, and technical research are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or pull request.

## License

A project license has not been selected yet. Until a license is added, do not assume that the source or other project material is licensed for reuse, modification, or redistribution.
