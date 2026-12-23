# Pairing and Connections

## Goal

A user should be able to connect an Apple client to their Windows host without repeatedly completing a complicated setup.

The desired experience is one-time pairing followed by straightforward reconnection when both devices are available.

## Initial connection options

### Wi-Fi
The most convenient initial option is likely a shared local Wi-Fi network. Discovery, router isolation, changing IP addresses, and network permissions need to be tested.

### Wired networking
A wired local connection may provide more predictable performance. The required adapter and setup experience depend on the devices involved.

### Direct USB-C
A direct USB-C cable connection is being considered. USB-C describes a connector and cable family; it does not by itself guarantee that two computers expose a network connection to each other. A working design may require compatible networking support, adapters, or a different communication mechanism.

This option remains a research item until a prototype proves it works on the intended hardware.

## Proposed pairing experience

A possible flow:
1. The host displays a temporary pairing code or another confirmation method.
2. The client locates the host or receives its connection details.
3. The user confirms the pairing on the host.
4. The client stores the minimum information needed to reconnect.
5. Future connections are authenticated without repeating the full setup.

The exact pairing mechanism has not been chosen.

## Reconnection behavior

The design should consider:
- Host restart or sleep.
- Client restart.
- Wi-Fi changes.
- IP address changes.
- Temporary loss of connectivity.
- Host firewall or permission changes.
- A client being unpaired or revoked.

The app should distinguish between a host that is offline, a host that is reachable but rejects authentication, and a host whose library is unavailable.

## Security expectations

- Pairing must require deliberate user action.
- Pairing credentials must not be exposed in logs or screenshots.
- A user should have a way to revoke a paired client.
- A host should not expose selected media folders to unauthenticated devices.
- Authentication must be designed for the actual transport, rather than assuming a trusted network is automatically safe.

## Open technical questions

- Which discovery approach works reliably on local networks?
- What happens when a router isolates wireless clients?
- Should manual host address entry be supported?
- Can direct USB-C networking be made practical on the target Windows and Apple devices?
- How should credentials be stored and rotated?
- Is pairing shared between a user's Mac and iPhone, or independent per client?

See [Open questions](OPEN_QUESTIONS.md).
