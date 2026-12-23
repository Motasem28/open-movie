# Security and Privacy

This document records goals for a future implementation. It does not certify that the project is currently secure; no working product is claimed yet.

## Data access

- The host should expose only folders explicitly selected by the user.
- The host should not provide unrestricted file-system browsing.
- Clients should access media only after successful pairing and authorization.
- A user should be able to revoke a paired client.

## Pairing and authentication

The pairing design should prevent an arbitrary device on the same network from browsing the library. Pairing material should be generated and stored safely.

The exact protocol, credential lifetime, revocation process, and secure transport requirements remain to be selected.

## Network exposure

The intended first use case is local connectivity. The host should avoid unnecessary public-facing services, open ports, or router configuration.

Remote access is not part of the baseline promise. Any future remote-access design would require a separate security review.

## Secrets and logs

- Never commit passwords, tokens, private keys, pairing codes, or personal access credentials.
- Avoid logging sensitive media paths or authentication data.
- Redact personal information before attaching logs to issues.
- Keep test credentials separate from real credentials.

## Media privacy

The project should not upload the user's media to a third-party service as part of normal local browsing or playback unless a future feature explicitly requires it and the user is informed.

Any external metadata or artwork lookup would need a clear privacy decision.

## Updates and dependencies

The eventual application should use maintained dependencies where practical. Update and distribution mechanisms need to be assessed before a public release.

## Security reporting

Until a dedicated security contact is established, do not publish exploit details or secrets in public issues. The project maintainer should be contacted privately through an appropriate GitHub channel if a vulnerability is discovered.
