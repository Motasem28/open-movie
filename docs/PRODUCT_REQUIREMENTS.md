# Product Requirements

This document records intended behavior. It is not a claim that the behavior has been implemented.

## Functional requirements

### Host
- The host is planned for Windows 10 initially.
- The host should expose only media locations the user has selected.
- The host should provide enough library information for clients to display titles and artwork.
- The host should be able to report availability and useful errors.
- The host should be practical on a low-resource computer.

### Client
- Mac and iPhone are the planned client platforms.
- A client should be able to pair with a host.
- A paired client should be able to reconnect without repeating the full setup in normal circumstances.
- The client should display the available library in a poster-oriented browsing view.
- The client should show connection and playback status.
- A client should be able to request playback of a selected item.

### Library
- The user should be able to identify which folders are included.
- The system should handle a file that is temporarily unavailable.
- Library information should be refreshable when files change.
- Metadata and poster availability should not prevent basic access to a playable file.

### Playback
- The initial target is 1080p local streaming.
- The implementation should prefer direct playback when the client can handle the source file.
- Any need for transcoding must be justified against host hardware limits.
- Unsupported files should fail with a clear explanation rather than an indefinite loading state.

### Connectivity
- Wi-Fi and wired local connections are intended connection options.
- Direct USB-C connectivity is an option to investigate, not a confirmed requirement.
- Network changes, host sleep, and host restarts should be considered in reconnect behavior.

## Quality requirements

### Performance
- Avoid unnecessary background work on a modest host.
- Avoid loading full-resolution artwork when a smaller image is sufficient.
- Measure library scan and playback startup performance using real test files.

### Reliability
- Handle host disconnects, missing files, and failed streams.
- Avoid losing pairing information during ordinary application restarts.
- Do not treat a client as connected until the host has actually been reached.

### Usability
- Keep setup steps clear.
- Make connection state visible.
- Use descriptive error messages.
- Keep the main browsing interface uncluttered.

### Privacy and security
- Pairing should establish a trusted client-host relationship.
- Media locations should not be exposed by default.
- Authentication material should not be stored in source control or logs.
- Network access should be limited to what is required.

## Out of scope or undecided

The following remain undecided: remote internet access, user accounts, multiple simultaneous viewers, transcoding, subtitle support, audio-track selection, downloads, watch history synchronization, parental controls, and support for additional platforms.

## Acceptance approach

Requirements should be considered met only after implementation and repeatable testing. A documented goal or prototype is not equivalent to a completed feature.
