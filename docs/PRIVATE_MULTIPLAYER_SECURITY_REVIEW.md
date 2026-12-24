# EARTH Private Multiplayer — Security Review

**Review date:** December 24, 2026  
**Scope:** Current Railway private-room service configuration and embedded Bun server implementation.  
**Status:** Internal review only. Private multiplayer works in the owner's two-device test, but this service is not yet approved for broad public traffic.

## Current behavior confirmed from the deployed service configuration

- Room state, decks, and the latest duel snapshot are held in a process-memory Map; no durable player account or game database is configured for this service.
- Room records are treated as expired after 24 hours of inactivity when accessed and have no durable recovery after a process restart or deployment.
- Players receive bearer-style room tokens. The WebSocket endpoint validates the token before upgrading the connection.
- The service currently accepts cross-origin requests from any origin.
- Room creation and join requests do not have application-level rate limits.
- WebSocket messages do not have an application-level payload-size limit or a strict schema/field validation layer for complete game-state snapshots.
- Room codes are generated with Math.random rather than a cryptographically secure random source.
- The WebSocket token is supplied in the URL query string; query strings can be captured by infrastructure or diagnostic logs if those are enabled.

## Required hardening before public multiplayer promotion

1. Replace room-code generation with a cryptographically secure random generator.
2. Add per-IP and per-room rate limits for room creation, joining, and WebSocket messages.
3. Enforce request-body and WebSocket message-size limits before parsing or storing payloads.
4. Validate and bound every accepted deck card and state field; reject unexpected structures and oversized strings/arrays.
5. Restrict CORS and WebSocket Origin checks to the official EARTH web origins once the final domain list is chosen.
6. Avoid putting bearer tokens in query strings where the hosting stack permits a safer authenticated handshake; otherwise ensure access logs never record query strings.
7. Add abuse monitoring, operational alerts, and a documented room-data retention policy.
8. Test reconnects, token replay, room-code guessing, malformed payloads, two-client limits, and deployment restarts.

## Release decision

The owner's successful two-device test confirms the happy-path experience only. Keep private multiplayer described as an invite-only test/release-candidate feature until the hardening items above and independent security checks are complete. Offline AI and same-device play do not depend on this room service.


## Hardened implementation prepared (not deployed)

A candidate replacement has been added at `server/private-room-server.hardened.js`. It preserves the current client contract and adds:

- Cryptographically secure room tokens and room codes.
- Per-IP create/join throttling (join attempts share one route bucket rather than being split by guessed room code).
- Per-connection WebSocket message throttling.
- HTTP request-body and WebSocket payload-size limits.
- Bounded card-field validation and a serialized game-state size limit.
- An explicit production PWA Origin allowlist for HTTP CORS and WebSocket handshakes.

The candidate passed a JavaScript syntax compilation check and static checks for these controls. A client-compatibility audit then found that custom Monster cards include an `abilities` array of `{ effect, activation }` records; the initial candidate validator rejected all nested values and would have blocked those decks. The validator was corrected to allow only up to three bounded ability records with those two string fields, while continuing to reject arbitrary nested objects/arrays. The full server source compiled after the fix, and focused validator tests passed for valid ability-bearing decks, more than three abilities, and arbitrary nested objects. This is not a live deployment or a complete security test.

### Remaining deployment gates

- The current client sends its bearer token in the WebSocket query string. The candidate preserves that behavior for compatibility; Railway/proxy access logs must be checked and configured to redact query strings before broad release.
- The allowlist currently contains only the existing production Railway game origin. Any future custom domain, preview domain, native wrapper, or alternate host must be deliberately reviewed and added.
- Rate limits are in process memory and therefore are not shared across replicas or preserved across restarts. This service currently runs one replica; distributed abuse protection still requires an edge/WAF or shared rate-limit store before scaling.
- The implementation relies on Railway's `x-railway-client-ip` header for per-IP throttling. Verify this header is present and trustworthy in the deployed runtime.
- Complete game-state validation is size-bounded but not yet a full semantic schema. The client currently relays authoritative snapshots; a future competitive multiplayer design should move rule validation to a trusted server.
- Run the full two-device regression suite against a staging deployment before replacing the live server.

**Deployment decision:** Keep the existing production server running until the candidate has been deployed to a separate staging service and passes the full compatibility/security regression suite.
