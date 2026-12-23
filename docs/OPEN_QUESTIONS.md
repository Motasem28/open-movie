# Open Questions

These questions are intentionally unresolved. They are research topics, not commitments to implement every item.

## Host and runtime
- Should the host run as a normal desktop app, background process, or Windows service?
- What is the practical minimum RAM and CPU requirement?
- How should the host behave when Windows sleeps or restarts?
- Should the host start automatically?

## Connectivity
- Which local discovery method works across common routers?
- Should users be able to enter a host address manually?
- How should pairing work when devices are on different network segments?
- Can the intended Mac and Windows hardware establish a useful direct USB-C connection?
- What adapters or network configuration would that require?

## Media storage
- Which iCloud client and folder arrangement will be used on Windows?
- How will the host detect cloud-only placeholders?
- Should a file be downloaded automatically before playback, or should the user be prompted?
- What happens when iCloud synchronization is paused or unavailable?

## Library
- Which formats should be supported first?
- How should metadata and poster artwork be obtained?
- Should artwork be embedded, extracted, cached, or supplied manually?
- How should duplicate files and multiple versions appear?

## Playback
- Which media framework is suitable for macOS and iOS?
- Can direct playback cover the intended media collection?
- Is transcoding required for any important use case?
- How will seeking, buffering, and network interruptions be handled?
- What is a realistic startup-time and bitrate target?

## Security and privacy
- What pairing protocol provides adequate authentication?
- Where should credentials be stored on each platform?
- How can the user revoke a client?
- How will the host limit file access?
- Will any metadata or artwork lookup use external services?

## Product scope
- Should remote access ever be supported?
- Are multiple simultaneous clients important?
- Are subtitles and multiple audio tracks needed early?
- Should watch position or history synchronize between devices?
- What licensing model should the repository use?

Answers should be recorded in [Decisions](DECISIONS.md) when supported by testing or a deliberate project choice.
