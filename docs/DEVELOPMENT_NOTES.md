# Development Notes

## Development status

This repository currently contains planning documentation only. There is no application source code, server, installer, or automated test suite in this initial documentation commit.

## Recommended approach

Prefer small, testable prototypes over choosing a complete architecture too early.

A useful investigation order is:
1. Prove a Windows host can expose a selected file to an Apple client.
2. Measure direct-play performance with representative media.
3. Test reconnection and pairing.
4. Test the intended library and iCloud behavior.
5. Evaluate the browsing and playback experience.
6. Select longer-term technologies based on evidence.

This is a suggested order, not a schedule commitment.

## Resource constraints

The Windows host may have limited memory and CPU. Avoid introducing a database, background indexer, transcoder, or heavy runtime until a concrete requirement justifies it.

Measure resource usage on realistic hardware rather than estimating from a development machine.

## Testing

Future tests should cover:
- Pairing and client revocation.
- Host discovery and manual connection.
- Library scanning and refresh.
- Missing or unavailable files.
- Playback startup, seeking, and interruption.
- Network loss and reconnection.
- Access restrictions on selected folders.

## Repository conventions

- Keep documentation aligned with actual behavior.
- Clearly label planned, prototyped, implemented, and tested functionality.
- Record significant architecture decisions.
- Do not add secrets or personal media.
- Keep test fixtures small and legally reusable.

## Build instructions

Build and run instructions will be added after the initial technology choices and a working codebase exist.
