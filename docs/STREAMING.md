# Streaming and Playback

**Last updated: 29 December 2026**

## Current focus

The current focus is reliable local movie playback on the Mac host after a movie has been imported or downloaded. An iPhone companion is a later target; physical-device playback has not been verified.

## Direct playback first

Prefer playing the original local file when the playback framework can decode it. Do not assume transcoding is available or necessary.

The intended initial quality target is 1080p. Actual playback depends on codec, container, bitrate, hardware, and storage performance.

## Current player work

The r25 internal build includes player work from r24. The latest recorded improvements include clearer subtitle-track labels and controls for aligning subtitles to audio. These are internal-build notes, not a claim of universal compatibility.

## Download-to-play acceptance

A two-minute 1080p torrent acceptance test was recorded as passing during the r20 test cycle. The latest explicit app test record also reports 125 automated tests passing in that cycle.

The r25 build was installed after subsequent changes. A new full r25 test report was not available for this update, so the earlier result is not attributed to r25.

## Playback and subtitles

- The selected movie should be locally available and readable before playback begins.
- Show the active subtitle track clearly.
- Allow subtitle timing adjustment.
- Make subtitle alignment controls understandable and reversible.
- A missing subtitle must not prevent movie playback.

No public-internet streaming, universal codec support, guaranteed playback of every 1080p file, or simultaneous-stream limit is promised.
