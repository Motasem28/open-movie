# UX and Design

**Last updated: 29 December 2026**

## Visual direction

The current macOS design direction is a true black interface with restrained red accents and the Open Movies logo made of two straight red bars.

Design rules:
- Use a black background rather than an overall grey theme.
- Use red as the primary accent.
- Use the existing two-straight-red-bar logo from the project assets.
- Do not use gradients.
- Avoid unnecessary panels, decorations, and visual noise.
- Make primary actions obvious and status messages clear.
- Prefer predictable behavior over elaborate animation.

## Main navigation

The intended navigation is Home, Library, Downloads, Subtitles, and Settings. The main screen should make it clear where the library is, whether the Mac host is active, and whether a download needs attention.

## Setup flow

Centralize key decisions into a guided setup:
1. Server selection (use this Mac or connect to another server).
2. Movie-library folder.
3. Temporary-download folder.
4. Download preferences.
5. Subtitle preferences.
6. Playback preferences and completion.

Temporary download storage must be clearly distinguished from the finished library.

## Main workflow

A user should be able to search for a title or import a source, choose a release, add it to Downloads, monitor progress, open movie details, play it, select subtitles, and adjust timing.

## Implementation boundary

The r25 build includes player and subtitle-related refinements. The broader redesign remains an active UX priority; this document describes the intended design and workflow rather than asserting every screen is complete.

## Accessibility

Use readable text, adequate contrast, keyboard navigation on Mac, VoiceOver where applicable, and controls that do not rely on color alone.
