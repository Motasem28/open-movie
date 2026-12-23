# Platform Support

## Intended platforms

| Component | Initial target | Notes |
| --- | --- | --- |
| Media host | Windows 10 computer | Intended to run on modest hardware; exact minimum requirements are unknown |
| Desktop client | macOS | Planned Apple client |
| Mobile client | iPhone / iOS | Planned Apple client |
| Other platforms | Undecided | No compatibility promise |

## Host hardware assumptions

The project is being considered for a Windows computer with limited resources, including systems around 4 GB RAM. This is a design constraint to investigate, not a verified minimum specification.

The host should minimize background CPU and memory usage. Whether a given computer can provide smooth playback will depend on the source file and whether transcoding is needed.

## Apple client constraints

The Mac and iPhone clients must use media playback capabilities available on their respective operating systems. The exact minimum OS versions and hardware requirements have not been selected.

The clients may need different implementations or platform-specific components.

## Connectivity

Wi-Fi and wired local networking are intended options. Direct USB-C connectivity is still under investigation and is not a confirmed supported mode.

## Support policy

A platform should be marked supported only after an actual build and repeatable tests exist for it. Listing a target platform here does not mean an app or installer is currently available.
