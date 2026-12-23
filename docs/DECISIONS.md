# Decisions and Assumptions

This file distinguishes current project direction from decisions that are still open.

## Current direction

| Topic | Current direction | Confidence |
| --- | --- | --- |
| Project name | Open Movie | Working name |
| Product shape | Personal media library and streaming app | Planned |
| Host platform | Windows 10 computer | Initial target |
| Client platforms | Mac and iPhone | Planned |
| Initial quality target | 1080p local streaming | Goal, not guarantee |
| Interface | Clean poster-based browsing, no gradients | Design direction |
| Pairing | One-time setup where practical | Goal |
| Main connectivity | Wi-Fi and wired local networking | To be tested |
| Direct USB-C | Investigate as a connection option | Unverified |
| Media storage | Much of the collection may be in an iCloud folder | To be validated |

## Not decided

- Programming languages and frameworks.
- Host application architecture and installation method.
- Client application architecture.
- Network protocol and discovery mechanism.
- Pairing and authentication design.
- Database or library index format.
- Supported containers, codecs, and subtitle formats.
- Whether transcoding is necessary or feasible.
- Artwork and metadata source.
- Exact iCloud file-availability strategy.
- Minimum OS versions and hardware requirements.
- Licensing and distribution model.
- Release scope and release timing.

## Decision process

Significant decisions should include:
- The problem being solved.
- Constraints and alternatives.
- Evidence from tests or prototypes.
- Security, privacy, performance, and maintenance implications.
- Consequences if the decision changes later.

## Change history

This document should be updated when an assumption becomes a verified decision. A planned feature should not be moved into the implemented category without working code and tests.
