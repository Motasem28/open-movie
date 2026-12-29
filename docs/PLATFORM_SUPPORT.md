# Platform Support

**Last updated: 29 December 2026**

| Platform | Role | Current state |
| --- | --- | --- |
| macOS | Primary app and media host | Internal r25 build installed on development Mac |
| iPhone / iOS | Companion client | Development target exists; signing and physical-device tests incomplete |
| Windows | Alternative host/client | Not the current primary target; no support claim |
| Linux | Possible future target | Not verified |
| tvOS | Possible future target | Not verified as a supported product |
| Android | Possible future target | Not verified as a supported product |

## macOS

The Mac is the current primary development platform and server. The internal r25 app was installed at `/Applications/Open movie.app` on the development Mac. This does not mean a public installer or release is available.

The app is expected to use local Mac storage for the movie library and temporary downloads.

## iPhone

Recorded iOS target:
- Scheme: `OpenMoviePhone`
- Bundle identifier: `org.openmovie.phone`
- Deployment target: iOS 16

An unsigned IPA/build target was prepared in prior development work. Valid signing and physical iPhone installation/testing were not completed in the latest recorded status.

## Support policy

A platform is supported only after a build is produced, launches in the real target environment, and its primary media workflow is repeatably tested. A target or project file is not verified platform support.
