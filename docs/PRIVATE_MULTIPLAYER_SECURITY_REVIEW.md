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
