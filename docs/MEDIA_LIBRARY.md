# Media Library

## Goal

The library should present a user's video files as a browsable collection instead of requiring navigation through folders.

## Folder selection

The host should allow the user to select which folders are included. The project should not scan or expose unrelated locations by default.

The exact folder-selection UI and permission model are undecided.

## iCloud considerations

The current concept expects much of the media collection to live in an iCloud folder. This requires careful testing.

Potential complications include:
- A file may be represented locally but not fully downloaded.
- A file may be unavailable while synchronization is pending.
- A host may need to request local availability before streaming.
- Sync activity may affect disk usage and playback startup.
- File placeholders may be mistaken for readable media if availability is not checked.

The implementation must distinguish a file that exists locally and is readable from a file that is only represented by a cloud placeholder.

No assumption should be made that iCloud provides a streaming server or a stable media URL to the host.

## Library scanning

A scanner may need to:
- Enumerate selected folders.
- Identify supported video files.
- Read basic file information.
- Extract or locate metadata where available.
- Generate or associate poster artwork.
- Detect additions, removals, and file changes.

The scanning strategy should avoid repeatedly processing an unchanged large collection.

## Metadata and artwork

Possible metadata includes title, duration, year, file size, and artwork. The exact metadata sources and fallback rules have not been selected.

Artwork should be cached at practical sizes. Missing metadata or artwork should not make a playable file disappear from the library.

## File organization

The system should avoid forcing a particular folder structure. It should be possible to organize files using folders while presenting a consistent library view.

## Failure cases

The UI should communicate when:
- A file has moved or been deleted.
- A file is not downloaded locally.
- A file cannot be read.
- A file type is unsupported.
- Artwork or metadata cannot be found.
- The library scan is incomplete.

## Open decisions

- Which video containers and codecs should be supported first?
- Should metadata be read from filenames, embedded tags, external metadata, or a combination?
- Should artwork be downloaded from external services, supplied by the user, or extracted locally?
- How should duplicate titles and multiple versions be represented?
- Where should the library index and artwork cache be stored?
