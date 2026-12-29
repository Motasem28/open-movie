# Media Library

**Last updated: 29 December 2026**

## Goal

Present a user's video files as a browsable collection rather than requiring manual folder navigation.

## Storage direction

The Mac is the current primary media host. Use a local folder selected by the user for finished movies and a separate local folder for temporary download data.

Large movie files should not default to an iCloud-synchronized folder. Avoid making cloud-sync availability a prerequisite for a basic local library or playback workflow.

## Folder selection

The app should let the user choose:
- The finished movie-library folder.
- A separate temporary-download folder.

The distinction between temporary downloads and finished library files must be obvious. Avoid scanning or exposing unrelated locations by default.

## Import and download workflow

Support local video import, torrent-file import, and magnet-link import. Downloads should use temporary storage before a file is considered ready for the library.

Verify that a downloaded file is complete, readable, and actually matches its claimed format and resolution. Do not trust a provider's name or quality label without checking the resulting file.

## Metadata and artwork

Metadata may include title, year, duration, file size, and artwork. Missing metadata should not block a playable local file from appearing in the library. Avoid repeated requests while the user is typing; run lookups when the user submits a query.

## Failure cases

Clearly communicate when a file is downloading, incomplete, unreadable, missing, unsupported, or failed. Also distinguish missing metadata/artwork from a media-file failure.
