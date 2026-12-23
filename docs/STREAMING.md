# Streaming

## Goal

Allow a paired Mac or iPhone client to play media hosted on the Windows computer without requiring a full copy of the file on the client.

The initial target is local 1080p streaming.

## Direct playback first

A lightweight host is a priority. The initial design should investigate sending the original file when the client can decode it.

Transcoding may require substantial CPU and memory resources, particularly on older or low-powered hardware. It should not be assumed to be available or enabled.

## Playback flow

A conceptual playback flow:
1. The client selects an item from the library.
2. The host checks that the file is available and readable.
3. The client requests the media.
4. The host provides media data through an authenticated connection.
5. The client starts playback and reports relevant status.
6. The client can stop playback or request another item.

The transport, streaming protocol, buffering strategy, and playback framework are undecided.

## Performance factors

Real-world results will depend on:
- Source bitrate and resolution.
- Codec and container compatibility.
- Client hardware and operating-system playback support.
- Wi-Fi signal quality or wired connection speed.
- Host disk performance.
- Host CPU and memory availability.
- iCloud download state, if the file is cloud-synchronized.

A 1080p target is not a guarantee that every 1080p file will play smoothly.

## Testing approach

Testing should include:
- Small and large files.
- Different bitrates and common containers.
- Startup delay and seeking behavior.
- Playback over Wi-Fi and wired connections.
- Temporary network interruption.
- Host sleep and wake.
- Files that are not yet downloaded locally.
- Long playback sessions.

The test collection should use media the project is allowed to use and should represent the kinds of files the host is expected to serve.

## Not yet promised

No specific codec list, subtitle behavior, audio-track selection, transcoding support, offline downloads, remote streaming, or simultaneous-stream limit has been confirmed.
